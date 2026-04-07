# 日志模块

ADDTA 使用统一的日志模块 `addta/logging` 管理所有日志。

## 目录结构

```
data/logs/
├── proxy/           # 进程日志 (LiteLLM Proxy)
│   └── YYYYMMDD.log
├── api/             # 进程日志 (API Server)
│   └── YYYYMMDD.log
├── requests/        # 业务日志 - 请求记录
│   └── YYYYMMDD.jsonl
├── access/          # 业务日志 - 访问控制决策
│   └── YYYYMMDD.jsonl
└── risk/            # 业务日志 - 风险分析结果
    └── YYYYMMDD.jsonl
```

## 日志类型

### 进程日志

记录 LiteLLM Proxy 和 API Server 的标准输出。

| 服务 | 文件 | 用途 |
|------|------|------|
| proxy | `data/logs/proxy/YYYYMMDD.log` | LiteLLM Proxy 运行日志 |
| api | `data/logs/api/YYYYMMDD.log` | API Server 运行日志 |

### 业务日志

以 JSONL 格式存储，每行一条 JSON 记录。

| 类型 | 文件 | 内容 |
|------|------|------|
| requests | `requests/YYYYMMDD.jsonl` | 拦截的请求详情 |
| access | `access/YYYYMMDD.jsonl` | 访问控制决策 (allowed/blocked) |
| risk | `risk/YYYYMMDD.jsonl` | 风险分析结果 |

## 使用方式

### Python API

```python
from addta.logging import process_logger, business_logger

# 进程日志
log_file = process_logger.get_log_file("proxy")
process_logger.clear_log("proxy")

# 业务日志
business_logger.write("requests", {"message": "hello"})
result = business_logger.read("requests", limit=20, offset=0)
business_logger.clear("requests")
business_logger.clear_all()
```

### CLI 命令

```bash
# 查看日志文件
addta logs files

# 查看业务日志
addta logs show requests --limit 10
addta logs show access
addta logs show risk

# 清除日志
addta logs clear all
addta logs clear proxy
addta logs clear requests
```

### REST API

```bash
# 获取业务日志
curl "http://127.0.0.1:8000/api/logs?type=requests&limit=20&offset=0"
```

## 模块接口

### ProcessLogger

```python
class ProcessLogger:
    def get_log_file(self, service: str) -> Path
    def get_log_fd(self, service: str) -> IO
    def clear_log(self, service: str) -> Dict[str, Any]
    def read_log(self, service: str, lines: int = 100) -> str
```

### BusinessLogger

```python
class BusinessLogger:
    LOG_TYPES = ["requests", "access", "risk"]

    def get_log_file(self, log_type: str) -> Path
    def write(self, log_type: str, record: Dict[str, Any])
    def read(self, log_type: str, limit: int = 20, offset: int = 0) -> Dict
    def clear(self, log_type: str) -> Dict[str, Any]
    def clear_all(self) -> Dict[str, Any]
    def get_log_files(self, log_type: str) -> List[str]
```

## 记录格式

### requests 日志

```json
{
  "timestamp": "2026-03-27T10:00:00",
  "event": "request",
  "model": "gpt-4",
  "messages": [...],
  "risk_result": {...}
}
```

### access 日志

```json
{
  "timestamp": "2026-03-27T10:00:00",
  "event": "access",
  "decision": "allowed",
  "reason": "",
  "model": "gpt-4"
}
```

### risk 日志

```json
{
  "timestamp": "2026-03-27T10:00:00",
  "event": "risk_analysis",
  "messages": [...],
  "risk_state": "green",
  "risk_score": 0.15,
  "risk_details": {...}
}
```
