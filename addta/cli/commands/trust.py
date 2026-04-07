from argparse import Namespace

from addta.access_control import access_controller_instance


def register(subparsers) -> None:
    p = subparsers.add_parser("trust", help="Manage trust state")
    sub = p.add_subparsers(dest="trust_action", required=True)

    get = sub.add_parser("get", help="Get current trust state")

    set_cmd = sub.add_parser("set", help="Set trust state")
    set_cmd.add_argument(
        "state", choices=["green", "yellow", "red"], help="Trust state"
    )
    set_cmd.add_argument("--reason", default="", help="Reason for state change")

    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    try:
        if args.trust_action == "get":
            state = access_controller_instance.get_trust_state()
            print(f"Current trust state: {state.upper()}")

        elif args.trust_action == "set":
            success = access_controller_instance.set_trust_state(
                args.state, args.reason
            )
            if success:
                print(f"Trust state set to {args.state.upper()}")
            else:
                print(f"Failed to set trust state to {args.state.upper()}")
    except Exception as e:
        print(f"Error: {e}")
