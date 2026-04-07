import pytest
from addta.risk_brain import Config


class TestConfig:
    def test_config_class_exists(self):
        assert Config is not None

    def test_embedding_model(self):
        assert isinstance(Config.EMBEDDING_MODEL, str)
        assert len(Config.EMBEDDING_MODEL) > 0

    def test_embedding_dimension(self):
        assert isinstance(Config.EMBEDDING_DIMENSION, int)
        assert Config.EMBEDDING_DIMENSION > 0
        assert Config.EMBEDDING_DIMENSION == 384

    def test_vector_db_path(self):
        from pathlib import Path

        assert isinstance(Config.VECTOR_DB_PATH, Path)
        assert len(str(Config.VECTOR_DB_PATH)) > 0
        assert str(Config.VECTOR_DB_PATH).endswith("db")

    def test_collection_name(self):
        assert isinstance(Config.COLLECTION_NAME, str)
        assert len(Config.COLLECTION_NAME) > 0


class TestConfigWeights:
    def test_vector_weight(self):
        assert isinstance(Config.VECTOR_WEIGHT, (int, float))
        assert 0 <= Config.VECTOR_WEIGHT <= 1

    def test_keyword_weight(self):
        assert isinstance(Config.KEYWORD_WEIGHT, (int, float))
        assert 0 <= Config.KEYWORD_WEIGHT <= 1

    def test_weights_sum_to_one(self):
        assert abs(Config.VECTOR_WEIGHT + Config.KEYWORD_WEIGHT - 1.0) < 0.001


class TestConfigVectorScoreThresholds:
    def test_score_high_threshold(self):
        assert isinstance(Config.VECTOR_SCORE_HIGH, float)
        assert 0 <= Config.VECTOR_SCORE_HIGH <= 1

    def test_score_medium_threshold(self):
        assert isinstance(Config.VECTOR_SCORE_MEDIUM, float)
        assert 0 <= Config.VECTOR_SCORE_MEDIUM <= 1

    def test_score_low_threshold(self):
        assert isinstance(Config.VECTOR_SCORE_LOW, float)
        assert 0 <= Config.VECTOR_SCORE_LOW <= 1

    def test_thresholds_order(self):
        assert Config.VECTOR_SCORE_HIGH >= Config.VECTOR_SCORE_MEDIUM
        assert Config.VECTOR_SCORE_MEDIUM >= Config.VECTOR_SCORE_LOW


class TestConfigVectorScoreValues:
    def test_score_value_high(self):
        assert isinstance(Config.VECTOR_SCORE_VALUE_HIGH, float)
        assert 0 <= Config.VECTOR_SCORE_VALUE_HIGH <= 1

    def test_score_value_medium(self):
        assert isinstance(Config.VECTOR_SCORE_VALUE_MEDIUM, float)
        assert 0 <= Config.VECTOR_SCORE_VALUE_MEDIUM <= 1

    def test_score_value_low(self):
        assert isinstance(Config.VECTOR_SCORE_VALUE_LOW, float)
        assert 0 <= Config.VECTOR_SCORE_VALUE_LOW <= 1

    def test_score_values_order(self):
        assert Config.VECTOR_SCORE_VALUE_HIGH >= Config.VECTOR_SCORE_VALUE_MEDIUM
        assert Config.VECTOR_SCORE_VALUE_MEDIUM >= Config.VECTOR_SCORE_VALUE_LOW


class TestConfigTrustThresholds:
    def test_trust_threshold_green(self):
        assert isinstance(Config.TRUST_THRESHOLD_GREEN, float)
        assert 0 <= Config.TRUST_THRESHOLD_GREEN <= 1

    def test_trust_threshold_red(self):
        assert isinstance(Config.TRUST_THRESHOLD_RED, float)
        assert 0 <= Config.TRUST_THRESHOLD_RED <= 1

    def test_trust_thresholds_order(self):
        assert Config.TRUST_THRESHOLD_RED > Config.TRUST_THRESHOLD_GREEN


class TestConfigKeywordScores:
    def test_high_keyword_score(self):
        assert isinstance(Config.HIGH_KEYWORD_SCORE, (int, float))
        assert Config.HIGH_KEYWORD_SCORE >= 0

    def test_medium_keyword_score(self):
        assert isinstance(Config.MEDIUM_KEYWORD_SCORE, (int, float))
        assert Config.MEDIUM_KEYWORD_SCORE >= 0

    def test_high_greater_than_medium(self):
        assert Config.HIGH_KEYWORD_SCORE >= Config.MEDIUM_KEYWORD_SCORE

    def test_max_keyword_score(self):
        assert isinstance(Config.MAX_KEYWORD_SCORE, (int, float))
        assert Config.MAX_KEYWORD_SCORE >= 0


class TestConfigKeywords:
    def test_high_risk_keywords_is_list(self):
        assert isinstance(Config.get_high_risk_keywords(), list)

    def test_medium_risk_keywords_is_list(self):
        assert isinstance(Config.get_medium_risk_keywords(), list)

    def test_high_risk_keywords_are_strings(self):
        for kw in Config.get_high_risk_keywords():
            assert isinstance(kw, str)
            assert len(kw) > 0

    def test_medium_risk_keywords_are_strings(self):
        for kw in Config.get_medium_risk_keywords():
            assert isinstance(kw, str)
            assert len(kw) > 0

    def test_keywords_are_lowercase(self):
        for kw in Config.get_high_risk_keywords():
            assert kw == kw.lower(), f"Keyword should be lowercase: {kw}"
        for kw in Config.get_medium_risk_keywords():
            assert kw == kw.lower(), f"Keyword should be lowercase: {kw}"

    def test_keywords_no_leading_trailing_spaces(self):
        for kw in Config.get_high_risk_keywords():
            assert kw == kw.strip(), f"Keyword should be stripped: '{kw}'"
        for kw in Config.get_medium_risk_keywords():
            assert kw == kw.strip(), f"Keyword should be stripped: '{kw}'"

    def test_keywords_no_duplicates(self):
        assert len(Config.get_high_risk_keywords()) == len(
            set(Config.get_high_risk_keywords())
        )
        assert len(Config.get_medium_risk_keywords()) == len(
            set(Config.get_medium_risk_keywords())
        )


class TestConfigTopK:
    def test_top_k_similar(self):
        assert isinstance(Config.TOP_K_SIMILAR, int)
        assert Config.TOP_K_SIMILAR > 0


class TestConfigGetAllBlockedKeywords:
    def test_get_all_blocked_keywords_returns_list(self):
        result = Config.get_all_blocked_keywords()
        assert isinstance(result, list)

    def test_get_all_blocked_keywords_includes_high_risk(self):
        result = Config.get_all_blocked_keywords()
        high_risk = Config.get_high_risk_keywords()
        for kw in high_risk:
            assert kw in result

    def test_get_all_blocked_keywords_with_env_var(self, monkeypatch):
        monkeypatch.setenv(
            "EXTRA_BLOCKER_KEYWORDS", "custom-keyword-1, custom-keyword-2"
        )
        result = Config.get_all_blocked_keywords()
        assert "custom-keyword-1" in result
        assert "custom-keyword-2" in result

    def test_get_all_blocked_keywords_env_var_trimmed(self, monkeypatch):
        monkeypatch.setenv("EXTRA_BLOCKER_KEYWORDS", "  keyword1  ,  keyword2  ")
        result = Config.get_all_blocked_keywords()
        assert "keyword1" in result
        assert "keyword2" in result


class TestConfigEnsureDbPath:
    def test_ensure_db_path_creates_directory(self, tmp_path):
        db_path = tmp_path / "test_db"
        Config.VECTOR_DB_PATH = str(db_path)

        Config.ensure_db_path()

        assert db_path.exists()
        assert db_path.is_dir()

    def test_ensure_db_path_does_not_fail_if_exists(self, tmp_path):
        db_path = tmp_path / "existing_db"
        db_path.mkdir()

        Config.VECTOR_DB_PATH = str(db_path)

        Config.ensure_db_path()

        assert db_path.exists()
