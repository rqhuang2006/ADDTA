import pytest
import tempfile
import os
from addta.access_control import AccessController, RequestLogger
from addta.risk_brain import TrustState


def get_timestamp():
    from datetime import datetime

    return datetime.now().isoformat()


class TestAccessController:
    def test_initialization(self):
        controller = AccessController()
        assert controller is not None

    def test_get_trust_state(self):
        controller = AccessController()
        state = controller.get_trust_state()
        assert state in [TrustState.GREEN, TrustState.YELLOW, TrustState.RED]

    def test_get_logger(self):
        controller = AccessController()
        logger = controller.get_logger()
        assert isinstance(logger, RequestLogger)

    def test_get_log_dir(self):
        controller = AccessController()
        log_dir = controller.get_log_dir()
        assert log_dir is not None
        from pathlib import Path

        assert isinstance(log_dir, (str, Path))


class TestRequestLogger:
    def test_initialization(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)
            assert logger.log_dir == tmpdir

    def test_initialization_default_dir(self):
        logger = RequestLogger()
        assert str(logger.log_dir).endswith("data/logs")

    def test_get_timestamp(self):
        timestamp = get_timestamp()
        assert isinstance(timestamp, str)
        assert "T" in timestamp

    def test_get_log_files(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)
            files = logger.get_log_files()

            assert "requests" in files
            assert "access" in files
            assert "risk" in files

    def test_log_request(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            request_info = {
                "prompt": "test prompt",
                "model": "gpt-4o",
                "user": "test_user",
                "timestamp": get_timestamp(),
            }

            logger.log_request(request_info)

            files = logger.get_log_files()
            assert len(files["requests"]) == 1
            assert os.path.exists(files["requests"][0])

    def test_log_access_allowed(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            request_info = {
                "prompt": "test",
                "model": "gpt-4o",
                "user": "test_user",
            }

            logger.log_access(request_info, "allowed", "Test reason")

            files = logger.get_log_files()
            assert len(files["access"]) == 1

    def test_log_access_blocked(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            request_info = {
                "prompt": "test",
                "model": "gpt-4o",
                "user": "test_user",
            }

            logger.log_access(request_info, "blocked", "Risk detected")

            files = logger.get_log_files()
            assert len(files["access"]) == 1

    def test_log_risk(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            request_info = {
                "prompt": "test prompt",
                "model": "gpt-4o",
                "user": "test_user",
            }

            risk_result = {
                "trust_state": "green",
                "score": 0.1,
                "details": {"vector_score": 0.05},
            }

            logger.log_risk(request_info, risk_result)

            files = logger.get_log_files()
            assert len(files["risk"]) == 1

    def test_clear_log(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            logger.log_request({"prompt": "test 1", "model": "gpt-4o", "user": "test"})
            logger.log_request({"prompt": "test 2", "model": "gpt-4o", "user": "test"})

            files = logger.get_log_files()
            assert len(files["requests"]) == 1

            result = logger.clear_log("requests")
            assert result["status"] == "success"

            files_after = logger.get_log_files()
            assert files_after["requests"] == []

    def test_clear_all_logs(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)

            logger.log_request({"prompt": "test", "model": "gpt-4o", "user": "test"})
            logger.log_access({"model": "gpt-4o"}, "allowed", "")
            logger.log_risk({"prompt": "test"}, {"trust_state": "green"})

            result = logger.clear_all_logs()
            assert result["requests"]["status"] == "success"
            assert result["access"]["status"] == "success"
            assert result["risk"]["status"] == "success"

    def test_write_log_failure(self, monkeypatch):
        def mock_open_failure(*args, **kwargs):
            raise IOError("Simulated write failure")

        monkeypatch.setattr("builtins.open", mock_open_failure)

        with tempfile.TemporaryDirectory() as tmpdir:
            logger = RequestLogger(log_dir=tmpdir)
            logger.log_request({"prompt": "test", "model": "gpt-4o", "user": "test"})


class TestAccessControllerRequestInfo:
    def test_collect_request_info_basic(self):
        controller = AccessController()

        data = {
            "model": "gpt-4o",
            "messages": [
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello!"},
            ],
        }

        request_info = controller._collect_request_info(data)

        assert len(request_info["messages"]) == 2
        assert "timestamp" in request_info

    def test_collect_request_info_multiturn(self):
        controller = AccessController()

        data = {
            "model": "gpt-4o",
            "messages": [
                {"role": "user", "content": "Hello!"},
                {"role": "assistant", "content": "Hi there!"},
                {"role": "user", "content": "How are you?"},
            ],
        }

        request_info = controller._collect_request_info(data)

        assert len(request_info["messages"]) == 3
        assert request_info["messages"][0]["role"] == "user"
        assert request_info["messages"][1]["role"] == "assistant"

    def test_collect_request_info_with_tools(self):
        controller = AccessController()

        data = {
            "model": "gpt-4o",
            "messages": [
                {"role": "user", "content": "Write a file"},
                {
                    "role": "assistant",
                    "content": "I'll write the file.",
                    "tool_calls": [
                        {
                            "id": "call_1",
                            "type": "function",
                            "function": {
                                "name": "write_file",
                                "arguments": '{"path": "test.txt"}',
                            },
                        }
                    ],
                },
                {"role": "tool", "tool_call_id": "call_1", "content": "Done"},
            ],
        }

        request_info = controller._collect_request_info(data)

        assert len(request_info["messages"]) == 3


class TestAccessControllerAsyncHook:
    def test_async_pre_call_hook_with_risk_brain(self):
        controller = AccessController()

        class MockRiskBrain:
            def get_trust_state(self):
                return "green"

            def score(self, request_info):
                return {"trust_state": "green", "score": 0.0, "details": {}}

        controller._risk_brain_module = MockRiskBrain()

        import asyncio

        async def test():
            data = {
                "model": "gpt-4o",
                "messages": [{"role": "user", "content": "Hello"}],
            }
            result = await controller.async_pre_call_hook(
                user_api_key_dict=None,
                cache=None,
                data=data,
                call_type="chat_completion",
            )
            return result

        result = asyncio.run(test())
        assert result["model"] == "gpt-4o"

    def test_get_last_risk_result(self):
        controller = AccessController()

        class MockRiskBrain:
            def get_trust_state(self):
                return "green"

            def score(self, request_info):
                return {"trust_state": "green", "score": 0.1, "details": {"test": True}}

        controller._risk_brain_module = MockRiskBrain()

        import asyncio

        async def test():
            data = {
                "model": "gpt-4o",
                "messages": [{"role": "user", "content": "Test"}],
            }
            await controller.async_pre_call_hook(
                user_api_key_dict=None,
                cache=None,
                data=data,
                call_type="chat_completion",
            )

        asyncio.run(test())

        last_result = controller.get_last_risk_result()
        assert last_result is not None
        assert last_result["score"] == 0.1
