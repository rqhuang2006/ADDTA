from argparse import Namespace

from addta.access_control import stop_proxy
from addta.api import stop_api_server


def register(subparsers) -> None:
    p = subparsers.add_parser("stop", help="Stop the ADDTA proxy server")
    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    print("Stopping API server...")
    try:
        api_result = stop_api_server()
    except Exception as e:
        print(f"Error stopping API server: {e}")
    print(api_result)

    print("\nStopping Proxy server...")
    try:
        result = stop_proxy()
    except Exception as e:
        print(f"Error stopping proxy: {e}")
        return
    print(result)
