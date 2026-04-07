import pytest
from addta.risk_brain.core import Config

# Skip embedding tests - functionality now integrated into VectorStore
pytest.skip(
    "Embedding tests deprecated - functionality integrated into VectorStore",
    allow_module_level=True,
)
