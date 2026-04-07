import argparse

from .commands import start, stop, status, trust, risk, logs, restart, config


def cli():
    parser = argparse.ArgumentParser(
        prog="addta",
        description="ADDTA CLI - Adversarial-Driven Dynamic Trust Architecture",
    )

    subparsers = parser.add_subparsers(dest="command", required=True)

    start.register(subparsers)
    stop.register(subparsers)
    restart.register(subparsers)
    status.register(subparsers)
    trust.register(subparsers)
    risk.register(subparsers)
    logs.register(subparsers)
    config.register(subparsers)

    args = parser.parse_args()

    if hasattr(args, "func"):
        args.func(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    cli()
