"""Standard-library local HTTP clients. Keep tool authorization on the host."""
import json, time, os
from urllib.request import Request,urlopen
from .policy import answer

def request(path,body,timeout):
    return urlopen(Request(path,data=json.dumps(body).encode(),
                 headers={"Content-Type":"application/json"}),timeout=timeout)

def chat(model,messages,backend="ollama",stream=False,tools=None,timeout=30):
    endpoints={"ollama":"http://127.0.0.1:11434/api/chat",
               "vllm":"http://127.0.0.1:8001/v1/chat/completions"}
    body=dict(model=model,messages=messages,stream=stream)
    if tools: body["tools"]=tools
    with request(endpoints[backend],body,timeout) as response:
        if not stream:
            data=json.load(response)
            yield data["message"] if backend=="ollama" else data["choices"][0]["message"]
            return
        for raw in response:
            line=raw.decode().strip()
            if not line or line.startswith(":"): continue
            line=line.removeprefix("data:").strip()
            if line=="[DONE]": return
            event=json.loads(line)
            if "error" in event: raise ValueError("provider error")
            if backend=="ollama":
                yield event.get("message",{})
                if event.get("done"): return
            elif event.get("choices"):
                yield event["choices"][0]["delta"]
    raise EOFError("incomplete stream")

TOOL={"type":"function","function":{"name":"lookup",
    "description":"Read the current shop's public return, shipping or password policy",
    "parameters":{"type":"object","properties":{"question":{"type":"string"}},
                  "required":["question"],"additionalProperties":False}}}
def tool_loop(model,question,owner,invoke=chat):
    history=[{"role":"user","content":question}]
    for _ in range(3):
        msg=next(invoke(model,history,tools=[TOOL]))
        history.append(msg)
        calls=msg.get("tool_calls",[])
        if not calls: return msg.get("content","")
        if len(calls)!=1: raise ValueError("one lookup per turn")
        fn=calls[0]["function"]
        args=fn["arguments"]
        if fn["name"]!="lookup" or type(args)!=dict or set(args)!={"question"}:
            raise ValueError("invalid operation")
        q=args["question"]
        if type(q)!=str or not 1<=len(q)<=500: raise ValueError("invalid question")
        result=answer(owner,q)
        history.append({"role":"tool","tool_name":"lookup","content":json.dumps(result)})
    raise RuntimeError("step limit")

class Circuit:
    def __init__(self,limit=2,cooldown=10):
        self.limit,self.cooldown=limit,cooldown
        self.failures,self.retry_after=0,0
    def call(self,fn,clock=time.monotonic):
        if clock()<self.retry_after: raise RuntimeError("open circuit")
        try: result=fn()
        except (TimeoutError,OSError):
            self.failures+=1
            if self.failures>=self.limit: self.retry_after=clock()+self.cooldown
            raise
        self.failures=0
        return result

if __name__=="__main__":
    import argparse
    p=argparse.ArgumentParser()
    p.add_argument("model")
    p.add_argument("--backend",choices=["ollama","vllm"],default="ollama")
    p.add_argument("--tools",action="store_true")
    a=p.parse_args()
    question="What is the return window? Use lookup if available."
    if a.tools:
        if a.backend!="ollama":p.error("this tool loop teaches the Ollama schema")
        print(tool_loop(a.model,question,"north"))
    else:
        prompt=[{"role":"user","content":"Use only this source: Returns within 30 days. "+question}]
        for part in chat(a.model,prompt,a.backend,stream=True):
            print(part.get("content") or "",end="",flush=True)
        print()