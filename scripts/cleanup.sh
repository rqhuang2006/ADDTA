#!/bin/bash
set -e

echo "=========================================="
echo "ADDTA 环境清理脚本"
echo "=========================================="

CONFIG_PATH="addta/access_control/config.yaml"
DATA_DIR="data"

# 1. 终止运行中的 proxy 进程
echo "[1/4] 终止 proxy 进程..."
if [ -f "$DATA_DIR/proxy.pid" ]; then
    PID=$(cat "$DATA_DIR/proxy.pid")
    if kill -0 "$PID" 2>/dev/null; then
        echo "  终止进程: $PID"
        kill "$PID" 2>/dev/null || true
        sleep 1
        # 如果进程仍存在，强制杀死
        if kill -0 "$PID" 2>/dev/null; then
            echo "  强制杀死进程: $PID"
            kill -9 "$PID" 2>/dev/null || true
        fi
    else
        echo "  进程 $PID 不存在"
    fi
    rm -f "$DATA_DIR/proxy.pid"
else
    echo "  无 PID 文件"
fi

# 2. 终止运行中的 API 进程
echo "[2/4] 终止 API 进程..."
if [ -f "$DATA_DIR/api.pid" ]; then
    PID=$(cat "$DATA_DIR/api.pid")
    if kill -0 "$PID" 2>/dev/null; then
        echo "  终止进程: $PID"
        kill "$PID" 2>/dev/null || true
        sleep 1
        if kill -0 "$PID" 2>/dev/null; then
            echo "  强制杀死进程: $PID"
            kill -9 "$PID" 2>/dev/null || true
        fi
    else
        echo "  进程 $PID 不存在"
    fi
    rm -f "$DATA_DIR/api.pid"
else
    echo "  无 PID 文件"
fi

# 3. 删除 config.yaml
echo "[3/4] 删除配置文件..."
if [ -f "$CONFIG_PATH" ]; then
    rm -f "$CONFIG_PATH"
    echo "  已删除: $CONFIG_PATH"
else
    echo "  配置文件不存在"
fi

# 4. 删除 data 目录
echo "[4/4] 删除数据目录..."
if [ -d "$DATA_DIR" ]; then
    rm -rf "$DATA_DIR"
    echo "  已删除: $DATA_DIR"
else
    echo "  数据目录不存在"
fi

echo "=========================================="
echo "✓ 清理完成"
echo "=========================================="