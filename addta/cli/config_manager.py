"""
Configuration Manager for ADDTA

Handles:
- Agent detection (Nanobot, OpenClaw)
- Agent configuration reading/writing/backup
- ADDTA config.yaml generation
"""

import json
import logging
import os
import shutil
from pathlib import Path
from typing import Optional

from addta.access_control.server import DEFAULT_CONFIG, LiteLLMProxyManager

logger = logging.getLogger(__name__)


# Agent configuration definitions
AGENT_CONFIGS = {
    "nanobot": {
        "name": "Nanobot",
        "config_path": "~/.nanobot/config.json",
        "backup_path": "~/.nanobot/config.json.addta.bak",
        "detect_key": "agents",
    },
    "openclaw": {
        "name": "OpenClaw",
        "config_path": "~/.openclaw/openclaw.json",
        "backup_path": "~/.openclaw/openclaw.json.addta.bak",
        "detect_key": "models",
    },
}


def expand_path(path: str) -> Path:
    """Expand user home directory and resolve path."""
    return Path(os.path.expanduser(path))


def detect_agents() -> dict:
    """Detect installed agents by checking config file existence."""
    detected = {}
    for agent_id, config in AGENT_CONFIGS.items():
        config_path = expand_path(config["config_path"])
        if config_path.exists():
            detected[agent_id] = {
                "name": config["name"],
                "config_path": str(config_path),
                "backup_path": str(config_path) + ".addta.bak",
            }
    return detected


def load_agent_config(agent_id: str) -> Optional[dict]:
    """Load agent configuration file."""
    if agent_id not in AGENT_CONFIGS:
        return None

    config_path = expand_path(AGENT_CONFIGS[agent_id]["config_path"])
    if not config_path.exists():
        return None

    try:
        with open(config_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return None


def save_agent_config(agent_id: str, config: dict) -> bool:
    """Save agent configuration file."""
    if agent_id not in AGENT_CONFIGS:
        return False

    config_path = expand_path(AGENT_CONFIGS[agent_id]["config_path"])
    try:
        with open(config_path, "w", encoding="utf-8") as f:
            json.dump(config, f, indent=2, ensure_ascii=False)
        return True
    except IOError as e:
        logger.error("Error saving config: %s", e)
        return False


def backup_agent_config(agent_id: str) -> bool:
    """Backup agent configuration to .bak file."""
    if agent_id not in AGENT_CONFIGS:
        return False

    config_path = expand_path(AGENT_CONFIGS[agent_id]["config_path"])
    backup_path = expand_path(AGENT_CONFIGS[agent_id]["backup_path"])

    if not config_path.exists():
        return False

    try:
        shutil.copy2(config_path, backup_path)
        return True
    except IOError as e:
        logger.error("Error backing up config: %s", e)
        return False


def restore_agent_config(agent_id: str) -> bool:
    """Restore agent configuration from .bak file."""
    if agent_id not in AGENT_CONFIGS:
        return False

    config_path = expand_path(AGENT_CONFIGS[agent_id]["config_path"])
    backup_path = expand_path(AGENT_CONFIGS[agent_id]["backup_path"])

    if not backup_path.exists():
        return False

    try:
        shutil.copy2(backup_path, config_path)
        return True
    except IOError as e:
        logger.error("Error restoring config: %s", e)
        return False


def get_nanobot_info(config: dict) -> Optional[dict]:
    """Extract model info from Nanobot config."""
    try:
        agent_config = config.get("agents", {}).get("defaults", {})
        provider = agent_config.get("provider", "custom")
        model = agent_config.get("model", "")

        provider_config = config.get("providers", {}).get(provider, {})
        api_base = provider_config.get("apiBase", "")
        api_key = provider_config.get("apiKey", "")

        return {
            "model": model,
            "provider": provider,
            "api_base": api_base,
            "api_key": api_key,
        }
    except Exception:
        return None


def get_openclaw_info(config: dict) -> Optional[dict]:
    """Extract model info from OpenClaw config."""
    try:
        model_primary = (
            config.get("agents", {})
            .get("defaults", {})
            .get("model", {})
            .get("primary", "")
        )

        # Parse provider_id/model_name format
        if "/" in model_primary:
            provider_id, model = model_primary.split("/", 1)
        else:
            provider_id = None
            model = model_primary

        # Find provider base_url
        api_base = ""
        api_key_env = ""
        if provider_id:
            provider_config = (
                config.get("models", {}).get("providers", {}).get(provider_id, {})
            )
            api_base = provider_config.get("baseUrl", "")
            api_key_info = provider_config.get("apiKey", {})
            if isinstance(api_key_info, dict):
                api_key_env = api_key_info.get("id", "")

        return {
            "model": model,
            "provider_id": provider_id,
            "api_base": api_base,
            "api_key_env": api_key_env,
        }
    except Exception:
        return None


def takeover_nanobot(proxy_base_url: str = "http://127.0.0.1:4000") -> dict:
    """Take over Nanobot configuration."""
    config = load_agent_config("nanobot")
    if config is None:
        return {"success": False, "message": "Nanobot config not found"}

    # Backup first
    backup_agent_config("nanobot")

    # Get current info
    info = get_nanobot_info(config)
    old_api_base = info["api_base"] if info else ""

    # Modify provider apiBase
    provider = info["provider"] if info else "custom"
    if "providers" not in config:
        config["providers"] = {}
    if provider not in config["providers"]:
        config["providers"][provider] = {}
    config["providers"][provider]["apiBase"] = proxy_base_url

    # Save
    success = save_agent_config("nanobot", config)

    if success:
        return {
            "success": True,
            "message": f"Nanobot takeover complete",
            "changes": {
                "provider": provider,
                "api_base": f"{old_api_base} -> {proxy_base_url}",
            },
            "info": info,
        }
    else:
        return {"success": False, "message": "Failed to save Nanobot config"}


def takeover_openclaw(proxy_base_url: str = "http://127.0.0.1:4000") -> dict:
    """Take over OpenClaw configuration."""
    config = load_agent_config("openclaw")
    if config is None:
        return {"success": False, "message": "OpenClaw config not found"}

    # Backup first
    backup_agent_config("openclaw")

    # Get current info
    info = get_openclaw_info(config)
    old_model = info["model"] if info else ""
    old_provider_id = info["provider_id"] if info else ""
    old_api_base = info["api_base"] if info else ""

    # Create new provider
    provider_id = "addta-proxy"
    model = old_model

    if "models" not in config:
        config["models"] = {}
    if "providers" not in config["models"]:
        config["models"]["providers"] = {}

    # Copy apiKey from original provider
    original_provider_config = config["models"]["providers"].get(old_provider_id, {})
    api_key_info = original_provider_config.get("apiKey", {})

    config["models"]["providers"][provider_id] = {
        "baseUrl": proxy_base_url,
        "apiKey": api_key_info,
        "api": "openai-completions",
    }

    # Update agent model
    if "agents" not in config:
        config["agents"] = {}
    if "defaults" not in config["agents"]:
        config["agents"]["defaults"] = {}
    if "model" not in config["agents"]["defaults"]:
        config["agents"]["defaults"]["model"] = {}

    config["agents"]["defaults"]["model"]["primary"] = f"{provider_id}/{model}"

    # Save
    success = save_agent_config("openclaw", config)

    if success:
        return {
            "success": True,
            "message": f"OpenClaw takeover complete",
            "changes": {
                "model": f"{old_provider_id}/{old_model} -> {provider_id}/{model}",
                "api_base": f"{old_api_base} -> {proxy_base_url}",
            },
            "info": info,
        }
    else:
        return {"success": False, "message": "Failed to save OpenClaw config"}


_proxy_manager: Optional[LiteLLMProxyManager] = None


def _get_proxy_manager() -> LiteLLMProxyManager:
    """获取 LiteLLMProxyManager 单例"""
    global _proxy_manager
    if _proxy_manager is None:
        _proxy_manager = LiteLLMProxyManager()
    return _proxy_manager


def generate_addta_config(
    agent_id: str,
    agent_info: dict,
    port: int = 4000,
) -> dict:
    """Generate ADDTA config.yaml based on agent configuration.

    Args:
        agent_id: Agent 标识 (nanobot/openclaw)
        agent_info: 从 Agent 配置文件解析的信息
        port: 代理端口

    Returns:
        包含 config 和 info 的字典
    """
    manager = _get_proxy_manager()
    config = manager.generate_config(agent_info, port)

    return {
        "success": True,
        "config": config,
        "info": agent_info,
    }


def save_addta_config(config: dict, config_path: str = None) -> bool:
    """Save ADDTA config to config.yaml."""
    if config_path is not None:
        manager = LiteLLMProxyManager(config_path=config_path)
    else:
        manager = _get_proxy_manager()

    result = manager.save_config(config)
    return result["status"] == "success"


def get_addta_config_path() -> str:
    """Get ADDTA config.yaml path."""
    return _get_proxy_manager().config_path


def load_addta_config() -> dict:
    """Load current ADDTA config."""
    return _get_proxy_manager().get_config()


def reset_addta_config() -> bool:
    """Reset ADDTA config to default."""
    return save_addta_config(DEFAULT_CONFIG.copy())
