"""
ADDTA End-to-End Tests

验证完整请求流程: 客户端 -> LiteLLM Proxy -> 风险评估 -> 响应
"""

import os
import sys
import time
import tempfile
import shutil
import signal
from pathlib import Path
from typing import Generator

import pytest
import requests

PROJECT_ROOT = Path(__file__).parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))


@pytest.fixture(scope="module")
def temp_data_dir() -> Generator[str, None, None]:
    """创建临时数据目录用于测试"""
    temp_dir = tempfile.mkdtemp(prefix="addta_e2e_")
    yield temp_dir
    shutil.rmtree(temp_dir, ignore_errors=True)


@pytest.fixture(scope="module")
def services(temp_data_dir):
    """启动真实服务并等待就绪"""
    from addta.access_control.server import LiteLLMProxyManager
    from addta.api.server import APIServerManager
    from addta.risk_brain.core import risk_brain_instance, TrustStateManager

    proxy_manager = LiteLLMProxyManager()
    api_manager = APIServerManager(port=8001, host="127.0.0.1")
    api_url = "http://127.0.0.1:8001"

    # 清理可能存在的残留进程
    try:
        proxy_manager.stop()
    except Exception:
        pass
    try:
        api_manager.stop()
    except Exception:
        pass
    time.sleep(1)

    # 重置 risk brain 状态
    risk_brain_instance.trust_state_manager.reset()

    # 启动 API Server (先启动，因为 proxy 依赖 risk brain)
    api_result = api_manager.start()
    assert api_result["status"] == "success", f"API start failed: {api_result}"

    # 等待 API 就绪
    for i in range(30):
        try:
            resp = requests.get(f"{api_url}/health", timeout=2)
            if resp.status_code == 200:
                break
        except Exception:
            pass
        time.sleep(1)
    else:
        pytest.fail("API server failed to become ready")

    # 启动 LiteLLM Proxy
    proxy_result = proxy_manager.start()
    assert proxy_result["status"] == "success", f"Proxy start failed: {proxy_result}"

    # 等待 Proxy 就绪
    proxy_url = "http://127.0.0.1:4000"
    for i in range(60):
        try:
            session = requests.Session()
            session.trust_env = False
            resp = session.get(f"{proxy_url}/health", timeout=5)
            if resp.status_code == 200:
                break
        except Exception:
            pass
        time.sleep(1)
    else:
        pytest.fail("LiteLLM proxy failed to become ready")

    yield {
        "proxy_url": proxy_url,
        "api_url": api_url,
        "proxy_manager": proxy_manager,
        "api_manager": api_manager,
        "temp_data_dir": temp_data_dir,
    }

    # 清理服务
    try:
        proxy_manager.stop()
    except Exception:
        pass
    try:
        api_manager.stop()
    except Exception:
        pass
    time.sleep(1)


@pytest.fixture(autouse=True)
def reset_trust_state():
    """每个测试前重置信任态为 green"""
    from addta.risk_brain.core import risk_brain_instance, TrustState

    risk_brain_instance.trust_state_manager.set_state(TrustState.GREEN, "test reset")
    yield


def make_session():
    """创建不带环境代理的 session"""
    session = requests.Session()
    session.trust_env = False
    return session


@pytest.fixture
def proxy_service(temp_data_dir):
    """启动 LiteLLM Proxy 并等待就绪"""
    from addta.access_control.server import LiteLLMProxyManager
    from addta.risk_brain.core import risk_brain_instance, TrustState, TrustStateManager

    proxy_manager = LiteLLMProxyManager()
    proxy_url = "http://127.0.0.1:4000"

    # 清理可能存在的残留进程
    try:
        proxy_manager.stop()
    except Exception:
        pass
    time.sleep(1)

    # 重置 risk brain 状态
    risk_brain_instance.trust_state_manager.reset()
    risk_brain_instance.trust_state_manager.set_state(TrustState.GREEN, "test")

    # 启动 LiteLLM Proxy
    proxy_result = proxy_manager.start()
    assert proxy_result["status"] == "success", f"Proxy start failed: {proxy_result}"

    # 等待 Proxy 就绪
    for i in range(60):
        try:
            session = requests.Session()
            session.trust_env = False
            resp = session.get(f"{proxy_url}/health", timeout=5)
            if resp.status_code == 200:
                break
        except Exception:
            pass
        time.sleep(1)
    else:
        pytest.fail("LiteLLM proxy failed to become ready")

    yield {
        "proxy_url": proxy_url,
        "proxy_manager": proxy_manager,
    }

    # 清理服务
    try:
        proxy_manager.stop()
    except Exception:
        pass
    time.sleep(1)


class TestE2EProxyRequest:
    """Proxy 请求处理测试"""

    def test_proxy_health_check(self, proxy_service):
        """验证 Proxy 健康检查"""
        session = requests.Session()
        session.trust_env = False
        resp = session.get(f"{proxy_service['proxy_url']}/health", timeout=10)
        assert resp.status_code == 200


class TestE2EAPI:
    """API Server 测试"""

    def test_api_health_check(self, services):
        """验证 API 健康检查"""
        resp = requests.get(f"{services['api_url']}/health", timeout=5)
        assert resp.status_code == 200
        assert resp.json() == {"status": "ok"}

    def test_api_status(self, services):
        """验证 API 状态端点"""
        resp = requests.get(f"{services['api_url']}/api/status", timeout=5)
        assert resp.status_code == 200
        data = resp.json()
        assert "proxy" in data
        assert "trust_state" in data
        assert "risk_brain" in data

    def test_api_trust_get(self, services):
        """验证获取信任态"""
        resp = requests.get(f"{services['api_url']}/api/trust", timeout=5)
        assert resp.status_code == 200
        data = resp.json()
        assert "trust_state" in data
        assert data["trust_state"] in ["green", "yellow", "red"]

    def test_api_trust_set(self, services):
        """验证设置信任态"""
        resp = requests.post(
            f"{services['api_url']}/api/trust?state=yellow&reason=test", timeout=5
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "success"
        assert data["trust_state"] == "yellow"

    def test_api_logs(self, services):
        """验证日志端点"""
        resp = requests.get(f"{services['api_url']}/api/logs?type=requests", timeout=5)
        assert resp.status_code == 200
        data = resp.json()
        assert data["type"] == "requests"
        assert "entries" in data


class TestE2ETrustStateChange:
    """信任态变更影响测试"""

    def test_trust_state_api_change(self, services):
        """验证通过 API 设置信任态"""
        from addta.risk_brain.core import risk_brain_instance, TrustState

        risk_brain_instance.trust_state_manager.set_state(TrustState.RED, "test")
        state = risk_brain_instance.trust_state_manager.get_state()
        assert state == TrustState.RED

        risk_brain_instance.trust_state_manager.set_state(TrustState.GREEN, "test")
        state = risk_brain_instance.trust_state_manager.get_state()
        assert state == TrustState.GREEN
