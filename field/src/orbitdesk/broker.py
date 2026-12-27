"""Default eager mode. Use only synthetic inputs and a private local broker."""
import os
from celery import Celery
# Use DEMO_REDIS when configured; otherwise fall back to an in-process memory broker.
endpoint=os.getenv("DEMO_REDIS")
app=Celery("orbitdesk",broker=endpoint or "memory://",
           backend=endpoint or "cache+memory://")
# Run tasks eagerly in-process when no external Redis broker is configured, and enforce JSON payloads.
app.conf.update(task_always_eager=not endpoint,task_serializer="json",accept_content=["json"])
@app.task(name="orbit.render",acks_late=True)
def render(owner,revision,job):
    from .policy import answer
    # Restrict execution to known synthetic tenants and look up the refund policy text.
    if owner not in {"north","south"}: raise ValueError("unknown fixture")
    result=answer(owner,"refund")[1]
    # Deduplicate task output in Redis with SET NX + 60s TTL so retries return the first committed result.
    if endpoint:
        from redis import Redis
        r=Redis.from_url(endpoint,decode_responses=True,socket_timeout=2)
        key=f"demo:{owner}:{revision}:refund:{job}"
        r.set(key,result,nx=True,ex=60)
        return r.get(key)
    return result
if __name__=="__main__":
    # Enqueue one sample render job and wait up to 12 seconds for its result.
    print(render.delay("north","v1","a").get(timeout=12))