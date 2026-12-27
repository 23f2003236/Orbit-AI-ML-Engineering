registerChapter({
  "id": "services",
  "level": "L8",
  "name": "Databases, HTTP and background workers",
  "icon": "",
  "desc": "Build a durable service with validated requests, transactional writes and controlled background work.",
  "intro": [
    "Build a durable service with validated requests, transactional writes and controlled background work.",
    "Recover a recorded job without producing its side effect twice.",
    "Practice · Recover a recorded job without producing its side effect twice.",
    "fastapi:2",
    "backend:2"
  ],
  "lessons": [
    {
      "title": "Design an authenticated request boundary",
      "definition": "A trusted identity adapter determines who is calling. A response schema limits what the application sends back.",
      "mins": 57,
      "tags": [
        "Databases, HTTP and background workers",
        "Design an authenticated request boundary"
      ],
      "blocks": [
        {
          "p": "Run the local server from the kit guide. The client sends a question and a demo identity header. The body cannot select another shop. A missing credential gives 401, an unexpected body field gives 422 and a permitted but unanswerable question gives a successful response with no source. The demonstration uses synthetic local keys. Replace them with a reviewed identity provider and server-enforced resource checks before handling real traffic."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Identity"
            ],
            [
              "Stage 2",
              "Input validation"
            ],
            [
              "Stage 3",
              "Scoped lookup"
            ],
            [
              "Stage 4",
              "Typed response"
            ]
          ]
        },
        {
          "field": "service",
          "cmd": "uv run --frozen --no-sync uvicorn orbitdesk.service:app --host 127.0.0.1 --port 8000"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The host derives a shop from an authenticated fixture key. POST /ask reads the current scoped records. POST /events starts with accepted and sends validated words incrementally. A stop can follow partial output. Only verified completes an answer. The WebSocket example handles one question. See the gateway lab for cancellation, deadlines and the remote adapters."
        },
        {
          "code": "\"\"\"Run locally with uvicorn orbitdesk.service:app. No real users.\"\"\"\n# Import FastAPI, Pydantic, auth helpers, and local OrbitDesk modules\nimport json, os, secrets, time\nfrom typing import Annotated\n# Import FastAPI routing, HTTP errors, streaming, and WebSockets\nfrom fastapi import Request, FastAPI, Header, HTTPException, WebSocket\nfrom fastapi.responses import StreamingResponse\n# Import Pydantic validation and local OrbitDesk store/stream modules\nfrom pydantic import BaseModel, ConfigDict, Field\nfrom .policy import answer,DOCS\n# Import OrbitDesk store, streaming pipeline, and approval workflow\nfrom .knowledge import connect,publish,retrieve,current\nfrom .stream import events as produce,excerpt,local_provider\nfrom . import support\n# Import stdlib helpers for DB lifecycle, partials, and logging\nfrom contextlib import contextmanager\nfrom functools import partial\nimport uuid,logging\n\n# Open SQLite fixture store and seed synthetic docs for :memory: runs\n@contextmanager\ndef store():\n    path=os.getenv(\"DEMO_STORE\",\":memory:\")\n    # Seed synthetic DOCS automatically when running with :memory: DB\n    db=connect(path)\n    try:\n        if path==\":memory:\":publish(db,DOCS)\n        # Yield active DB connection and close cleanly on exit\n        yield db\n    finally:db.close()\n\n\n# Define strict Ask input and Result output schemas\napp=FastAPI(title=\"PolicyDesk sandbox\")\n# Validate non-empty trimmed question up to 500 characters\nclass Ask(BaseModel):\n    model_config=ConfigDict(extra=\"forbid\",str_strip_whitespace=True)\n    question: str=Field(min_length=1,max_length=500)\n# Declare response payload containing optional source ID and text\nclass Result(BaseModel):\n    source:str|None\n    text:str\n\n# Resolve demo API key to unique tenant using constant-time comparison\ndef identity(key):\n    # Teaching adapter. Provision short-lived authenticated identities in production.\n    if not key: return None\n    # Compare API key in constant time against north/south env secrets\n    matches=[owner for owner in (\"north\",\"south\")\n             if secrets.compare_digest(key.encode(),os.getenv(\"DEMO_\"+owner.upper(),\"\").encode())]\n    return matches[0] if len(matches)==1 else None\n\n# Authenticate tenant, retrieve unique doc, and verify active revision\ndef respond(body,key):\n    tenant=identity(key)\n    if not tenant: raise HTTPException(401,\"No unique demo identity\")\n    # Retrieve single candidate doc and verify grant has not changed\n    with store() as db:\n        _,row=retrieve(db,tenant,body.question)\n        source,text=(None,\"No single supported answer. Please clarify.\")\n        # Verify active doc grant before returning grounded Result\n        if row and current(db,tenant,row[1],row[4])==(row[3],):\n            source,text=row[1],row[3]\n    # Return grounded Result or safe clarification message\n    return Result(source=source,text=text)\n\n# Expose readiness probe and synchronous /ask endpoint\n@app.get(\"/ready\")\ndef ready():\n    return {\"status\":\"up\"}\n\n# Require x-demo-key header and delegate to respond()\n@app.post(\"/ask\",response_model=Result)\ndef ask(body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    return respond(body,x_demo_key)\n\n# Stream SSE retrieval/generation events with provider routing and trace ID\n@app.post(\"/events\")\nasync def events(request:Request,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    # Authenticate caller key before opening SSE stream\n    tenant=identity(x_demo_key)\n    if not tenant:raise HTTPException(401,\"No unique demo identity\")\n    # Generate per-stream trace ID and validate DEMO_PROVIDER config\n    trace=uuid.uuid4().hex\n    provider=os.getenv(\"DEMO_PROVIDER\",\"excerpt\")\n    if provider not in (\"excerpt\",\"vllm\",\"ollama\"):raise HTTPException(503,\"Unknown route\")\n    # Require DEMO_MODEL when routing to external vLLM/Ollama\n    if provider!=\"excerpt\" and not os.getenv(\"DEMO_MODEL\"):raise HTTPException(503,\"Missing model\")\n    # Select deterministic excerpt or local Ollama/vLLM generator\n    adapter=excerpt if provider==\"excerpt\" else partial(local_provider,provider,os.getenv(\"DEMO_MODEL\"))\n    # Bridge async event generator to SSE response and log stage transitions\n    async def stream():\n        with store() as db:\n            flow=produce(db,tenant,body.question,request.is_disconnected,adapter)\n            # Format each pipeline event as an SSE frame and log stage\n            try:\n                async for event,fields in flow:\n                    logging.getLogger(\"uvicorn.error\").info(\"trace=%s stage=%s\",trace,event)\n                    # Serialize event name and JSON payload as SSE frame\n                    yield f\"event: {event}\\ndata: {json.dumps(fields)}\\n\\n\"\n            # Ensure async generator closes cleanly on stream exit or abort\n            finally:await flow.aclose()\n    return StreamingResponse(stream(),media_type=\"text/event-stream\",headers={\"X-Trace-ID\":trace})\n\n# Persist idempotent action proposal requiring persistent DEMO_STORE\n@app.post(\"/proposals/{op}\")\ndef proposal(op:str,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    tenant=identity(x_demo_key)\n    # Reject unauthenticated proposal requests with HTTP 401\n    if not tenant:raise HTTPException(401)\n    # Require persistent SQLite store before accepting proposals\n    if not os.getenv(\"DEMO_STORE\"):raise HTTPException(503,\"Configure a persistent fixture\")\n    with store() as db:\n        support.init(db)\n        # Return proposal state or 409 Conflict if op payload changed\n        try:return {\"state\":support.propose(db,tenant,op,body.question)}\n        except ValueError:raise HTTPException(409,\"Intent changed\")\n\n# Authenticate independent reviewer key before committing proposal\n@app.post(\"/review/{op}\")\ndef review(op:str,x_demo_key:Annotated[str|None,Header()]=None,\n           x_reviewer:Annotated[str|None,Header()]=None):\n    # Authenticate caller key before checking independent reviewer\n    tenant=identity(x_demo_key)\n    if not tenant:raise HTTPException(401)\n    # Verify independent reviewer token differs from tenant key\n    if not x_reviewer or identity(x_reviewer) or not secrets.compare_digest(\n            x_reviewer.encode(),os.getenv(\"DEMO_REVIEWER\",\"\").encode()):raise HTTPException(403)\n    if not os.getenv(\"DEMO_STORE\"):raise HTTPException(503)\n    # Initialize support tables and commit approved proposal\n    with store() as db:\n        support.init(db)\n        return {\"state\":support.approve(db,tenant,op,\"demo-supervisor\")}\n\n# Authenticate WebSocket handshake and handle one validated JSON turn\n@app.websocket(\"/session\")\nasync def session(ws:WebSocket):\n    key=ws.headers.get(\"x-demo-key\")\n    # Reject unauthorized WebSocket handshakes with policy code 1008\n    if not identity(key):\n        await ws.close(code=1008)\n        return\n    # Accept authenticated WebSocket connection and read JSON request\n    await ws.accept()\n    try:\n        # Validate incoming WebSocket JSON frame and send grounded reply\n        body=Ask.model_validate_json(await ws.receive_text())\n        await ws.send_json(respond(body,key).model_dump())\n    except (ValueError,HTTPException):\n        # Close WebSocket with 1008 on validation or auth failure\n        await ws.close(code=1008)\n        return\n    await ws.close()",
          "lang": "python",
          "label": "orbitdesk/service.py"
        },
        {
          "lang": "text",
          "label": "compose.yaml · disposable services",
          "code": "services:\n  api:\n    build: .\n    environment:\n      DEMO_NORTH: local-north\n      DEMO_SOUTH: local-south\n    ports: [\"127.0.0.1:8000:8000\"]\n  postgres:\n    image: pgvector/pgvector:pg17\n    environment:\n      POSTGRES_PASSWORD: local-example-only\n    volumes: [\"./infra/init.sql:/docker-entrypoint-initdb.d/01.sql:ro\"]\n    ports: [\"127.0.0.1:55432:5432\"]\n  redis:\n    image: redis:7-alpine\n    ports: [\"127.0.0.1:56379:6379\"]"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Send the same request under both shop identities. What should differ?",
          "solution": "The policy ID and time window change. Status alone is unchanged. Verify the north and south responses independently and reject a tenant field injected into the body."
        },
        {
          "bridge": "fastapi:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.sqlalchemy.org/en/20/orm/quickstart.html"
          ]
        },
        {
          "h": "Protect a slow route with an admission limit"
        },
        {
          "p": "A token bucket fills at a fixed rate until it reaches a capacity. An accepted request consumes one token. This permits a short burst while bounding long-run admissions. In the API create one shared Bucket(2, 1) outside the handler. Call allow with the authenticated tenant before expensive work. On rejection return HTTP 429 with an appropriate Retry-After interval. Keep the limiter outside the individual request so that earlier charges still count."
        },
        {
          "field": "limits",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.limits"
        },
        {
          "code": "\"\"\"Single-process example. Share one limiter per process, with a finite set of known identities.\"\"\"\n# Thread-safe per-tenant token-bucket rate limiter\nfrom threading import Lock\nimport time\n# Validate positive capacity/refill rate and store per-tenant state\nclass Bucket:\n    def __init__(self,capacity,per_second,clock=time.monotonic):\n        if capacity<1 or per_second<=0: raise ValueError(\"invalid limits\")\n        # Store burst capacity, refill rate, and thread lock\n        self.cap=capacity\n        self.rate=per_second\n        # Inject monotonic clock and thread lock for safe concurrency\n        self.clock=clock\n        self.state={}\n        self.lock=Lock()\n    # Refill tokens by elapsed monotonic time and consume 1 if available\n    def allow(self,who):\n        # Allow only known demo tenants to bound in-memory state\n        if who not in (\"north\",\"south\"): return False\n        with self.lock:\n            # Sample monotonic clock inside lock for refill calculation\n            now=self.clock()\n            left,last=self.state.get(who,(self.cap,now))\n            # Compute refilled token balance capped at self.cap\n            left=min(self.cap,left+max(0,now-last)*self.rate)\n            # Admit request if >=1 token available and update bucket state\n            accepted=left>=1\n            self.state[who]=(left-int(accepted),now)\n            return accepted\n# Exercise bucket exhaustion, tenant isolation, and 1-second refill\nif __name__==\"__main__\":\n    t=[0.]\n    limiter=Bucket(2,1,lambda:t[0])\n    # Burst 3 north requests (3rd denied) plus 1 isolated south check\n    for name in (\"north\",\"north\",\"north\",\"south\"):\n        print(name,limiter.allow(name))\n    t[0]=1\n    # Advance simulated clock by 1s and verify refill succeeds\n    print(\"north\",limiter.allow(\"north\"))",
          "lang": "python",
          "label": "orbitdesk/limits.py"
        },
        {
          "p": "At time zero north spends two tokens and the third request fails. South still has its own tokens. At one second north has earned one more. The lock makes the read and update indivisible within a process. Running four independent workers multiplies this allowance. For a fleet, move the atomic decision to a shared gateway or store. Keep concurrency slots separate because a rate limit alone cannot bound very slow work."
        },
        {
          "task": "After exhausting the bucket, two calls arrive at half a second and one second. What changes if rejected calls reset all credit?",
          "solution": "Correct fractional accounting rejects the first and admits the second. Erasing fractional credit on each rejection could starve a polling client. Check the fake clock test in tests/test_studio.py."
        },
        {
          "h": "Authentication and authorization at the API boundary"
        },
        {
          "p": "Authentication resolves an actor. Authorization decides whether the actor may access a specific resource or operation. In the demo two fixture keys identify shops. A separate reviewer key permits a local notice. A production service needs a maintained identity provider and a separate user identity for audit. Keep credentials off public Pages and out of the browser bundle."
        },
        {
          "table": {
            "head": [
              "Boundary",
              "Check",
              "Negative test"
            ],
            "rows": [
              [
                "OAuth client",
                "Use a registered redirect and a supported client flow. Obtain an access token for the intended API.",
                "Token issued for a different service"
              ],
              [
                "API middleware",
                "Use a maintained verifier with configured issuer, audience, allowed algorithms and expiry checks.",
                "Expired or wrong-audience credential"
              ],
              [
                "Policy",
                "Map verified actor to shop and allowed actions.",
                "Valid actor with no reviewer role"
              ],
              [
                "Database",
                "Scope every lookup and change by trusted owner.",
                "Same local ID in another shop"
              ],
              [
                "Audit",
                "Record operation, outcome and a correlation ID.",
                "No raw token in exported traces"
              ]
            ]
          }
        },
        {
          "task": "Should a successful signature check alone permit sending a notice?",
          "solution": "No. Confirm the token is intended for this API and that the current actor may approve this exact proposal. Check the latest record and log the outcome. Test an expired reviewer alongside a valid ordinary reader."
        },
        {
          "h": "Make authorization survive the database boundary"
        },
        {
          "p": "An authenticated user can still lack access to a specific record. Verify issuer, audience, expiry and signature with an established identity library. Resolve tenant membership on the server. At the database boundary bind tenant and object ID together. Use the same scope for caches, background jobs and follow-up events."
        },
        {
          "p": "Test two identities that both own a record called 17. Give each a distinct synthetic marker. Alternate calls through the same connection pool and check that responses, errors and cache hits contain only the expected marker. With transaction-scoped database roles, verify the next borrower starts clean."
        },
        {
          "p": "The field service uses synthetic environment keys. For a production design, document rotation overlap, denial behavior during identity outages and which claims a worker rechecks after queue delay."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "A user loses membership between job submission and completion. Where should the final check happen?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Re-evaluate current membership before reading evidence and before publishing the result. Scope the polling endpoint independently. A signed old job payload proves submission history, while access depends on current authorization."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Send the same request under both shop identities. What should differ?",
              "a": "The policy ID and time window change. Status alone is unchanged. Verify the north and south responses independently and reject a tenant field injected into the body."
            }
          ]
        }
      ],
      "check": [
        "Where should the tenant come from?",
        "Verified server-side identity",
        "An arbitrary model-supplied field",
        "The policy ID and time window change. Status alone is unchanged. Verify the north and south responses independently and reject a tenant field injected into the body. The route delegates to respond, keeping caller resolution separate from retrieval.",
        1
      ],
      "quiz": [
        "Design an authenticated request boundary",
        [
          "A trusted identity adapter determines who is calling. A response schema limits what the application sends back.",
          "A broker delivers tasks. A result store lets a caller retrieve progress or output. A cache is a reusable copy with explicitly limited validity.",
          "Idempotency means a retry of the same intent leaves the intended effect unchanged."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 26,
        "guide": {
          "33": "Evaluate the arguments to FastAPI and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to os.getenv and call it before binding path. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "36": "Evaluate the arguments to ConfigDict and call it before binding model_config. Check the returned type. A function that mutates in place may return None.",
          "46": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "48": "Build matches by iterating over ('north', 'south'). Follow one retained item through each filter and into the output.",
          "50": "Return matches[0] if len(matches) == 1 else None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "54": "Evaluate the arguments to identity and call it before binding tenant. Check the returned type. A function that mutates in place may return None.",
          "55": "Stop the normal path with HTTPException(401, 'No unique demo identity'). Follow the nearest matching handler and check what state has already been written.",
          "64": "Return Result(source=source, text=text) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "69": "Return {'status': 'up'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "74": "Return respond(body, x_demo_key) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "80": "Evaluate the arguments to identity and call it before binding tenant. Check the returned type. A function that mutates in place may return None.",
          "81": "Stop the normal path with HTTPException(401, 'No unique demo identity'). Follow the nearest matching handler and check what state has already been written.",
          "83": "Evaluate uuid.uuid4().hex before assigning trace. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "84": "Evaluate the arguments to os.getenv and call it before binding provider. Check the returned type. A function that mutates in place may return None.",
          "85": "Stop the normal path with HTTPException(503, 'Unknown route'). Follow the nearest matching handler and check what state has already been written.",
          "87": "Stop the normal path with HTTPException(503, 'Missing model'). Follow the nearest matching handler and check what state has already been written.",
          "89": "Evaluate excerpt if provider == 'excerpt' else partial(local_provider, p… before assigning adapter. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "102": "Return StreamingResponse(stream(), media_type='text/event-stream', hea… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "107": "Evaluate the arguments to identity and call it before binding tenant. Check the returned type. A function that mutates in place may return None.",
          "109": "Stop the normal path with HTTPException(401). Follow the nearest matching handler and check what state has already been written.",
          "111": "Stop the normal path with HTTPException(503, 'Configure a persistent fixture'). Follow the nearest matching handler and check what state has already been written.",
          "123": "Evaluate the arguments to identity and call it before binding tenant. Check the returned type. A function that mutates in place may return None.",
          "124": "Stop the normal path with HTTPException(401). Follow the nearest matching handler and check what state has already been written.",
          "126": "Enter this branch only if not x_reviewer or identity(x_reviewer) or (not secrets.compare_… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "128": "Stop the normal path with HTTPException(503). Follow the nearest matching handler and check what state has already been written.",
          "137": "Evaluate the arguments to ws.headers.get and call it before binding key. Check the returned type. A function that mutates in place may return None.",
          "139": "Enter this branch only if not identity(key) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "26": "Call publish and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Call db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "58": "Evaluate the arguments to retrieve and call it before binding (_, row). Check the returned type. A function that mutates in place may return None.",
          "59": "Evaluate (None, 'No single supported answer. Please clarify.') before assigning (source, text). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "61": "Enter this branch only if row and current(db, tenant, row[1], row[4]) == (row[3],) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "113": "Call support.init and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "127": "Stop the normal path with HTTPException(403). Follow the nearest matching handler and check what state has already been written.",
          "131": "Call support.init and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "132": "Return {'state': support.approve(db, tenant, op, 'demo-supervisor')} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "146": "Evaluate the arguments to Ask.model_validate_json and call it before binding body. Check the returned type. A function that mutates in place may return None.",
          "62": "Evaluate (row[1], row[3]) before assigning (source, text). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "93": "Evaluate the arguments to produce and call it before binding flow. Check the returned type. A function that mutates in place may return None.",
          "115": "Return {'state': support.propose(db, tenant, op, body.question)} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "96": "Bind (event, fields) to each item of flow. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "116": "Stop the normal path with HTTPException(409, 'Intent changed'). Follow the nearest matching handler and check what state has already been written.",
          "97": "Call logging.getLogger('uvicorn.error').info and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "ORM sessions, migrations and pooling",
      "definition": "An ORM maps rows to program objects. A migration evolves stored schema. A connection pool reuses database connections across units of work.",
      "mins": 26,
      "tags": [
        "Databases, HTTP and background workers",
        "ORM sessions, migrations and pooling"
      ],
      "blocks": [
        {
          "p": "A unique constraint protects the combination of owner and code even when simultaneous requests reach different processes. Keep sessions scoped to a unit of work. A commit makes successful changes durable in a persistent database. Roll back on failures. Holding a transaction across a slow model request ties up a pool slot and can retain locks."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Create schema"
            ],
            [
              "Stage 2",
              "Insert rows"
            ],
            [
              "Stage 3",
              "Migrate revision"
            ],
            [
              "Stage 4",
              "Query by tenant"
            ]
          ]
        },
        {
          "field": "store",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.store"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Read the demo as a miniature migration. Create a baseline, insert two shops, add a revision with a server default, then verify both rows survived. The table exists in an in-memory SQLite connection. For a shared deployment use versioned Alembic scripts. Expand the schema, deploy compatible readers, backfill, validate, then retire the old field in a later release."
        },
        {
          "code": "\"\"\"Local SQLAlchemy model and a separate schema migration exercise.\"\"\"\n# Define SQLAlchemy ORM model with unique (tenant, code) constraint\nfrom sqlalchemy import String,create_engine,select,UniqueConstraint\nfrom sqlalchemy.orm import DeclarativeBase, Mapped,mapped_column,Session\nfrom sqlalchemy.pool import QueuePool\n# Import Alembic operations API for programmatic schema migration\nfrom alembic.migration import MigrationContext\nfrom alembic.operations import Operations\nfrom sqlalchemy import Column,text\n\n# Declare SQLAlchemy Policy table with unique (tenant, code) key\nclass Base(DeclarativeBase): pass\nclass Policy(Base):\n    __tablename__=\"policy\"\n    # Define tenant, code, and body columns with primary key\n    id:Mapped[int]=mapped_column(primary_key=True)\n    tenant:Mapped[str]=mapped_column(String(40))\n    code:Mapped[str]=mapped_column(String(40))\n    # Store policy body text and enforce composite uniqueness\n    body:Mapped[str]\n    __table_args__=(UniqueConstraint(\"tenant\",\"code\"),)\n\n# Create pooled SQLite engine, seed rows, and run Alembic add_column\ndef demo():\n    # Create single-connection SQLite QueuePool and initialize schema\n    engine=create_engine(\"sqlite://\",poolclass=QueuePool,pool_size=1,max_overflow=0)\n    Base.metadata.create_all(engine)\n    # Seed north and south return policy rows inside a transaction\n    with Session(engine) as s, s.begin():\n        s.add_all([Policy(tenant=t,code=\"return\",body=b) for t,b in [(\"north\",\"30 days\"),(\"south\",\"7 days\")]])\n    # Add non-null revision column via Alembic Operations\n    with engine.begin() as conn:\n        ops=Operations(MigrationContext.configure(conn))\n        ops.add_column(\"policy\",Column(\"revision\",String(20),server_default=\"v1\",nullable=False))\n        # Verify default revision=\"v1\" was backfilled across all rows\n        print(conn.execute(text(\"select revision, count(*) from policy group by revision\")).all())\n    # Query migrated rows via SQLAlchemy 2.0 select() API\n    with Session(engine) as s:\n        print(s.scalars(select(Policy.body).where(Policy.tenant==\"north\",Policy.code==\"return\")).one())\nif __name__==\"__main__\": demo()",
          "lang": "python",
          "label": "orbitdesk/store.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Twenty workers use pools of five plus two overflow each. What is the upper bound?",
          "solution": "Up to 140 connections across workers, before migrations or administration. Start from the database budget and set per-process maxima and checkout timeouts."
        },
        {
          "bridge": "fastapi:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.sqlalchemy.org/en/20/orm/quickstart.html"
          ]
        },
        {
          "iq": [
            {
              "q": "Twenty workers use pools of five plus two overflow each. What is the upper bound?",
              "a": "Up to 140 connections across workers, before migrations or administration. Start from the database budget and set per-process maxima and checkout timeouts."
            }
          ]
        }
      ],
      "check": [
        "Does a pool of five imply five connections across the fleet?",
        "No, each process can own a pool",
        "Yes, that is a global limit",
        "Up to 140 connections across workers, before migrations or administration. Start from the database budget and set per-process maxima and checkout timeouts. Read the demo as a miniature migration.",
        0
      ],
      "quiz": [
        "ORM sessions, migrations and pooling",
        [
          "An outbox records a pending notification in the same database transaction as the business change. A worker later delivers it.",
          "An ORM maps rows to program objects. A migration evolves stored schema. A connection pool reuses database connections across units of work.",
          "A trusted identity adapter determines who is calling. A response schema limits what the application sends back."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 39,
        "guide": {
          "39": "Call demo and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Evaluate 'policy' before assigning __tablename__. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate (UniqueConstraint('tenant', 'code'),) before assigning __table_args__. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Evaluate the arguments to create_engine and call it before binding engine. Check the returned type. A function that mutates in place may return None.",
          "26": "Call Base.metadata.create_all and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Call s.add_all and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "32": "Evaluate the arguments to Operations and call it before binding ops. Check the returned type. A function that mutates in place may return None.",
          "33": "Call ops.add_column and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Transactional outbox and webhook delivery",
      "definition": "An outbox records a pending notification in the same database transaction as the business change. A worker later delivers it.",
      "mins": 26,
      "tags": [
        "Databases, HTTP and background workers",
        "Transactional outbox and webhook delivery"
      ],
      "blocks": [
        {
          "p": "A naive service commits a job and crashes before publishing its event. Reversing the order creates the opposite risk. Write the job and pending event atomically. Use one identity for retries of the same request. If the same key arrives with a different payload, reject it. The database constraint handles concurrent inserts more reliably than a prior existence check."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Receive job"
            ],
            [
              "Stage 2",
              "Atomic insert"
            ],
            [
              "Stage 3",
              "Deliver pending"
            ],
            [
              "Stage 4",
              "Record receipt"
            ]
          ]
        },
        {
          "field": "queuejob",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.queuejob"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The callback in flush stands in for a webhook client. An acknowledgement can still disappear after the remote write. Make the receiver deduplicate by owner and event ID. For multiple workers use a claim with an expiry or an appropriate database row lock. Real delivery also needs managed credentials, a trusted configured destination and bounded attempts."
        },
        {
          "code": "\"\"\"Durable local outbox. External receivers still need their own deduplication.\"\"\"\n# Initialize idempotent jobs table and transactional outbox table\nimport sqlite3\nclass Jobs:\n    # Store SQLite connection and ensure jobs/outbox tables exist\n    def __init__(self,db):\n        self.db=db\n        self.db.executescript(\"\"\"\n        CREATE TABLE IF NOT EXISTS jobs(tenant TEXT, token TEXT, payload TEXT,\n             PRIMARY KEY(tenant,token));\n        CREATE TABLE IF NOT EXISTS outbox(tenant TEXT,token TEXT,status TEXT DEFAULT 'pending',\n             PRIMARY KEY(tenant,token));\n        \"\"\")\n    # Atomically deduplicate job and enqueue outbox record if new\n    def accept(self,owner,key,payload):\n        with self.db:\n            row=self.db.execute(\"insert or ignore into jobs values(?,?,?)\",(owner,key,payload))\n            # On duplicate (owner, key), verify identical payload or raise\n            if not row.rowcount:\n                old=self.db.execute(\"select payload from jobs where tenant=? and token=?\",(owner,key)).fetchone()\n                # Raise conflict if reused token carries a different payload\n                if old!=(payload,):raise ValueError(\"key reused for a different payload\")\n                return \"repeat\"\n            # Enqueue pending outbox row inside the same DB transaction\n            self.db.execute(\"insert into outbox(tenant,token) values(?,?)\",(owner,key))\n            return \"new\"\n    # Deliver pending outbox items and mark them delivered\n    def flush(self,send):\n        for owner,key in self.db.execute(\"select tenant,token from outbox where status='pending'\").fetchall():\n            send(owner,key)\n            # Mark outbox item delivered immediately after send() succeeds\n            with self.db:\n                self.db.execute(\"update outbox set status='delivered' where tenant=? and token=?\",(owner,key))\n# Verify duplicate accept is ignored and flush marks delivery\nif __name__==\"__main__\":\n    # Test new job, duplicate repeat, and outbox flush idempotency\n    q=Jobs(sqlite3.connect(\":memory:\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    # Flush pending outbox once and confirm second flush is a no-op\n    q.flush(print)\n    q.flush(print)",
          "lang": "python",
          "label": "orbitdesk/queuejob.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Raise an exception inside send and run flush again. What survives?",
          "solution": "The job and pending event survive. A retry may re-deliver an external effect, so inspect the receiver ledger as well as the outbox count."
        },
        {
          "bridge": "fastapi:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.sqlalchemy.org/en/20/orm/quickstart.html"
          ]
        },
        {
          "iq": [
            {
              "q": "Raise an exception inside send and run flush again. What survives?",
              "a": "The job and pending event survive. A retry may re-deliver an external effect, so inspect the receiver ledger as well as the outbox count."
            }
          ]
        }
      ],
      "check": [
        "Which two writes need one transaction?",
        "Business row and pending event",
        "Remote callback and future user response",
        "The job and pending event survive. A retry may re-deliver an external effect, so inspect the receiver ledger as well as the outbox count. The callback in flush stands in for a webhook client.",
        1
      ],
      "quiz": [
        "Transactional outbox and webhook delivery",
        [
          "An outbox records a pending notification in the same database transaction as the business change. A worker later delivers it.",
          "An ORM maps rows to program objects. A migration evolves stored schema. A connection pool reuses database connections across units of work.",
          "A broker delivers tasks. A result store lets a caller retrieve progress or output. A cache is a reusable copy with explicitly limited validity."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 18,
        "guide": {
          "34": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "36": "Evaluate the arguments to Jobs and call it before binding q. Check the returned type. A function that mutates in place may return None.",
          "37": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "40": "Call q.flush and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "41": "Call q.flush and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Bind self.db to the same object as db. Rebinding one name and changing a shared object have different effects.",
          "7": "Call self.db.executescript and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Bind (owner, key) to each item of self.db.execute(\"select tenant,token from outbox where status='…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Evaluate the arguments to self.db.execute and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "18": "Enter this branch only if not row.rowcount is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "24": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Return 'new' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "29": "Call send and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Evaluate the arguments to self.db.execute('select payload from jobs where tenant=? and to… and call it before binding old. Check the returned type. A function that mutates in place may return None.",
          "21": "Stop the normal path with ValueError('key reused for a different payload'). Follow the nearest matching handler and check what state has already been written.",
          "22": "Return 'repeat' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "32": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Redis, Celery and stale results",
      "definition": "A broker delivers tasks. A result store lets a caller retrieve progress or output. A cache is a reusable copy with explicitly limited validity.",
      "mins": 26,
      "tags": [
        "Databases, HTTP and background workers",
        "Redis, Celery and stale results"
      ],
      "blocks": [
        {
          "p": "Run the included eager demonstration first. It executes in the caller and therefore cannot demonstrate worker crashes or broker delivery. Then use the optional isolated Redis profile and a separate Celery worker. Send the same read twice. Inspect the owner, revision, action and job components of the cache key. An expiration is a freshness limit, not a durable idempotency guarantee."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Enqueue read"
            ],
            [
              "Stage 2",
              "Worker runs"
            ],
            [
              "Stage 3",
              "Conditional cache write"
            ],
            [
              "Stage 4",
              "Result receipt"
            ]
          ]
        },
        {
          "field": "broker",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.broker"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "A late acknowledgement can cause redelivery after a worker fails. Our task computes an idempotent read. Redis SET with NX stores only the first copy for this key until expiry. Both attempts may still execute the expensive computation. Durable financial or messaging effects belong behind a database constraint or an independently verified operation receipt."
        },
        {
          "code": "\"\"\"Default eager mode. Use only synthetic inputs and a private local broker.\"\"\"\n# Configure Celery in eager memory mode unless DEMO_REDIS is set\nimport os\nfrom celery import Celery\nendpoint=os.getenv(\"DEMO_REDIS\")\n# Configure Celery broker/backend and JSON-only serialization\napp=Celery(\"orbitdesk\",broker=endpoint or \"memory://\",\n           backend=endpoint or \"cache+memory://\")\napp.conf.update(task_always_eager=not endpoint,task_serializer=\"json\",accept_content=[\"json\"])\n# Execute idempotent render task and optionally cache in Redis with NX+TTL\n@app.task(name=\"orbit.render\",acks_late=True)\ndef render(owner,revision,job):\n    from .policy import answer\n    # Validate tenant allowlist and compute refund policy answer\n    if owner not in {\"north\",\"south\"}: raise ValueError(\"unknown fixture\")\n    result=answer(owner,\"refund\")[1]\n    # Connect to Redis when DEMO_REDIS is configured for caching\n    if endpoint:\n        from redis import Redis\n        r=Redis.from_url(endpoint,decode_responses=True,socket_timeout=2)\n        # Write answer atomically with NX and 60s expiry if Redis configured\n        key=f\"demo:{owner}:{revision}:refund:{job}\"\n        r.set(key,result,nx=True,ex=60)\n        return r.get(key)\n    # Return cached or direct policy answer\n    return result\n# Invoke task synchronously or via broker and wait up to 12s\nif __name__==\"__main__\":\n    print(render.delay(\"north\",\"v1\",\"a\").get(timeout=12))",
          "lang": "python",
          "label": "orbitdesk/broker.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Restart an eager-mode script. What persistence have you demonstrated?",
          "solution": "None across processes. Repeat in broker mode and record worker logs, expiration and duplicate deliveries. Keep synthetic data and loopback-only services."
        },
        {
          "bridge": "fastapi:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.sqlalchemy.org/en/20/orm/quickstart.html"
          ]
        },
        {
          "iq": [
            {
              "q": "Restart an eager-mode script. What persistence have you demonstrated?",
              "a": "None across processes. Repeat in broker mode and record worker logs, expiration and duplicate deliveries. Keep synthetic data and loopback-only services."
            }
          ]
        }
      ],
      "check": [
        "Does NX stop work done before the write?",
        "No, it only controls the write",
        "Yes, it prevents all duplicate execution",
        "None across processes. Repeat in broker mode and record worker logs, expiration and duplicate deliveries. Keep synthetic data and loopback-only services. A late acknowledgement can cause redelivery after a worker fails.",
        1
      ],
      "quiz": [
        "Redis, Celery and stale results",
        [
          "A trusted identity adapter determines who is calling. A response schema limits what the application sends back.",
          "A broker delivers tasks. A result store lets a caller retrieve progress or output. A cache is a reusable copy with explicitly limited validity.",
          "An ORM maps rows to program objects. A migration evolves stored schema. A connection pool reuses database connections across units of work."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 14,
        "guide": {
          "4": "Evaluate the arguments to os.getenv and call it before binding endpoint. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to Celery and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "8": "Call app.conf.update and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Stop the normal path with ValueError('unknown fixture'). Follow the nearest matching handler and check what state has already been written.",
          "15": "Evaluate answer(owner, 'refund')[1] before assigning result. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Enter this branch only if endpoint is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "25": "Return result to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Evaluate the arguments to Redis.from_url and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate f'demo:{owner}:{revision}:refund:{job}' before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Call r.set and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Return r.get(key) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Replay requests across accounts",
      "definition": "Idempotency means a retry of the same intent leaves the intended effect unchanged.",
      "mins": 22,
      "tags": [
        "Databases, HTTP and background workers",
        "Replay requests across accounts"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Change the scope to key alone. Predict the response to the last call and the safety consequence."
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "services"
        },
        {
          "code": "# Deduplicate requests per (owner, key) and flag conflicting payloads\ndef submit(db, owner, key, body):\n    scope = owner, key\n    # Return replay for identical body or conflict on body mismatch\n    if scope in db:\n        return 'replay' if db[scope] == body else 'conflict'\n    # Record first submission payload under (owner, key) scope\n    db[scope] = body\n    return 'accepted'\n# Seed empty store and test replay, conflict, and owner scoping\ndb = {}\n# Test replay, payload conflict, and cross-owner key isolation\nfor owner, n in [('a',1), ('a',1), ('a',2), ('b',2)]:\n    print(submit(db, owner, '7', n))\nassert len(db) == 2",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "accepted\nreplay\nconflict\naccepted"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Change the scope to key alone. Predict the response to the last call and the safety consequence.",
          "solution": "Account b gets a conflict caused by a. Keep owner in a database unique constraint. The dictionary here only models serial execution."
        },
        {
          "iq": [
            {
              "q": "Change the scope to key alone. Predict the response to the last call and the safety consequence.",
              "a": "Account b gets a conflict caused by a. Keep owner in a database unique constraint. The dictionary here only models serial execution."
            }
          ]
        }
      ],
      "check": [
        "Which call should create a second record?",
        "The other owner using key 7",
        "A duplicate from the first owner",
        "Account b gets a conflict caused by a. Keep owner in a database unique constraint. The dictionary here only models serial execution.",
        0
      ],
      "quiz": [
        "Replay requests across accounts",
        [
          "A broker delivers tasks. A result store lets a caller retrieve progress or output. A cache is a reusable copy with explicitly limited validity.",
          "An outbox records a pending notification in the same database transaction as the business change. A worker later delivers it.",
          "Idempotency means a retry of the same intent leaves the intended effect unchanged."
        ],
        2
      ],
      "transfer": [
        "An outbox worker sends 12 events, then replays the last 4 after a crash. With stable IDs and atomic deduplication how many durable effects?",
        "Count unique IDs, including the first delivery.",
        12.0,
        "16 deliveries produce 12 effects. Store the processed ID and local effect in one transaction. For remote effects pass an idempotency key downstream."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "10": "Evaluate {} before assigning db. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Bind (owner, n) to each item of [('a', 1), ('a', 1), ('a', 2), ('b', 2)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is len(db) == 2. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate (owner, key) before assigning scope. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Enter this branch only if scope in db is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Bind db[scope] to the same object as body. Rebinding one name and changing a shared object have different effects.",
          "8": "Return 'accepted' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Return 'replay' if db[scope] == body else 'conflict' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
