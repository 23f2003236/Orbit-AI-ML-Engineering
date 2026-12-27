import math
# Use exact type identity so bool subclasses (True/False) are rejected.
def gate(n):return type(n) is int and 1<=n<=4
# Deduplicate strings in arrival order while skipping None and keeping "".
def compact(ids):
    seen=set()
    out=[]
    for x in ids:
        if x is not None and x not in seen:
            seen.add(x)
            out.append(x)
    return out
# Return nearest-rank 95th percentile from a fresh sorted copy.
def p95(values):
    if not values:return None
    return sorted(values)[math.ceil(.95*len(values))-1]
# Filter (owner, id, active) rows for matching owner and truthy active flag.
def select(rows,owner):return [key for t,key,active in rows if t==owner and active]
# Compute distinct top-k recall, guarding empty gold and nonpositive k.
def recall(ranked,gold,k):
    if not gold:return None
    if k<=0:return 0
    return len(set(ranked[:k]) & set(gold))/len(gold)
# Bill 2 cents per started 50-token block beyond the first 100 free tokens.
def cost(tokens):return 2*((max(0,tokens-100)+49)//50)
# Prioritize violations and >1% error rate (via integer cross-multiply) over sample size.
def decide(violations,total,errors):
    if violations or errors*100>total:return 'stop'
    if total<100:return 'wait'
    return 'review'
# Filter the join before counting. A WHERE filter on j.status would drop zero rows.
counts="""SELECT a.id,COUNT(j.owner) FROM accounts a LEFT JOIN jobs j
ON j.owner=a.id AND j.status='ok' GROUP BY a.id ORDER BY a.id"""
# Aggregate successful job latencies per owner and require at least two successes.
slow="""SELECT owner,MAX(ms) FROM jobs WHERE status='ok'
GROUP BY owner HAVING COUNT(*)>=2 ORDER BY owner"""
# NOT EXISTS stays well-defined when an unrelated job has NULL owner.
empty="""SELECT id FROM accounts a WHERE NOT EXISTS
(SELECT 1 FROM jobs j WHERE j.owner=a.id) ORDER BY id"""