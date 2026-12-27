"""A fixed, paired bootstrap over the rows. Use independent clusters when needed."""
from random import Random
from statistics import mean
from .policy import CASES,answer,baseline
def compare(rows,seed=23):
    # Use a seeded PRNG so paired bootstrap confidence intervals are reproducible.
    rng=Random(seed)
    deltas=[]
    # Compute the per-case paired accuracy difference (+1, 0, or -1) between new and baseline policies.
    for t,q,g in rows:
        old=int(baseline(t,q)==g)
        new=int(answer(t,q)[0]==g)
        deltas.append(new-old)
    if not deltas:raise ValueError("supply labelled cases")
    # Resample paired deltas with replacement 2000 times and report the mean and 95% interval bounds.
    draws=sorted(mean(rng.choices(deltas,k=len(rows))) for _ in range(2000))
    return tuple(round(v,3) for v in (mean(deltas),draws[49],draws[1949]))
if __name__=="__main__":
    # Run the bootstrap on the built-in synthetic cases (note: descriptive only on small suites).
    print("descriptive only",compare(CASES))