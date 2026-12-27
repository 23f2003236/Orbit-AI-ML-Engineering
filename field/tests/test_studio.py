# Import token-bucket rate limiter and policy graph tracer.
from orbitdesk.limits import Bucket
from orbitdesk.graph import Edge,trace,data
def test_rate():
    # Use a mutable clock stub to test burst capacity, unknown tenants, and refill timing.
    t=[0.]
    b=Bucket(2,1,lambda:t[0])
    assert [b.allow('north') for _ in range(3)]==[True,True,False]
    assert b.allow('south') and not b.allow('other')
    # Half-second elapsed is below the 1-second refill interval; full second refills one token.
    t[0]=.5
    assert not b.allow('north')
    t[0]=1.
    assert b.allow('north')
def test_graph():
    # Verify graph trace succeeds with all required grants and abstains when a grant is missing.
    grants={'order':1,'terms':3}
    assert trace(data,'north','order-1',grants)==('30 days',[('order',1),('terms',3)])
    assert trace(data,'north','order-1',{'order':1})==(None,[])
    # Ambiguous duplicate edges under the same path must abstain rather than pick arbitrarily.
    dup=Edge('north','basic','return window','10 days','terms',3)
    assert trace(data+[dup],'north','order-1',grants)==(None,[])