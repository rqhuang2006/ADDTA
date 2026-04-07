# Access Control Module API

## API Reference

### 运行控制

| 函数 | 说明 | 参数 |
|------|------|------|
| `start_proxy(verbose)` | 启动代理 | verbose |
| `stop_proxy()` | 停止代理 | - |
| `restart_proxy(verbose)` | 重启代理 | verbose |
| `proxy_status()` | 查询状态 | - |
| `get_proxy_url()` | 获取API地址 | - |

### 配置

| 函数 | 说明 | 参数 |
|------|------|------|
| `LiteLLMProxyManager.generate_config()` | 基于Agent配置生成完整LiteLLM配置 | agent_id, agent_info, port |
| `configure_proxy()` | 配置LLM后端 | model, base_url, api_key, port, host |
| `get_proxy_config()` | 获取当前配置 | - |

### 回调

| 函数 | 说明 | 参数 |
|------|------|------|
| `set_proxy_output_callback(cb)` | 设置输出回调 | callback(line) |
| `set_proxy_error_callback(cb)` | 设置错误回调 | callback(error) |

---

## Risk Brain 集成

访问控制模块与风险大脑(Risk Brain)深度集成，Risk Brain 作为信任态的**唯一决策中心**。

Risk Brain 自动集成到 AccessController，无需手动配置。

### 传递的请求信息

Risk Brain 接收的请求信息：

| 字段 | 类型 | 说明 |
|------|------|------|
| `messages` | List[dict] | 原始消息列表 |
| `timestamp` | str | ISO 格式时间戳 |

### Risk Brain 返回格式

回调应返回以下格式的字典：

```python
{
    "trust_state": "green" | "yellow" | "red",
    "score": 0.0-1.0,
    "details": {
        "vector_score": 0.0,
        "keyword_score": 0.0,
        "matched_keywords": ["keyword1", "keyword2"],
        "similar_samples": [...]
    }
}
```

### 风险评估结果

```python
from addta.access_control import access_controller_instance

# 获取最后一次风险评估结果
last_result = access_controller_instance.get_last_risk_result()
```

---

## 日志管理

访问控制模块通过统一的 `addta/logging` 模块管理日志。

> **注意**: 旧版 `RequestLogger` 已重构为委托 `BusinessLogger`，所有日志逻辑现由 `addta.logging` 统一管理。

### PID 文件

| 文件 | 说明 |
|------|------|
| `data/proxy.pid` | LiteLLM 代理进程 ID。请勿手动删除，否则 `proxy_status()` 和 `stop_proxy()` 将无法正常工作。若进程已不存在，下次调用会自动清理。 |

### 日志文件类型

| 文件类型 | 文件名格式 | 内容 |
|---------|-----------|------|
| 请求日志 | `requests/YYYYMMDD.jsonl` | 所有拦截的请求 |
| 访问日志 | `access/YYYYMMDD.jsonl` | 允许/阻断的访问决策 |
| 风险日志 | `risk/YYYYMMDD.jsonl` | Risk Brain 评估结果 |
| 代理日志 | `proxy/YYYYMMDD.log` | LiteLLM 代理输出 |

### 使用统一日志模块

```python
from addta.logging import process_logger, business_logger

# 进程日志
log_file = process_logger.get_log_file("proxy")

# 业务日志
files = business_logger.get_log_files("requests")
business_logger.clear("requests")
```

### 获取日志文件列表

```python
from addta.access_control import access_controller_instance

logger = access_controller_instance.get_logger()
files = logger.get_log_files()
print(files)
# {'requests': ['data/logs/requests/20260319.jsonl'], 'access': ['data/logs/access/20260319.jsonl'], 'risk': ['data/logs/risk/20260319.jsonl']}
```

### 日志格式

**请求日志 (requests/*.jsonl)**:
```json
{"timestamp": "2026-03-19T...", "event": "request", "model": "gpt-4o", "messages": [{"role": "user", "content": "..."}], "risk_result": {...}}
```

**访问日志 (access/*.jsonl)**:
```json
{"timestamp": "2026-03-19T...", "event": "access", "decision": "allowed", "reason": ""}
{"timestamp": "2026-03-19T...", "event": "access", "decision": "blocked", "reason": "Risk Brain: red"}
```

**风险日志 (risk/*.jsonl)**:
```json
{"timestamp": "2026-03-19T...", "event": "risk_analysis", "messages": [{"role": "user", "content": "..."}], "risk_state": "yellow", "risk_score": 0.45, ...}
```

### 自定义日志目录

```python
from addta.access_control import AccessController

controller = AccessController(log_dir="/path/to/custom/logs")
```

### 清除日志

```python
from addta.access_control import access_controller_instance

logger = access_controller_instance.get_logger()

# 清除指定类型日志
logger.clear_log("requests")  # 清除请求日志
logger.clear_log("access")    # 清除访问日志
logger.clear_log("risk")       # 清除风险日志

# 清除所有日志
result = logger.clear_all_logs()
# {'requests': {'status': 'success', 'message': '...'}, ...}

# 清除代理日志（需从 server 模块直接导入 proxy_manager 单例）
from addta.access_control.server import proxy_manager
proxy_manager.clear_proxy_log()
```

---

## 参数说明

### LiteLLMProxyManager.generate_config()

基于 Agent 配置文件生成完整的 LiteLLM 配置。

| 参数 | 类型 | 说明 |
|------|------|------|
| agent_id | str | Agent标识 (nanobot/openclaw) |
| agent_info | dict | 从Agent配置文件解析的信息 |
| port | int | 代理端口 (默认4000) |

返回完整的 LiteLLM 配置字典：

```python
from addta.access_control.server import LiteLLMProxyManager

manager = LiteLLMProxyManager()
agent_info = {"model": "gpt-4o", "api_base": "https://api.openai.com/v1", "api_key": "sk-xxx"}
config = manager.generate_config("nanobot", agent_info, 4000)
# {
#     "model_list": [{"model_name": "gpt-4o", "litellm_params": {...}}],
#     "litellm_settings": {"callbacks": ["server.proxy_callback"]},
#     "general_settings": {"port": 4000, "host": "127.0.0.1"}
# }
```

### configure_proxy()

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| model | str | "gpt-4o" | 模型名称 |
| base_url | str | "https://api.openai.com/v1" | API端点 |
| api_key | str | "os.environ/OPENAI_API_KEY" | API密钥(支持os.environ/) |
| port | int | None | 代理端口 |
| host | str | None | 代理地址 |

### start_proxy()

| 参数 | 类型 | 说明 |
|------|------|------|
| verbose | bool | 是否启用debug输出 |

---

## 客户端调用

```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-1234",
    base_url="http://127.0.0.1:4000"
)

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello"}]
)
```

---

## 环境变量

| 变量 | 说明 |
|------|------|
| EXTRA_BLOCKER_KEYWORDS | 额外拦截关键词(逗号分隔) |

---

## 信任态

模块支持三级信任态，由 **Risk Brain** 统一管理：

- **GREEN**: 正常放行
- **YELLOW**: 增强监控，限制敏感操作
- **RED**: 阻断所有请求

设置信任态会同步影响所有组件：

```python
from addta.access_control import access_controller_instance
from addta.risk_brain import risk_brain_instance

# 通过 Access Controller 设置 (推荐)
access_controller_instance.set_trust_state("red", "Emergency lockdown")

# 直接通过 Risk Brain 设置
risk_brain_instance.set_trust_state("green", "Reset to normal")

# 查询 (两者等价)
access_controller_instance.get_trust_state()
risk_brain_instance.get_trust_state()
```

信任态变化时会通过日志记录：

```
INFO - Trust State: GREEN -> RED
INFO - Reason: Emergency lockdown
```

---

## AccessController 类

```python
from addta.access_control import AccessController

controller = AccessController()

# 信任态 (委托给 Risk Brain)
controller.get_trust_state()  # 查询当前信任态
controller.set_trust_state("yellow", "Manual override")  # 通过 Risk Brain 设置

# 风险评估结果
controller.get_last_risk_result()

# 日志
controller.get_logger()
controller.get_log_dir()
```

> **注意**: `AccessController` 不再维护独立的信任态。所有信任态由 `Risk Brain` 的 `TrustStateManager` 统一管理，`AccessController` 通过回调实时感知状态变化。