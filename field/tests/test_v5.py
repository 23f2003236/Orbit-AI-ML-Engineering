# Standard async, combinatorics, and math helpers for v5 integration tests.
import asyncio
from contextlib import closing
from itertools import product
from math import log2
import pytest
from orbitdesk import knowledge as kb, support, stream
from orbitdesk.benchmark import load_cases
from orbitdesk.guard import check_claim
from orbitdesk.policy import answer, DOCS
from orbitdesk.retrieval import metrics

# Verify static policy answers match the SQLite knowledge store across all v5 cases.
@pytest.mark.parametrize("owner,question,gold",load_cases("documents/v5.jsonl"))
def test_policy_and_store_agree(owner,question,gold):
    assert answer(owner,question)[0]==gold
    with closing(kb.connect(":memory:")) as db:
        kb.publish(db,DOCS)
        _,hit=kb.retrieve(db,owner,question)
        assert (hit[1] if hit else None)==gold

def test_conflict_between_review_and_commit(tmp_path):
    # Propose a notice on the initial knowledge snapshot, then close and reopen the DB.
    path=tmp_path/"queue.db"
    with closing(kb.connect(path)) as db:
        kb.publish(db,DOCS)
        support.init(db)
        assert support.propose(db,"north","x","return window")=="waiting"
    # Publishing a new north rule invalidates the staged proposal, forcing a "recheck".
    with closing(kb.connect(path)) as db:
        kb.publish(db,[("north","N4","returns","New rule.")])
        approve=lambda:support.approve(db,"north","x","demo-supervisor")
        assert approve()=="recheck"
        assert not db.execute("SELECT * FROM notices").fetchall()
        # Revoking the conflicting north rule (and adding an unrelated south rule) allows commit.
        kb.revoke(db,"north","N4")
        kb.publish(db,[("south","N4","returns","Other shop.")])
        assert (approve(),approve())==("sent","already sent")
        assert db.execute("SELECT count(*) FROM notices").fetchone()==(1,)

def test_conflict_during_stream():
    # Confirm a conflicting policy published mid-stream halts output before verification.
    async def replay(db):
        async def connected():return False
        events=stream.events(db,"north","return window",connected)
        assert (await anext(events))[0]=="accepted"
        assert (await anext(events))[0]=="delta"
        # Inject a new north policy doc mid-stream and assert the stream emits "stopped".
        kb.publish(db,[("north","N5","returns","Conflicting policy.")])
        assert [event async for event,_ in events]==["stopped"]
    with closing(kb.connect(":memory:")) as db:
        kb.publish(db,DOCS)
        asyncio.run(replay(db))

# Ambiguous numeric ranges, leap-year/non-leap dates, and malformed amounts must trigger review.
@pytest.mark.parametrize("text",["3--5","3 - -5","3–+5","2026-02-29","₹1,22","1.2.3"])
def test_ambiguous_even_when_copied(text):
    assert check_claim(text,[text])[0]=="review numeric format"

# Exhaustively verify recall@k, MRR, and nDCG@k preserve duplicate slots in top-k rankings.
def test_metrics_keep_original_slots():
    for items in product("abx",repeat=4):
        for k in range(1,5):
            top=items[:k]
            # Compute first-occurrence 1-based ranks for each gold key present in top-k.
            ranks=sorted(top.index(key)+1 for key in "ab" if key in top)
            ideal=1+(1/log2(3) if k>1 else 0)
            expected=len(ranks)/2,1/ranks[0] if ranks else 0,sum(1/log2(r+1) for r in ranks)/ideal
            assert metrics(items,{"a","b"},k)==pytest.approx(expected)