from collections import Counter
from math import ceil
def stats(ms):
    if not ms:raise ValueError("missing requests")
    safe=sorted(t if t is not None else float("inf") for t in ms)
    return {"n":len(ms),"p95":safe[ceil(.95*len(ms))-1],
            "breaches":sum(t>1000 for t in safe)}
def tv(left,right):
    a,b=Counter(left),Counter(right)
    if not a or not b:raise ValueError("empty slice")
    return .5*sum(abs(a[k]/len(left)-b[k]/len(right)) for k in a.keys()|b.keys())
if __name__=="__main__":
    print(stats([110]*96+[1300]*3+[None]))
    print("traffic mix shift",round(tv(["en"]*8+["hi"]*2,["en"]*5+["hi"]*5),3))