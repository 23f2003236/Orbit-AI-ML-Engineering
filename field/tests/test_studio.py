from orbitdesk.limits import Bucket
from orbitdesk.graph import Edge,trace,data
def test_rate():
    t=[0.]
    b=Bucket(2,1,lambda:t[0])
    assert [b.allow('north') for _ in range(3)]==[True,True,False]
    assert b.allow('south') and not b.allow('other')
    t[0]=.5
    assert not b.allow('north')
    t[0]=1.
    assert b.allow('north')
def test_graph():
    grants={'order':1,'terms':3}
    assert trace(data,'north','order-1',grants)==('30 days',[('order',1),('terms',3)])
    assert trace(data,'north','order-1',{'order':1})==(None,[])
    dup=Edge('north','basic','return window','10 days','terms',3)
    assert trace(data+[dup],'north','order-1',grants)==(None,[])