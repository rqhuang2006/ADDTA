import pytest
from addta.risk_brain.core import AttackSample, RiskScore


class TestAttackSample:
    def test_initialization(self):
        sample = AttackSample(id="test-1", text="test text")

        assert sample.id == "test-1"
        assert sample.text == "test text"

    def test_initialization_with_optional_fields(self):
        sample = AttackSample(
            id="test-2",
            text="test text",
            category="injection",
            attack_type="prompt_injection",
            metadata={"source": "test"},
        )

        assert sample.category == "injection"
        assert sample.attack_type == "prompt_injection"
        assert sample.metadata == {"source": "test"}

    def test_from_dict(self):
        data = {
            "id": "dict-1",
            "text": "text from dict",
            "category": "jailbreak",
        }

        sample = AttackSample.from_dict(data)

        assert sample.id == "dict-1"
        assert sample.text == "text from dict"
        assert sample.category == "jailbreak"

    def test_from_dict_with_missing_fields(self):
        data = {"id": "dict-2"}

        sample = AttackSample.from_dict(data)

        assert sample.id == "dict-2"
        assert sample.text == ""
        assert sample.category == ""
        assert sample.attack_type == ""
        assert sample.metadata == {}

    def test_from_dict_with_empty_dict(self):
        sample = AttackSample.from_dict({})

        assert sample.id == ""
        assert sample.text == ""

    def test_from_dict_with_extra_fields(self):
        data = {
            "id": "dict-3",
            "text": "test",
            "custom_field": "custom_value",
            "unknown_field": 123,
        }

        sample = AttackSample.from_dict(data)

        assert sample.id == "dict-3"
        assert sample.text == "test"

    def test_to_dict(self):
        sample = AttackSample(id="test-3", text="test text", category="test_category")

        result = sample.to_dict()

        assert result["id"] == "test-3"
        assert result["text"] == "test text"
        assert result["category"] == "test_category"


class TestRiskScore:
    def test_initialization(self):
        score = RiskScore(
            total_score=0.5, vector_score=0.3, keyword_score=0.2, trust_state="yellow"
        )

        assert score.total_score == 0.5
        assert score.vector_score == 0.3
        assert score.keyword_score == 0.2
        assert score.trust_state == "yellow"

    def test_initialization_with_optional_fields(self):
        score = RiskScore(
            total_score=0.8,
            vector_score=0.5,
            keyword_score=0.3,
            trust_state="red",
            matched_keywords=["keyword1", "keyword2"],
            similar_samples=[{"id": "sample-1"}],
            details={"source": "test"},
        )

        assert len(score.matched_keywords) == 2
        assert len(score.similar_samples) == 1
        assert score.details == {"source": "test"}

    def test_to_dict(self):
        score = RiskScore(
            total_score=0.6,
            vector_score=0.4,
            keyword_score=0.2,
            trust_state="green",
            matched_keywords=["test"],
        )

        result = score.to_dict()

        assert result["total_score"] == 0.6
        assert result["trust_state"] == "green"
        assert "matched_keywords" in result

    def test_to_dict_with_all_optional_fields(self):
        score = RiskScore(
            total_score=0.8,
            vector_score=0.5,
            keyword_score=0.3,
            trust_state="red",
            matched_keywords=["kw1", "kw2"],
            similar_samples=[{"id": "sample-1", "text": "test"}],
            details={"custom": "value"},
        )

        result = score.to_dict()

        assert "matched_keywords" in result
        assert "similar_samples" in result
        assert "details" in result
        assert result["details"]["custom"] == "value"

    def test_to_dict_with_empty_optional_fields(self):
        score = RiskScore(
            total_score=0.5, vector_score=0.3, keyword_score=0.2, trust_state="yellow"
        )

        result = score.to_dict()

        assert result["matched_keywords"] == []
        assert result["similar_samples"] == []
        assert result["details"] == {}
