"""Synchronous text-only subset of A2A 0.3 JSON-RPC. Public synthetic data only."""
import uuid
from fastapi import FastAPI
import httpx
from .policy import answer

app=FastAPI()
BASE="http://127.0.0.1:8911"
@app.get("/.well-known/agent-card.json")
def card():
    return dict(protocolVersion="0.3.0",name="Public north desk",version="1.0.0",
        description="Synthetic north FAQ",url=BASE+"/rpc",preferredTransport="JSONRPC",
        capabilities={"streaming":False},defaultInputModes=["text/plain"],
        defaultOutputModes=["text/plain"],skills=[dict(id="lookup",name="Read policy",
        description="Read one public excerpt",tags=["policy"])])

@app.post("/rpc")
def rpc(body:dict):
    request_id=body.get("id")
    def error(code,message):
        return dict(jsonrpc="2.0",id=request_id,error=dict(code=code,message=message))
    if body.get("jsonrpc")!="2.0" or not isinstance(request_id,(int,str)):
        return error(-32600,"Invalid Request")
    if body.get("method")!="message/send":return error(-32601,"Method not found")
    try:
        msg=body["params"]["message"]
        part,=msg["parts"]
        q=part["text"]
        if (msg["role"]!="user" or msg["kind"]!="message" or not msg["messageId"]
                or part["kind"]!="text" or not isinstance(q,str) or not 1<=len(q)<=500):
            raise ValueError
    except (KeyError,TypeError,ValueError):return error(-32602,"Invalid params")
    key,quote=answer("north",q)
    result=dict(kind="message",role="agent",messageId=uuid.uuid4().hex,
                parts=[dict(kind="text",text=f"{key or 'unknown'}: {quote}")])
    return dict(jsonrpc="2.0",id=request_id,result=result)

def ask(client,text):
    info=client.get(BASE+"/.well-known/agent-card.json").raise_for_status().json()
    if info["url"]!=BASE+"/rpc" or info["protocolVersion"]!="0.3.0":
        raise ValueError("unexpected endpoint or version")
    ident=uuid.uuid4().hex
    msg=dict(kind="message",role="user",messageId=uuid.uuid4().hex,
             parts=[dict(kind="text",text=text)])
    reply=client.post(info["url"],json=dict(jsonrpc="2.0",method="message/send",
                id=ident,params=dict(message=msg))).raise_for_status().json()
    if reply["id"]!=ident or "error" in reply or reply["result"]["role"]!="agent":
        raise ValueError("bad reply")
    return reply["result"]["parts"][0]["text"]
if __name__=="__main__":
    with httpx.Client(timeout=5,trust_env=False) as c:print(ask(c,"return window"))