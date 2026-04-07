"""
SSE事件管理器

负责：
- 管理SSE连接
- 推送日志更新事件
- 文件变化监听
"""

import asyncio
import json
import logging
import os
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Set
from collections import defaultdict

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).parent.parent.parent
LOG_DIR = PROJECT_ROOT / "data" / "logs"


class SSEManager:
    """SSE事件管理器"""

    def __init__(self):
        self._clients: Set[asyncio.Queue] = set()
        self._file_positions: Dict[str, int] = {}
        self._log_dirs = ["requests", "access", "risk"]

    def add_client(self, queue: asyncio.Queue):
        """添加SSE客户端"""
        self._clients.add(queue)
        logger.info(f"SSE client connected. Total clients: {len(self._clients)}")

    def remove_client(self, queue: asyncio.Queue):
        """移除SSE客户端"""
        self._clients.discard(queue)
        logger.info(f"SSE client disconnected. Total clients: {len(self._clients)}")

    async def broadcast(self, event_type: str, data: dict):
        """广播事件给所有客户端"""
        message = {
            "type": event_type,
            "timestamp": datetime.now().isoformat(),
            **data,
        }
        dead_clients = set()
        for client in self._clients:
            try:
                await client.put(message)
            except Exception:
                dead_clients.add(client)
        for client in dead_clients:
            self._clients.discard(client)

    async def notify_log_update(self, log_type: str):
        """通知日志更新"""
        await self.broadcast("log_update", {"log_type": log_type})

    async def start_watching(self):
        """启动日志文件监听"""
        for log_dir in self._log_dirs:
            dir_path = LOG_DIR / log_dir
            if dir_path.exists():
                for f in dir_path.glob("*.jsonl"):
                    self._file_positions[str(f)] = f.stat().st_size
        asyncio.create_task(self._watch_loop())

    async def _watch_loop(self, check_interval: float = 1.0):
        """监听循环"""
        while True:
            for log_dir in self._log_dirs:
                dir_path = LOG_DIR / log_dir
                if not dir_path.exists():
                    continue
                for f in dir_path.glob("*.jsonl"):
                    await self._check_file_change(f)
            await asyncio.sleep(check_interval)

    async def _check_file_change(self, file_path: Path):
        """检查文件变化"""
        try:
            current_size = file_path.stat().st_size
            last_pos = self._file_positions.get(str(file_path), 0)
            if current_size > last_pos:
                self._file_positions[str(file_path)] = current_size
                log_type = file_path.parent.name
                await self.notify_log_update(log_type)
        except Exception as e:
            logger.debug(f"Error checking file {file_path}: {e}")


sse_manager = SSEManager()
