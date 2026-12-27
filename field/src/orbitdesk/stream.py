"""Local provider routing. Stream only prefixes of the approved answer."""
# Async streaming, JSON parsing, timing, HTTPX client, and knowledge store lookups.
import asyncio, json, time
import httpx
from .knowledge import retrieve,current

async def excerpt(text):
    # Deterministic fallback streamer that yields the approved text one space-delimited word at a time.
    for word in text.split(" "):
        await asyncio.sleep(0)
        yield word

async def local_provider(provider,model,text):
    # Select either Ollama's NDJSON chat endpoint or a local vLLM OpenAI-compatible SSE endpoint.
    ollama=provider=="ollama"
    url="http://127.0.0.1:11434/api/chat" if ollama else "http://127.0.0.1:8001/v1/chat/completions"
    body={"model":model,"stream":True,"messages":[{"role":"user","content":"Copy exactly this sentence and nothing else.\n"+text}]}
    pending=""
    # Disable proxy env vars so traffic stays strictly on loopback, with an 8-second timeout.
    async with httpx.AsyncClient(trust_env=False,timeout=8) as client:
        async with client.stream("POST",url,json=body) as response:
            response.raise_for_status()
            # Parse streamed lines incrementally, strip SSE prefixes, and detect abrupt termination.
            async for line in response.aiter_lines():
                if not line or line.startswith(":"):continue
                raw=line.removeprefix("data:").strip()
                if raw=="[DONE]":break
                event=json.loads(raw)
                if "error" in event:raise ValueError("provider failure")
                # Append newly streamed text chunks from either Ollama or OpenAI delta schemas.
                if ollama:
                    pending+=event.get("message",{}).get("content") or ""
                elif event.get("choices"):
                    pending+=event["choices"][0]["delta"].get("content") or ""
                # Bound the unsplit word buffer to prevent unbounded memory growth on bad outputs.
                if len(pending)>4096:raise ValueError("oversize delta")
                while " " in pending:
                    token,pending=pending.split(" ",1)
                    if token:yield token
                if ollama and event.get("done"):break
            else:raise EOFError("truncated stream")
    # Flush any final trailing word once the stream finishes normally.
    if pending:yield pending

async def events(db,owner,question,disconnected,generate=excerpt,mode="rerank",budget=128):
    # Track total elapsed latency and emit an immediate acceptance event to the client.
    clock=time.perf_counter
    start=clock()
    yield "accepted",{}
    if await disconnected():return
    # Retrieve the single grounded policy row, or emit an immediate abstention if ambiguous.
    ranks,row=retrieve(db,owner,question,mode)
    if row is None:
        yield "verified",{"source":None,"text":"Please clarify. No single supported answer."}
        return
    # Enforce the maximum word budget before starting any token/word generation.
    _,key,_,text,rev=row
    expected=text.split()
    if len(expected)>budget:
        yield "stopped",{"reason":"budget"}
        return
    # Try the configured provider first and fall back to excerpt() only if zero words were emitted.
    emitted=0
    for adapter in ([generate,excerpt] if generate is not excerpt else [excerpt]):
        gen=adapter(text)
        try:
            while True:
                # Enforce the overall 12-second stream deadline and check for client disconnects.
                if await disconnected():return
                remaining=12-(clock()-start)
                if remaining<=0:raise TimeoutError
                try:word=await asyncio.wait_for(anext(gen),timeout=remaining)
                except StopAsyncIteration:break
                if await disconnected():return
                # Re-verify the record is still active/unrevoked and the word matches the approved prefix.
                if current(db,owner,key,rev)!=(text,):
                    yield "stopped",{"reason":"revoked"}
                    return
                if emitted>=len(expected) or word!=expected[emitted]:raise ValueError
                emitted+=1
                yield "delta",dict(source=key,revision=rev,word=word)
            # Ensure the full approved sentence was emitted before exiting the adapter loop.
            if emitted!=len(expected):raise EOFError
            break
        except (TimeoutError,httpx.HTTPError,EOFError,ValueError,KeyError,TypeError,IndexError):
            # Abort if words were already sent or if even the deterministic excerpt failed.
            if emitted or adapter is excerpt:
                yield "stopped",{"reason":"invalid or interrupted stream"}
                return
            yield "fallback",{"route":"excerpt"}
        finally:
            await gen.aclose()
    # Final revocation check before emitting the terminal verified summary event.
    if current(db,owner,key,rev)!=(text,):
        yield "stopped",{"reason":"revoked"}
        return
    yield "verified",dict(source=key,text=text,revision=rev,words=emitted,
                          elapsed_ms=round(1000*(clock()-start),2))