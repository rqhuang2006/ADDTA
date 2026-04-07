# AGENTS.md

## 项目概述

ADDTA (AI Defense and Detection Tool for Agents) 是一个AI防御和检测工具，用于保护AI代理免受恶意输入和攻击。基于 LiteLLM 代理的风险评估和访问控制系统。

## 开发约束

- **不修复硬编码API密钥** - 不要修改 `addta/access_control/config.yaml` 中的硬编码API密钥
- **不私自提交/推送** - 所有提交和推送必须经过用户确认，提交信息由用户提供
- **职责分离** - AccessController 委托 RiskBrain 获取信任状态（TrustStateManager 是唯一决策中心）
- **注释规范** - 核心模块添加中文注释，说明类职责、方法参数返回值、业务逻辑
- **LiteLLM Proxy 身份认证** - LiteLLM Proxy 已手动关闭身份认证功能（`config.yaml` 中不配置 `master_key`），无需在代码中添加认证逻辑
- **配置管理** - `LiteLLMProxyManager` 是 ADDTA 配置读写的唯一实现，`config_manager.py` 中的 `save_addta_config`/`load_addta_config`/`generate_addta_config` 委托调用 `LiteLLMProxyManager` 方法
- **ADDTA 配置生成** - `LiteLLMProxyManager.generate_config` 是生成 LiteLLM 配置的核心实现，`config_manager.generate_addta_config` 仅做薄包装
- **日志模块** - 使用 `addta/logging` 统一管理进程日志 (proxy/api) 和业务日志 (requests/access/risk)，避免日志逻辑分散

## 工作流程

每次代码变更后必须执行（文档变更无需执行）：
1. 运行对应模块的测试确保通过
2. 更新 `docs/` 文件夹中对应的文档
3. 总结本次会话中可能需要更新至 AGENTS.md 的相关内容(开发约束等需要多会话之间共享的先验知识)并分点询问是否用户是否更新至 AGENTS.md

## 架构要点

### 统一信任态架构
Risk Brain 的 `TrustStateManager` 是信任态的唯一决策中心，Access Control 通过回调实时同步状态。

### 文件结构
```
addta/
├── risk_brain/     # 风险评估核心
├── access_control/ # 访问控制
├── api/            # API 服务器
├── cli/            # CLI 命令
└── logging/        # 统一日志管理
```

### 进程模型
- **Proxy**: 端口 4000，请求拦截和风险评估
- **API**: 端口 8000，REST API + SSE + 前端服务

## 详细文档

| 主题 | 文档 |
|------|------|
| CLI 使用 | `docs/cli.md` |
| API 端点 | `docs/api.md` |
| Access Control API | `docs/access_control_api.md` |
| Risk Brain API | `docs/risk_brain_api.md` |
| 日志模块 | `docs/logging.md` |

## 测试脚本

```bash
./scripts/test_all.sh              # 所有测试
./scripts/test_e2e.sh              # 端到端测试
./scripts/test_risk_brain.sh       # risk_brain
./scripts/test_access_control.sh   # access_control
./scripts/test_cli.sh              # cli
./scripts/test_api.sh              # api
```

### 测试类型

- **单元测试**: 覆盖各个模块的核心功能
- **端到端测试**: 验证完整请求流程（LiteLLM Proxy + API Server + Risk Brain）
