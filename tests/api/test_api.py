"""
Web API 测试
"""

import pytest
from fastapi.testclient import TestClient

from addta.api import app


@pytest.fixture
def client():
    """提供 FastAPI 测试客户端"""
    return TestClient(app)


class TestHealthCheck:
    """健康检查端点测试"""

    def test_health_returns_ok(self, client):
        """验证健康检查返回 ok 状态"""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestAPIStatus:
    """系统状态端点测试"""

    def test_status_returns_json(self, client):
        """验证状态端点返回 JSON"""
        response = client.get("/api/status")
        assert response.status_code == 200
        data = response.json()
        assert "proxy" in data
        assert "trust_state" in data
        assert "risk_brain" in data


class TestAPITrust:
    """信任态 API 测试"""

    def test_trust_get_returns_state(self, client):
        """验证获取信任态返回状态"""
        response = client.get("/api/trust")
        assert response.status_code == 200
        data = response.json()
        assert "trust_state" in data
        assert data["trust_state"] in ["green", "yellow", "red"]

    def test_trust_set_valid_state(self, client):
        """验证设置有效信任态"""
        response = client.post("/api/trust?state=green&reason=test")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["trust_state"] == "green"

    def test_trust_set_invalid_state(self, client):
        """验证设置无效信任态返回错误"""
        response = client.post("/api/trust?state=invalid")
        assert response.status_code == 400

    def test_trust_set_yellow(self, client):
        """验证设置 yellow 信任态"""
        response = client.post("/api/trust?state=yellow")
        assert response.status_code == 200

    def test_trust_set_red(self, client):
        """验证设置 red 信任态"""
        response = client.post("/api/trust?state=red")
        assert response.status_code == 200


class TestAPILogs:
    """日志查询 API 测试"""

    def test_logs_requests_type(self, client):
        """验证查询 requests 类型日志"""
        response = client.get("/api/logs?type=requests")
        assert response.status_code == 200
        data = response.json()
        assert data["type"] == "requests"
        assert "entries" in data
        assert "total" in data

    def test_logs_access_type(self, client):
        """验证查询 access 类型日志"""
        response = client.get("/api/logs?type=access")
        assert response.status_code == 200
        data = response.json()
        assert data["type"] == "access"

    def test_logs_risk_type(self, client):
        """验证查询 risk 类型日志"""
        response = client.get("/api/logs?type=risk")
        assert response.status_code == 200
        data = response.json()
        assert data["type"] == "risk"

    def test_logs_with_limit(self, client):
        """验证日志 limit 参数"""
        response = client.get("/api/logs?type=access&limit=5")
        assert response.status_code == 200
        data = response.json()
        assert data["limit"] == 5

    def test_logs_with_offset(self, client):
        """验证日志 offset 参数"""
        response = client.get("/api/logs?type=access&offset=10")
        assert response.status_code == 200
        data = response.json()
        assert data["offset"] == 10

    def test_logs_invalid_type(self, client):
        """验证无效日志类型返回错误"""
        response = client.get("/api/logs?type=invalid")
        assert response.status_code == 422

    def test_logs_missing_type(self, client):
        """验证缺少 type 参数返回错误"""
        response = client.get("/api/logs")
        assert response.status_code == 422
