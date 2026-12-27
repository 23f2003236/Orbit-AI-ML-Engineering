# Standard async, SQLite, and path utilities plus FastAPI TestClient.
import json,pytest,sys,asyncio,sqlite3
from types import SimpleNamespace
from pathlib import Path
from fastapi.testclient import TestClient
from orbitdesk import benchmark,guard,stream,knowledge as kb
from orbitdesk.service import app
from orbitdesk.policy import answer,DOCS
from orbitdesk.retrieval import metrics
# Make top-level field scripts (verify.py, solutions.py) importable during pytest runs.
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import verify,solutions

# Verify every benchmark JSONL fixture resolves to its gold document ID.
@pytest.mark.parametrize("path",["review","extra"])
def test_cases(path):
    rows=benchmark.load_cases(Path(__file__).parents[1]/"documents"/(path+".jsonl"))
    assert all(answer(t,q)[0]==key for t,q,key in rows)
# Confirm malformed benchmark rows exit with status code 2 instead of silently skipping.
@pytest.mark.parametrize("row",["", "bad json",'["north","q"]','["north","q","S1"]'])
def test_malformed(tmp_path,row):
    p=tmp_path/"set.jsonl"
    p.write_text(row)
    with pytest.raises(SystemExit) as e:benchmark.main([str(p),"--enforce"])
    assert e.value.code==2
# Check CLI gate returns 0 for the valid policy and 1 when enforcing weak baselines.
def test_exit():
    assert benchmark.main(["--enforce"])==0
    for fn in ("refuse","legacy"):
        assert benchmark.main(["--candidate",fn,"--enforce"])==1
# Verify numeric guard detects range, calendar date, currency, and sign mismatches.
@pytest.mark.parametrize("pair",[("3-9","3-5"),("2025-02-28","2025-02-01"),("₹1,250","₹1,251"),("-5","+5")])
def test_guard(pair):
    assert guard.containment_check(pair[0],[pair[1]])==[pair[0]]
# Reject malformed numeric/date tokens even when copied verbatim and guard invalid k values.
def test_invalid():
    for x in ("3,5","2025-02-30","1.2.3"):
        assert guard.check_claim(x,[x])[0].startswith("review")
    for k in (0,-1,True):
        with pytest.raises(ValueError):metrics(['r'],{'r'},k)
# Mutation-test verify.run: reference solutions must pass while injected bugs must fail.
def test_mutations():
    assert verify.run(solutions)
    for change in [dict(recall=lambda r,g,k:len(set(r[:max(k,0)]))/len(g) if g else None),
                   dict(empty="SELECT id FROM accounts WHERE id='d'")]:
        suspect=SimpleNamespace(**{**vars(solutions),**change})
        assert not verify.run(suspect)

def test_api(tmp_path,monkeypatch):
    # Initialize an isolated SQLite store and configure tenant/reviewer keys via env vars.
    path=str(tmp_path/"store.db")
    for key,v in dict(DEMO_NORTH="n",DEMO_SOUTH="s",DEMO_STORE=path,DEMO_REVIEWER="r").items():
        monkeypatch.setenv(key,v)
    db=kb.connect(path)
    kb.publish(db,DOCS)
    client=TestClient(app)
    h={"x-demo-key":"n"}
    body=dict(question="return window")
    # Check trace header and ordered SSE lifecycle events plus abstention on unknown queries.
    res=client.post("/events",headers=h,json=body)
    assert res.headers["x-trace-id"] and res.text.index("accepted")<res.text.index("delta")<res.text.index("verified")
    assert client.post("/ask",headers=h,json={"question":"refund without receipt"}).json()["source"] is None
    # Verify proposal creation, payload-conflict 409, reviewer auth 403, and idempotent approval.
    assert client.post("/proposals/a",headers=h,json=body).json()["state"]=="waiting"
    assert client.post("/proposals/a",headers=h,json={"question":"shipping"}).status_code==409
    assert client.post("/review/a",headers=h).status_code==403
    h["x-reviewer"]="r"
    assert client.post("/review/a",headers=h).json()["state"]=="sent"
    assert client.post("/review/a",headers=h).json()["state"]=="already sent"
    # Revoking cited evidence between proposal and approval must force a "recheck" state.
    client.post("/proposals/b",headers=h,json=body)
    kb.revoke(db,"north","N1")
    assert client.post("/review/b",headers=h).json()["state"]=="recheck"
    assert db.execute("select count(*) from notices").fetchone()[0]==1
    db.close()

# Test all SSE stream failure modes: disconnect, mid-stream revocation, timeout, EOF, and bad text.
@pytest.mark.parametrize("case",["disconnect","revocation","timeout","partial","wrong"])
def test_stream(case):
    async def demo():
        db=kb.connect(":memory:")
        kb.publish(db,DOCS)
        seen=[]
        closed=[]
        # Simulate client disconnect right after the first delta event.
        async def off():return case=="disconnect" and "delta" in seen
        async def gen(text):
            # Inject each failure scenario while ensuring generator cleanup (finally) runs.
            try:
                if case=="timeout":raise TimeoutError
                yield "Returns"
                if case=="partial":raise EOFError
                if case=="revocation":kb.revoke(db,"north","N1")
                yield "bad" if case=="wrong" else "are"
            finally:closed.append(True)
        # Collect emitted SSE event names and verify exact terminal state per scenario.
        async for name,_ in stream.events(db,"north","refund",off,gen):seen.append(name)
        assert closed and seen[0]=="accepted"
        if case=="timeout":assert seen[1]=="fallback" and seen[-1]=="verified"
        elif case=="disconnect":assert seen==["accepted","delta"]
        else:assert seen==["accepted","delta","stopped"]
        db.close()
    asyncio.run(demo())