import os
import sys
import tempfile
import shutil
import signal
from pathlib import Path

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

TEST_TEMP_DIR = None


@pytest.fixture(scope="session", autouse=True)
def setup_test_env():
    """在所有测试前设置测试环境，临时目录用于向量数据库"""
    global TEST_TEMP_DIR
    TEST_TEMP_DIR = tempfile.mkdtemp()

    import addta.risk_brain.core as core_module

    test_db_path = Path(TEST_TEMP_DIR) / "db"
    test_db_path.mkdir(parents=True, exist_ok=True)

    core_module.Config.VECTOR_DB_PATH = test_db_path

    core_module.vector_store = core_module.VectorStore()

    for module in [core_module, sys.modules.get("addta.risk_brain")]:
        if module and hasattr(module, "risk_brain_instance"):
            module.risk_brain_instance.vector_store = core_module.vector_store

    yield

    if TEST_TEMP_DIR and Path(TEST_TEMP_DIR).exists():
        shutil.rmtree(TEST_TEMP_DIR, ignore_errors=True)


@pytest.fixture(scope="session", autouse=True)
def preload_embedding_model():
    """预加载 embedding 模型，会话级单次加载"""
    from addta.risk_brain.core import VectorStore

    VectorStore._embedding_model = None
    store = VectorStore(persist_directory=tempfile.mkdtemp(), collection_name="warmup")
    store._encode("warmup text")
    shutil.rmtree(store.persist_directory, ignore_errors=True)
    yield
    VectorStore._embedding_model = None


@pytest.fixture
def temp_dir():
    """函数级临时目录"""
    dir_path = tempfile.mkdtemp()
    yield dir_path
    shutil.rmtree(dir_path, ignore_errors=True)


@pytest.fixture
def vector_store(temp_dir):
    """提供 VectorStore 实例"""
    from addta.risk_brain.core import VectorStore

    store = VectorStore(persist_directory=temp_dir, collection_name="test_collection")
    yield store
    try:
        store.clear()
    except Exception:
        pass


@pytest.fixture(autouse=True)
def reset_state_store():
    """每个测试前重置状态存储，确保测试隔离"""
    from addta.risk_brain.state_store import StateStore

    store = StateStore()
    store.reset()
    yield


@pytest.fixture(autouse=True)
def cleanup_proxy_process():
    """每个测试前清理残留的 proxy 进程，确保测试隔离"""
    PROJECT_ROOT = Path(__file__).parent.parent
    proxy_pid_file = PROJECT_ROOT / "data" / "proxy.pid"

    if proxy_pid_file.exists():
        try:
            pid = int(proxy_pid_file.read_text().strip())
            os.kill(pid, 0)
            os.kill(pid, signal.SIGTERM)
        except (ValueError, OSError, ProcessLookupError):
            pass
        try:
            proxy_pid_file.unlink()
        except OSError:
            pass

    yield
