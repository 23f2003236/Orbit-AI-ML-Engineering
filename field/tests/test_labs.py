# Standard SQLite, math, and connection-closing helpers for lab module tests.
import sqlite3,math
from contextlib import closing
import pytest
from orbitdesk import attention_lab as head, lifecycle, preference, registry

def test_causal_cache_and_stability():
    # Verify incremental KV-cached generation matches full causal attention at each step.
    xs=[(1,0),(0,1),(1,1),(10_000,3)]
    for i,v in enumerate(head.generate(xs)):
        assert v==pytest.approx(head.full(xs[:i+1])[-1])
    # Confirm prefix invariance and stable softmax weighting on equal-score keys.
    assert head.full(xs)[:3]==head.full(xs[:3])
    weights,value=head.read((0,0),[((1,2),(0,4)),((0,4),(2,4))])
    assert weights==[.5,.5] and value==[1,4]

def test_preference_margin_and_derivative():
    # Check DPO-style preference loss decreases as chosen margin improves over reference.
    ref=(-4.,-6.)
    assert preference.loss(ref,ref)==pytest.approx(math.log(2))
    assert preference.loss((-3.,-7.),ref)<preference.loss(ref,ref)
    # Confirm shift invariance and numerical stability under extreme log-prob magnitudes.
    assert preference.loss((-100.,-102.),ref)==preference.loss(ref,ref)
    assert math.isfinite(preference.loss((-1e6,-1),ref))
    # Validate analytical gradient update(0) against a central finite difference.
    eps=1e-6
    f=lambda d:preference.loss((-4+d,-6),ref)
    assert preference.update(0)==pytest.approx((f(-eps)-f(eps))/(2*eps))

def test_restart_cancel_and_replay(tmp_path):
    # Persist initial task transitions to SQLite, then simulate a process restart.
    path=tmp_path/"tasks.db"
    with closing(sqlite3.connect(path)) as db:
        lifecycle.setup(db)
        lifecycle.move(db,"n","task",0,"submitted")
        lifecycle.move(db,"n","task",1,"working")
    # Reopen DB, cancel the task, reject invalid post-cancel or stale-rev moves, and replay cursor.
    with closing(sqlite3.connect(path)) as db:
        lifecycle.move(db,"n","task",2,"canceled")
        for rev in [2,3]:
            with pytest.raises(ValueError):lifecycle.move(db,"n","task",rev,"completed")
        # Verify cursor replay returns only events after seq=1 and respects tenant scoping.
        assert lifecycle.resume(db,"n","task",1)==[(2,"working"),(3,"canceled")]
        assert lifecycle.resume(db,"s","task",0)==[]

def test_release_pairs():
    # Check release gate passes identical clean pairs, holds on small n or regressions, and rejects mismatches.
    base=[("a",True,False,20,2)]
    assert registry.gate(base,base,2)==("canary",[],2)
    assert registry.gate(base,base,1)[0]=="hold"
    assert registry.gate(base,[("a",True,True,5,1)],2)[0]=="hold"
    # Reject duplicate case IDs and mismatched case sets between baseline and candidate.
    with pytest.raises(ValueError):registry.gate(base*2,base,2)
    with pytest.raises(ValueError):registry.gate(base,[("b",True,False,2,1)],2)