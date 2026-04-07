"""
ADDTA API模块

提供REST API服务：
- SSE事件流
- 系统状态查询
- 日志查询
- 信任态管理
"""

from .server import (
    APIServerManager,
    api_server_manager,
    start_api_server,
    stop_api_server,
    restart_api_server,
    api_server_status,
    get_api_url,
)

from .sse_manager import sse_manager, SSEManager

from .api import app

__all__ = [
    "APIServerManager",
    "api_server_manager",
    "start_api_server",
    "stop_api_server",
    "restart_api_server",
    "api_server_status",
    "get_api_url",
    "sse_manager",
    "SSEManager",
    "app",
]
