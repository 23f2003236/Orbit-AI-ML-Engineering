# Standard stream, JSON, and path utilities for testing gateway and policy boundaries.
import io,json
from pathlib import Path
import pytest
from orbitdesk import gateway,policy,rollout,guard
# Verify streaming chunk extraction for both Ollama NDJSON and vLLM SSE wire formats.
@pytest.mark.parametrize("backend,wire",[
  ("ollama",b'{"message":{"content":"ok"},"done":true}\n'),
  ("vllm",b': ping\n\ndata: {"choices":[{"delta":{"content":"ok"}}]}\n\ndata: [DONE]\n')])
def test_stream(monkeypatch,backend,wire):
    # Stub low-level HTTP request to return an in-memory byte stream.
    monkeypatch.setattr(gateway,'request',lambda *_:io.BytesIO(wire))
    assert list(gateway.chat('m',[],backend,True))==[{'content':'ok'}]
# Confirm truncated Ollama streams without done:true raise EOFError instead of returning partial text.
def test_cut(monkeypatch):
    monkeypatch.setattr(gateway,'request',lambda *_:io.BytesIO(b'{"done":false}\n'))
    with pytest.raises(EOFError):list(gateway.chat('m',[],stream=True))
# Check every extra policy contract case resolves to its expected document ID.
def test_new_contract():
    rows=(Path(__file__).resolve().parents[1]/'documents/extra.jsonl').read_text().splitlines()
    for row in rows:
        scope,q,gold=json.loads(row)
        assert policy.answer(scope,q)[0]==gold
# Ensure rollout stops on policy violation even on a tiny single-sample canary.
def test_small_canary():
    assert rollout.decide([10],[11],1)=='stop: policy'
# Confirm numeric containment rejects prefix, suffix, percentage, and sign mismatches.
def test_token_direction():
    for a,b in [('3','3%'),('3.5','13.5'),('3','30'),('3.5','3.50'),('5','-5')]:
        assert guard.containment_check(a,[b])==[a]