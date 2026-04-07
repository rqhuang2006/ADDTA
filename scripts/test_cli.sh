#!/bin/bash
# test_cli.sh - 运行 cli 模块测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/cli/ -v
