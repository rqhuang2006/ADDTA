"""
REST API

提供REST接口：
- 健康检查
- SSE事件流
- 系统状态
- 日志查询
"""

import json
import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional, List, Dict, Any

from fastapi import FastAPI, Query, HTTPException
from fastapi.responses import StreamingResponse, HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from addta.api.sse_manager import sse_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    asyncio.create_task(sse_manager.start_watching())
    yield


app = FastAPI(title="ADDTA API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PROJECT_ROOT = Path(__file__).parent.parent.parent
DIST_DIR = PROJECT_ROOT / "dashboard" / "dist"


@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "ok"}


@app.get("/api/events")
async def events_stream():
    """SSE事件流"""
    queue = asyncio.Queue()
    sse_manager.add_client(queue)

    async def event_generator():
        try:
            while True:
                try:
                    message = await asyncio.wait_for(queue.get(), timeout=30)
                    yield f"data: {json.dumps(message)}\n\n"
                except asyncio.TimeoutError:
                    yield f"data: {json.dumps({'type': 'ping', 'timestamp': ''})}\n\n"
        except GeneratorExit:
            pass
        finally:
            sse_manager.remove_client(queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@app.get("/api/status")
async def get_status():
    """获取系统状态"""
    try:
        from addta.access_control import (
            proxy_status,
            get_proxy_url,
            access_controller_instance,
        )
        from addta.risk_brain import risk_brain_instance
    except ImportError:
        return {
            "proxy": {"status": "unavailable"},
            "trust_state": "unknown",
            "risk_brain": {},
        }

    status = proxy_status()
    proxy_url = get_proxy_url()
    trust_state = access_controller_instance.get_trust_state()
    risk_brain = {"sample_count": risk_brain_instance.get_sample_count()}

    return {
        "proxy": status,
        "url": proxy_url,
        "trust_state": trust_state,
        "risk_brain": risk_brain,
    }


@app.get("/api/trust")
async def get_trust_state():
    """获取信任态"""
    try:
        from addta.access_control import access_controller_instance

        state = access_controller_instance.get_trust_state()
        return {"trust_state": state}
    except ImportError:
        raise HTTPException(status_code=500, detail="Access controller not available")


@app.post("/api/trust")
async def set_trust_state(state: str = Query(...), reason: str = Query("")):
    """设置信任态"""
    if state not in ["green", "yellow", "red"]:
        raise HTTPException(status_code=400, detail="Invalid state")
    try:
        from addta.access_control import access_controller_instance

        access_controller_instance.set_trust_state(state, reason)
        return {"status": "success", "trust_state": state}
    except ImportError:
        raise HTTPException(status_code=500, detail="Access controller not available")


@app.get("/api/logs")
async def get_logs(
    type: str = Query(..., pattern="^(requests|access|risk)$"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    """获取日志，支持分页"""
    from addta.logging import business_logger

    return business_logger.read(type, limit=limit, offset=offset)


@app.get("/")
async def serve_index():
    """服务前端首页"""
    if DIST_DIR.exists():
        return HTMLResponse((DIST_DIR / "index.html").read_text())
    return HTMLResponse(
        "<h1>Dashboard not built</h1><p>Run: cd dashboard && npm run build</p>"
    )


@app.get("/{path:path}")
async def serve_spa(path: str):
    """SPA fallback: 所有路由返回 index.html"""
    if DIST_DIR.exists():
        file_path = DIST_DIR / path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return HTMLResponse((DIST_DIR / "index.html").read_text())
    return HTMLResponse(
        "<h1>Dashboard not built</h1><p>Run: cd dashboard && npm run build</p>"
    )


static_dir = DIST_DIR / "static"
if DIST_DIR.exists() and static_dir.exists() and any(static_dir.iterdir()):
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")
