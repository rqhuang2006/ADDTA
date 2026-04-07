"""
进程日志模块

负责记录 LiteLLM Proxy 和 API Server 的进程日志。
"""

import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, Any

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).parent.parent.parent
LOG_BASE_DIR = PROJECT_ROOT / "data" / "logs"


class ProcessLogger:
    """进程日志管理器"""

    SERVICES = ["proxy", "api"]

    def __init__(self):
        LOG_BASE_DIR.mkdir(parents=True, exist_ok=True)
        for service in self.SERVICES:
            (LOG_BASE_DIR / service).mkdir(parents=True, exist_ok=True)

    def get_log_file(self, service: str) -> Path:
        """获取指定服务的日志文件路径"""
        if service not in self.SERVICES:
            raise ValueError(f"Unknown service: {service}. Expected: {self.SERVICES}")
        date_str = datetime.now().strftime("%Y%m%d")
        return LOG_BASE_DIR / service / f"{date_str}.log"

    def get_log_fd(self, service: str):
        """获取日志文件句柄用于写入"""
        log_file = self.get_log_file(service)
        return open(log_file, "a", encoding="utf-8")

    def clear_log(self, service: str) -> Dict[str, Any]:
        """清除指定服务的日志"""
        if service not in self.SERVICES:
            return {"status": "error", "message": f"Unknown service: {service}"}
        try:
            log_file = self.get_log_file(service)
            if log_file.exists():
                log_file.unlink()
            return {"status": "success", "message": f"{service} log cleared"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def read_log(self, service: str, lines: int = 100) -> str:
        """读取指定服务的日志尾部"""
        if service not in self.SERVICES:
            return ""
        try:
            log_file = self.get_log_file(service)
            if not log_file.exists():
                return ""
            with open(log_file, "r", encoding="utf-8") as f:
                all_lines = f.readlines()
                return "".join(all_lines[-lines:])
        except Exception as e:
            logger.error("Failed to read log: %s", e)
            return ""


process_logger = ProcessLogger()
