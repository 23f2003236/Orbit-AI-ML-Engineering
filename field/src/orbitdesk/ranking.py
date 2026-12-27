"""Compare source coverage with claim support. No vector API needed."""
# Reuse the claim entailment checker and top-k retrieval metrics from sibling modules.
from .guard import check_claim
from .retrieval import metrics
def audit(gold,ranked,claims,authorized):
    # Reject duplicate IDs in the ranked list so metrics and slot limits remain honest.
    if len(ranked)!=len(set(ranked)): raise ValueError("duplicate IDs")
    # Filter to authorized documents only and keep the top-2 context budget.
    eligible=[k for k in ranked if k in authorized][:2]
    recall,rr,ndcg=metrics(eligible,gold)
    # Verify each attributed claim against its cited source if that source made the top-2 cut.
    checks=[]
    for key,claim in claims:
        status=check_claim(claim,[authorized[key]])[0] if key in eligible else "missing citation"
        checks.append(status)
    return round(recall,3), round(rr,3), round(ndcg,3), checks
if __name__=="__main__":
    # Contrast a misstated claim on a rank-2 source against an exact supported claim.
    docs={"r":"Returns take 30 days.","s":"Shipping takes 5 days."}
    print(audit({"r"},["s","r"],[("r","Returns take 3 days.")],docs))
    print(audit({"r"},["r"],[("r",docs["r"])],docs))