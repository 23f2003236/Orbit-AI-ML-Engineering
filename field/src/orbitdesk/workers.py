"""Concurrent, bounded reads. Measure queueing separately from active I/O."""
import asyncio
async def gather(ids,read,limit=2,timeout=.05):
    # Require a positive concurrency cap and guard active reads with a semaphore.
    if limit<1: raise ValueError("positive concurrency required")
    slots=asyncio.Semaphore(limit)
    async def one(key):
        # Bound total wait + execution time per key, returning "timeout" instead of failing the group.
        try:
            async with asyncio.timeout(timeout):
                async with slots:
                    return await read(key)
        except TimeoutError:
            return "timeout"
    # Deduplicate keys while preserving order and run all tasks concurrently in a TaskGroup.
    async with asyncio.TaskGroup() as group:
        pending={k:group.create_task(one(k)) for k in dict.fromkeys(ids)}
    return {k:t.result() for k,t in pending.items()}

async def read(k):
    # Simulate one slow I/O key that exceeds the 50 ms deadline alongside fast keys.
    await asyncio.sleep(.2 if k=="slow" else .001)
    return k.upper()

# Demonstrate bounded concurrent gathering with duplicate and slow keys.
if __name__=="__main__": print(asyncio.run(gather(["a","slow","b","a"],read)))