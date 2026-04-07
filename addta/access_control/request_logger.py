"""
Request Logger - 请求日志记录器

负责记录：
- 请求日志 (requests)
- 访问日志 (access)
- 风险日志 (risk)

注：底层实现委托给 addta.logging.business_logger
"""

import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).parent.parent.parent
DEFAULT_LOG_DIR = PROJECT_ROOT / "data" / "logs"


class RequestLogger:
    """请求日志记录器（委托给 BusinessLogger）"""

    def __init__(self, log_dir: str = None):
        from addta.logging.business_logger import BusinessLogger

        self._business = BusinessLogger(log_dir=log_dir)

    @property
    def log_dir(self) -> str:
        return str(self._business.LOG_BASE_DIR)

    def log_request(
        self, request_info: Dict[str, Any], risk_result: Dict[str, Any] = None
    ):
        record = {
            "timestamp": request_info.get("timestamp", datetime.now().isoformat()),
            "event": "request",
            "model": request_info.get("model"),
            "messages": request_info.get("messages", []),
            "risk_result": risk_result,
        }
        self._business.write("requests", record)

    def log_access(self, request_info: Dict[str, Any], decision: str, reason: str = ""):
        record = {
            "timestamp": datetime.now().isoformat(),
            "event": "access",
            "decision": decision,
            "reason": reason,
            "model": request_info.get("model"),
        }
        self._business.write("access", record)

    def log_risk(self, request_info: Dict[str, Any], risk_result: Dict[str, Any]):
        record = {
            "timestamp": datetime.now().isoformat(),
            "event": "risk_analysis",
            "messages": request_info.get("messages", []),
            "risk_state": risk_result.get("trust_state"),
            "risk_score": risk_result.get("score"),
            "risk_details": risk_result.get("details", {}),
        }
        self._business.write("risk", record)

    def get_log_files(self) -> Dict[str, List[str]]:
        return {
            "requests": self._business.get_log_files("requests"),
            "access": self._business.get_log_files("access"),
            "risk": self._business.get_log_files("risk"),
        }

    def clear_log(self, log_type: str) -> Dict[str, Any]:
        return self._business.clear(log_type)

    def clear_all_logs(self) -> Dict[str, Any]:
        return self._business.clear_all()
