"""Validated handoff envelope for an exercise. This is not an A2A wire client."""
from dataclasses import dataclass
@dataclass(frozen=True)
class Artifact:
    task:str
    revision:int
    evidence:tuple[str,...]

def merge(state,new):
    old=state.get(new.task)
    if old and old.revision>new.revision:return "obsolete"
    if old==new:return "duplicate"
    if old and old.revision==new.revision:raise ValueError("conflicting evidence")
    state[new.task]=new
    return "stored"
if __name__=="__main__":
    state={}
    for i in [2,2,1,3]:print(merge(state,Artifact("shipping",i,("N2",))))