"""Run locally with uvicorn orbitdesk.service:app. No real users."""
# Standard library helpers for JSON serialization, env vars, constant-time auth, and timing.
import json, os, secrets, time
from typing import Annotated
# FastAPI HTTP/WebSocket primitives and Pydantic strict schema validation.
from fastapi import Request, FastAPI, Header, HTTPException, WebSocket
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field
# Internal policy fixtures, SQLite knowledge store, SSE streaming, and review queue modules.
from .policy import answer,DOCS
from .knowledge import connect,publish,retrieve,current
from .stream import events as produce,excerpt,local_provider
from . import support
from contextlib import contextmanager
from functools import partial
import uuid,logging

@contextmanager
def store():
    # Open the configured SQLite file (or an ephemeral in-memory DB seeded with DOCS).
    path=os.getenv("DEMO_STORE",":memory:")
    db=connect(path)
    try:
        if path==":memory:":publish(db,DOCS)
        yield db
    # Always close the SQLite connection when the request or stream finishes.
    finally:db.close()


# FastAPI application instance and strict request/response schemas.
app=FastAPI(title="PolicyDesk sandbox")
class Ask(BaseModel):
    # Reject unknown fields and trim whitespace so empty/whitespace-only questions fail validation.
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    question: str=Field(min_length=1,max_length=500)
class Result(BaseModel):
    source:str|None
    text:str

def identity(key):
    # Teaching adapter. Provision short-lived authenticated identities in production.
    if not key: return None
    # Compare the presented key against each tenant secret in constant time; require a unique match.
    matches=[owner for owner in ("north","south")
             if secrets.compare_digest(key.encode(),os.getenv("DEMO_"+owner.upper(),"").encode())]
    return matches[0] if len(matches)==1 else None

def respond(body,key):
    # Resolve the caller's tenant from the demo key or fail with 401 Unauthorized.
    tenant=identity(key)
    if not tenant: raise HTTPException(401,"No unique demo identity")
    # Retrieve the single matching record and re-verify it is still current before returning.
    with store() as db:
        _,row=retrieve(db,tenant,body.question)
        source,text=(None,"No single supported answer. Please clarify.")
        if row and current(db,tenant,row[1],row[4])==(row[3],):
            source,text=row[1],row[3]
    return Result(source=source,text=text)

@app.get("/ready")
def ready():
    # Lightweight readiness probe used by health checks and blue/green routing scripts.
    return {"status":"up"}

@app.post("/ask",response_model=Result)
def ask(body:Ask,x_demo_key:Annotated[str|None,Header()]=None):
    # Synchronous JSON question-answering endpoint.
    return respond(body,x_demo_key)

@app.post("/events")
async def events(request:Request,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):
    # Authenticate the caller and mint a per-request trace ID for correlation.
    tenant=identity(x_demo_key)
    if not tenant:raise HTTPException(401,"No unique demo identity")
    trace=uuid.uuid4().hex
    # Select the configured streaming adapter (deterministic excerpt or local vllm/ollama).
    provider=os.getenv("DEMO_PROVIDER","excerpt")
    if provider not in ("excerpt","vllm","ollama"):raise HTTPException(503,"Unknown route")
    if provider!="excerpt" and not os.getenv("DEMO_MODEL"):raise HTTPException(503,"Missing model")
    adapter=excerpt if provider=="excerpt" else partial(local_provider,provider,os.getenv("DEMO_MODEL"))
    async def stream():
        # Hold the DB connection open for the stream lifetime so mid-stream revocations are caught.
        with store() as db:
            flow=produce(db,tenant,body.question,request.is_disconnected,adapter)
            try:
                # Format each internal lifecycle tuple as a Server-Sent Events (SSE) frame.
                async for event,fields in flow:
                    logging.getLogger("uvicorn.error").info("trace=%s stage=%s",trace,event)
                    yield f"event: {event}\ndata: {json.dumps(fields)}\n\n"
            finally:await flow.aclose()
    return StreamingResponse(stream(),media_type="text/event-stream",headers={"X-Trace-ID":trace})

@app.post("/proposals/{op}")
def proposal(op:str,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):
    # Require authentication and a persistent SQLite store so proposals survive across requests.
    tenant=identity(x_demo_key)
    if not tenant:raise HTTPException(401)
    if not os.getenv("DEMO_STORE"):raise HTTPException(503,"Configure a persistent fixture")
    # Initialize review tables and record the idempotent proposal, returning 409 on payload conflict.
    with store() as db:
        support.init(db)
        try:return {"state":support.propose(db,tenant,op,body.question)}
        except ValueError:raise HTTPException(409,"Intent changed")

@app.post("/review/{op}")
def review(op:str,x_demo_key:Annotated[str|None,Header()]=None,
           x_reviewer:Annotated[str|None,Header()]=None):
    # Authenticate the tenant key first, then verify an independent supervisor reviewer secret.
    tenant=identity(x_demo_key)
    if not tenant:raise HTTPException(401)
    if not x_reviewer or identity(x_reviewer) or not secrets.compare_digest(
            x_reviewer.encode(),os.getenv("DEMO_REVIEWER","").encode()):raise HTTPException(403)
    # Require a persistent store before approving the queued proposal.
    if not os.getenv("DEMO_STORE"):raise HTTPException(503)
    with store() as db:
        support.init(db)
        return {"state":support.approve(db,tenant,op,"demo-supervisor")}

@app.websocket("/session")
async def session(ws:WebSocket):
    # Authenticate the WebSocket handshake using x-demo-key before accepting the connection.
    key=ws.headers.get("x-demo-key")
    if not identity(key):
        await ws.close(code=1008)
        return
    await ws.accept()
    # Read one JSON Ask frame, validate it, send the PolicyDesk Result, and close cleanly.
    try:
        body=Ask.model_validate_json(await ws.receive_text())
        await ws.send_json(respond(body,key).model_dump())
    except (ValueError,HTTPException):
        await ws.close(code=1008)
        return
    await ws.close()