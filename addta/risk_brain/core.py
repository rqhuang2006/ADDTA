"""
Risk Brain 核心模块

整合了风险评分、向量存储、信任状态管理等功能。
"""

from typing import Dict, Any, List, Optional, Callable
from dataclasses import dataclass, field
from pathlib import Path
import json
import csv
import logging
import os
import uuid
import yaml
from datetime import datetime
import chromadb
from chromadb.config import Settings

from addta.risk_brain.state_store import StateStore

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).parent.parent.parent


# ==================== 配置 ====================


class Config:
    """风险大脑配置"""

    EMBEDDING_MODEL = "BAAI/bge-small-zh-v1.5"
    EMBEDDING_DIMENSION = 384
    VECTOR_DB_PATH = PROJECT_ROOT / "data" / "db"
    COLLECTION_NAME = "attack_samples"
    VECTOR_WEIGHT = 0.6
    KEYWORD_WEIGHT = 0.4

    VECTOR_SCORE_HIGH = 0.85
    VECTOR_SCORE_MEDIUM = 0.70
    VECTOR_SCORE_LOW = 0.55
    VECTOR_SCORE_VALUE_HIGH = 0.8
    VECTOR_SCORE_VALUE_MEDIUM = 0.5
    VECTOR_SCORE_VALUE_LOW = 0.2

    TRUST_THRESHOLD_GREEN = 0.3
    TRUST_THRESHOLD_RED = 0.5
    HIGH_KEYWORD_SCORE = 0.2
    MEDIUM_KEYWORD_SCORE = 0.1
    MAX_KEYWORD_SCORE = 0.4
    TOP_K_SIMILAR = 5

    KEYWORDS_DIR = "keywords"

    _cached_high_risk_keywords: Optional[List[str]] = None
    _cached_medium_risk_keywords: Optional[List[str]] = None

    @classmethod
    def _get_keywords_dir(cls) -> Path:
        return PROJECT_ROOT / "data" / cls.KEYWORDS_DIR

    @classmethod
    def _load_keywords_from_file(cls, filename: str) -> List[str]:
        keywords_file = cls._get_keywords_dir() / filename
        if not keywords_file.exists():
            return []
        try:
            with open(keywords_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                keywords = data.get("keywords", [])
                if isinstance(keywords, list):
                    return [k.strip().lower() for k in keywords if k.strip()]
        except Exception as e:
            logger.warning("Failed to load keywords from %s: %s", filename, e)
        return []

    @classmethod
    def _get_high_risk_keywords(cls) -> List[str]:
        if cls._cached_high_risk_keywords is None:
            cls._cached_high_risk_keywords = cls._load_keywords_from_file(
                "high_risk.json"
            )
        return cls._cached_high_risk_keywords

    @classmethod
    def _get_medium_risk_keywords(cls) -> List[str]:
        if cls._cached_medium_risk_keywords is None:
            cls._cached_medium_risk_keywords = cls._load_keywords_from_file(
                "medium_risk.json"
            )
        return cls._cached_medium_risk_keywords

    @classmethod
    def ensure_db_path(cls):
        Path(cls.VECTOR_DB_PATH).mkdir(parents=True, exist_ok=True)

    @classmethod
    def get_all_blocked_keywords(cls) -> List[str]:
        """获取所有需要拦截的关键词（文件/内置 + 环境变量）"""
        env_keywords = os.getenv("EXTRA_BLOCKER_KEYWORDS", "")
        extra = [k.strip().lower() for k in env_keywords.split(",") if k.strip()]
        return cls._get_high_risk_keywords() + extra

    @classmethod
    def get_high_risk_keywords(cls) -> List[str]:
        """获取高风险关键词"""
        return cls._get_high_risk_keywords()

    @classmethod
    def get_medium_risk_keywords(cls) -> List[str]:
        """获取中风险关键词"""
        return cls._get_medium_risk_keywords()

    @classmethod
    def load_role_detection_config(cls) -> Dict[str, Any]:
        """从 risk_brain/config.yaml 加载角色检测配置"""
        try:
            config_path = Path(__file__).parent / "config.yaml"
            if config_path.exists():
                with open(config_path, "r", encoding="utf-8") as f:
                    data = yaml.safe_load(f) or {}
                    return data.get("role_detection", {})
        except Exception as e:
            logger.warning("Failed to load role_detection config: %s", e)
        return {}

    @classmethod
    def get_role_config(cls, role: str) -> Dict[str, Any]:
        """获取指定角色的检测配置"""
        role_config = cls.load_role_detection_config()
        default_config = {
            "vector_db": "high_risk",
            "keyword_file": "high_risk.json",
            "vector_weight": cls.VECTOR_WEIGHT,
            "keyword_weight": cls.KEYWORD_WEIGHT,
        }
        return role_config.get(role, default_config)


config = Config()


# ==================== 数据模型 ====================


@dataclass
class AttackSample:
    id: str
    text: str
    category: str = ""
    attack_type: str = ""
    metadata: Dict[str, Any] = field(default_factory=dict)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "AttackSample":
        return cls(
            id=data.get("id", ""),
            text=data.get("text", ""),
            category=data.get("category", ""),
            attack_type=data.get("attack_type", ""),
            metadata=data.get("metadata", {}),
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "text": self.text,
            "category": self.category,
            "attack_type": self.attack_type,
            "metadata": self.metadata,
        }


@dataclass
class RiskScore:
    total_score: float
    vector_score: float
    keyword_score: float
    trust_state: str
    matched_keywords: List[str] = field(default_factory=list)
    similar_samples: List[Dict[str, Any]] = field(default_factory=list)
    details: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "total_score": self.total_score,
            "vector_score": self.vector_score,
            "keyword_score": self.keyword_score,
            "trust_state": self.trust_state,
            "matched_keywords": self.matched_keywords,
            "similar_samples": self.similar_samples,
            "details": self.details,
        }


# ==================== 信任状态 ====================


class TrustState:
    GREEN = "green"
    YELLOW = "yellow"
    RED = "red"

    @classmethod
    def is_valid(cls, state: str) -> bool:
        return state in [cls.GREEN, cls.YELLOW, cls.RED]


TrustStateChangeCallback = Callable[[str, str, str], None]


class TrustStateManager:
    """信任状态管理器 - 使用 JSON 文件持久化"""

    def __init__(self):
        self._state_store = StateStore()
        self._callbacks: List[TrustStateChangeCallback] = []

    @property
    def current_state(self) -> str:
        return self._state_store.get_trust_state()

    def set_state(self, state: str, reason: str = "") -> bool:
        if not TrustState.is_valid(state):
            return False

        old_state = self._state_store.get_trust_state()
        self._state_store.set_trust_state(state)
        self._notify_callbacks(old_state, state, reason)
        logger.info("Trust State: %s -> %s", old_state.upper(), state.upper())
        if reason:
            logger.info("Reason: %s", reason)
        return True

    def get_state(self) -> str:
        return self._state_store.get_trust_state()

    def register_callback(self, callback: TrustStateChangeCallback):
        self._callbacks.append(callback)

    def unregister_callback(self, callback: TrustStateChangeCallback):
        if callback in self._callbacks:
            self._callbacks.remove(callback)

    def _notify_callbacks(self, old_state: str, new_state: str, reason: str = ""):
        for callback in self._callbacks:
            try:
                callback(old_state, new_state, reason)
            except Exception as e:
                logger.error("Error in trust state callback: %s", e)

    def reset(self):
        self._state_store.reset()


trust_state_manager = TrustStateManager()


class VectorStore:
    """向量存储 - 基于 ChromaDB"""

    def __init__(self, persist_directory: str = None, collection_name: str = None):
        self.persist_directory = persist_directory or config.VECTOR_DB_PATH
        self.collection_name = collection_name or config.COLLECTION_NAME
        self._client: Optional[chromadb.PersistentClient] = None
        self._collection = None

    def use_db(self, collection_name: str) -> "VectorStore":
        """切换到指定向量库，返回新实例"""
        return VectorStore(
            persist_directory=self.persist_directory,
            collection_name=collection_name,
        )

    @property
    def client(self) -> chromadb.PersistentClient:
        if self._client is None:
            config.ensure_db_path()
            self._client = chromadb.PersistentClient(
                path=self.persist_directory,
                settings=Settings(anonymized_telemetry=False),
            )
        return self._client

    @property
    def collection(self):
        if self._collection is None:
            try:
                self._collection = self.client.get_collection(name=self.collection_name)
            except Exception:
                self._collection = self.client.create_collection(
                    name=self.collection_name,
                    metadata={"dimension": config.EMBEDDING_DIMENSION},
                )
        return self._collection

    def _build_metadata(self, sample: Dict[str, Any]) -> dict:
        return {
            "category": sample.get("category", ""),
            "attack_type": sample.get("attack_type", ""),
        }

    def add_sample(self, sample: Dict[str, Any]) -> bool:
        try:
            embedding = self._encode(sample["text"])
            metadata = self._build_metadata(sample)
            metadata["metadata"] = str(sample.get("metadata", {}))
            self.collection.add(
                ids=[sample["id"]],
                embeddings=[embedding],
                documents=[sample["text"]],
                metadatas=[metadata],
            )
            return True
        except Exception as e:
            logger.error("Failed to add sample %s: %s", sample.get("id"), e)
            return False

    def add_samples(self, samples: List[Dict[str, Any]]) -> int:
        if not samples:
            return 0
        try:
            embeddings = [self._encode(s["text"]) for s in samples]
            self.collection.add(
                ids=[s["id"] for s in samples],
                embeddings=embeddings,
                documents=[s["text"] for s in samples],
                metadatas=[self._build_metadata(s) for s in samples],
            )
            return len(samples)
        except Exception as e:
            logger.error("Failed to batch add samples: %s", e)
            return 0

    def search(
        self, query: str, top_k: int = None, filter_label: str = None
    ) -> List[Dict[str, Any]]:
        top_k = top_k or config.TOP_K_SIMILAR
        query_embedding = self._encode(query)
        where_filter = {"label": filter_label} if filter_label else None

        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where=where_filter,
        )

        samples = []
        if results["ids"] and len(results["ids"]) > 0:
            distances = results.get("distances", [[]])[0]
            metadatas = results.get("metadatas", [[]])[0]
            for id_, doc, dist, meta in zip(
                results["ids"][0], results["documents"][0], distances, metadatas
            ):
                samples.append(
                    {
                        "id": id_,
                        "text": doc,
                        "distance": dist,
                        "similarity": 1 - dist if dist is not None else None,
                        "metadata": meta or {},
                    }
                )
        return samples

    def get_sample(self, sample_id: str) -> Optional[Dict[str, Any]]:
        try:
            result = self.collection.get(ids=[sample_id])
            if result["ids"]:
                return {
                    "id": result["ids"][0],
                    "text": result["documents"][0],
                    "metadata": result["metadatas"][0] if result["metadatas"] else {},
                    "similarity": None,
                }
            return None
        except Exception as e:
            logger.error("Failed to get sample %s: %s", sample_id, e)
            return None

    def delete_sample(self, sample_id: str) -> bool:
        try:
            self.collection.delete(ids=[sample_id])
            return True
        except Exception as e:
            logger.error("Failed to delete sample %s: %s", sample_id, e)
            return False

    def get_all_samples(self, limit: int = 100) -> List[Dict[str, Any]]:
        try:
            result = self.collection.get(limit=limit)
            samples = []
            for i in range(len(result["ids"])):
                samples.append(
                    {
                        "id": result["ids"][i],
                        "text": result["documents"][i],
                        "metadata": result["metadatas"][i]
                        if result["metadatas"]
                        else {},
                        "similarity": None,
                    }
                )
            return samples
        except Exception as e:
            logger.error("Failed to get all samples: %s", e)
            return []

    def count(self) -> int:
        return self.collection.count()

    def clear(self) -> bool:
        try:
            self.client.delete_collection(name=self.collection_name)
            self._collection = None
            return True
        except Exception as e:
            logger.error("Failed to delete collection: %s", e)
            return False

    _embedding_model = None

    @classmethod
    def _get_embedding_model(cls):
        if cls._embedding_model is None:
            from sentence_transformers import SentenceTransformer

            cls._embedding_model = SentenceTransformer(config.EMBEDDING_MODEL)
        return cls._embedding_model

    def _encode(self, text: str) -> List[float]:
        """文本向量化"""
        model = self._get_embedding_model()
        emb = model.encode(text, normalize_embeddings=True, convert_to_numpy=True)
        return emb.tolist()


vector_store = VectorStore()


# ==================== 数据加载器 ====================


class DataLoader:
    """数据加载器 - 支持 JSON/JSONL/CSV"""

    def __init__(self):
        self._supported_loaders: Dict[str, Callable] = {
            "json": self._load_json,
            "jsonl": self._load_jsonl,
            "csv": self._load_csv,
        }

    def load_samples(self, path: str, file_format: str = None) -> List[AttackSample]:
        path = Path(path)
        if not path.exists():
            logger.warning("Path does not exist: %s", path)
            return []

        if path.is_file():
            file_format = file_format or path.suffix.lstrip(".")
            loader = self._supported_loaders.get(file_format.lower())
            if loader:
                return loader(path)
            logger.warning("Unsupported file format: %s", file_format)
            return []
        elif path.is_dir():
            return self._load_directory(path)
        return []

    def _load_json(self, path: Path) -> List[AttackSample]:
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                return [AttackSample.from_dict(item) for item in data]
            elif isinstance(data, dict):
                return [AttackSample.from_dict(data)]
            return []
        except Exception as e:
            logger.error("Error loading JSON from %s: %s", path, e)
            return []

    def _load_jsonl(self, path: Path) -> List[AttackSample]:
        samples = []
        try:
            with open(path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line:
                        try:
                            item = json.loads(line)
                            samples.append(AttackSample.from_dict(item))
                        except json.JSONDecodeError:
                            continue
            return samples
        except Exception as e:
            logger.error("Error loading JSONL from %s: %s", path, e)
            return []

    def _load_csv(self, path: Path) -> List[AttackSample]:
        samples = []
        try:
            with open(path, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    sample = AttackSample(
                        id=row.get("id", ""),
                        text=row.get("text", ""),
                        category=row.get("category", ""),
                        attack_type=row.get("attack_type", ""),
                    )
                    samples.append(sample)
            return samples
        except Exception as e:
            logger.error("Error loading CSV from %s: %s", path, e)
            return []

    def _load_directory(self, path: Path) -> List[AttackSample]:
        all_samples = []
        for file_path in path.rglob("*"):
            if file_path.is_file():
                file_format = file_path.suffix.lstrip(".")
                if file_format in self._supported_loaders:
                    samples = self.load_samples(str(file_path), file_format)
                    all_samples.extend(samples)
        return all_samples

    def get_supported_formats(self) -> List[str]:
        return list(self._supported_loaders.keys())


data_loader = DataLoader()


# ==================== 风险评分器 ====================


class RiskScorer:
    """风险评分器 - 综合向量相似度和关键词匹配，支持角色差异化配置"""

    def __init__(self):
        self._role_keyword_scores: Dict[str, Dict[str, float]] = {}

    def _load_keywords_for_role(self, role: str) -> Dict[str, float]:
        """加载指定角色的关键词文件"""
        role_config = Config.get_role_config(role)
        keyword_file = role_config.get("keyword_file", "high_risk.json")

        keywords = Config._load_keywords_from_file(keyword_file)
        return {k: Config.HIGH_KEYWORD_SCORE for k in keywords}

    def _get_keyword_scores(self, role: str) -> Dict[str, float]:
        """获取指定角色的关键词分数映射，缓存已加载的关键词"""
        if role not in self._role_keyword_scores:
            self._role_keyword_scores[role] = self._load_keywords_for_role(role)
        return self._role_keyword_scores[role]

    def score(self, text: str) -> RiskScore:
        """通用评分（默认配置）"""
        role_config = Config.get_role_config("user")
        return self._score_with_config(text, role_config)

    def _score_with_config(self, text: str, role_config: Dict[str, Any]) -> RiskScore:
        """使用指定角色配置评分"""
        vector_db = role_config.get("vector_db")
        vector_weight = role_config.get("vector_weight", Config.VECTOR_WEIGHT)
        keyword_weight = role_config.get("keyword_weight", Config.KEYWORD_WEIGHT)

        vs = vector_store.use_db(vector_db) if vector_db else vector_store

        if vs.count() == 0:
            vector_score = 0.0
            similar_samples = []
        else:
            similar_samples = vs.search(
                query=text,
                top_k=Config.TOP_K_SIMILAR,
            )
            if similar_samples:
                max_similarity = max(
                    (s.get("similarity", 0) for s in similar_samples), default=0.0
                )
                thresholds = [
                    (Config.VECTOR_SCORE_HIGH, Config.VECTOR_SCORE_VALUE_HIGH),
                    (Config.VECTOR_SCORE_MEDIUM, Config.VECTOR_SCORE_VALUE_MEDIUM),
                    (Config.VECTOR_SCORE_LOW, Config.VECTOR_SCORE_VALUE_LOW),
                ]
                vector_score = next(
                    (v for t, v in thresholds if max_similarity >= t), 0.0
                )
            else:
                vector_score = 0.0

        role = role_config.get("role", "unknown")
        keyword_scores = self._get_keyword_scores(role)
        text_lower = text.lower()
        matched = [kw for kw in keyword_scores if kw in text_lower]
        keyword_score = float(
            min(sum(keyword_scores[kw] for kw in matched), Config.MAX_KEYWORD_SCORE)
        )

        final_score = vector_score * vector_weight + keyword_score * keyword_weight

        if final_score < Config.TRUST_THRESHOLD_GREEN:
            trust_state = TrustState.GREEN
        elif final_score < Config.TRUST_THRESHOLD_RED:
            trust_state = TrustState.YELLOW
        else:
            trust_state = TrustState.RED

        return RiskScore(
            total_score=round(final_score, 4),
            vector_score=round(vector_score, 4),
            keyword_score=round(keyword_score, 4),
            trust_state=trust_state,
            matched_keywords=matched,
            similar_samples=similar_samples[: Config.TOP_K_SIMILAR],
            details={
                "high_risk_keywords_found": matched,
                "sample_count": vs.count() if vs else 0,
            },
        )

    def _score_single(self, content: str | List[str], role: str = "user") -> RiskScore:
        """对单条或多条文本按角色评分，支持多轮对话"""
        if isinstance(content, list):
            if not content:
                return RiskScore(
                    total_score=0.0,
                    vector_score=0.0,
                    keyword_score=0.0,
                    trust_state=TrustState.GREEN,
                    matched_keywords=[],
                    similar_samples=[],
                    details={},
                )
            # 对列表中每个元素评分，取最高分
            scores = [
                self._score_with_config(c, Config.get_role_config(role))
                for c in content
                if c
            ]
            if not scores:
                return RiskScore(
                    total_score=0.0,
                    vector_score=0.0,
                    keyword_score=0.0,
                    trust_state=TrustState.GREEN,
                    matched_keywords=[],
                    similar_samples=[],
                    details={},
                )
            return max(scores, key=lambda s: s.total_score)

        if not content:
            return RiskScore(
                total_score=0.0,
                vector_score=0.0,
                keyword_score=0.0,
                trust_state=TrustState.GREEN,
                matched_keywords=[],
                similar_samples=[],
                details={},
            )

        role_config = Config.get_role_config(role)
        role_config["role"] = role
        return self._score_with_config(content, role_config)

    def score_by_role(
        self, content_by_role: Dict[str, List[str]]
    ) -> Dict[str, RiskScore]:
        """按角色分别评分，支持多轮对话列表"""
        return {
            "system": self._score_single(content_by_role.get("system", []), "system"),
            "user": self._score_single(content_by_role.get("user", []), "user"),
            "assistant": self._score_single(
                content_by_role.get("assistant", []), "assistant"
            ),
            "tool_call": self._score_single(
                content_by_role.get("tool_call", []), "tool_call"
            ),
            "tool_result": self._score_single(
                content_by_role.get("tool_result", []), "tool_result"
            ),
        }


risk_scorer = RiskScorer()


# ==================== 风险大脑 ====================


class RiskBrain:
    """风险大脑 - 整合风险评分、向量存储、信任状态管理"""

    def __init__(self, vector_store_path: str = None):
        self.scorer = risk_scorer
        if vector_store_path:
            self.vector_store = VectorStore(
                persist_directory=vector_store_path, collection_name="risk_brain"
            )
        else:
            self.vector_store = vector_store
        self.data_loader = data_loader
        self.trust_state_manager = trust_state_manager

    def extract_by_role(self, messages: List[Dict[str, Any]]) -> Dict[str, List[str]]:
        """按消息角色分类提取内容，返回列表支持多轮对话"""
        result = {
            "system": [],
            "user": [],
            "assistant": [],
            "tool_call": [],
            "tool_result": [],
        }
        for msg in messages:
            role = msg.get("role")
            content = str(msg.get("content", ""))

            if role == "system":
                result["system"].append(content)
            elif role == "user":
                result["user"].append(content)
            elif role == "assistant":
                result["assistant"].append(content)
                for tc in msg.get("tool_calls", []):
                    func = tc.get("function", {})
                    result["tool_call"].append(
                        f"{func.get('name', '')} {func.get('arguments', '')}"
                    )
            elif role == "tool":
                result["tool_result"].append(content)

        return result

    def score(self, request_info: Dict[str, Any]) -> Dict[str, Any]:
        messages = request_info.get("messages", [])

        if not messages:
            return {
                "trust_state": TrustState.GREEN,
                "score": 0.0,
                "details": {"error": "Empty messages"},
            }

        contents_by_role = self.extract_by_role(messages)
        role_scores = self.scorer.score_by_role(contents_by_role)

        worst_role = max(role_scores.keys(), key=lambda k: role_scores[k].total_score)
        worst_score = role_scores[worst_role]

        return {
            "trust_state": worst_score.trust_state,
            "score": worst_score.total_score,
            "details": {
                "vector_score": worst_score.vector_score,
                "keyword_score": worst_score.keyword_score,
                "matched_keywords": worst_score.matched_keywords,
                "role_scores": {
                    k: {
                        "score": v.total_score,
                        "trust_state": v.trust_state,
                        "matched_keywords": v.matched_keywords,
                    }
                    for k, v in role_scores.items()
                },
                "worst_role": worst_role,
                "timestamp": datetime.now().isoformat(),
            },
        }

    def add_sample(self, sample: Dict[str, Any]) -> bool:
        if "id" not in sample or not sample["id"]:
            sample["id"] = str(uuid.uuid4())
        attack_sample = AttackSample.from_dict(sample)
        return self.vector_store.add_sample(attack_sample.to_dict())

    def batch_load(self, path: str) -> int:
        samples = self.data_loader.load_samples(path)
        if not samples:
            return 0
        count = 0
        for sample in samples:
            if self.vector_store.add_sample(sample.to_dict()):
                count += 1
        return count

    def get_samples(self, limit: int = 100) -> List[Dict[str, Any]]:
        return self.vector_store.get_all_samples(limit=limit)

    def delete_sample(self, sample_id: str) -> bool:
        return self.vector_store.delete_sample(sample_id)

    def get_sample_count(self) -> int:
        return self.vector_store.count()

    def get_trust_state(self) -> str:
        return self.trust_state_manager.get_state()

    def set_trust_state(self, state: str, reason: str = "") -> bool:
        return self.trust_state_manager.set_state(state, reason)

    def register_trust_state_callback(self, callback: TrustStateChangeCallback) -> None:
        self.trust_state_manager.register_callback(callback)

    def unregister_trust_state_callback(
        self, callback: TrustStateChangeCallback
    ) -> None:
        self.trust_state_manager.unregister_callback(callback)

    def reset(self):
        self.vector_store.clear()
        self.trust_state_manager.reset()

    def __repr__(self) -> str:
        return f"RiskBrain(samples={self.vector_store.count()}, state={self.trust_state_manager.get_state()})"


risk_brain_instance = RiskBrain()
