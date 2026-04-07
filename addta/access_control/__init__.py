"""
ADDTA 访问控制模块

LiteLLM 代理服务器 + 访问控制钩子 + Risk Brain 集成

Usage (Programmatic):
  from addta.access_control import start_proxy, stop_proxy, proxy_status

  result = start_proxy(verbose=True)
  print(result)

  status = proxy_status()
  print(status)

  stop_proxy()

Environment Variables:
  - EXTRA_BLOCKER_KEYWORDS: comma-separated extra keywords to block
"""

from .server import (
    LiteLLMProxyManager,
    start_proxy,
    stop_proxy,
    restart_proxy,
    proxy_status,
    get_proxy_url,
    set_proxy_output_callback,
    set_proxy_error_callback,
    configure_proxy,
    get_proxy_config,
    AccessController,
    access_controller_instance,
    proxy_callback,
)

from .request_logger import RequestLogger

try:
    from addta.risk_brain.core import TrustState
except ImportError:
    TrustState = None

__all__ = [
    "LiteLLMProxyManager",
    "start_proxy",
    "stop_proxy",
    "restart_proxy",
    "proxy_status",
    "get_proxy_url",
    "set_proxy_output_callback",
    "set_proxy_error_callback",
    "configure_proxy",
    "get_proxy_config",
    "AccessController",
    "access_controller_instance",
    "RequestLogger",
    "proxy_callback",
    "TrustState",
]
