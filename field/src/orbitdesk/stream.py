"""Local provider routing. Stream only prefixes of the approved answer."""
import asyncio, json, time
import httpx
from .knowledge import retrieve,current

async def excerpt(text):
    for word in text.split(" "):
        await asyncio.sleep(0)
        yield word

async def local_provider(provider,model,text):
    ollama=provider=="ollama"
    url="http://127.0.0.1:11434/api/chat" if ollama else "http://127.0.0.1:8001/v1/chat/completions"
    body={"model":model,"stream":True,"messages":[{"role":"user","content":"Copy exactly this sentence and nothing else.\n"+text}]}
    pending=""
    async with httpx.AsyncClient(trust_env=False,timeout=8) as client:
        async with client.stream("POST",url,json=body) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if not line or line.startswith(":"):continue
                raw=line.removeprefix("data:").strip()
                if raw=="[DONE]":break
                event=json.loads(raw)
                if "error" in event:raise ValueError("provider failure")
                if ollama:
                    pending+=event.get("message",{}).get("content") or ""
                elif event.get("choices"):
                    pending+=event["choices"][0]["delta"].get("content") or ""
                if len(pending)>4096:raise ValueError("oversize delta")
                while " " in pending:
                    token,pending=pending.split(" ",1)
                    if token:yield token
                if ollama and event.get("done"):break
            else:raise EOFError("truncated stream")
    if pending:yield pending

async def events(db,owner,question,disconnected,generate=excerpt,mode="rerank",budget=128):
    clock=time.perf_counter
    start=clock()
    yield "accepted",{}
    if await disconnected():return
    ranks,row=retrieve(db,owner,question,mode)
    if row is None:
        yield "verified",{"source":None,"text":"Please clarify. No single supported answer."}
        return
    _,key,_,text,rev=row
    expected=text.split()
    if len(expected)>budget:
        yield "stopped",{"reason":"budget"}
        return
    emitted=0
    for adapter in ([generate,excerpt] if generate is not excerpt else [excerpt]):
        gen=adapter(text)
        try:
            while True:
                if await disconnected():return
                remaining=12-(clock()-start)
                if remaining<=0:raise TimeoutError
                try:word=await asyncio.wait_for(anext(gen),timeout=remaining)
                except StopAsyncIteration:break
                if await disconnected():return
                if current(db,owner,key,rev)!=(text,):
                    yield "stopped",{"reason":"revoked"}
                    return
                if emitted>=len(expected) or word!=expected[emitted]:raise ValueError
                emitted+=1
                yield "delta",dict(source=key,revision=rev,word=word)
            if emitted!=len(expected):raise EOFError
            break
        except (TimeoutError,httpx.HTTPError,EOFError,ValueError,KeyError,TypeError,IndexError):
            if emitted or adapter is excerpt:
                yield "stopped",{"reason":"invalid or interrupted stream"}
                return
            yield "fallback",{"route":"excerpt"}
        finally:
            await gen.aclose()
    if current(db,owner,key,rev)!=(text,):
        yield "stopped",{"reason":"revoked"}
        return
    yield "verified",dict(source=key,text=text,revision=rev,words=emitted,
                          elapsed_ms=round(1000*(clock()-start),2))