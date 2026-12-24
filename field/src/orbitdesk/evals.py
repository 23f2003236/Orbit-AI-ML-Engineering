"""A fixed, paired bootstrap over the rows. Use independent clusters when needed."""
from random import Random
from statistics import mean
from .policy import CASES,answer,baseline
def compare(rows,seed=23):
    rng=Random(seed)
    deltas=[]
    for t,q,g in rows:
        old=int(baseline(t,q)==g)
        new=int(answer(t,q)[0]==g)
        deltas.append(new-old)
    if not deltas:raise ValueError("supply labelled cases")
    draws=sorted(mean(rng.choices(deltas,k=len(rows))) for _ in range(2000))
    return tuple(round(v,3) for v in (mean(deltas),draws[49],draws[1949]))
if __name__=="__main__":
    print("descriptive only",compare(CASES))