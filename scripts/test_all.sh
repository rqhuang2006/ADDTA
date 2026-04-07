#!/bin/bash
# test_all.sh - 运行所有测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/ -v
