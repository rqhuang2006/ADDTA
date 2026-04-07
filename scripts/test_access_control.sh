#!/bin/bash
# test_access_control.sh - 运行 access_control 模块测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/access_control/ -v
