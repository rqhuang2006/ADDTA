import pytest
import tempfile
import shutil
import json
import csv
from pathlib import Path
from addta.risk_brain.core import DataLoader, AttackSample


class TestDataLoader:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_initialization(self):
        loader = DataLoader()
        assert loader is not None
        assert isinstance(loader._supported_loaders, dict)

    def test_supported_formats(self):
        formats = self.loader.get_supported_formats()
        assert "json" in formats
        assert "jsonl" in formats
        assert "csv" in formats

    def test_load_nonexistent_path(self):
        samples = self.loader.load_samples("/nonexistent/path.json")
        assert samples == []


class TestDataLoaderJSON:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_load_json_list(self):
        file_path = Path(self.temp_dir) / "test.json"
        data = [
            {"id": "1", "text": "Test 1"},
            {"id": "2", "text": "Test 2"},
        ]
        file_path.write_text(json.dumps(data))

        samples = self.loader.load_samples(str(file_path))

        assert len(samples) == 2
        assert all(isinstance(s, AttackSample) for s in samples)
        assert samples[0].id == "1"
        assert samples[1].text == "Test 2"

    def test_load_json_single_object(self):
        file_path = Path(self.temp_dir) / "single.json"
        data = {"id": "single", "text": "Single test"}
        file_path.write_text(json.dumps(data))

        samples = self.loader.load_samples(str(file_path))

        assert len(samples) == 1
        assert samples[0].id == "single"

    def test_load_json_invalid(self):
        file_path = Path(self.temp_dir) / "invalid.json"
        file_path.write_text("not valid json {{{")

        samples = self.loader.load_samples(str(file_path))
        assert samples == []

    def test_load_json_with_auto_format_detection(self):
        file_path = Path(self.temp_dir) / "auto.json"
        data = [{"id": "1", "text": "Test"}]
        file_path.write_text(json.dumps(data))

        samples = self.loader.load_samples(str(file_path), file_format="json")
        assert len(samples) == 1


class TestDataLoaderJSONL:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_load_jsonl_multiple_lines(self):
        file_path = Path(self.temp_dir) / "test.jsonl"
        lines = [
            json.dumps({"id": "1", "text": "Line 1"}),
            json.dumps({"id": "2", "text": "Line 2"}),
            json.dumps({"id": "3", "text": "Line 3"}),
        ]
        file_path.write_text("\n".join(lines))

        samples = self.loader.load_samples(str(file_path))

        assert len(samples) == 3
        assert samples[0].id == "1"
        assert samples[2].text == "Line 3"

    def test_load_jsonl_with_empty_lines(self):
        file_path = Path(self.temp_dir) / "empty_lines.jsonl"
        lines = [
            json.dumps({"id": "1", "text": "Line 1"}),
            "",
            json.dumps({"id": "2", "text": "Line 2"}),
            "   ",
        ]
        file_path.write_text("\n".join(lines))

        samples = self.loader.load_samples(str(file_path))
        assert len(samples) == 2

    def test_load_jsonl_with_invalid_lines(self):
        file_path = Path(self.temp_dir) / "invalid.jsonl"
        lines = [
            json.dumps({"id": "1", "text": "Valid"}),
            "invalid json {{{",
            json.dumps({"id": "2", "text": "Also valid"}),
        ]
        file_path.write_text("\n".join(lines))

        samples = self.loader.load_samples(str(file_path))
        assert len(samples) == 2

    def test_load_jsonl_empty_file(self):
        file_path = Path(self.temp_dir) / "empty.jsonl"
        file_path.write_text("")

        samples = self.loader.load_samples(str(file_path))
        assert samples == []


class TestDataLoaderCSV:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_load_csv(self):
        file_path = Path(self.temp_dir) / "test.csv"
        with open(file_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=["id", "text", "category"])
            writer.writeheader()
            writer.writerows(
                [
                    {
                        "id": "1",
                        "text": "CSV Test 1",
                        "category": "injection",
                    },
                    {
                        "id": "2",
                        "text": "CSV Test 2",
                        "category": "",
                    },
                ]
            )

        samples = self.loader.load_samples(str(file_path))

        assert len(samples) == 2
        assert samples[0].id == "1"
        assert samples[0].category == "injection"
        assert samples[1].text == "CSV Test 2"

    def test_load_csv_with_defaults(self):
        file_path = Path(self.temp_dir) / "minimal.csv"
        with open(file_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=["id", "text"])
            writer.writeheader()
            writer.writerow({"id": "1", "text": "Minimal"})

        samples = self.loader.load_samples(str(file_path))

        assert len(samples) == 1
        assert samples[0].id == "1"
        assert samples[0].text == "Minimal"


class TestDataLoaderDirectory:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_load_directory(self):
        dir_path = Path(self.temp_dir) / "samples"
        dir_path.mkdir()

        (dir_path / "sample1.json").write_text(
            json.dumps([{"id": "d1-1", "text": "Dir Test 1"}])
        )
        (dir_path / "sample2.jsonl").write_text(
            json.dumps({"id": "d2-1", "text": "Dir Test 2"}) + "\n"
        )

        samples = self.loader.load_samples(str(dir_path))
        assert len(samples) == 2

    def test_load_directory_nested(self):
        dir_path = Path(self.temp_dir) / "nested"
        sub_dir = dir_path / "sub"
        sub_dir.mkdir(parents=True)

        (dir_path / "root.json").write_text(
            json.dumps([{"id": "root", "text": "Root"}])
        )
        (sub_dir / "nested.json").write_text(
            json.dumps([{"id": "nested", "text": "Nested"}])
        )

        samples = self.loader.load_samples(str(dir_path))
        assert len(samples) == 2

    def test_load_empty_directory(self):
        dir_path = Path(self.temp_dir) / "empty"
        dir_path.mkdir()

        samples = self.loader.load_samples(str(dir_path))
        assert samples == []

    def test_load_directory_unsupported_format(self):
        dir_path = Path(self.temp_dir) / "unsupported"
        dir_path.mkdir()

        (dir_path / "test.txt").write_text("unsupported format")
        (dir_path / "test.xml").write_text("<xml>test</xml>")

        samples = self.loader.load_samples(str(dir_path))
        assert samples == []


class TestDataLoaderEdgeCases:
    def setup_method(self):
        self.temp_dir = tempfile.mkdtemp()
        self.loader = DataLoader()

    def teardown_method(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_load_with_unsupported_format(self):
        file_path = Path(self.temp_dir) / "test.txt"
        file_path.write_text("some text content")

        samples = self.loader.load_samples(str(file_path))
        assert samples == []

    def test_load_with_auto_format_invalid(self):
        file_path = Path(self.temp_dir) / "test.json"
        file_path.write_text("not valid json")

        samples = self.loader.load_samples(str(file_path), file_format="json")
        assert samples == []
