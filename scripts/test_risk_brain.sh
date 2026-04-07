#!/bin/bash
# test_risk_brain.sh - 运行 risk_brain 模块测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/risk_brain/ -v
