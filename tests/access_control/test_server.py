import pytest
from addta.access_control.server import LiteLLMProxyManager, proxy_status, get_proxy_url


class TestLiteLLMProxyManager:
    def test_initialization(self):
        manager = LiteLLMProxyManager()
        assert manager is not None
        assert manager.process is None

    def test_initialization_with_config_path(self):
        manager = LiteLLMProxyManager(config_path="/tmp/test_config.yaml")
        assert manager.config_path == "/tmp/test_config.yaml"

    def test_get_url(self):
        manager = LiteLLMProxyManager()
        assert manager.get_url() == "http://127.0.0.1:4000"

    def test_is_running_false_when_not_started(self):
        manager = LiteLLMProxyManager()
        assert manager.is_running() is False

    def test_status_when_not_running(self):
        manager = LiteLLMProxyManager()
        status = manager.status()
        assert status["status"] == "stopped"

    def test_set_output_callback(self):
        manager = LiteLLMProxyManager()
        output_lines = []

        def output_callback(line):
            output_lines.append(line)

        manager.set_output_callback(output_callback)
        assert manager._output_callback is not None

    def test_set_error_callback(self):
        manager = LiteLLMProxyManager()
        error_lines = []

        def error_callback(error):
            error_lines.append(error)

        manager.set_error_callback(error_callback)
        assert manager._error_callback is not None

    def test_start_missing_config(self):
        manager = LiteLLMProxyManager(config_path="/nonexistent/config.yaml")
        result = manager.start()

        assert result["status"] == "error"
        assert "not found" in result["message"].lower()


class TestServerModuleFunctions:
    def test_get_proxy_url(self):
        url = get_proxy_url()
        assert url == "http://127.0.0.1:4000"

    def test_proxy_status(self):
        status = proxy_status()
        assert "status" in status


class TestLiteLLMProxyManagerConfigure:
    def test_configure_adds_model(self):
        import tempfile

        with tempfile.NamedTemporaryFile(suffix=".yaml", delete=False) as f:
            temp_config = f.name

        try:
            manager = LiteLLMProxyManager(config_path=temp_config)
            result = manager.configure(
                model="gpt-4o",
                base_url="https://api.openai.com/v1",
                api_key="sk-test-key",
            )

            assert result["status"] == "success"
            config = manager.get_config()
            assert len(config["model_list"]) == 1
            assert config["model_list"][0]["model_name"] == "gpt-4o"
        finally:
            import os

            os.unlink(temp_config)

    def test_configure_updates_port_and_host(self):
        import tempfile

        with tempfile.NamedTemporaryFile(suffix=".yaml", delete=False) as f:
            temp_config = f.name

        try:
            manager = LiteLLMProxyManager(config_path=temp_config)
            manager.configure(port=5000, host="0.0.0.0")

            config = manager.get_config()
            assert config["general_settings"]["port"] == 5000
            assert config["general_settings"]["host"] == "0.0.0.0"

            assert manager.get_url() == "http://0.0.0.0:5000"
        finally:
            import os

            os.unlink(temp_config)

    def test_configure_reads_existing_config(self):
        import tempfile
        import yaml

        with tempfile.NamedTemporaryFile(suffix=".yaml", delete=False, mode="w") as f:
            yaml.dump(
                {
                    "model_list": [{"model_name": "existing-model"}],
                    "general_settings": {"port": 3000},
                },
                f,
            )
            temp_config = f.name

        try:
            manager = LiteLLMProxyManager(config_path=temp_config)
            manager.configure(model="new-model")

            config = manager.get_config()
            assert len(config["model_list"]) == 2
            assert config["general_settings"]["port"] == 3000
        finally:
            import os

            os.unlink(temp_config)


class TestServerModuleFunctionsExports:
    def test_start_proxy_function_exists(self):
        from addta.access_control import start_proxy

        assert callable(start_proxy)

    def test_stop_proxy_function_exists(self):
        from addta.access_control import stop_proxy

        assert callable(stop_proxy)

    def test_restart_proxy_function_exists(self):
        from addta.access_control import restart_proxy

        assert callable(restart_proxy)

    def test_configure_proxy_function_exists(self):
        from addta.access_control import configure_proxy

        assert callable(configure_proxy)

    def test_get_proxy_config_function_exists(self):
        from addta.access_control import get_proxy_config

        assert callable(get_proxy_config)

    def test_start_proxy_returns_dict(self):
        from addta.access_control import start_proxy

        result = start_proxy()
        assert isinstance(result, dict)
        assert "status" in result

    def test_stop_proxy_returns_dict(self):
        from addta.access_control import stop_proxy

        result = stop_proxy()
        assert isinstance(result, dict)
        assert "status" in result

    def test_restart_proxy_returns_dict(self):
        from addta.access_control import restart_proxy

        result = restart_proxy()
        assert isinstance(result, dict)
        assert "status" in result

    def test_configure_proxy_returns_dict(self):
        from addta.access_control import configure_proxy

        result = configure_proxy()
        assert isinstance(result, dict)
        assert "status" in result

    def test_get_proxy_config_returns_dict(self):
        from addta.access_control import get_proxy_config

        result = get_proxy_config()
        assert isinstance(result, dict)


class TestLiteLLMProxyManagerPidFile:
    def test_get_pid_returns_none_when_no_file(self, tmp_path):
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        assert manager._get_pid() is None

    def test_save_and_get_pid(self, tmp_path):
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        manager._save_pid(12345)
        assert manager._get_pid() == 12345

    def test_clear_pid(self, tmp_path):
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        manager._save_pid(12345)
        assert manager.pid_file.exists()
        manager._clear_pid()
        assert not manager.pid_file.exists()

    def test_is_running_false_when_no_pid_file(self, tmp_path):
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        assert manager.is_running() is False

    def test_is_running_true_when_pid_file_and_process_exists(self, tmp_path):
        import subprocess
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        proc = subprocess.Popen(["sleep", "60"])
        manager._save_pid(proc.pid)
        try:
            assert manager.is_running() is True
        finally:
            proc.kill()
            proc.wait()

    def test_is_running_false_when_pid_file_but_process_dead(self, tmp_path):
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        manager._save_pid(99999)
        assert manager.is_running() is False
        assert not manager.pid_file.exists()

    def test_status_returns_pid_from_file(self, tmp_path):
        import subprocess
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        proc = subprocess.Popen(["sleep", "60"])
        manager._save_pid(proc.pid)
        try:
            status = manager.status()
            assert status["status"] == "running"
            assert status["pid"] == proc.pid
        finally:
            proc.kill()
            proc.wait()

    def test_stop_clears_pid_file(self, tmp_path):
        import subprocess
        from addta.access_control.server import LiteLLMProxyManager

        manager = LiteLLMProxyManager()
        manager.pid_file = tmp_path / "proxy.pid"
        proc = subprocess.Popen(["sleep", "60"])
        manager._save_pid(proc.pid)
        result = manager.stop()
        assert result["status"] == "success"
        assert not manager.pid_file.exists()
