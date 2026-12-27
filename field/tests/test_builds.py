"""Offline acceptance checks for portfolio examples."""
from pathlib import Path
from runpy import run_path
import json
import pytest
from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[1]
rag = run_path(str(ROOT / "multilingual.py"))
api = run_path(str(ROOT / "campaign_api.py"))


@pytest.mark.parametrize("answer,expected", [
    ('{"source":"p","answer":"14 days"}', ("p","14 days")),
    ('{"source":"private","answer":"14 days"}', None),
    ('{"source":"p","answer":" "}', None),
    ("null", None), ("invalid", None)
])
def test_source_gate(answer, expected):
    def invoke(model, messages):
        yield {"content":answer}
    assert rag["cited_answer"]("when?",["p"],{"p":"14 days"},"fake",invoke) == expected


def test_revocation_during_answer():
    active = {"p":"14 days"}
    def invoke(model, messages):
        active.clear()
        yield {"content":'{"source":"p","answer":"14 days"}'}
    assert rag["cited_answer"]("when?",["p"],active,"fake",invoke) is None


def test_batch_and_http_boundary(tmp_path,monkeypatch):
    artifact = dict(version="fixture", bias=0, previous=1, pdays=0, effects={})
    path = tmp_path / "fixture.json"
    path.write_text(json.dumps(artifact),encoding="utf8")
    monkeypatch.setenv("CAMPAIGN_MODEL",str(path))
    row = dict(previous=0,pdays=-1,poutcome="unknown")
    with TestClient(api["create_app"]()) as client:
        single = client.post("/v1/predict",json=row)
        assert single.json() == {"version":"fixture","score":.5}
        assert client.post("/v1/batch",json=[row,row]).json() == [single.json()]*2
        for patch in [dict(previous=True),dict(duration=30),dict(previous=-1)]:
            assert client.post("/v1/predict",json={**row,**patch}).status_code == 422
