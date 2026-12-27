"""Standard-library local HTTP clients. Keep tool authorization on the host."""
import json, time, os
from urllib.request import Request,urlopen
from .policy import answer

def request(path,body,timeout):
    # Issue a synchronous JSON POST using only Python's standard library.
    return urlopen(Request(path,data=json.dumps(body).encode(),
                 headers={"Content-Type":"application/json"}),timeout=timeout)

def chat(model,messages,backend="ollama",stream=False,tools=None,timeout=30):
    # Map backend identifiers to local Ollama and OpenAI-compatible vLLM chat endpoints.
    endpoints={"ollama":"http://127.0.0.1:11434/api/chat",
               "vllm":"http://127.0.0.1:8001/v1/chat/completions"}
    body=dict(model=model,messages=messages,stream=stream)
    if tools: body["tools"]=tools
    with request(endpoints[backend],body,timeout) as response:
        # Handle single-shot JSON responses first by normalizing each backend's message wrapper.
        if not stream:
            data=json.load(response)
            yield data["message"] if backend=="ollama" else data["choices"][0]["message"]
            return
        # Stream NDJSON (Ollama) or SSE `data:` lines (vLLM) and ignore heartbeats/blank lines.
        for raw in response:
            line=raw.decode().strip()
            if not line or line.startswith(":"): continue
            line=line.removeprefix("data:").strip()
            # Stop cleanly on OpenAI-style `[DONE]` sentinels and abort on provider error payloads.
            if line=="[DONE]": return
            event=json.loads(line)
            if "error" in event: raise ValueError("provider error")
            # Emit incremental message chunks until Ollama signals `done` or the stream closes.
            if backend=="ollama":
                yield event.get("message",{})
                if event.get("done"): return
            elif event.get("choices"):
                yield event["choices"][0]["delta"]
    # Guard against truncated HTTP streams that exit the loop without a terminal marker.
    raise EOFError("incomplete stream")

# Advertise a minimal strict-schema lookup tool; tenant ownership stays bound on the host.
TOOL={"type":"function","function":{"name":"lookup",
    "description":"Read the current shop's public return, shipping or password policy",
    "parameters":{"type":"object","properties":{"question":{"type":"string"}},
                  "required":["question"],"additionalProperties":False}}}
def tool_loop(model,question,owner,invoke=chat):
    history=[{"role":"user","content":question}]
    # Bound tool-use to at most 3 model turns so malformed loops cannot run indefinitely.
    for _ in range(3):
        msg=next(invoke(model,history,tools=[TOOL]))
        history.append(msg)
        calls=msg.get("tool_calls",[])
        # Return the model's final text once it stops requesting tool calls.
        if not calls: return msg.get("content","")
        if len(calls)!=1: raise ValueError("one lookup per turn")
        # Validate tool name, exact argument keys, and question length before host execution.
        fn=calls[0]["function"]
        args=fn["arguments"]
        if fn["name"]!="lookup" or type(args)!=dict or set(args)!={"question"}:
            raise ValueError("invalid operation")
        q=args["question"]
        if type(q)!=str or not 1<=len(q)<=500: raise ValueError("invalid question")
        # Execute the policy lookup for the caller's authorized tenant and append the tool result.
        result=answer(owner,q)
        history.append({"role":"tool","tool_name":"lookup","content":json.dumps(result)})
    raise RuntimeError("step limit")

class Circuit:
    def __init__(self,limit=2,cooldown=10):
        # Track consecutive transport failures and the timestamp when calls may resume.
        self.limit,self.cooldown=limit,cooldown
        self.failures,self.retry_after=0,0
    def call(self,fn,clock=time.monotonic):
        # Fail fast while the circuit breaker is open within its cooldown window.
        if clock()<self.retry_after: raise RuntimeError("open circuit")
        try: result=fn()
        except (TimeoutError,OSError):
            # Count transient network failures and trip the circuit once `limit` is reached.
            self.failures+=1
            if self.failures>=self.limit: self.retry_after=clock()+self.cooldown
            raise
        # Reset the failure counter on any successful call.
        self.failures=0
        return result

if __name__=="__main__":
    # Parse CLI arguments to choose model, backend, and optional Ollama tool-loop mode.
    import argparse
    p=argparse.ArgumentParser()
    p.add_argument("model")
    p.add_argument("--backend",choices=["ollama","vllm"],default="ollama")
    p.add_argument("--tools",action="store_true")
    a=p.parse_args()
    question="What is the return window? Use lookup if available."
    # Run either the guarded tool loop (Ollama only) or a direct streaming grounded prompt.
    if a.tools:
        if a.backend!="ollama":p.error("this tool loop teaches the Ollama schema")
        print(tool_loop(a.model,question,"north"))
    else:
        prompt=[{"role":"user","content":"Use only this source: Returns within 30 days. "+question}]
        for part in chat(a.model,prompt,a.backend,stream=True):
            print(part.get("content") or "",end="",flush=True)
        print()