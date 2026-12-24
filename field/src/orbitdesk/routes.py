"""A local request budget. Meter both provisional charges and actual work."""
from dataclasses import dataclass
@dataclass
class Budget:
    left:int
    def run(self,first,second,q):
        if self.left<1:return "queue"
        self.left-=1
        value=first(q)
        if value is not None:return value
        if self.left<5:return "review"
        self.left-=5
        return second(q)
def cache_key(owner,principal,rev,model,question):
    return owner,principal,rev,model,question
if __name__=="__main__":
    b=Budget(7)
    for q in ["easy","hard","hard"]:
        print(b.run(lambda x:"cheap" if x=="easy" else None,lambda x:"large",q),b.left)