"""Predeclared offline promotion criteria."""
from .shift import stats
def decide(reference,candidate,violations):
    if violations:return "stop: policy"
    base,new=stats(reference),stats(candidate)
    if min(base["n"],new["n"])<100:return "collect more"
    if new["breaches"]*100>new["n"]:return "stop: SLO"
    if new["p95"]>base["p95"]*1.1:return "stop: tail"
    return "review quality"
if __name__=="__main__":
    control=[100]*100
    for candidate in [[110]*100,[130]*100,[100]*98+[None]*2]:
        print(decide(control,candidate,0))