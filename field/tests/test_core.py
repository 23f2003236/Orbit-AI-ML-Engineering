from orbitdesk.policy import CASES, answer,baseline,evaluate
from orbitdesk.guard import containment_check,check_claim
from orbitdesk.tools import Intent,Workflow
from orbitdesk.research import research
from orbitdesk.gateway import Circuit,tool_loop
from orbitdesk.service import app
from orbitdesk.ingest import chunks
from orbitdesk.retrieval import fuse,metrics
from fastapi.testclient import TestClient
import pytest

def test_regression():
    assert evaluate(CASES,baseline)==(6,4,2)
    assert evaluate(CASES,lambda t,q:answer(t,q)[0])==(12,0,0)

@pytest.mark.parametrize("term,source",[("3","30"),("3","3.5"),("3%","3"),("5","15")])
def test_boundaries(term,source):
    assert containment_check(term,[source])==[term]

def test_review():
    assert check_claim("Free shipping",["Shipping costs 80"])[0].startswith("review")
    assert check_claim("Refunds take 5 days",["Delivery takes 5 days"])[0].startswith("review")

def test_replay(tmp_path):
    path=tmp_path/"demo.db"
    x=Intent("1","a",100)
    w=Workflow(path)
    w.propose(x)
    w.propose(x)
    with pytest.raises(ValueError):w.propose(Intent("1","a",120))
    with pytest.raises(PermissionError):w.confirm(x,reviewer="model")
    assert w.confirm(Intent("1","a",120),reviewer="human-reviewer")=="review"
    assert w.confirm(x,reviewer="human-reviewer")=="committed"
    w.db.close()
    restored=Workflow(path)
    assert restored.confirm(x,reviewer="human-reviewer")=="already committed"
    assert restored.db.execute("select count(*) from ledger").fetchone()==(1,)
    restored.db.close()

def test_limits():
    with pytest.raises(ValueError): research("north",list("12345"))
    assert metrics(["a","a","b"],{"a","b"})[:2]==(.5,1)
    assert fuse(["a","b"],["c","b"])[0]=="b"

def test_circuit():
    circuit=Circuit(limit=1,cooldown=10)
    def slow(): raise TimeoutError()
    with pytest.raises(TimeoutError): circuit.call(slow,lambda:1)
    with pytest.raises(RuntimeError): circuit.call(slow,lambda:4)
    assert circuit.call(lambda:12,lambda:12)==12

def test_tool_loop():
    def stub(model,messages,tools):
        if len(messages)==1:
            yield {"role":"assistant","tool_calls":[{"function":{"name":"lookup","arguments":{"question":"returns"}}}]}
        else:
            assert "30 days" in messages[-1]["content"]
            yield {"role":"assistant","content":"done"}
    assert tool_loop("demo","q","north",stub)=="done"

def test_span(tmp_path):
    path=tmp_path/"test.md"
    path.write_text("a b c d")
    got=list(chunks(path,"n",2,3,1))
    assert [x["text"] for x in got]==["a b c","c d"]
    with pytest.raises(ValueError):list(chunks(path,"n",2,2,2))

def test_api(monkeypatch):
    monkeypatch.setenv("DEMO_NORTH","first")
    monkeypatch.setenv("DEMO_SOUTH","second")
    client=TestClient(app)
    data={"question":"refund"}
    h={"x-demo-key":"first"}
    assert client.post("/ask",json=data).status_code==401
    assert client.post("/ask",headers=h,json={**data,"tenant":"south"}).status_code==422
    assert client.post("/ask",headers=h,json=data).json()["source"]=="N1"
    assert client.post("/ask",headers={"x-demo-key":"second"},json=data).json()["source"]=="S1"
    assert "event: verified" in client.post("/events",headers=h,json=data).text
    with client.websocket_connect("/session",headers=h) as ws:
        ws.send_json(data)
        assert ws.receive_json()["source"]=="N1"