# Frequency counter and ceiling index helper for percentile calculation.
from collections import Counter
from math import ceil
def stats(ms):
    # Require at least one sample and treat None (timeouts/failures) as infinite latency.
    if not ms:raise ValueError("missing requests")
    safe=sorted(t if t is not None else float("inf") for t in ms)
    # Return sample count, 95th percentile latency, and count exceeding the 1000 ms SLO.
    return {"n":len(ms),"p95":safe[ceil(.95*len(ms))-1],
            "breaches":sum(t>1000 for t in safe)}
def tv(left,right):
    # Compute Total Variation distance (0 to 1) between two discrete category distributions.
    a,b=Counter(left),Counter(right)
    if not a or not b:raise ValueError("empty slice")
    return .5*sum(abs(a[k]/len(left)-b[k]/len(right)) for k in a.keys()|b.keys())
if __name__=="__main__":
    # Show tail latency metrics with timeouts and TV shift between two language mixes.
    print(stats([110]*96+[1300]*3+[None]))
    print("traffic mix shift",round(tv(["en"]*8+["hi"]*2,["en"]*5+["hi"]*5),3))