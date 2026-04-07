from argparse import Namespace
from pathlib import Path
from addta.access_control import start_proxy, access_controller_instance
from addta.api import start_api_server


def register(subparsers) -> None:
    p = subparsers.add_parser("start", help="Start the ADDTA proxy server")
    p.add_argument("--verbose", action="store_true", help="Enable debug output")
    p.add_argument("--api-port", type=int, default=8000, help="API server port")
    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    print("Initializing Risk Brain...")
    print(f"Trust State: {access_controller_instance.get_trust_state()}")

    try:
        result = start_proxy(verbose=args.verbose)
    except Exception as e:
        print(f"\nError starting proxy: {e}")
        return

    print(result)

    if result.get("status") == "success":
        print(f"\n{result.get('message')}")
        print(f"PID: {result.get('pid')}")
    else:
        print(f"\nFailed to start proxy: {result.get('message')}")
        if "error" in result:
            print(result["error"])
        return

    print("\nStarting API server...")
    try:
        api_result = start_api_server(port=args.api_port)
    except Exception as e:
        print(f"\nError starting API server: {e}")
        return

    print(api_result)

    if api_result.get("status") == "success":
        print(f"\n{api_result.get('message')}")
        print(f"API PID: {api_result.get('pid')}")

    project_root = Path(__file__).parent.parent.parent.parent
    dashboard_dist = project_root / "dashboard" / "dist"
    if dashboard_dist.exists():
        print(f"\nDashboard available at http://127.0.0.1:{args.api_port}/")
    else:
        print(f"\nDashboard not built. To enable:")
        print(f"cd dashboard && npm install && npm run build")
        print(f"Then access at http://127.0.0.1:{args.api_port}/")
