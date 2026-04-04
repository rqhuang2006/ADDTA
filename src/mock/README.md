# Mock 数据说明

## 开发模式配置

在 `src/services/api.js` 中，通过 `USE_MOCK` 开关控制数据来源：

```javascript
// src/mock/index.js
export const USE_MOCK = true;  // true = 使用 mock 数据, false = 使用真实 API
```

## 切换到真实 API

当后端服务就绪后，将 `USE_MOCK` 设置为 `false`：

```javascript
export const USE_MOCK = false;
```

## Mock 数据文件

| 文件 | 说明 |
|------|------|
| `index.js` | Mock 配置和开关 |
| `data.js` | 所有 Mock 数据定义 |

## 模拟的功能

- ✅ 系统状态 (`/api/status`)
- ✅ 信任状态管理 (`/api/trust`)
- ✅ 日志查询 (`/api/logs`)
- ✅ 实时事件流 (`/api/events`)
- ✅ 自动生成新日志（每 5-15 秒）
