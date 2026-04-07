"""
ADDTA 访问控制模块

合并了代理服务器管理和访问控制回调。
"""

import os
import subprocess
import time
import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional, Callable

import yaml
from litellm.integrations.custom_logger import CustomLogger
from litellm.proxy._types import UserAPIKeyAuth
from litellm.utils import DualCache
from fastapi import HTTPException
from addta.risk_brain.core import TrustState
from addta.logging import process_logger

from addta.access_control.request_logger import RequestLogger

# 配置
DEFAULT_CONFIG = {
    "model_list": [],
    "litellm_settings": {"callbacks": ["server.proxy_callback"]},
    "general_settings": {"port": 4000, "host": "127.0.0.1"},
}

PROJECT_ROOT = Path(__file__).parent.parent.parent
DEFAULT_LOG_DIR = PROJECT_ROOT / "data" / "logs" / "proxy"
DEFAULT_PID_FILE = PROJECT_ROOT / "data" / "proxy.pid"

# 日志
logger = logging.getLogger(__name__)


# ==================== 代理管理器 ====================


class LiteLLMProxyManager:
    """LiteLLM 代理服务器管理器

    通过 subprocess.Popen 对象在内存中管理进程状态。
    """

    def __init__(self, config_path: str = None):
        self.config_path = config_path or self._get_default_config_path()
        self.process: Optional[subprocess.Popen] = None
        self._output_callback = None
        self._error_callback = None
        self.pid_file = DEFAULT_PID_FILE

    def clear_proxy_log(self) -> Dict[str, Any]:
        return process_logger.clear_log("proxy")

    def _get_default_config_path(self) -> str:
        module_dir = Path(__file__).parent
        return str(module_dir / "config.yaml")

    def set_output_callback(self, callback):
        self._output_callback = callback

    def set_error_callback(self, callback):
        self._error_callback = callback

    def _load_config(self) -> Dict[str, Any]:
        try:
            with open(self.config_path, "r") as f:
                return yaml.safe_load(f) or {}
        except FileNotFoundError:
            logger.warning("Config file not found: %s, using default", self.config_path)
            return DEFAULT_CONFIG.copy()
        except yaml.YAMLError as e:
            logger.warning("Failed to parse config file: %s", e)
            return DEFAULT_CONFIG.copy()
        except Exception as e:
            logger.warning("Failed to load config: %s", e)
            return DEFAULT_CONFIG.copy()

    def start(self, verbose: bool = False) -> Dict[str, Any]:
        if self.is_running():
            return {"status": "error", "message": "Proxy is already running"}

        if not os.path.exists(self.config_path):
            return {
                "status": "error",
                "message": f"Config file not found: {self.config_path}",
            }

        env = os.environ.copy()
        pythonpath = str(PROJECT_ROOT)
        if "PYTHONPATH" in env:
            pythonpath = pythonpath + os.pathsep + env["PYTHONPATH"]
        env["PYTHONPATH"] = pythonpath

        cmd = ["litellm", "--config", self.config_path]
        if verbose:
            cmd.append("--debug")

        log_fd = None
        try:
            log_file = process_logger.get_log_file("proxy")
            log_fd = open(log_file, "a", encoding="utf-8")

            self.process = subprocess.Popen(
                cmd,
                env=env,
                stdout=log_fd,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )

            time.sleep(2)

            if self.process.poll() is None:
                self._save_pid(self.process.pid)
                return {
                    "status": "success",
                    "message": f"Proxy started on {self.get_url()}",
                    "pid": self.process.pid,
                }
            else:
                return {
                    "status": "error",
                    "message": "Proxy process exited unexpectedly",
                }
        except Exception as e:
            return {"status": "error", "message": str(e)}
        finally:
            if log_fd:
                log_fd.close()

    def stop(self) -> Dict[str, Any]:
        if not self.is_running():
            return {"status": "error", "message": "Proxy is not running"}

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
            return {"status": "success", "message": "Proxy stopped"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def restart(self) -> Dict[str, Any]:
        self.stop()
        time.sleep(1)
        return self.start()

    def _get_pid(self) -> Optional[int]:
        try:
            if self.pid_file.exists():
                pid = int(self.pid_file.read_text().strip())
                return pid
        except (ValueError, OSError):
            pass
        return None

    def _save_pid(self, pid: int) -> None:
        self.pid_file.parent.mkdir(parents=True, exist_ok=True)
        self.pid_file.write_text(str(pid))

    def _clear_pid(self) -> None:
        try:
            if self.pid_file.exists():
                self.pid_file.unlink()
        except OSError:
            pass

    def _cleanup_stale_pid(self) -> None:
        pid = self._get_pid()
        if pid is not None:
            try:
                os.kill(pid, 0)
            except OSError:
                self._clear_pid()

    def is_running(self) -> bool:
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

    def status(self) -> Dict[str, Any]:
        if self.is_running():
            return {
                "status": "running",
                "pid": self._get_pid(),
                "config": self.config_path,
            }
        return {"status": "stopped", "config": self.config_path}

    def get_url(self) -> str:
        config = self.get_config()
        host = config.get("general_settings", {}).get("host", "127.0.0.1")
        port = config.get("general_settings", {}).get("port", 4000)
        return f"http://{host}:{port}"

    def get_config(self) -> Dict[str, Any]:
        if not os.path.exists(self.config_path):
            return {}
        with open(self.config_path, "r") as f:
            return yaml.safe_load(f) or {}

    def save_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        try:
            with open(self.config_path, "w") as f:
                yaml.dump(config, f, default_flow_style=False, sort_keys=False)
            return {
                "status": "success",
                "message": f"Config saved to {self.config_path}",
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def generate_config(
        self,
        agent_info: Dict[str, Any],
        port: int = 4000,
    ) -> Dict[str, Any]:
        """基于 Agent 配置生成 ADDTA config.yaml

        Args:
            agent_info: 从 Agent 配置文件解析的信息，包含 model, api_base, api_key 等
            port: 代理端口

        Returns:
            完整的 LiteLLM 配置字典
        """
        model = agent_info.get("model", "")
        api_base = agent_info.get("api_base", "")
        api_key = agent_info.get("api_key") or agent_info.get("api_key_env") or ""

        return {
            "model_list": [
                {
                    "model_name": model,
                    "litellm_params": {
                        "model": f"openai/{model}",
                        "api_base": api_base,
                        "api_key": api_key,
                    },
                }
            ],
            "litellm_settings": {
                "callbacks": ["server.proxy_callback"],
            },
            "general_settings": {
                "port": port,
                "host": "127.0.0.1",
            },
        }

    def configure(
        self,
        model: Optional[str] = None,
        base_url: Optional[str] = None,
        api_key: Optional[str] = None,
        port: Optional[int] = None,
        host: Optional[str] = None,
    ) -> Dict[str, Any]:
        config = (
            self._load_config()
            if Path(self.config_path).exists()
            else DEFAULT_CONFIG.copy()
        )

        if "litellm_settings" not in config:
            config["litellm_settings"] = DEFAULT_CONFIG["litellm_settings"].copy()
        if "general_settings" not in config:
            config["general_settings"] = DEFAULT_CONFIG["general_settings"].copy()
        if "model_list" not in config:
            config["model_list"] = []

        if model:
            existing = next(
                (m for m in config["model_list"] if m.get("model_name") == model), None
            )
            if not existing:
                config["model_list"].append(
                    {
                        "model_name": model,
                        "litellm_params": {
                            "model": f"openai/{model}",
                            "api_base": base_url or "https://api.openai.com/v1",
                            "api_key": api_key or "os.environ/OPENAI_API_KEY",
                        },
                    }
                )

        if port is not None:
            config["general_settings"]["port"] = port
        if host is not None:
            config["general_settings"]["host"] = host

        return self.save_config(config)


proxy_manager = LiteLLMProxyManager()


# ==================== 访问控制回调 ====================


class AccessController(CustomLogger):
    """访问控制器 - LiteLLM 钩子"""

    def __init__(self, log_dir: str = None):
        super().__init__()
        self._last_risk_result: Optional[Dict[str, Any]] = None
        self._logger = RequestLogger(log_dir)
        self._risk_brain_module = None

    def _get_risk_brain(self):
        if self._risk_brain_module is None:
            try:
                from addta.risk_brain import risk_brain_instance

                self._risk_brain_module = risk_brain_instance
            except ImportError:
                pass
        return self._risk_brain_module

    def _get_trust_state(self) -> str:
        rb = self._get_risk_brain()
        if rb is None:
            return TrustState.GREEN
        return rb.get_trust_state()

    async def async_pre_call_hook(
        self,
        user_api_key_dict: UserAPIKeyAuth,
        cache: DualCache,
        data: dict,
        call_type: str,
    ) -> dict:
        """LiteLLM 预调用钩子"""
        logger.debug(
            "PRE_CALL_HOOK START - call_type: %s, model: %s",
            call_type,
            data.get("model"),
        )

        messages = data.get("messages", [])

        request_info = self._collect_request_info(data)
        self._output_request_info(request_info)

        rb = self._get_risk_brain()
        if rb:
            try:
                self._last_risk_result = rb.score(request_info)
                self._handle_risk_result(self._last_risk_result, request_info)
                self._logger.log_risk(request_info, self._last_risk_result)
            except Exception as e:
                logger.error("Error in Risk Brain: %s", e)
                self._last_risk_result = None

        self._check_access_control(data, user_api_key_dict)

        self._logger.log_request(request_info, self._last_risk_result)
        self._logger.log_access(request_info, "allowed")

        logger.debug("PRE_CALL_HOOK END (passing to LiteLLM)")
        return data

    def _collect_request_info(self, data: dict) -> Dict[str, Any]:
        return {
            "messages": data.get("messages", []),
            "timestamp": datetime.now().isoformat(),
        }

    def _handle_risk_result(
        self, result: Optional[Dict[str, Any]], request_info: Dict[str, Any]
    ):
        if not result:
            return

        risk_state = result.get("trust_state", self._get_trust_state())
        risk_score = result.get("score", 0)

        logger.info(
            "RISK BRAIN ANALYSIS - State: %s, Score: %.4f",
            risk_state.upper(),
            risk_score,
        )

        if risk_state == TrustState.RED:
            logger.warning("BLOCKED by Risk Brain: High risk detected")
            self._logger.log_access(
                request_info, "blocked", f"Risk Brain: {risk_state}"
            )
            raise HTTPException(
                status_code=403,
                detail="Request blocked by Risk Brain: High risk detected",
            )

        elif risk_state == TrustState.YELLOW:
            logger.warning("WARNING by Risk Brain: Medium risk detected")

    def get_last_risk_result(self) -> Optional[Dict[str, Any]]:
        return self._last_risk_result

    def _output_request_info(self, request_info: Dict[str, Any]):
        logger.info(
            "REQUEST INTERCEPTED BY ADDTA PROXY - Model: %s",
            request_info.get("model", "unknown"),
        )
        logger.debug("Messages count: %d", len(request_info.get("messages", [])))

    def _check_access_control(self, data: dict, user_api_key_dict: UserAPIKeyAuth):
        logger.info("ACCESS CONTROL CHECK")
        self._check_trust_state(data, user_api_key_dict)
        logger.info("Access Control: PASSED (Trust State: %s)", self._get_trust_state())

    def _check_trust_state(self, data: dict, user_api_key_dict: UserAPIKeyAuth):
        current_state = self._get_trust_state()
        logger.info("Current Trust State: %s", current_state.upper())

        if current_state == TrustState.RED:
            logger.warning("BLOCKED: System is in RED trust state")
            self._logger.log_access(
                {
                    "timestamp": datetime.now().isoformat(),
                    "model": data.get("model"),
                    "user": data.get("user"),
                },
                "blocked",
                "System RED trust state",
            )
            raise HTTPException(
                status_code=403,
                detail="System is in RED trust state. All requests blocked.",
            )

        if current_state == TrustState.YELLOW:
            matched_keywords = self._last_risk_result.get("details", {}).get(
                "matched_keywords", []
            )
            if matched_keywords:
                logger.warning(
                    "BLOCKED: High-risk keywords detected in YELLOW state: %s",
                    matched_keywords,
                )
                raise HTTPException(
                    status_code=403,
                    detail="Sensitive operations blocked in YELLOW trust state. Contact administrator.",
                )

    def set_trust_state(self, state: str, reason: str = ""):
        if self._risk_brain_module is not None:
            self._risk_brain_module.set_trust_state(state, reason)
        else:
            logger.warning(
                "Risk Brain not available. Cannot set trust state to %s", state.upper()
            )

    def get_trust_state(self) -> str:
        return self._get_trust_state()

    def get_logger(self) -> RequestLogger:
        return self._logger

    def get_log_dir(self) -> str:
        return self._logger.log_dir


# 全局实例
access_controller_instance = AccessController()

# 导出供 LiteLLM 回调使用
proxy_callback = access_controller_instance


# ==================== 便捷函数 ====================


def start_proxy(verbose: bool = False) -> Dict[str, Any]:
    return proxy_manager.start(verbose)


def stop_proxy() -> Dict[str, Any]:
    return proxy_manager.stop()


def restart_proxy() -> Dict[str, Any]:
    return proxy_manager.restart()


def proxy_status() -> Dict[str, Any]:
    return proxy_manager.status()


def get_proxy_url() -> str:
    return proxy_manager.get_url()


def set_proxy_output_callback(callback):
    proxy_manager.set_output_callback(callback)


def set_proxy_error_callback(callback):
    proxy_manager.set_error_callback(callback)


def configure_proxy(
    model: str = None,
    base_url: str = None,
    api_key: str = None,
    port: int = None,
    host: str = None,
) -> Dict[str, Any]:
    return proxy_manager.configure(
        model=model,
        base_url=base_url,
        api_key=api_key,
        port=port,
        host=host,
    )


def get_proxy_config() -> Dict[str, Any]:
    return proxy_manager.get_config()
