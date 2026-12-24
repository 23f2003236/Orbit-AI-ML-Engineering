"""Compare source coverage with claim support. No vector API needed."""
from .guard import check_claim
from .retrieval import metrics
def audit(gold,ranked,claims,authorized):
    if len(ranked)!=len(set(ranked)): raise ValueError("duplicate IDs")
    eligible=[k for k in ranked if k in authorized][:2]
    recall,rr,ndcg=metrics(eligible,gold)
    checks=[]
    for key,claim in claims:
        status=check_claim(claim,[authorized[key]])[0] if key in eligible else "missing citation"
        checks.append(status)
    return round(recall,3), round(rr,3), round(ndcg,3), checks
if __name__=="__main__":
    docs={"r":"Returns take 30 days.","s":"Shipping takes 5 days."}
    print(audit({"r"},["s","r"],[("r","Returns take 3 days.")],docs))
    print(audit({"r"},["r"],[("r",docs["r"])],docs))