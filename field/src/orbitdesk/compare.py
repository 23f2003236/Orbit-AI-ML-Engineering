"""Paired local experiment. Unit cost is an assumed cost per verified output word."""
import argparse,asyncio,time,math,statistics
from .knowledge import connect,ingest,retrieve
from .benchmark import load_cases
from .stream import events

async def compare(rows,unit):
    # Load the synthetic source corpus into a fresh in-memory SQLite store for a paired comparison.
    db=connect(":memory:")
    ingest(db,"documents/sources.jsonl")
    # Provide a stub disconnect probe so streaming runs cleanly without a real HTTP client.
    async def connected():return False
    # Evaluate all three retrieval modes against the exact same question suite.
    for method in ["lexical","hybrid","rerank"]:
        retrieval=[];ok=refused=unsafe=words=0
        first=[];elapsed=[]
        for t,q,g in rows:
            # Measure retrieval recall@2 for answerable questions before streaming the response.
            ranked,_=retrieve(db,t,q,method)
            if g:retrieval.append(int(g in ranked[:2]))
            start=time.perf_counter()
            got=None
            started=False
            # Consume streamed events to count emitted words, time-to-first-word, and verified source ID.
            async for name,data in events(db,t,q,connected,mode=method):
                if name=="delta":
                    words+=1
                    if not started:first.append(1000*(time.perf_counter()-start))
                    started=True
                if name=="verified":got=data["source"]
            # Record total latency and classify the final outcome against the gold label.
            elapsed.append(1000*(time.perf_counter()-start))
            ok+=bool(g and g==got)
            refused+=g is None and got is None
            unsafe+=bool(got and got!=g)
        # Summarize quality, latency, and cost-per-correct-answer for the current retrieval mode.
        print(method,dict(recall_at_2=statistics.mean(retrieval) if retrieval else None,
              supported=ok,refusals=refused,unsupported=unsafe,misses=len(retrieval)-ok,
              first_word_ms=statistics.median(first) if first else None,
              p95_ms=sorted(elapsed)[math.ceil(len(elapsed)*.95)-1],
              assumed_cost_per_correct_answer=unit*words/ok if ok else None))
    db.close()
if __name__=="__main__":
    # Parse optional review suite path and assumed per-word cost, then run the async experiment.
    p=argparse.ArgumentParser()
    p.add_argument("file",nargs="?",default="documents/review.jsonl")
    p.add_argument("--unit",type=float,default=0.001)
    a=p.parse_args()
    asyncio.run(compare(load_cases(a.file),a.unit))