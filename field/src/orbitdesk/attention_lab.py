"""One causal attention head. Standard library only. Run python -m orbitdesk.attention_lab."""
from math import sqrt, exp, isclose
from itertools import accumulate

def dot(x,y):
    # Compute the inner product while enforcing matching vector lengths via strict zip.
    return sum(a*b for a,b in zip(x,y,strict=True))

def read(q,cache):
    # Require a non-empty query and at least one cached (key, value) pair to attend over.
    if not cache or not q:raise ValueError("empty sequence")
    # Scale dot-product logits by 1/sqrt(d_k) to keep softmax magnitudes stable.
    scores=[dot(q,key)/sqrt(len(q)) for key,_ in cache]
    # Subtract the max score before exponentiating to avoid floating-point overflow.
    peak=max(scores)
    weights=[exp(s-peak) for s in scores]
    z=sum(weights)
    probs=[w/z for w in weights]
    # Form the attention output as the probability-weighted sum across value coordinates.
    values=[v for _,v in cache]
    return probs,[dot(probs,col) for col in zip(*values,strict=True)]

def project(x):
    # Fixed projections Wq = Wk = I. Wv swaps the two coordinates.
    a,b=x
    return (a,b),(a,b),(b,a)

def full(xs):
    # Pre-project the entire sequence up front, mimicking full-sequence prefill.
    rows=[project(x) for x in xs]
    kv=[(k,v) for _,k,v in rows]
    # A prefix slice implements masking. Future keys never enter the denominator.
    return [read(q,kv[:i+1])[1] for i,(q,_,_) in enumerate(rows)]

def generate(xs):
    # Stream one token at a time while appending each (key, value) to an incremental KV cache.
    cache=[]
    for x in xs:
        q,k,v=project(x)
        cache.append((k,v))
        yield read(q,cache)[1]

if __name__=="__main__":
    # Verify incremental KV-cached decoding matches recomputing full prefixes at every step.
    xs=[(1,0),(0,1),(1,1)]
    cached=list(generate(xs))
    repeated=[full(xs[:i])[-1] for i in range(1,len(xs)+1)]
    assert cached==repeated
    # Confirm causal invariance: appending a large future token does not alter earlier outputs.
    assert full(xs)[:2]==full(xs[:2]+[(100,1)])[:2]
    for row in cached:print([round(v,4) for v in row])
    # Compare quadratic prefix recomputation work against linear incremental KV-cache work.
    sizes=range(1,len(xs)+1)
    print("score pairs, full prefixes vs cached",sum(accumulate(sizes)),sum(sizes))