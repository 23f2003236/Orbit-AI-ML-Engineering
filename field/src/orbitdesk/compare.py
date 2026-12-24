"""Paired local experiment. Unit cost is an assumed cost per verified output word."""
import argparse,asyncio,time,math,statistics
from .knowledge import connect,ingest,retrieve
from .benchmark import load_cases
from .stream import events

async def compare(rows,unit):
    db=connect(":memory:")
    ingest(db,"documents/sources.jsonl")
    async def connected():return False
    for method in ["lexical","hybrid","rerank"]:
        retrieval=[];ok=refused=unsafe=words=0
        first=[];elapsed=[]
        for t,q,g in rows:
            ranked,_=retrieve(db,t,q,method)
            if g:retrieval.append(int(g in ranked[:2]))
            start=time.perf_counter()
            got=None
            started=False
            async for name,data in events(db,t,q,connected,mode=method):
                if name=="delta":
                    words+=1
                    if not started:first.append(1000*(time.perf_counter()-start))
                    started=True
                if name=="verified":got=data["source"]
            elapsed.append(1000*(time.perf_counter()-start))
            ok+=bool(g and g==got)
            refused+=g is None and got is None
            unsafe+=bool(got and got!=g)
        print(method,dict(recall_at_2=statistics.mean(retrieval) if retrieval else None,
              supported=ok,refusals=refused,unsupported=unsafe,misses=len(retrieval)-ok,
              first_word_ms=statistics.median(first) if first else None,
              p95_ms=sorted(elapsed)[math.ceil(len(elapsed)*.95)-1],
              assumed_cost_per_correct_answer=unit*words/ok if ok else None))
    db.close()
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("file",nargs="?",default="documents/review.jsonl")
    p.add_argument("--unit",type=float,default=0.001)
    a=p.parse_args()
    asyncio.run(compare(load_cases(a.file),a.unit))