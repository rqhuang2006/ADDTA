"""
ADDTA Config Command

Interactive configuration wizard and CLI tool for managing:
- Agent detection and takeover
- ADDTA proxy configuration
"""

import json
import os
import sys
from argparse import Namespace
from typing import Optional

from addta.cli.config_manager import (
    detect_agents,
    load_agent_config,
    get_nanobot_info,
    get_openclaw_info,
    takeover_nanobot,
    takeover_openclaw,
    generate_addta_config,
    save_addta_config,
    load_addta_config,
    get_addta_config_path,
    reset_addta_config,
    restore_agent_config,
    expand_path,
    AGENT_CONFIGS,
)


def print_banner():
    """Print configuration wizard banner."""
    print("=" * 60)
    print("                    ADDTA 配置向导")
    print("=" * 60)
    print()


def print_agent_info(agent_id: str, config: Optional[dict] = None) -> None:
    """Print agent configuration information."""
    if config is None:
        config = load_agent_config(agent_id)

    agent_name = AGENT_CONFIGS[agent_id]["name"]
    config_path = AGENT_CONFIGS[agent_id]["config_path"]

    print(f"  [{agent_id.upper()}] {agent_name}")
    print(f"      配置文件: {config_path}")

    if agent_id == "nanobot":
        info = get_nanobot_info(config)
        if info:
            print(f"      model: {info['model']}")
            print(f"      provider: {info['provider']}")
            print(f"      api_base: {info['api_base']}")
    elif agent_id == "openclaw":
        info = get_openclaw_info(config)
        if info:
            print(f"      model: {info['model']}")
            print(f"      provider: {info['provider_id']}")
            print(f"      base_url: {info['api_base']}")

    print()


def interactive_config() -> None:
    """Run interactive configuration wizard."""
    print_banner()

    # Step 1: Detect agents
    print("第 1 步: 检测 Agent")
    print("-" * 40)

    detected = detect_agents()

    if not detected:
        print("未检测到支持的 Agent 配置文件。")
        print("支持的 Agent: Nanobot, OpenClaw")
        print()
        return

    for agent_id, info in detected.items():
        print_agent_info(agent_id)

    # Step 2: Select agents to take over
    print("第 2 步: 选择要接管的 Agent")
    print("-" * 40)
    print("选择要接管的 Agent (编号，多选用空格):")
    print("  0 - 不接管任何 Agent")

    agent_list = list(detected.keys())
    for i, agent_id in enumerate(agent_list, 1):
        print(f"  {i} - {AGENT_CONFIGS[agent_id]['name']}")

    print()
    while True:
        try:
            selection = input("选择: ").strip()
            if not selection:
                continue

            selected_indices = [int(x.strip()) for x in selection.split()]

            # Check for invalid input
            if any(i < 0 or i > len(agent_list) for i in selected_indices):
                print("无效的选择，请重新输入")
                continue

            # Check for 0 (no selection)
            if 0 in selected_indices:
                selected_agents = []
            else:
                selected_agents = [agent_list[i - 1] for i in selected_indices if i > 0]

            break
        except ValueError:
            print("无效输入，请输入数字")

    if not selected_agents:
        print("跳过 Agent 接管")
        print()
    else:
        print(f"已选择: {[AGENT_CONFIGS[a]['name'] for a in selected_agents]}")
        print()

    # Step 3: Proxy settings
    print("第 3 步: 代理端口设置")
    print("-" * 40)

    default_port = 4000
    default_host = "127.0.0.1"
    default_proxy_url = f"http://{default_host}:{default_port}"

    port_input = input(f"端口 [默认 {default_port}]: ").strip()
    port = int(port_input) if port_input else default_port

    host_input = input(f"主机 [默认 {default_host}]: ").strip()
    host = host_input if host_input else default_host

    proxy_url = f"http://{host}:{port}"
    print(f"代理地址: {proxy_url}")
    print()

    # Step 4: Confirmation
    if selected_agents:
        print("第 4 步: 确认")
        print("-" * 40)
        print("即将执行的操作:")
        print()

        for agent_id in selected_agents:
            agent_name = AGENT_CONFIGS[agent_id]["name"]
            config = load_agent_config(agent_id)

            if agent_id == "nanobot":
                info = get_nanobot_info(config)
                old_base = info["api_base"] if info else "unknown"
            elif agent_id == "openclaw":
                info = get_openclaw_info(config)
                old_base = info["api_base"] if info else "unknown"
            else:
                old_base = "unknown"

            print(f"  {agent_name}:")
            print(f"    base_url: {old_base} -> {proxy_url}")
            print(f"    备份: {AGENT_CONFIGS[agent_id]['config_path']}.addta.bak")
            print()

        confirm = input("确认执行? [Y/n]: ").strip().lower()
        if confirm and confirm != "y":
            print("取消操作")
            return
        print()

    # Step 5: Execute
    print("第 5 步: 执行")
    print("-" * 40)

    results = []

    for agent_id in selected_agents:
        agent_name = AGENT_CONFIGS[agent_id]["name"]
        print(f"正在接管 {agent_name}...")

        # Take over agent config
        if agent_id == "nanobot":
            result = takeover_nanobot(proxy_url)
        elif agent_id == "openclaw":
            result = takeover_openclaw(proxy_url)
        else:
            result = {"success": False, "message": "Unknown agent"}

        if result["success"]:
            print(f"  ✓ {agent_name} 接管完成")
            print(f"    备份已保存到 .addta.bak")

            # Generate ADDTA config
            addta_result = generate_addta_config(agent_id, result["info"], port)
            if addta_result["success"]:
                save_addta_config(addta_result["config"])
                print(f"  ✓ ADDTA 配置已生成")
                print(f"    model: {addta_result['info']['model']}")
                print(
                    f"    api_key: {addta_result['config']['model_list'][0]['litellm_params']['api_key']}"
                )
            else:
                print(f"  ✗ ADDTA 配置生成失败: {addta_result['message']}")

            results.append(result)
        else:
            print(f"  ✗ {agent_name} 接管失败: {result['message']}")

    print()
    print("=" * 60)
    print("配置完成!")
    print("=" * 60)
    print()
    print("下一步:")
    print("  1. addta start")

    if selected_agents:
        for agent_id in selected_agents:
            agent_name = AGENT_CONFIGS[agent_id]["name"]
            if agent_id == "nanobot":
                print(f"  2. nanobot run ./nanobot.yaml")
            elif agent_id == "openclaw":
                print(f"  2. openclaw gateway start")

    print()


def cmd_show() -> None:
    """Show current configuration."""
    print("=" * 60)
    print("                    ADDTA 当前配置")
    print("=" * 60)
    print()

    # Show ADDTA proxy config
    print("代理配置:")
    addta_config = load_addta_config()
    if addta_config:
        print(f"  配置文件: {get_addta_config_path()}")
        models = addta_config.get("model_list", [])
        if models:
            for m in models:
                print(f"  - model: {m.get('model_name')}")
                print(f"    litellm_model: {m.get('litellm_params', {}).get('model')}")
                print(f"    api_base: {m.get('litellm_params', {}).get('api_base')}")
                print(f"    api_key: {m.get('litellm_params', {}).get('api_key')}")
        else:
            print("  (未配置模型)")

        settings = addta_config.get("general_settings", {})
        print(f"  端口: {settings.get('port', 4000)}")
        print(f"  主机: {settings.get('host', '127.0.0.1')}")
    else:
        print("  (未配置)")

    print()

    # Show agent configs
    print("Agent 配置:")
    detected = detect_agents()
    if detected:
        for agent_id in detected:
            config = load_agent_config(agent_id)
            print_agent_info(agent_id, config)
    else:
        print("  (未检测到 Agent)")

    print()


def cmd_reset() -> None:
    """Reset ADDTA configuration."""
    confirm = input("确认重置 ADDTA 配置? [y/N]: ").strip().lower()
    if confirm != "y":
        print("取消操作")
        return

    if reset_addta_config():
        print("✓ ADDTA 配置已重置")
    else:
        print("✗ 重置失败")


def cmd_undo(agent_id: Optional[str] = None) -> None:
    """Undo agent configuration changes."""
    if agent_id is None:
        print("可用选项: nanobot, openclaw")
        return

    if agent_id not in AGENT_CONFIGS:
        print(f"未知 Agent: {agent_id}")
        return

    agent_name = AGENT_CONFIGS[agent_id]["name"]
    config_path = AGENT_CONFIGS[agent_id]["config_path"]
    backup_path = str(expand_path(config_path)) + ".addta.bak"

    if not os.path.exists(backup_path):
        print(f"未找到备份文件: {backup_path}")
        return

    confirm = input(f"确认从备份恢复 {agent_name}? [y/N]: ").strip().lower()
    if confirm != "y":
        print("取消操作")
        return

    if restore_agent_config(agent_id):
        print(f"✓ {agent_name} 已从备份恢复")
    else:
        print(f"✗ 恢复失败")


def register(subparsers) -> None:
    """Register config command to argparse."""
    p = subparsers.add_parser("config", help="Configure ADDTA and agents")
    p.add_argument("--show", action="store_true", help="Show current configuration")
    p.add_argument("--reset", action="store_true", help="Reset ADDTA configuration")
    p.add_argument(
        "--undo", metavar="AGENT", help="Undo agent changes (nanobot/openclaw)"
    )
    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    """Run config command."""
    if args.show:
        cmd_show()
    elif args.reset:
        cmd_reset()
    elif args.undo:
        cmd_undo(args.undo)
    else:
        # Run interactive wizard
        interactive_config()
