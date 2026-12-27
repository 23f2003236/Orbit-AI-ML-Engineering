"""Measure the running local service. No third-party load targets."""
import asyncio,math,os,statistics,time
import httpx
async def run(size):
    # Require the local north-tenant demo key up front before issuing any HTTP load.
    if not os.getenv("DEMO_NORTH"): raise SystemExit("set DEMO_NORTH for the local demo")
    times=[]; passed=0
    # Bound in-flight concurrent requests with an asyncio Semaphore while keeping total requests fixed at 40.
    limit=asyncio.Semaphore(size)
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8000",timeout=3,trust_env=False) as c:
        async def once():
            nonlocal passed
            # Measure end-to-end wait time (including semaphore queueing) and verify HTTP 200 + expected source.
            start=time.perf_counter()
            async with limit:
                try:
                    r=await c.post("/ask",json={"question":"refund"},headers={"x-demo-key":os.environ["DEMO_NORTH"]})
                    passed+=int(r.status_code==200 and r.json()["source"]=="N1")
                except (httpx.HTTPError,KeyError,ValueError): pass
                finally: times.append(1000*(time.perf_counter()-start))
        await asyncio.gather(*(once() for _ in range(40)))
    # Report pass count, median latency, and p95 latency for this concurrency level.
    print(size,passed,"of 40","median ms",round(statistics.median(times),2),
          "p95 ms",round(sorted(times)[math.ceil(.95*len(times))-1],2))
if __name__=="__main__":
    # Sweep concurrency levels 1, 4, and 8 sequentially against the local server.
    for size in (1,4,8):asyncio.run(run(size))