"""Predeclared offline promotion criteria."""
# Reuse latency percentile and SLO breach statistics from shift.py.
from .shift import stats
def decide(reference,candidate,violations):
    # Halt immediately on any policy violation before inspecting latency metrics.
    if violations:return "stop: policy"
    base,new=stats(reference),stats(candidate)
    # Require at least 100 observations in both arms so tail estimates are meaningful.
    if min(base["n"],new["n"])<100:return "collect more"
    # Stop if SLO breaches exceed 1% of candidate requests or p95 regresses over 10%.
    if new["breaches"]*100>new["n"]:return "stop: SLO"
    if new["p95"]>base["p95"]*1.1:return "stop: tail"
    return "review quality"
if __name__=="__main__":
    # Test three candidate latency profiles: within budget, tail regression, and >1% timeouts.
    control=[100]*100
    for candidate in [[110]*100,[130]*100,[100]*98+[None]*2]:
        print(decide(control,candidate,0))