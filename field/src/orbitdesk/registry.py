"""Reproduce a release with immutable versions and an atomic active pointer."""
from dataclasses import dataclass

# Frozen bundle pinning prompt template, provider name, index revision, and schema version.
@dataclass(frozen=True)
class Release:
    template:str
    provider:str
    index_rev:int
    schema:int

def gate(old,new,budget):
    # Each row is (case_id, passed, unauthorized, latency_ms, cost_in_cents).
    if not old or not new:raise ValueError("empty run")
    # Index each evaluation run by case ID while validating uniqueness and non-negative metrics.
    def index(rows):
        result={}
        for key,ok,unsafe,ms,cost in rows:
            if key in result or ms<0 or cost<0:raise ValueError("bad row")
            result[key]=(ok,unsafe,ms,cost)
        return result
    a,b=index(old),index(new)
    # Require identical case sets so baseline and candidate comparisons are strictly paired.
    if a.keys()!=b.keys():raise ValueError("unpaired cases")
    # Detect cases that passed on the baseline but failed on the candidate, and sum candidate cost.
    regressions=[key for key in a if a[key][0] and not b[key][0]]
    money=sum(row[3] for row in b.values())
    # Hold release on any regression, budget overrun, or unauthorized output; else allow canary.
    return ("hold" if regressions or money>budget or any(r[1] for r in b.values())
            else "canary"),regressions,money

if __name__=="__main__":
    # Compare version 1 (baseline) against version 2 (candidate) under a 7-cent budget.
    versions={1:Release("Quote {source}","base",4,1),
              2:Release("Summarize {source}","candidate",4,1)}
    old=[("question",True,False,400,3),("unknown",False,False,500,4)]
    new=[("question",False,False,150,2),("unknown",True,False,140,2)]
    # Run the gate and keep the active release pointer at version 1 if held.
    decision,broken,cost=gate(old,new,7)
    print(decision,broken,cost)
    active=1 if decision=="hold" else 2
    print(versions[active])