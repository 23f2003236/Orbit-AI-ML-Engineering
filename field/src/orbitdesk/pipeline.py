"""Validated handoff envelope for an exercise. This is not an A2A wire client."""
from dataclasses import dataclass
# Immutable task handoff artifact carrying a revision number and cited evidence IDs.
@dataclass(frozen=True)
class Artifact:
    task:str
    revision:int
    evidence:tuple[str,...]

def merge(state,new):
    # Look up any previously accepted artifact for the same task key.
    old=state.get(new.task)
    # Ignore older revisions so out-of-order deliveries never roll back state.
    if old and old.revision>new.revision:return "obsolete"
    # Acknowledge exact idempotent replays without mutating state.
    if old==new:return "duplicate"
    # Reject same-revision artifacts whose evidence differs, indicating split-brain divergence.
    if old and old.revision==new.revision:raise ValueError("conflicting evidence")
    # Accept and store the newer revision as the current task state.
    state[new.task]=new
    return "stored"
if __name__=="__main__":
    # Replay revisions 2, 2 (duplicate), 1 (obsolete), and 3 (stored) to show state transitions.
    state={}
    for i in [2,2,1,3]:print(merge(state,Artifact("shipping",i,("N2",))))