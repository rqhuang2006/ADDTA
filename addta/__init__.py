"""
ADDTA - Adversarial-Driven Dynamic Trust Architecture

面向 AI Agent 的对抗驱动动态信任架构。
"""

from .access_control import (
    start_proxy,
    stop_proxy,
    restart_proxy,
    proxy_status,
    LiteLLMProxyManager,
    AccessController,
    access_controller_instance,
    proxy_callback,
)
from .risk_brain import (
    RiskBrain,
    risk_brain_instance,
    AttackSample,
    RiskScore,
    TrustState,
    TrustStateManager,
    trust_state_manager,
)

__version__ = "0.1.0"

__all__ = [
    # 代理管理
    "start_proxy",
    "stop_proxy",
    "restart_proxy",
    "proxy_status",
    "LiteLLMProxyManager",
    "proxy_callback",
    # 访问控制
    "AccessController",
    "access_controller_instance",
    # Risk Brain
    "RiskBrain",
    "risk_brain_instance",
    "AttackSample",
    "RiskScore",
    "TrustState",
    "TrustStateManager",
    "trust_state_manager",
    "__version__",
]
