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
      "mins": 52,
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
          "code": "\"\"\"Run locally with uvicorn orbitdesk.service:app. No real users.\"\"\"\nimport json, os, secrets, time\nfrom typing import Annotated\nfrom fastapi import Request, FastAPI, Header, HTTPException, WebSocket\nfrom fastapi.responses import StreamingResponse\nfrom pydantic import BaseModel, ConfigDict, Field\nfrom .policy import answer,DOCS\nfrom .knowledge import connect,publish,retrieve,current\nfrom .stream import events as produce,excerpt,local_provider\nfrom . import support\nfrom contextlib import contextmanager\nfrom functools import partial\nimport uuid,logging\n\n@contextmanager\ndef store():\n    path=os.getenv(\"DEMO_STORE\",\":memory:\")\n    db=connect(path)\n    try:\n        if path==\":memory:\":publish(db,DOCS)\n        yield db\n    finally:db.close()\n\n\napp=FastAPI(title=\"PolicyDesk sandbox\")\nclass Ask(BaseModel):\n    model_config=ConfigDict(extra=\"forbid\",str_strip_whitespace=True)\n    question: str=Field(min_length=1,max_length=500)\nclass Result(BaseModel):\n    source:str|None\n    text:str\n\ndef identity(key):\n    # Teaching adapter. Provision short-lived authenticated identities in production.\n    if not key: return None\n    matches=[owner for owner in (\"north\",\"south\")\n             if secrets.compare_digest(key.encode(),os.getenv(\"DEMO_\"+owner.upper(),\"\").encode())]\n    return matches[0] if len(matches)==1 else None\n\ndef respond(body,key):\n    tenant=identity(key)\n    if not tenant: raise HTTPException(401,\"No unique demo identity\")\n    with store() as db:\n        _,row=retrieve(db,tenant,body.question)\n        source,text=(None,\"No single supported answer. Please clarify.\")\n        if row and current(db,tenant,row[1],row[4])==(row[3],):\n            source,text=row[1],row[3]\n    return Result(source=source,text=text)\n\n@app.get(\"/ready\")\ndef ready():\n    return {\"status\":\"up\"}\n\n@app.post(\"/ask\",response_model=Result)\ndef ask(body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    return respond(body,x_demo_key)\n\n@app.post(\"/events\")\nasync def events(request:Request,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    tenant=identity(x_demo_key)\n    if not tenant:raise HTTPException(401,\"No unique demo identity\")\n    trace=uuid.uuid4().hex\n    provider=os.getenv(\"DEMO_PROVIDER\",\"excerpt\")\n    if provider not in (\"excerpt\",\"vllm\",\"ollama\"):raise HTTPException(503,\"Unknown route\")\n    if provider!=\"excerpt\" and not os.getenv(\"DEMO_MODEL\"):raise HTTPException(503,\"Missing model\")\n    adapter=excerpt if provider==\"excerpt\" else partial(local_provider,provider,os.getenv(\"DEMO_MODEL\"))\n    async def stream():\n        with store() as db:\n            flow=produce(db,tenant,body.question,request.is_disconnected,adapter)\n            try:\n                async for event,fields in flow:\n                    logging.getLogger(\"uvicorn.error\").info(\"trace=%s stage=%s\",trace,event)\n                    yield f\"event: {event}\\ndata: {json.dumps(fields)}\\n\\n\"\n            finally:await flow.aclose()\n    return StreamingResponse(stream(),media_type=\"text/event-stream\",headers={\"X-Trace-ID\":trace})\n\n@app.post(\"/proposals/{op}\")\ndef proposal(op:str,body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    tenant=identity(x_demo_key)\n    if not tenant:raise HTTPException(401)\n    if not os.getenv(\"DEMO_STORE\"):raise HTTPException(503,\"Configure a persistent fixture\")\n    with store() as db:\n        support.init(db)\n        try:return {\"state\":support.propose(db,tenant,op,body.question)}\n        except ValueError:raise HTTPException(409,\"Intent changed\")\n\n@app.post(\"/review/{op}\")\ndef review(op:str,x_demo_key:Annotated[str|None,Header()]=None,\n           x_reviewer:Annotated[str|None,Header()]=None):\n    tenant=identity(x_demo_key)\n    if not tenant:raise HTTPException(401)\n    if not x_reviewer or identity(x_reviewer) or not secrets.compare_digest(\n            x_reviewer.encode(),os.getenv(\"DEMO_REVIEWER\",\"\").encode()):raise HTTPException(403)\n    if not os.getenv(\"DEMO_STORE\"):raise HTTPException(503)\n    with store() as db:\n        support.init(db)\n        return {\"state\":support.approve(db,tenant,op,\"demo-supervisor\")}\n\n@app.websocket(\"/session\")\nasync def session(ws:WebSocket):\n    key=ws.headers.get(\"x-demo-key\")\n    if not identity(key):\n        await ws.close(code=1008)\n        return\n    await ws.accept()\n    try:\n        body=Ask.model_validate_json(await ws.receive_text())\n        await ws.send_json(respond(body,key).model_dump())\n    except (ValueError,HTTPException):\n        await ws.close(code=1008)\n        return\n    await ws.close()",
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
          "code": "\"\"\"Single-process example. Share one limiter per process, with a finite set of known identities.\"\"\"\nfrom threading import Lock\nimport time\nclass Bucket:\n    def __init__(self,capacity,per_second,clock=time.monotonic):\n        if capacity<1 or per_second<=0: raise ValueError(\"invalid limits\")\n        self.cap=capacity\n        self.rate=per_second\n        self.clock=clock\n        self.state={}\n        self.lock=Lock()\n    def allow(self,who):\n        if who not in (\"north\",\"south\"): return False\n        with self.lock:\n            now=self.clock()\n            left,last=self.state.get(who,(self.cap,now))\n            left=min(self.cap,left+max(0,now-last)*self.rate)\n            accepted=left>=1\n            self.state[who]=(left-int(accepted),now)\n            return accepted\nif __name__==\"__main__\":\n    t=[0.]\n    limiter=Bucket(2,1,lambda:t[0])\n    for name in (\"north\",\"north\",\"north\",\"south\"):\n        print(name,limiter.allow(name))\n    t[0]=1\n    print(\"north\",limiter.allow(\"north\"))",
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
      ]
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
          "code": "\"\"\"Local SQLAlchemy model and a separate schema migration exercise.\"\"\"\nfrom sqlalchemy import String,create_engine,select,UniqueConstraint\nfrom sqlalchemy.orm import DeclarativeBase, Mapped,mapped_column,Session\nfrom sqlalchemy.pool import QueuePool\nfrom alembic.migration import MigrationContext\nfrom alembic.operations import Operations\nfrom sqlalchemy import Column,text\n\nclass Base(DeclarativeBase): pass\nclass Policy(Base):\n    __tablename__=\"policy\"\n    id:Mapped[int]=mapped_column(primary_key=True)\n    tenant:Mapped[str]=mapped_column(String(40))\n    code:Mapped[str]=mapped_column(String(40))\n    body:Mapped[str]\n    __table_args__=(UniqueConstraint(\"tenant\",\"code\"),)\n\ndef demo():\n    engine=create_engine(\"sqlite://\",poolclass=QueuePool,pool_size=1,max_overflow=0)\n    Base.metadata.create_all(engine)\n    with Session(engine) as s, s.begin():\n        s.add_all([Policy(tenant=t,code=\"return\",body=b) for t,b in [(\"north\",\"30 days\"),(\"south\",\"7 days\")]])\n    with engine.begin() as conn:\n        ops=Operations(MigrationContext.configure(conn))\n        ops.add_column(\"policy\",Column(\"revision\",String(20),server_default=\"v1\",nullable=False))\n        print(conn.execute(text(\"select revision, count(*) from policy group by revision\")).all())\n    with Session(engine) as s:\n        print(s.scalars(select(Policy.body).where(Policy.tenant==\"north\",Policy.code==\"return\")).one())\nif __name__==\"__main__\": demo()",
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
      ]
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
          "code": "\"\"\"Durable local outbox. External receivers still need their own deduplication.\"\"\"\nimport sqlite3\nclass Jobs:\n    def __init__(self,db):\n        self.db=db\n        self.db.executescript(\"\"\"\n        CREATE TABLE IF NOT EXISTS jobs(tenant TEXT, token TEXT, payload TEXT,\n             PRIMARY KEY(tenant,token));\n        CREATE TABLE IF NOT EXISTS outbox(tenant TEXT,token TEXT,status TEXT DEFAULT 'pending',\n             PRIMARY KEY(tenant,token));\n        \"\"\")\n    def accept(self,owner,key,payload):\n        with self.db:\n            row=self.db.execute(\"insert or ignore into jobs values(?,?,?)\",(owner,key,payload))\n            if not row.rowcount:\n                old=self.db.execute(\"select payload from jobs where tenant=? and token=?\",(owner,key)).fetchone()\n                if old!=(payload,):raise ValueError(\"key reused for a different payload\")\n                return \"repeat\"\n            self.db.execute(\"insert into outbox(tenant,token) values(?,?)\",(owner,key))\n            return \"new\"\n    def flush(self,send):\n        for owner,key in self.db.execute(\"select tenant,token from outbox where status='pending'\").fetchall():\n            send(owner,key)\n            with self.db:\n                self.db.execute(\"update outbox set status='delivered' where tenant=? and token=?\",(owner,key))\nif __name__==\"__main__\":\n    q=Jobs(sqlite3.connect(\":memory:\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    q.flush(print)\n    q.flush(print)",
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
      ]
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
          "code": "\"\"\"Default eager mode. Use only synthetic inputs and a private local broker.\"\"\"\nimport os\nfrom celery import Celery\nendpoint=os.getenv(\"DEMO_REDIS\")\napp=Celery(\"orbitdesk\",broker=endpoint or \"memory://\",\n           backend=endpoint or \"cache+memory://\")\napp.conf.update(task_always_eager=not endpoint,task_serializer=\"json\",accept_content=[\"json\"])\n@app.task(name=\"orbit.render\",acks_late=True)\ndef render(owner,revision,job):\n    from .policy import answer\n    if owner not in {\"north\",\"south\"}: raise ValueError(\"unknown fixture\")\n    result=answer(owner,\"refund\")[1]\n    if endpoint:\n        from redis import Redis\n        r=Redis.from_url(endpoint,decode_responses=True,socket_timeout=2)\n        key=f\"demo:{owner}:{revision}:refund:{job}\"\n        r.set(key,result,nx=True,ex=60)\n        return r.get(key)\n    return result\nif __name__==\"__main__\":\n    print(render.delay(\"north\",\"v1\",\"a\").get(timeout=12))",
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
      ]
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
          "code": "def submit(db, owner, key, body):\n    scope = owner, key\n    if scope in db:\n        return 'replay' if db[scope] == body else 'conflict'\n    db[scope] = body\n    return 'accepted'\ndb = {}\nfor owner, n in [('a',1), ('a',1), ('a',2), ('b',2)]:\n    print(submit(db, owner, '7', n))\nassert len(db) == 2",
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
      ]
    }
  ]
});
