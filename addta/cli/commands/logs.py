import json
from argparse import Namespace
from pathlib import Path

from addta.logging import business_logger, process_logger


def register(subparsers) -> None:
    p = subparsers.add_parser("logs", help="View logs")
    sub = p.add_subparsers(dest="log_action", required=True)

    files = sub.add_parser("files", help="List log files")

    show = sub.add_parser("show", help="Show log entries")
    show.add_argument("type", choices=["requests", "access", "risk"], help="Log type")
    show.add_argument("--limit", type=int, default=20, help="Limit entries")
    show.add_argument("--json", action="store_true", help="Output as JSON")

    clear = sub.add_parser("clear", help="Clear logs")
    clear.add_argument(
        "type",
        nargs="?",
        choices=["requests", "access", "risk", "proxy", "api", "all"],
        help="Log type to clear (default: all)",
    )
    clear.add_argument("--force", action="store_true", help="Skip confirmation")

    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    try:
        if args.log_action == "files":
            log_dir = Path(__file__).parent.parent.parent / "data" / "logs"
            print(f"Log directory: {log_dir}")
            print()
            for log_type in ["proxy", "api", "requests", "access", "risk"]:
                log_type_dir = log_dir / log_type
                if log_type_dir.exists():
                    files = sorted(log_type_dir.glob("*"))
                    if files:
                        print(f"{log_type}:")
                        for f in files:
                            print(f"  {f}")
                    else:
                        print(f"{log_type}: (none)")
                else:
                    print(f"{log_type}: (none)")

        elif args.log_action == "clear":
            log_type = getattr(args, "type", None) or "all"

            if log_type == "all":
                if not getattr(args, "force", False):
                    confirm = input("Clear all logs? [y/N]: ").strip().lower()
                    if confirm != "y":
                        print("Cancelled.")
                        return
                result = business_logger.clear_all()
                for lt, res in result.items():
                    print(f"{lt}: {res['message']}")
                proxy_result = process_logger.clear_log("proxy")
                print(f"proxy: {proxy_result['message']}")
                api_result = process_logger.clear_log("api")
                print(f"api: {api_result['message']}")
            elif log_type == "proxy":
                result = process_logger.clear_log("proxy")
                print(result["message"])
            elif log_type == "api":
                result = process_logger.clear_log("api")
                print(result["message"])
            else:
                result = business_logger.clear(log_type)
                print(result["message"])

        elif args.log_action == "show":
            result = business_logger.read(args.type, limit=args.limit, offset=0)

            if result.get("error"):
                print(f"Error: {result['error']}")
                return

            entries = result.get("entries", [])
            if not entries:
                print(f"No entries in {args.type} log.")
                return

            if args.json:
                print(json.dumps(entries, indent=2, ensure_ascii=False))
            else:
                print(f"Showing {len(entries)} most recent {args.type} log entries:")
                print("-" * 60)
                for e in entries:
                    ts = e.get("timestamp", "")
                    print(f"[{ts}] {json.dumps(e, ensure_ascii=False)}")
    except Exception as e:
        print(f"Error: {e}")
