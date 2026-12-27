"""A bounded planner with independent read workers and cited extracts."""
# Thread pool for bounded parallel lookups and policy answer function.
from concurrent.futures import ThreadPoolExecutor
from .policy import answer
def research(owner,questions):
    # Deduplicate questions while preserving order, and enforce a 1..4 sub-question bound.
    pending=list(dict.fromkeys(questions))
    if not 1<=len(pending)<=4: raise ValueError("scope")
    # Run each read-only question lookup concurrently across at most 2 worker threads.
    def read(q):return q,answer(owner,q)
    with ThreadPoolExecutor(max_workers=2) as pool:
        results=dict(pool.map(read,pending))
    # Partition results into verified evidence by ID and unresolved questions, catching conflicts.
    evidence={}; unresolved=[]
    for q,(key,quote) in results.items():
        if key is None: unresolved.append(q)
        elif key in evidence and evidence[key]!=quote: raise ValueError("conflict")
        else: evidence[key]=quote
    return evidence,unresolved
if __name__=="__main__":
    # Execute a sample batch containing two answerable queries and one unsupported query.
    print(research("north",["shipping","refund","shipping cost"]))