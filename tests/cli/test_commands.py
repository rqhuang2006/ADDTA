import pytest
import argparse
from io import StringIO
import sys


class TestCLIMain:
    def test_cli_import(self):
        from addta.cli.main import cli

        assert callable(cli)

    def test_cli_requires_command(self):
        from addta.cli.main import cli

        old_argv = sys.argv
        sys.argv = ["addta"]
        try:
            with pytest.raises(SystemExit):
                cli()
        finally:
            sys.argv = old_argv

    def test_cli_help(self):
        from addta.cli.main import cli

        old_argv = sys.argv
        sys.argv = ["addta", "--help"]
        try:
            with pytest.raises(SystemExit) as exc_info:
                cli()
            assert exc_info.value.code == 0
        finally:
            sys.argv = old_argv


class TestCLISubcommands:
    def test_start_subcommand_exists(self):
        from addta.cli.commands import start

        assert hasattr(start, "register")

    def test_stop_subcommand_exists(self):
        from addta.cli.commands import stop

        assert hasattr(stop, "register")

    def test_restart_subcommand_exists(self):
        from addta.cli.commands import restart

        assert hasattr(restart, "register")

    def test_status_subcommand_exists(self):
        from addta.cli.commands import status

        assert hasattr(status, "register")

    def test_trust_subcommand_exists(self):
        from addta.cli.commands import trust

        assert hasattr(trust, "register")

    def test_risk_subcommand_exists(self):
        from addta.cli.commands import risk

        assert hasattr(risk, "register")

    def test_logs_subcommand_exists(self):
        from addta.cli.commands import logs

        assert hasattr(logs, "register")


class TestCLIStartCommand:
    def test_start_register(self):
        from addta.cli.commands.start import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        assert parser.parse_args(["start"]).func is not None

    def test_start_default_args(self):
        from addta.cli.commands.start import register, run

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["start"])
        assert args.verbose is False


class TestCLIStopCommand:
    def test_stop_register(self):
        from addta.cli.commands.stop import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        assert parser.parse_args(["stop"]).func is not None


class TestCLIRestartCommand:
    def test_restart_register(self):
        from addta.cli.commands.restart import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        assert parser.parse_args(["restart"]).func is not None


class TestCLIStatusCommand:
    def test_status_register(self):
        from addta.cli.commands.status import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        args = parser.parse_args(["status"])
        assert args.json is False


class TestCLITrustCommand:
    def test_trust_register(self):
        from addta.cli.commands.trust import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        assert parser.parse_args(["trust", "get"]).func is not None
        assert parser.parse_args(["trust", "set", "green"]).func is not None

    def test_trust_set_requires_state(self):
        from addta.cli.commands.trust import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["trust", "set", "green"])
        assert args.state == "green"
        assert args.reason == ""


class TestCLIRiskCommand:
    def test_risk_register(self):
        from addta.cli.commands.risk import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()

        register(subparsers)

        assert parser.parse_args(["risk", "samples"]).func is not None

    def test_risk_score_requires_prompt(self):
        from addta.cli.commands.risk import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["risk", "score", "test prompt"])
        assert args.prompt == "test prompt"
        assert args.json is False

    def test_risk_add_requires_id_and_text(self):
        from addta.cli.commands.risk import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(
            ["risk", "add", "--id", "test-1", "--text", "test text"]
        )
        assert args.id == "test-1"
        assert args.text == "test text"
        assert args.category == ""


class TestCLILogsCommand:
    def test_logs_register(self):
        from addta.cli.commands.logs import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        assert parser.parse_args(["logs", "files"]).func is not None
        assert parser.parse_args(["logs", "show", "requests"]).func is not None

    def test_logs_show_requires_type(self):
        from addta.cli.commands.logs import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["logs", "show", "access"])
        assert args.type == "access"
        assert args.limit == 20
        assert args.json is False


class TestCLIConfigCommand:
    def test_config_register(self):
        from addta.cli.commands.config import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        assert parser.parse_args(["config"]).func is not None
        assert parser.parse_args(["config", "--show"]).func is not None
        assert parser.parse_args(["config", "--reset"]).func is not None
        assert parser.parse_args(["config", "--undo", "nanobot"]).func is not None
        assert parser.parse_args(["config", "--undo", "openclaw"]).func is not None

    def test_config_undo_requires_agent(self):
        from addta.cli.commands.config import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["config", "--undo", "nanobot"])
        assert args.undo == "nanobot"

    def test_config_show_flag(self):
        from addta.cli.commands.config import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["config", "--show"])
        assert args.show is True

    def test_config_reset_flag(self):
        from addta.cli.commands.config import register

        parser = argparse.ArgumentParser()
        subparsers = parser.add_subparsers()
        register(subparsers)

        args = parser.parse_args(["config", "--reset"])
        assert args.reset is True
