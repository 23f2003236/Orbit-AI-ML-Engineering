"""Offline acceptance checks for portfolio examples."""
# Load standalone portfolio modules via run_path without modifying sys.path.
from pathlib import Path
from runpy import run_path
import json
import pytest
from fastapi.testclient import TestClient


# Execute multilingual.py and campaign_api.py in isolated namespaces for testing.
ROOT = Path(__file__).resolve().parents[1]
rag = run_path(str(ROOT / "multilingual.py"))
api = run_path(str(ROOT / "campaign_api.py"))


# Verify cited_answer rejects non-supplied keys, blank answers, null, and invalid JSON.
@pytest.mark.parametrize("answer,expected", [
    ('{"source":"p","answer":"14 days"}', ("p","14 days")),
    ('{"source":"private","answer":"14 days"}', None),
    ('{"source":"p","answer":" "}', None),
    ("null", None), ("invalid", None)
])
def test_source_gate(answer, expected):
    # Stub LLM invocation to yield a single canned payload string.
    def invoke(model, messages):
        yield {"content":answer}
    assert rag["cited_answer"]("when?",["p"],{"p":"14 days"},"fake",invoke) == expected


def test_revocation_during_answer():
    # Simulate a document being revoked mid-generation before citation verification.
    active = {"p":"14 days"}
    def invoke(model, messages):
        active.clear()
        yield {"content":'{"source":"p","answer":"14 days"}'}
    # Output must be dropped because the cited source is no longer active.
    assert rag["cited_answer"]("when?",["p"],active,"fake",invoke) is None


def test_batch_and_http_boundary(tmp_path,monkeypatch):
    # Write a minimal zero-slope fixture model JSON and point CAMPAIGN_MODEL to it.
    artifact = dict(version="fixture", bias=0, previous=1, pdays=0, effects={})
    path = tmp_path / "fixture.json"
    path.write_text(json.dumps(artifact),encoding="utf8")
    monkeypatch.setenv("CAMPAIGN_MODEL",str(path))
    row = dict(previous=0,pdays=-1,poutcome="unknown")
    # Verify single/batch score parity (sigmoid(0) == 0.5) and strict 422 schema rejections.
    with TestClient(api["create_app"]()) as client:
        single = client.post("/v1/predict",json=row)
        assert single.json() == {"version":"fixture","score":.5}
        assert client.post("/v1/batch",json=[row,row]).json() == [single.json()]*2
        # Reject boolean coercion, unknown extra fields, and out-of-range integers.
        for patch in [dict(previous=True),dict(duration=30),dict(previous=-1)]:
            assert client.post("/v1/predict",json={**row,**patch}).status_code == 422
