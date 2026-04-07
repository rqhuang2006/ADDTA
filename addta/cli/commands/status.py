import json
from argparse import Namespace

from addta.access_control import proxy_status, get_proxy_url, access_controller_instance
from addta.risk_brain import risk_brain_instance
from addta.api import api_server_status, get_api_url


def register(subparsers) -> None:
    p = subparsers.add_parser("status", help="Show ADDTA system status")
    p.add_argument("--json", action="store_true", help="Output as JSON")
    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    try:
        status = proxy_status()
        proxy_url = get_proxy_url()
        trust_state = access_controller_instance.get_trust_state()

        api_status = api_server_status()
        api_url = get_api_url()

        info = {
            "proxy": status,
            "url": proxy_url,
            "trust_state": trust_state,
            "api": api_status,
            "api_url": api_url,
        }

        if args.json:
            print(json.dumps(info, indent=2))
        else:
            print("=" * 50)
            print("ADDTA System Status")
            print("=" * 50)
            print(f"Proxy : {status.get('status', 'unknown')}")
            if status.get("pid"):
                print(f"PID   : {status['pid']}")
            print(f"URL   : {proxy_url}")
            print(f"API   : {api_status.get('status', 'unknown')}")
            if api_status.get("pid"):
                print(f"APIPID: {api_status['pid']}")
            print(f"AURL  : {api_url}")
            print(f"Trust : {trust_state.upper()}")
            print("=" * 50)
    except Exception as e:
        print(f"Error getting status: {e}")
