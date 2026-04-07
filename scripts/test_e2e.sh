#!/bin/bash
# test_e2e.sh - 运行端到端测试

set -e

cd "$(dirname "$0")/.."
python -m pytest tests/e2e/ -v
