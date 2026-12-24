"""A bounded planner with independent read workers and cited extracts."""
from concurrent.futures import ThreadPoolExecutor
from .policy import answer
def research(owner,questions):
    pending=list(dict.fromkeys(questions))
    if not 1<=len(pending)<=4: raise ValueError("scope")
    def read(q):return q,answer(owner,q)
    with ThreadPoolExecutor(max_workers=2) as pool:
        results=dict(pool.map(read,pending))
    evidence={}; unresolved=[]
    for q,(key,quote) in results.items():
        if key is None: unresolved.append(q)
        elif key in evidence and evidence[key]!=quote: raise ValueError("conflict")
        else: evidence[key]=quote
    return evidence,unresolved
if __name__=="__main__":
    print(research("north",["shipping","refund","shipping cost"]))