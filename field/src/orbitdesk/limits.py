"""Single-process example. Share one limiter per process, with a finite set of known identities."""
from threading import Lock
import time
class Bucket:
    def __init__(self,capacity,per_second,clock=time.monotonic):
        if capacity<1 or per_second<=0: raise ValueError("invalid limits")
        self.cap=capacity
        self.rate=per_second
        self.clock=clock
        self.state={}
        self.lock=Lock()
    def allow(self,who):
        if who not in ("north","south"): return False
        with self.lock:
            now=self.clock()
            left,last=self.state.get(who,(self.cap,now))
            left=min(self.cap,left+max(0,now-last)*self.rate)
            accepted=left>=1
            self.state[who]=(left-int(accepted),now)
            return accepted
if __name__=="__main__":
    t=[0.]
    limiter=Bucket(2,1,lambda:t[0])
    for name in ("north","north","north","south"):
        print(name,limiter.allow(name))
    t[0]=1
    print("north",limiter.allow("north"))