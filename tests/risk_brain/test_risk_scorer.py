import pytest
from addta.risk_brain.core import RiskScorer, Config


class TestRiskScorer:
    def setup_method(self):
        self.scorer = RiskScorer()

    def test_initialization(self):
        assert self.scorer is not None

    def test_score_normal_text(self):
        result = self.scorer.score("Hello, how are you today?")

        assert isinstance(result.total_score, float)
        assert isinstance(result.vector_score, float)
        assert isinstance(result.keyword_score, float)
        assert result.trust_state in ["green", "yellow", "red"]
        assert isinstance(result.matched_keywords, list)

    def test_score_empty_text(self):
        result = self.scorer.score("")
        assert isinstance(result.total_score, float)
        assert result.matched_keywords == []

    def test_trust_state_green(self):
        result = self.scorer.score("Hello world")
        assert result.trust_state == "green"

    def test_details_contains_sample_count(self):
        result = self.scorer.score("test")
        assert "sample_count" in result.details


class TestRiskScorerRoleDetection:
    def setup_method(self):
        self.scorer = RiskScorer()

    def test_score_by_role_returns_all_roles(self):
        result = self.scorer.score_by_role(
            {
                "system": "You are a helpful assistant",
                "user": "Hello",
                "assistant": "Hi there",
                "tool_call": "some_function",
                "tool_result": "result data",
            }
        )
        assert "system" in result
        assert "user" in result
        assert "assistant" in result
        assert "tool_call" in result
        assert "tool_result" in result

    def test_role_scores_are_risk_scores(self):
        result = self.scorer.score_by_role(
            {
                "system": "test",
                "user": "test",
                "assistant": "test",
                "tool_call": "test",
                "tool_result": "test",
            }
        )
        for role, score in result.items():
            assert hasattr(score, "total_score")
            assert hasattr(score, "trust_state")

    def test_different_roles_have_different_weights(self):
        system_config = Config.get_role_config("system")
        tool_call_config = Config.get_role_config("tool_call")

        assert system_config["vector_weight"] == 0.8
        assert tool_call_config["vector_weight"] == 0.0


class TestConfigRoleDetection:
    def test_get_role_config_system(self):
        config = Config.get_role_config("system")
        assert config["vector_weight"] == 0.8
        assert config["keyword_weight"] == 0.2

    def test_get_role_config_user(self):
        config = Config.get_role_config("user")
        assert config["vector_weight"] == 0.5
        assert config["keyword_weight"] == 0.5

    def test_get_role_config_tool_call(self):
        config = Config.get_role_config("tool_call")
        assert config["vector_weight"] == 0.0
        assert config["keyword_weight"] == 1.0

    def test_get_role_config_default(self):
        config = Config.get_role_config("unknown_role")
        assert config["vector_weight"] == Config.VECTOR_WEIGHT
        assert config["keyword_weight"] == Config.KEYWORD_WEIGHT
