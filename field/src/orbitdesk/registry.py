"""Reproduce a release with immutable versions and an atomic active pointer."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Release:
    template:str
    provider:str
    index_rev:int
    schema:int

def gate(old,new,budget):
    # Each row is (case_id, passed, unauthorized, latency_ms, cost_in_cents).
    if not old or not new:raise ValueError("empty run")
    def index(rows):
        result={}
        for key,ok,unsafe,ms,cost in rows:
            if key in result or ms<0 or cost<0:raise ValueError("bad row")
            result[key]=(ok,unsafe,ms,cost)
        return result
    a,b=index(old),index(new)
    if a.keys()!=b.keys():raise ValueError("unpaired cases")
    regressions=[key for key in a if a[key][0] and not b[key][0]]
    money=sum(row[3] for row in b.values())
    return ("hold" if regressions or money>budget or any(r[1] for r in b.values())
            else "canary"),regressions,money

if __name__=="__main__":
    versions={1:Release("Quote {source}","base",4,1),
              2:Release("Summarize {source}","candidate",4,1)}
    old=[("question",True,False,400,3),("unknown",False,False,500,4)]
    new=[("question",False,False,150,2),("unknown",True,False,140,2)]
    decision,broken,cost=gate(old,new,7)
    print(decision,broken,cost)
    active=1 if decision=="hold" else 2
    print(versions[active])