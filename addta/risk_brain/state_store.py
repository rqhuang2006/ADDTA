"""
共享状态存储模块

使用 JSON 文件实现跨进程共享状态：
- trust_state: 当前信任态
"""

import json
import threading
from pathlib import Path
from typing import Dict


class StateStore:
    """共享状态存储（JSON 文件）"""

    STATE_FILE = Path(__file__).parent.parent.parent / "data" / "state.json"
    _lock = threading.Lock()

    def __init__(self):
        self._ensure_file()

    def _ensure_file(self):
        if not self.STATE_FILE.exists():
            self.STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
            self._write({"trust_state": "green"})

    def _read(self) -> dict:
        try:
            with open(self.STATE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            return {"trust_state": "green"}

    def _write(self, data: dict):
        with self._lock:
            with open(self.STATE_FILE, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)

    def get_trust_state(self) -> str:
        data = self._read()
        return data.get("trust_state", "green")

    def set_trust_state(self, state: str):
        self._write({"trust_state": state})

    def reset(self):
        self._write({"trust_state": "green"})
