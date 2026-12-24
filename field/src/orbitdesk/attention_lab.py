"""One causal attention head. Standard library only. Run python -m orbitdesk.attention_lab."""
from math import sqrt, exp, isclose
from itertools import accumulate

def dot(x,y):
    return sum(a*b for a,b in zip(x,y,strict=True))

def read(q,cache):
    if not cache or not q:raise ValueError("empty sequence")
    scores=[dot(q,key)/sqrt(len(q)) for key,_ in cache]
    peak=max(scores)
    weights=[exp(s-peak) for s in scores]
    z=sum(weights)
    probs=[w/z for w in weights]
    values=[v for _,v in cache]
    return probs,[dot(probs,col) for col in zip(*values,strict=True)]

def project(x):
    # Fixed projections Wq = Wk = I. Wv swaps the two coordinates.
    a,b=x
    return (a,b),(a,b),(b,a)

def full(xs):
    rows=[project(x) for x in xs]
    kv=[(k,v) for _,k,v in rows]
    # A prefix slice implements masking. Future keys never enter the denominator.
    return [read(q,kv[:i+1])[1] for i,(q,_,_) in enumerate(rows)]

def generate(xs):
    cache=[]
    for x in xs:
        q,k,v=project(x)
        cache.append((k,v))
        yield read(q,cache)[1]

if __name__=="__main__":
    xs=[(1,0),(0,1),(1,1)]
    cached=list(generate(xs))
    repeated=[full(xs[:i])[-1] for i in range(1,len(xs)+1)]
    assert cached==repeated
    assert full(xs)[:2]==full(xs[:2]+[(100,1)])[:2]
    for row in cached:print([round(v,4) for v in row])
    sizes=range(1,len(xs)+1)
    print("score pairs, full prefixes vs cached",sum(accumulate(sizes)),sum(sizes))