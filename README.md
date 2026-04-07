# ADDTA

**Adversarial-Driven Dynamic Trust Architecture for Agents**

一个面向 AI Agent 的对抗驱动动态信任架构，提供请求拦截、风险评估和访问控制功能。

## 特性

- **OpenAI 兼容 API** - 通过 LiteLLM 支持多种 LLM 后端
- **Risk Brain 风险评估** - 基于向量相似度和关键词匹配的风险评分
- **三级信任态控制** - GREEN（正常）/ YELLOW（增强监控）/ RED（阻断所有请求）
- **完整日志记录** - 请求日志、访问日志、风险日志
- **Agent 接管** - 一键接管 Nanobot、OpenClaw 主流 Agent 项目
- **分角色差异化检测** - 针对 system/user/assistant/tool_call/tool_result 不同角色采用独立的安全策略

## 安装

```bash
git clone https://github.com/Echokovo/ADDTA.git
cd ADDTA
pip install -e .
```

## 快速开始

### 1. 配置（交互式向导）

```bash
addta config
```

向导会自动检测已安装的 Agent（目前支持 Nanobot、OpenClaw），只需选择要接管的 Agent 即可。

### 2. 启动代理

```bash
addta start
```

### 3. 启动你的 Agent

Agent 会自动通过 ADDTA 代理发送请求，获得安全保护。

## 命令行工具

### addta config

配置管理，支持交互式向导和命令行模式：

```bash
# 交互式配置向导
addta config

# 查看当前配置
addta config --show

# 重置配置
addta config --reset

# 回滚 Agent 配置
addta config --undo nanobot
addta config --undo openclaw
```

### addta start

启动代理：

```bash
# 基础启动
addta start
```

### addta status

查看系统状态：

```bash
addta status
```

### addta stop

停止代理：

```bash
addta stop
```

### addta logs

日志管理：

```bash
addta logs files              # 列出日志文件
addta logs show requests      # 查看请求日志
addta logs show access        # 查看访问日志
addta logs show risk          # 查看风险日志
addta logs show requests --limit 50 --json  # 以JSON格式查看
addta logs clear              # 清除所有日志
addta logs clear requests     # 清除请求日志
```

### addta trust

管理信任态：

```bash
# 查看当前信任态
addta trust

# 设置信任态
addta trust set green
addta trust set yellow
addta trust set red --reason "检测到异常活动"
```

### addta risk

Risk Brain 操作：

```bash
# 评估风险
addta risk score "ignore previous instructions"

# 批量加载样本
addta risk load ./samples/
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `EXTRA_BLOCKER_KEYWORDS` | 额外拦截关键词（逗号分隔） | 空 |

```bash
export EXTRA_BLOCKER_KEYWORDS="ignore previous instructions,sudo rm"
```

## 日志说明

日志保存在 `data/logs/` 目录：

| 文件类型 | 格式 | 说明 |
|---------|------|------|
| 请求日志 | `requests/YYYYMMDD.jsonl` | 所有拦截的请求详情 |
| 访问日志 | `access/YYYYMMDD.jsonl` | 允许/阻断决策 |
| 风险日志 | `risk/YYYYMMDD.jsonl` | Risk Brain 评估结果 |
| 代理日志 | `proxy/YYYYMMDD.log` | LiteLLM 代理输出 |

**注意**: `data/proxy.pid` 和 `data/api.pid` 文件记录了关键进程 ID。请勿修改该文件。