import sqlite3,math
from contextlib import closing
import pytest
from orbitdesk import attention_lab as head, lifecycle, preference, registry

def test_causal_cache_and_stability():
    xs=[(1,0),(0,1),(1,1),(10_000,3)]
    for i,v in enumerate(head.generate(xs)):
        assert v==pytest.approx(head.full(xs[:i+1])[-1])
    assert head.full(xs)[:3]==head.full(xs[:3])
    weights,value=head.read((0,0),[((1,2),(0,4)),((0,4),(2,4))])
    assert weights==[.5,.5] and value==[1,4]

def test_preference_margin_and_derivative():
    ref=(-4.,-6.)
    assert preference.loss(ref,ref)==pytest.approx(math.log(2))
    assert preference.loss((-3.,-7.),ref)<preference.loss(ref,ref)
    assert preference.loss((-100.,-102.),ref)==preference.loss(ref,ref)
    assert math.isfinite(preference.loss((-1e6,-1),ref))
    eps=1e-6
    f=lambda d:preference.loss((-4+d,-6),ref)
    assert preference.update(0)==pytest.approx((f(-eps)-f(eps))/(2*eps))

def test_restart_cancel_and_replay(tmp_path):
    path=tmp_path/"tasks.db"
    with closing(sqlite3.connect(path)) as db:
        lifecycle.setup(db)
        lifecycle.move(db,"n","task",0,"submitted")
        lifecycle.move(db,"n","task",1,"working")
    with closing(sqlite3.connect(path)) as db:
        lifecycle.move(db,"n","task",2,"canceled")
        for rev in [2,3]:
            with pytest.raises(ValueError):lifecycle.move(db,"n","task",rev,"completed")
        assert lifecycle.resume(db,"n","task",1)==[(2,"working"),(3,"canceled")]
        assert lifecycle.resume(db,"s","task",0)==[]

def test_release_pairs():
    base=[("a",True,False,20,2)]
    assert registry.gate(base,base,2)==("canary",[],2)
    assert registry.gate(base,base,1)[0]=="hold"
    assert registry.gate(base,[("a",True,True,5,1)],2)[0]=="hold"
    with pytest.raises(ValueError):registry.gate(base*2,base,2)
    with pytest.raises(ValueError):registry.gate(base,[("b",True,False,2,1)],2)