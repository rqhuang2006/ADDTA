"""
业务日志模块

负责记录请求日志、访问日志和风险分析日志。
"""

import json
import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).parent.parent.parent
DEFAULT_LOG_BASE_DIR = PROJECT_ROOT / "data" / "logs"


class BusinessLogger:
    """业务日志管理器"""

    LOG_TYPES = ["requests", "access", "risk"]

    def __init__(self, log_dir: str = None):
        self._log_dir = Path(log_dir) if log_dir else DEFAULT_LOG_BASE_DIR
        self._log_dir.mkdir(parents=True, exist_ok=True)
        for log_type in self.LOG_TYPES:
            (self._log_dir / log_type).mkdir(parents=True, exist_ok=True)

    @property
    def LOG_BASE_DIR(self) -> Path:
        return self._log_dir

    def get_log_file(self, log_type: str) -> Path:
        """获取指定类型的日志文件路径"""
        if log_type not in self.LOG_TYPES:
            raise ValueError(
                f"Unknown log type: {log_type}. Expected: {self.LOG_TYPES}"
            )
        date_str = datetime.now().strftime("%Y%m%d")
        return self._log_dir / log_type / f"{date_str}.jsonl"

    def write(self, log_type: str, record: Dict[str, Any]):
        """写入日志记录"""
        if log_type not in self.LOG_TYPES:
            logger.warning("Unknown log type: %s", log_type)
            return
        log_file = self.get_log_file(log_type)
        try:
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(json.dumps(record, ensure_ascii=False) + "\n")
        except Exception as e:
            logger.warning("Failed to write log to %s: %s", log_file, e)

    def read(self, log_type: str, limit: int = 20, offset: int = 0) -> Dict[str, Any]:
        """读取日志，支持分页"""
        if log_type not in self.LOG_TYPES:
            return {
                "type": log_type,
                "entries": [],
                "total": 0,
                "limit": limit,
                "offset": offset,
                "error": "Unknown log type",
            }

        log_file = self.get_log_file(log_type)
        if not log_file.exists():
            return {
                "type": log_type,
                "entries": [],
                "total": 0,
                "limit": limit,
                "offset": offset,
            }

        try:
            entries = []
            with open(log_file, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line:
                        try:
                            entries.append(json.loads(line))
                        except json.JSONDecodeError:
                            pass

            total = len(entries)
            paginated = entries[offset : offset + limit]

            return {
                "type": log_type,
                "entries": paginated,
                "total": total,
                "limit": limit,
                "offset": offset,
            }
        except Exception as e:
            logger.error("Failed to read logs: %s", e)
            return {"type": log_type, "entries": [], "total": 0, "error": str(e)}

    def clear(self, log_type: str) -> Dict[str, Any]:
        """清除指定类型的日志"""
        if log_type not in self.LOG_TYPES:
            return {"status": "error", "message": f"Unknown log type: {log_type}"}

        try:
            log_dir = self._log_dir / log_type
            count = 0
            if log_dir.exists():
                for f in log_dir.glob("*.jsonl"):
                    f.unlink()
                    count += 1
            return {
                "status": "success",
                "message": f"Cleared {count} {log_type} log file(s)",
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def get_log_files(self, log_type: str) -> List[str]:
        """获取指定类型的所有日志文件"""
        if log_type not in self.LOG_TYPES:
            return []
        log_dir = self._log_dir / log_type
        if not log_dir.exists():
            return []
        return [str(f) for f in sorted(log_dir.glob("*.jsonl"))]

    def clear_all(self) -> Dict[str, Any]:
        """清除所有业务日志"""
        results = {}
        for log_type in self.LOG_TYPES:
            results[log_type] = self.clear(log_type)
        return results


business_logger = BusinessLogger()
