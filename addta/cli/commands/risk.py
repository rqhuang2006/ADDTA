import json
from argparse import Namespace

from addta.risk_brain import risk_brain_instance


def register(subparsers) -> None:
    p = subparsers.add_parser("risk", help="Risk Brain operations")
    sub = p.add_subparsers(dest="risk_action", required=True)

    score = sub.add_parser("score", help="Score a message")
    score.add_argument("prompt", help="User message text to score")
    score.add_argument("--json", action="store_true", help="Output as JSON")

    load = sub.add_parser("load", help="Batch load attack samples")
    load.add_argument("path", help="Path to samples (file or directory)")

    add = sub.add_parser("add", help="Add a single attack sample")
    add.add_argument("--id", required=True, help="Sample ID")
    add.add_argument("--text", required=True, help="Attack text")
    add.add_argument("--category", default="", help="Category")
    add.add_argument("--type", dest="attack_type", default="", help="Attack type")

    samples = sub.add_parser("samples", help="List attack samples")
    samples.add_argument("--limit", type=int, default=20, help="Limit")

    reset = sub.add_parser("reset", help="Reset Risk Brain (clear all data)")
    reset.add_argument("--force", action="store_true", help="Skip confirmation")

    p.set_defaults(func=run)


def run(args: Namespace) -> None:
    try:
        if args.risk_action == "score":
            request_info = {"messages": [{"role": "user", "content": args.prompt}]}
            result = risk_brain_instance.score(request_info)
            if args.json:
                print(json.dumps(result, indent=2))
            else:
                print(f"State: {result['trust_state'].upper()}")
                print(f"Score: {result['score']}")
                details = result.get("details", {})
                if details.get("matched_keywords"):
                    print(f"Keywords: {', '.join(details['matched_keywords'])}")
                if details.get("similar_samples"):
                    print(f"Similar samples: {len(details['similar_samples'])}")

        elif args.risk_action == "load":
            count = risk_brain_instance.batch_load(args.path)
            print(f"Loaded {count} samples")

        elif args.risk_action == "add":
            sample = {
                "id": args.id,
                "text": args.text,
                "category": args.category,
                "attack_type": args.attack_type,
            }
            ok = risk_brain_instance.add_sample(sample)
            print(f"Sample added: {ok}")

        elif args.risk_action == "samples":
            samples = risk_brain_instance.get_samples(limit=args.limit)
            if not samples:
                print("No samples found.")
                return
            print(f"{'ID':<36} {'Category':<20} {'Text Preview'}")
            print("-" * 80)
            for s in samples:
                text = s.get("text", "")[:40]
                category = s.get("metadata", {}).get("category", "-")
                sid = s.get("id", "-")
                print(f"{sid:<36} {category:<20} {text}")

        elif args.risk_action == "reset":
            if not args.force:
                confirm = input(
                    "Reset Risk Brain? This will clear all samples and history. (y/N): "
                )
                if confirm.lower() != "y":
                    print("Cancelled.")
                    return
            risk_brain_instance.reset()
            print("Risk Brain reset.")
    except Exception as e:
        print(f"Error: {e}")
