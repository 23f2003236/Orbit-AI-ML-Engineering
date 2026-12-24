"""Follow one authorized two-hop relation. Cite both edges."""
from dataclasses import dataclass
@dataclass(frozen=True)
class Edge:
    owner:str
    subject:str
    relation:str
    value:str
    source:str
    revision:int
def trace(edges,who,entity,grants):
    evidence=[]
    for predicate in ("uses plan","return window"):
        rows=[e for e in edges if e.owner==who and e.subject==entity
              and e.relation==predicate and grants.get(e.source)==e.revision]
        if len(rows)!=1:return None,[]
        row=rows[0]
        evidence.append((row.source,row.revision))
        entity=row.value
    return entity,evidence
data=[
 Edge("north","order-1","uses plan","basic","order",1),
 Edge("north","basic","return window","30 days","terms",3),
 Edge("south","basic","return window","7 days","other",1)]
if __name__=="__main__":
    for allowed in ({"order":1,"terms":3},{"order":1,"terms":2},{"terms":3}):
        print(trace(data,"north","order-1",allowed))