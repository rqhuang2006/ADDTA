from argparse import Namespace

from addta.access_control import restart_proxy
from addta.api import restart_api_server


def register(subparsers) -> None:
    p = subparsers.add_parser("restart", help="Restart the ADDTA proxy server")
    p.add_argument("--api-port", type=int, default=8000, help="API server port")
    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    print("Restarting API server...")
    try:
        api_result = restart_api_server()
    except Exception as e:
        print(f"Error restarting API server: {e}")
    print(api_result)

    print("\nRestarting Proxy server...")
    try:
        result = restart_proxy()
    except Exception as e:
        print(f"\nError restarting proxy: {e}")
        return

    print(result)

    if result.get("status") == "success":
        print(f"\nProxy restarted at {result.get('message')}")
    else:
        print(f"\nFailed to restart proxy: {result.get('message')}")
