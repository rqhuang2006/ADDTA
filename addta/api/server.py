"""
API服务器管理

负责：
- 启动/停止API服务器子进程
- PID文件管理
- 进程状态检查
"""

import os
import subprocess
import time
import logging
from pathlib import Path
from typing import Dict, Any, Optional

from addta.logging import process_logger

PROJECT_ROOT = Path(__file__).parent.parent.parent
DEFAULT_PID_FILE = PROJECT_ROOT / "data" / "api.pid"


class APIServerManager:
    """API服务器管理器

    通过subprocess.Popen管理API服务器进程。
    """

    def __init__(self, port: int = 8000, host: str = "127.0.0.1"):
        self.port = port
        self.host = host
        self.process: Optional[subprocess.Popen] = None
        self.pid_file = DEFAULT_PID_FILE

    def is_running(self) -> bool:
        """检查API服务器是否运行"""
        self._cleanup_stale_pid()
        pid = self._get_pid()
        if pid is None:
            return False
        try:
            os.kill(pid, 0)
            return True
        except OSError:
            self._clear_pid()
            return False

    def _cleanup_stale_pid(self):
        """清理过期PID"""
        pid = self._get_pid()
        if pid is not None:
            try:
                os.kill(pid, 0)
            except OSError:
                self._clear_pid()

    def _get_pid(self) -> Optional[int]:
        """读取PID文件"""
        try:
            if self.pid_file.exists():
                pid = int(self.pid_file.read_text().strip())
                return pid
        except (ValueError, OSError):
            pass
        return None

    def _save_pid(self, pid: int):
        """保存PID到文件"""
        self.pid_file.parent.mkdir(parents=True, exist_ok=True)
        self.pid_file.write_text(str(pid))

    def _clear_pid(self):
        """清除PID文件"""
        try:
            if self.pid_file.exists():
                self.pid_file.unlink()
        except OSError:
            pass

    def clear_api_log(self) -> Dict[str, Any]:
        return process_logger.clear_log("api")

    def start(self) -> Dict[str, Any]:
        """启动API服务器"""
        if self.is_running():
            return {"status": "error", "message": "API server is already running"}

        pythonpath = str(PROJECT_ROOT)
        env = os.environ.copy()
        if "PYTHONPATH" in env:
            pythonpath = pythonpath + os.pathsep + env["PYTHONPATH"]
        env["PYTHONPATH"] = pythonpath

        cmd = [
            "uvicorn",
            "addta.api.api:app",
            "--host",
            self.host,
            "--port",
            str(self.port),
        ]

        log_fd = None
        try:
            log_file = process_logger.get_log_file("api")
            log_fd = open(log_file, "a", encoding="utf-8")

            self.process = subprocess.Popen(
                cmd,
                env=env,
                stdout=log_fd,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )

            time.sleep(1)

            if self.process.poll() is None:
                self._save_pid(self.process.pid)
                return {
                    "status": "success",
                    "message": f"API server started on http://{self.host}:{self.port}",
                    "pid": self.process.pid,
                }
            else:
                return {
                    "status": "error",
                    "message": "API server process exited unexpectedly",
                }
        except Exception as e:
            return {"status": "error", "message": str(e)}
        finally:
            if log_fd:
                log_fd.close()

    def stop(self) -> Dict[str, Any]:
        """停止API服务器"""
        if not self.is_running():
            return {"status": "error", "message": "API server is not running"}

        pid = self._get_pid()
        try:
            if pid:
                try:
                    os.kill(pid, 15)
                    time.sleep(1)
                    try:
                        os.kill(pid, 0)
                        time.sleep(2)
                        os.kill(pid, 9)
                    except OSError:
                        pass
                except OSError:
                    pass
            self.process = None
            self._clear_pid()
            return {"status": "success", "message": "API server stopped"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def restart(self) -> Dict[str, Any]:
        """重启API服务器"""
        self.stop()
        time.sleep(1)
        return self.start()

    def status(self) -> Dict[str, Any]:
        """获取状态"""
        if self.is_running():
            return {
                "status": "running",
                "pid": self._get_pid(),
                "host": self.host,
                "port": self.port,
            }
        return {"status": "stopped", "host": self.host, "port": self.port}

    def get_url(self) -> str:
        """获取服务URL"""
        return f"http://{self.host}:{self.port}"


api_server_manager = APIServerManager()


def start_api_server(port: int = 8000, host: str = "127.0.0.1") -> Dict[str, Any]:
    """便捷函数：启动API服务器"""
    api_server_manager.port = port
    api_server_manager.host = host
    return api_server_manager.start()


def stop_api_server() -> Dict[str, Any]:
    """便捷函数：停止API服务器"""
    return api_server_manager.stop()


def restart_api_server() -> Dict[str, Any]:
    """便捷函数：重启API服务器"""
    return api_server_manager.restart()


def api_server_status() -> Dict[str, Any]:
    """便捷函数：获取API服务器状态"""
    return api_server_manager.status()


def get_api_url() -> str:
    """便捷函数：获取API服务URL"""
    return api_server_manager.get_url()
