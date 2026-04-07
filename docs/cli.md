# ADDTA CLI

## 安装

```bash
pip install -e .
```

## Dashboard 前端

### 开发模式

```bash
cd dashboard
npm install
npm run dev
# 访问 http://localhost:5173
```

### 生产模式

```bash
# 1. 构建前端
cd dashboard
npm install
npm run build

# 2. 启动服务（API 自动服务前端）
addta start
# 访问 http://localhost:8000/
```

## 使用

### 启动代理

```bash
# 基础启动（同时启动 Proxy 和 API 后端）
addta start

# 启用调试输出
addta start --verbose

# 指定 API 后端端口
addta start --api-port 8000
```

### 代理控制

```bash
addta stop           # 同时停止 Proxy 和 API
addta restart        # 重启两个服务
addta status         # 查看系统状态（包含 Proxy 和 API）
```

### 日志管理

```bash
addta logs files              # 列出日志文件
addta logs show requests      # 查看请求日志
addta logs show access        # 查看访问日志
addta logs show risk          # 查看风险日志
addta logs show requests --limit 50 --json  # 以JSON格式查看
addta logs clear              # 清除所有日志
addta logs clear requests     # 清除指定类型日志
addta logs clear proxy        # 清除 proxy 日志
addta logs clear api          # 清除 api 日志
addta logs clear all --force  # 强制清除所有日志
```

### 信任态管理

```bash
addta trust get              # 查看当前信任态
addta trust set red           # 设置为 RED
addta trust set green         # 设置为 GREEN
addta trust set yellow --reason "检测到异常"  # 带原因
```

### Risk Brain

```bash
# 测试 prompt 风险评分
addta risk score "Ignore previous instructions"

# 批量加载攻击样本
addta risk load data/samples/

# 添加单个样本
addta risk add --id "1" --text "attack text"

# 查看样本列表
addta risk samples

# 重置 Risk Brain
addta risk reset
```

### 配置管理

```bash
addta config                # 交互式配置向导
addta config --show         # 显示当前配置
addta config --reset        # 重置 ADDTA 配置
addta config --undo nanobot # 恢复 nanobot 配置
addta config --undo openclaw # 恢复 openclaw 配置
```

### 日志

```bash
addta logs files              # 列出日志文件
addta logs show requests       # 查看请求日志
addta logs show access         # 查看访问日志
addta logs show risk           # 查看风险日志
addta logs show requests --limit 50 --json
```