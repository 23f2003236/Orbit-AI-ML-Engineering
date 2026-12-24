import io,json
from pathlib import Path
import pytest
from orbitdesk import gateway,policy,rollout,guard
@pytest.mark.parametrize("backend,wire",[
  ("ollama",b'{"message":{"content":"ok"},"done":true}\n'),
  ("vllm",b': ping\n\ndata: {"choices":[{"delta":{"content":"ok"}}]}\n\ndata: [DONE]\n')])
def test_stream(monkeypatch,backend,wire):
    monkeypatch.setattr(gateway,'request',lambda *_:io.BytesIO(wire))
    assert list(gateway.chat('m',[],backend,True))==[{'content':'ok'}]
def test_cut(monkeypatch):
    monkeypatch.setattr(gateway,'request',lambda *_:io.BytesIO(b'{"done":false}\n'))
    with pytest.raises(EOFError):list(gateway.chat('m',[],stream=True))
def test_new_contract():
    rows=(Path(__file__).resolve().parents[1]/'documents/extra.jsonl').read_text().splitlines()
    for row in rows:
        scope,q,gold=json.loads(row)
        assert policy.answer(scope,q)[0]==gold
def test_small_canary():
    assert rollout.decide([10],[11],1)=='stop: policy'
def test_token_direction():
    for a,b in [('3','3%'),('3.5','13.5'),('3','30'),('3.5','3.50'),('5','-5')]:
        assert guard.containment_check(a,[b])==[a]