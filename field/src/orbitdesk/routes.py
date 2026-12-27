"""A local request budget. Meter both provisional charges and actual work."""
from dataclasses import dataclass
# Mutable budget tracker enforcing two-tier model routing limits per request or session.
@dataclass
class Budget:
    left:int
    def run(self,first,second,q):
        # Charge 1 unit up front for the cheap/fast first-tier handler; queue if exhausted.
        if self.left<1:return "queue"
        self.left-=1
        value=first(q)
        # Return immediately when the cheap tier succeeds so no extra budget is spent.
        if value is not None:return value
        # Escalate to the expensive second-tier handler only if at least 5 units remain.
        if self.left<5:return "review"
        self.left-=5
        return second(q)
def cache_key(owner,principal,rev,model,question):
    # Include tenant, caller identity, index revision, and model in the cache key to prevent leaks.
    return owner,principal,rev,model,question
if __name__=="__main__":
    # Exercise a budget of 7 across one cheap hit (6 left), one escalation (0 left), and one queued call.
    b=Budget(7)
    for q in ["easy","hard","hard"]:
        print(b.run(lambda x:"cheap" if x=="easy" else None,lambda x:"large",q),b.left)