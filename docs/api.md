# ADDTA API

## 概述

`addta start` 会同时启动 Web 后端服务，提供 REST API、SSE 事件流和前端 Dashboard。

## 前端

API 服务器同时服务前端 Dashboard：
- **构建后访问**: http://localhost:8000/
- 前端静态文件从 `dashboard/dist/` 目录提供

## 启动

```bash
# Web 后端默认端口 8000
addta start

# 指定 Web 端口
addta start --api-port 8000
```

## 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 |
| GET | `/api/status` | 系统状态 |
| GET | `/api/trust` | 获取信任态 |
| POST | `/api/trust?state=green|yellow|red&reason=...` | 设置信任态 |
| GET | `/api/logs?type=requests|access|risk&limit=20&offset=0` | 查询日志 |
| GET | `/api/events` | SSE 事件流 |

## 接口返回值

### GET /health

健康检查接口。

**响应**:
```json
{
    "status": "ok"
}
```

### GET /api/status

获取系统状态。

**响应**:
```json
{
    "proxy": {
        "status": "running",
        "pid": 12345,
        "config": "/path/to/config.yaml"
    },
    "url": "http://127.0.0.1:4000",
    "trust_state": "green",
    "risk_brain": {
        "sample_count": 100
    }
}
```

**proxy.status**: `running` | `stopped` | `unavailable`

### GET /api/trust

获取当前信任态。

**响应**:
```json
{
    "trust_state": "green"
}
```

**trust_state**: `green` | `yellow` | `red`

### POST /api/trust

设置信任态。

**参数**:
- `state`: 必填，`green` | `yellow` | `red`
- `reason`: 可选，说明原因

**响应**:
```json
{
    "status": "success",
    "trust_state": "green"
}
```

**错误**:
- 400: Invalid state
- 500: Access controller not available

### GET /api/logs

查询日志。

**参数**:
- `type`: 必填，`requests` | `access` | `risk`
- `limit`: 可选，默认 20，最大 100
- `offset`: 可选，默认 0

**响应**:
```json
{
    "type": "access",
    "entries": [
        {
            "timestamp": "2026-03-26T10:30:00.234567",
            "event": "access",
            "decision": "allow",
            "reason": "trusted_request",
            "model": "gpt-4"
        }
    ],
    "total": 100,
    "limit": 20,
    "offset": 0
}
```

### GET /api/events

SSE 事件流，保持长连接接收实时事件。

**事件格式**:
```json
{
    "type": "log_update",
    "log_type": "access"
}
```

```json
{
    "type": "ping",
    "timestamp": ""
}
```

**事件类型**:
- `log_update` - 日志文件有新记录
- `ping` - 保活心跳 (每30秒)

## 日志查询

```bash
# 获取最近20条 access 日志
curl "http://localhost:8000/api/logs?type=access&limit=20"

# 分页查询
curl "http://localhost:8000/api/logs?type=access&limit=10&offset=10"
```

### 日志文件格式

日志存储在 `data/logs/{type}/YYYYMMDD.jsonl`，每行一条 JSON 记录。

#### requests 日志
```json
{
    "timestamp": "2026-03-26T10:30:00.123456",
    "event": "request",
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello"}],
    "risk_result": {
        "score": 0.1,
        "trust_state": "green",
        "details": {...}
    }
}
```

#### access 日志
```json
{
    "timestamp": "2026-03-26T10:30:00.234567",
    "event": "access",
    "decision": "allow",
    "reason": "trusted_request",
    "model": "gpt-4"
}
```

#### risk 日志
```json
{
    "timestamp": "2026-03-26T10:30:00.345678",
    "event": "risk_analysis",
    "messages": [{"role": "user", "content": "Hello"}],
    "risk_state": "green",
    "risk_score": 0.1,
    "risk_details": {
        "keyword_score": 0.0,
        "embedding_score": 0.1,
        "final_score": 0.1
    }
}
```
