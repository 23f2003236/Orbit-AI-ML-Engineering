"""Concurrent, bounded reads. Measure queueing separately from active I/O."""
import asyncio
async def gather(ids,read,limit=2,timeout=.05):
    if limit<1: raise ValueError("positive concurrency required")
    slots=asyncio.Semaphore(limit)
    async def one(key):
        try:
            async with asyncio.timeout(timeout):
                async with slots:
                    return await read(key)
        except TimeoutError:
            return "timeout"
    async with asyncio.TaskGroup() as group:
        pending={k:group.create_task(one(k)) for k in dict.fromkeys(ids)}
    return {k:t.result() for k,t in pending.items()}

async def read(k):
    await asyncio.sleep(.2 if k=="slow" else .001)
    return k.upper()

if __name__=="__main__": print(asyncio.run(gather(["a","slow","b","a"],read)))