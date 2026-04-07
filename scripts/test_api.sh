#!/bin/bash
# test_api.sh - 运行 API 模块测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/api/ -v
