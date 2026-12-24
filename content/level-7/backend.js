registerChapter({
  "id": "backend",
  "name": "Backend for AI requests",
  "desc": "Turn a slow model call into a reliable service that can survive duplicate requests, failures and load.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Turn a slow model call into a reliable service that can survive duplicate requests, failures and load. A user retries after a timeout. Reuse the first job ID only for the same owner, key and payload. Use a database uniqueness constraint to resolve which record is authoritative.",
    "Try a different owner using the same key. Then replace the temporary database with a test file and repeat across connections. A real queue also needs atomic outbox delivery and reconciliation.",
    "Accept request → Authorize scope → Persist job → Confirm outcome",
    "rest:0",
    "fastapi:2"
  ],
  "lessons": [
    {
      "title": "Accept a request without promising a result",
      "definition": "HTTP carries methods, headers and representations. REST organizes interactions around resources. An API contract defines valid fields, version, errors and how clients follow a job.",
      "mins": 18,
      "tags": [
        "HTTP & REST",
        "API design",
        "JWT and OAuth",
        "Rate limiting"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "HTTP &amp; REST",
                "HTTP carries methods, headers and representations. REST organizes interactions around resources."
              ],
              [
                "API design",
                "An API contract defines valid fields, version, errors and how clients follow a job."
              ],
              [
                "JWT and OAuth",
                "OAuth delegates access. JWT is one possible token format. Verify credentials and check the caller’s permission for this resource."
              ],
              [
                "Rate limiting",
                "A token bucket permits a burst up to capacity, then admits requests at its refill rate."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A report takes 40 seconds. Accept POST /reports, persist a job and return 202 with a status URL. The client can poll without holding a connection. Four simultaneous submissions arrive with only three tokens available. Admit three, then return 429 for the fourth. Verify ownership on every status read, even when the ID exists."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Three available tokens"
            ],
            [
              "Process",
              "Four requests arrive"
            ],
            [
              "Check",
              "Admit three"
            ],
            [
              "Result",
              "Fourth waits"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "tokens = 3\nfor job in range(4):\n    print(job, 202 if tokens else 429)\n    tokens = max(0, tokens - 1)",
          "out": "0 202\n1 202\n2 202\n3 429"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A bucket refills continuously or in intervals. Let capacity be B and refill speed r per second. After t seconds, available credit becomes min(B, previous + r×t). Checking and decrementing must be atomic when servers share a quota."
        },
        {
          "task": "Start empty. After five seconds at two tokens per second with capacity three, how many jobs fit?",
          "solution": "Three. Seven potential credits cannot accumulate beyond the cap. A sliding-window counter would instead inspect recent request timestamps."
        },
        {
          "bridge": "rest:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "What should tool documentation include?",
              "a": "Purpose, situations to avoid, required fields, units, side effects, return shape and recoverable failure semantics."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "The route delegates to respond, keeping caller resolution separate from retrieval. SSE sends a sequence of events over a single response. This example demonstrates event framing after validation, not token streaming. The WebSocket handler accepts one question on an authenticated connection. For longer sessions recheck permissions, bound message size and propagate cancellations."
        },
        {
          "field": "service",
          "cmd": "uv run --frozen --no-sync uvicorn orbitdesk.service:app --host 127.0.0.1 --port 8000"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Run locally with uvicorn orbitdesk.service:app. No real users.\"\"\"\nimport json, os, secrets, time\nfrom typing import Annotated\nfrom fastapi import FastAPI, Header, HTTPException, WebSocket\nfrom fastapi.responses import StreamingResponse\nfrom pydantic import BaseModel, ConfigDict, Field\nfrom .policy import answer\n\napp=FastAPI(title=\"PolicyDesk sandbox\")\nclass Ask(BaseModel):\n    model_config=ConfigDict(extra=\"forbid\",str_strip_whitespace=True)\n    question: str=Field(min_length=1,max_length=500)\nclass Result(BaseModel):\n    source:str|None\n    text:str\n\ndef identity(key):\n    # Teaching adapter. Provision short-lived authenticated identities in production.\n    if not key: return None\n    matches=[owner for owner in (\"north\",\"south\")\n             if secrets.compare_digest(key.encode(),os.getenv(\"DEMO_\"+owner.upper(),\"\").encode())]\n    return matches[0] if len(matches)==1 else None\n\ndef respond(body,key):\n    tenant=identity(key)\n    if not tenant: raise HTTPException(401,\"No unique demo identity\")\n    source,text=answer(tenant,body.question)\n    return Result(source=source,text=text)\n\n@app.get(\"/ready\")\ndef ready():\n    return {\"status\":\"up\"}\n\n@app.post(\"/ask\",response_model=Result)\ndef ask(body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    return respond(body,x_demo_key)\n\n@app.post(\"/events\")\ndef events(body:Ask,x_demo_key:Annotated[str|None,Header()]=None):\n    result=respond(body,x_demo_key)\n    def stream():\n        yield \"event: accepted\\ndata: {}\\n\\n\"\n        yield \"event: verified\\ndata: \"+result.model_dump_json()+\"\\n\\n\"\n    return StreamingResponse(stream(),media_type=\"text/event-stream\")\n\n@app.websocket(\"/session\")\nasync def session(ws:WebSocket):\n    key=ws.headers.get(\"x-demo-key\")\n    if not identity(key):\n        await ws.close(code=1008)\n        return\n    await ws.accept()\n    try:\n        body=Ask.model_validate_json(await ws.receive_text())\n        await ws.send_json(respond(body,key).model_dump())\n    except (ValueError,HTTPException):\n        await ws.close(code=1008)\n        return\n    await ws.close()",
          "lang": "python",
          "label": "orbitdesk/service.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Send the same request under both shop identities. What should differ?",
          "solution": "The policy ID and time window change. Status alone is unchanged. Verify the north and south responses independently and reject a tenant field injected into the body."
        },
        {
          "bridge": "services:0",
          "name": "Design an authenticated request boundary"
        }
      ],
      "check": [
        "Does 202 prove that the report exists yet?",
        "Only acceptance is confirmed",
        "The completed report is guaranteed",
        "Accepted work can fail later. Model queued, running, succeeded and failed explicitly. A service can also use 201 when creating a job resource.",
        1
      ],
      "quiz": [
        "JWT and OAuth",
        [
          "A token bucket permits a burst up to capacity, then admits requests at its refill rate.",
          "OAuth delegates access. JWT is one possible token format. Verify credentials and check the caller’s permission for this resource.",
          "An API contract defines valid fields, version, errors and how clients follow a job."
        ],
        1
      ],
      "extra": [
        "JWT and OAuth",
        "OAuth delegates access. JWT is one possible token format. Verify credentials and check the caller’s permission for this resource.",
        [
          "HTTP carries methods, headers and representations. REST organizes interactions around resources.",
          "An API contract defines valid fields, version, errors and how clients follow a job.",
          "A token bucket permits a burst up to capacity, then admits requests at its refill rate."
        ]
      ]
    },
    {
      "title": "Store the truth and cache a copy",
      "definition": "PostgreSQL enforces relationships and uniqueness in tables. An index locates matching rows without necessarily scanning the whole table. Writes must maintain it.",
      "mins": 18,
      "tags": [
        "Postgres",
        "Indexes",
        "Transactions",
        "Redis caching"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Postgres",
                "PostgreSQL enforces relationships and uniqueness in tables."
              ],
              [
                "Indexes",
                "An index locates matching rows without necessarily scanning the whole table. Writes must maintain it."
              ],
              [
                "Transactions",
                "A transaction groups writes that commit or roll back together. Choose isolation for concurrent readers and writers."
              ],
              [
                "Redis caching",
                "Redis can hold short-lived copies keyed by tenant, resource and version. Expiry limits how long stale values survive."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A new policy and its revision number must change together. Commit both in the database. A cache indexed only by policy name may keep serving yesterday’s rule. Fetch the authoritative revision, then include it in the lookup key. This trades a lightweight read for predictable invalidation."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Policy v1 cached"
            ],
            [
              "Process",
              "Commit v2"
            ],
            [
              "Check",
              "Read key with v2"
            ],
            [
              "Result",
              "Refill on miss"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "cache = {(\"shop\", 1): \"30 days\"}\nrevision = 2\nkey = (\"shop\", revision)\nprint(cache.get(key, \"read database\"))",
          "out": "read database"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Suppose a reader fetches v1 immediately before publication and finishes late. Writing back to a shared key can resurrect stale data. Versioned keys isolate late writers. The pointer to the latest revision must itself come from a source with suitable consistency."
        },
        {
          "task": "What survives a transaction failure halfway through replacing a policy and its revision?",
          "solution": "Neither change should commit. Roll back both operations and leave the old revision readable. External cache updates are outside that database transaction."
        },
        {
          "bridge": "rest:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "What distinguishes a retry from a new intention?",
              "a": "A caller-scoped operation key with a bound payload. Store the committed result and reject conflicting payloads using that key."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Read the demo as a miniature migration. Create a baseline, insert two shops, add a revision with a server default, then verify both rows survived. The table exists in an in-memory SQLite connection. For a shared deployment use versioned Alembic scripts. Expand the schema, deploy compatible readers, backfill, validate, then retire the old field in a later release."
        },
        {
          "field": "store",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.store"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Local SQLAlchemy model and a separate schema migration exercise.\"\"\"\nfrom sqlalchemy import String,create_engine,select,UniqueConstraint\nfrom sqlalchemy.orm import DeclarativeBase, Mapped,mapped_column,Session\nfrom sqlalchemy.pool import QueuePool\nfrom alembic.migration import MigrationContext\nfrom alembic.operations import Operations\nfrom sqlalchemy import Column,text\n\nclass Base(DeclarativeBase): pass\nclass Policy(Base):\n    __tablename__=\"policy\"\n    id:Mapped[int]=mapped_column(primary_key=True)\n    tenant:Mapped[str]=mapped_column(String(40))\n    code:Mapped[str]=mapped_column(String(40))\n    body:Mapped[str]\n    __table_args__=(UniqueConstraint(\"tenant\",\"code\"),)\n\ndef demo():\n    engine=create_engine(\"sqlite://\",poolclass=QueuePool,pool_size=1,max_overflow=0)\n    Base.metadata.create_all(engine)\n    with Session(engine) as s, s.begin():\n        s.add_all([Policy(tenant=t,code=\"return\",body=b) for t,b in [(\"north\",\"30 days\"),(\"south\",\"7 days\")]])\n    with engine.begin() as conn:\n        ops=Operations(MigrationContext.configure(conn))\n        ops.add_column(\"policy\",Column(\"revision\",String(20),server_default=\"v1\",nullable=False))\n        print(conn.execute(text(\"select revision, count(*) from policy group by revision\")).all())\n    with Session(engine) as s:\n        print(s.scalars(select(Policy.body).where(Policy.tenant==\"north\",Policy.code==\"return\")).one())\nif __name__==\"__main__\": demo()",
          "lang": "python",
          "label": "orbitdesk/store.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Twenty workers use pools of five plus two overflow each. What is the upper bound?",
          "solution": "Up to 140 connections across workers, before migrations or administration. Start from the database budget and set per-process maxima and checkout timeouts."
        },
        {
          "bridge": "services:1",
          "name": "ORM sessions, migrations and pooling"
        }
      ],
      "check": [
        "A cache misses after publication. Was the new policy lost?",
        "Check the authoritative row first",
        "Restore the old cached answer",
        "A miss says nothing about durability. Read committed data and refill the new key. Test concurrent writers with a unique revision constraint.",
        0
      ],
      "quiz": [
        "Transactions",
        [
          "PostgreSQL enforces relationships and uniqueness in tables.",
          "A transaction groups writes that commit or roll back together. Choose isolation for concurrent readers and writers.",
          "Redis can hold short-lived copies keyed by tenant, resource and version. Expiry limits how long stale values survive."
        ],
        1
      ],
      "extra": [
        "Transactions",
        "A transaction groups writes that commit or roll back together. Choose isolation for concurrent readers and writers.",
        [
          "PostgreSQL enforces relationships and uniqueness in tables.",
          "An index locates matching rows without necessarily scanning the whole table. Writes must maintain it.",
          "Redis can hold short-lived copies keyed by tenant, resource and version. Expiry limits how long stale values survive."
        ]
      ]
    },
    {
      "title": "Deliver work once despite repeated messages",
      "definition": "A queue holds pending deliveries until workers acknowledge them. A background job runs independently from the original web request.",
      "mins": 18,
      "tags": [
        "Message queues",
        "Background jobs",
        "Webhooks",
        "Idempotency"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Message queues",
                "A queue holds pending deliveries until workers acknowledge them."
              ],
              [
                "Background jobs",
                "A background job runs independently from the original web request."
              ],
              [
                "Webhooks",
                "A webhook reports an event through an outbound HTTP request to a configured receiver."
              ],
              [
                "Idempotency",
                "Idempotency means repeating the same logical operation has the same intended effect."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A worker stores report 42 but loses its acknowledgement. Redelivery is expected. Store a unique event ID and the result in one transaction. For a separate notification, write an outbox row in that transaction and send it later. The receiver still needs deduplication because delivery can repeat."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Event 42"
            ],
            [
              "Process",
              "Worker commits"
            ],
            [
              "Check",
              "Receipt lost"
            ],
            [
              "Result",
              "Replay returns 42"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "seen = set()\nfor event in [42, 42, 43]:\n    if event in seen:\n        continue\n    seen.add(event)\n    print(\"produce\", event)",
          "out": "produce 42\nproduce 43"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A queue acknowledgement tells the broker that a delivery completed. It cannot prove the same business operation was never submitted under another ID. Store a stable business key before enqueueing. Keep the deduplication record at least as long as the possible replay period."
        },
        {
          "task": "A client invents a fresh key after every timeout. What breaks?",
          "solution": "The receiver sees new intentions. Reuse the original key for retries, store a payload fingerprint and return the previously recorded result for an exact replay."
        },
        {
          "bridge": "rest:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "How do long tasks report progress?",
              "a": "Return a durable job ID, provide status and cancellation, and reconcile the final outcome on reconnect."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "The callback in flush stands in for a webhook client. An acknowledgement can still disappear after the remote write. Make the receiver deduplicate by owner and event ID. For multiple workers use a claim with an expiry or an appropriate database row lock. Real delivery also needs managed credentials, a trusted configured destination and bounded attempts."
        },
        {
          "field": "queuejob",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.queuejob"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Durable local outbox. External receivers still need their own deduplication.\"\"\"\nimport sqlite3\nclass Jobs:\n    def __init__(self,db):\n        self.db=db\n        self.db.executescript(\"\"\"\n        CREATE TABLE IF NOT EXISTS jobs(tenant TEXT, token TEXT, payload TEXT,\n             PRIMARY KEY(tenant,token));\n        CREATE TABLE IF NOT EXISTS outbox(tenant TEXT,token TEXT,status TEXT DEFAULT 'pending',\n             PRIMARY KEY(tenant,token));\n        \"\"\")\n    def accept(self,owner,key,payload):\n        with self.db:\n            row=self.db.execute(\"insert or ignore into jobs values(?,?,?)\",(owner,key,payload))\n            if not row.rowcount:\n                old=self.db.execute(\"select payload from jobs where tenant=? and token=?\",(owner,key)).fetchone()\n                if old!=(payload,):raise ValueError(\"key reused for a different payload\")\n                return \"repeat\"\n            self.db.execute(\"insert into outbox(tenant,token) values(?,?)\",(owner,key))\n            return \"new\"\n    def flush(self,send):\n        for owner,key in self.db.execute(\"select tenant,token from outbox where status='pending'\").fetchall():\n            send(owner,key)\n            with self.db:\n                self.db.execute(\"update outbox set status='delivered' where tenant=? and token=?\",(owner,key))\nif __name__==\"__main__\":\n    q=Jobs(sqlite3.connect(\":memory:\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    print(q.accept(\"a\",\"job-1\",\"report\"))\n    q.flush(print)\n    q.flush(print)",
          "lang": "python",
          "label": "orbitdesk/queuejob.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Raise an exception inside send and run flush again. What survives?",
          "solution": "The job and pending event survive. A retry may re-deliver an external effect, so inspect the receiver ledger as well as the outbox count."
        },
        {
          "bridge": "services:2",
          "name": "Transactional outbox and webhook delivery"
        }
      ],
      "check": [
        "What fails when the worker process restarts?",
        "The in-memory deduplication set disappears",
        "The persisted job ID changes automatically",
        "Use a durable unique key scoped to the operation and caller. Reject reuse with a different payload. A process-local set only demonstrates the rule.",
        0
      ],
      "quiz": [
        "Webhooks",
        [
          "Idempotency means repeating the same logical operation has the same intended effect.",
          "A background job runs independently from the original web request.",
          "A webhook reports an event through an outbound HTTP request to a configured receiver."
        ],
        2
      ],
      "extra": [
        "Webhooks",
        "A webhook reports an event through an outbound HTTP request to a configured receiver.",
        [
          "A queue holds pending deliveries until workers acknowledge them.",
          "A background job runs independently from the original web request.",
          "Idempotency means repeating the same logical operation has the same intended effect."
        ]
      ]
    },
    {
      "title": "Manage deadlines and streaming connections",
      "definition": "A retry repeats eligible work after a delay. Exponential backoff increases waits and jitter spreads clients out. A timeout bounds one wait. An overall deadline bounds the whole request.",
      "mins": 18,
      "tags": [
        "Retries & backoff",
        "Timeouts",
        "WebSockets / SSE",
        "Load balancing"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Retries &amp; backoff",
                "A retry repeats eligible work after a delay. Exponential backoff increases waits and jitter spreads clients out."
              ],
              [
                "Timeouts",
                "A timeout bounds one wait. An overall deadline bounds the whole request."
              ],
              [
                "WebSockets / SSE",
                "Server-sent events carry a one-way stream to a client. WebSockets allow two-way messages."
              ],
              [
                "Load balancing",
                "A load balancer distributes incoming work across healthy replicas."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A client allows 900 ms. One 300 ms call and a 100 ms wait leave 500 ms. Reserve 100 ms to serialize the result, so a second call gets at most 400 ms. On reconnect a different replica may serve the stream. Persist event offsets outside a single worker and resume from the last confirmed position."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "900 ms total"
            ],
            [
              "Process",
              "300 ms spent"
            ],
            [
              "Check",
              "100 ms backoff"
            ],
            [
              "Result",
              "400 ms call plus 100 ms reserve"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "remaining = 900 - 300 - 100\nreserve = 100\nprint(max(0, min(600, remaining - reserve)))",
          "out": "400"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A streaming connection can stay open long after the first response. Distinguish time to connect, time to first event, maximum idle gap and total deadline. Propagate cancellation when the caller disconnects so workers stop computing unwanted output."
        },
        {
          "sim": "backlogAI"
        },
        {
          "task": "If the dependency suggests waiting 700 ms and your entire remaining budget is 500 ms, should you retry inline?",
          "solution": "No. Return an explicit retry or pending outcome where appropriate. A second attempt after the client deadline consumes resources without completing that interaction."
        },
        {
          "bridge": "rest:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "What happens when a provider is overloaded?",
              "a": "Apply admission control, respect retry guidance, bound waits and fail over only to eligible capacity within the remaining deadline."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "gather deduplicates IDs in input order. TaskGroup owns the child tasks and waits for them to finish. The timeout wraps acquisition as well as reading, so waiting for a slot spends the same budget. A slow read returns a timeout marker. Other unexpected exceptions cancel sibling work and surface to the caller. This is deliberate structured concurrency."
        },
        {
          "field": "workers",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.workers"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Concurrent, bounded reads. Measure queueing separately from active I/O.\"\"\"\nimport asyncio\nasync def gather(ids,read,limit=2,timeout=.05):\n    if limit<1: raise ValueError(\"positive concurrency required\")\n    slots=asyncio.Semaphore(limit)\n    async def one(key):\n        try:\n            async with asyncio.timeout(timeout):\n                async with slots:\n                    return await read(key)\n        except TimeoutError:\n            return \"timeout\"\n    async with asyncio.TaskGroup() as group:\n        pending={k:group.create_task(one(k)) for k in dict.fromkeys(ids)}\n    return {k:t.result() for k,t in pending.items()}\n\nasync def read(k):\n    await asyncio.sleep(.2 if k==\"slow\" else .001)\n    return k.upper()\n\nif __name__==\"__main__\": print(asyncio.run(gather([\"a\",\"slow\",\"b\",\"a\"],read)))",
          "lang": "python",
          "label": "orbitdesk/workers.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Move the timeout inside the semaphore. Which callers now get more time?",
          "solution": "Queued requests start their timeout after admission. They may spend more than the advertised total deadline. Measure queue and service time separately."
        },
        {
          "bridge": "engineering:1",
          "name": "Bound concurrency and cancel unfinished work"
        }
      ],
      "check": [
        "Can the second call use its usual 600 ms timeout?",
        "Cap the attempt at 400 ms",
        "Reset the budget to 900 ms",
        "The user’s deadline continues across retries. Avoid repeating an action with an unknown outcome until you reconcile it.",
        1
      ],
      "quiz": [
        "WebSockets / SSE",
        [
          "A load balancer distributes incoming work across healthy replicas.",
          "A retry repeats eligible work after a delay. Exponential backoff increases waits and jitter spreads clients out.",
          "Server-sent events carry a one-way stream to a client. WebSockets allow two-way messages."
        ],
        2
      ],
      "extra": [
        "WebSockets / SSE",
        "Server-sent events carry a one-way stream to a client. WebSockets allow two-way messages.",
        [
          "A retry repeats eligible work after a delay. Exponential backoff increases waits and jitter spreads clients out.",
          "A timeout bounds one wait. An overall deadline bounds the whole request.",
          "A load balancer distributes incoming work across healthy replicas."
        ]
      ]
    },
    {
      "title": "Trace a release from build to alert",
      "definition": "Docker images package code and dependencies as a versioned unit. CI verifies changes. Delivery automation moves tested artifacts toward release.",
      "mins": 18,
      "tags": [
        "Docker",
        "CI / CD",
        "Logging",
        "Metrics & alerts"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Docker",
                "Docker images package code and dependencies as a versioned unit."
              ],
              [
                "CI / CD",
                "CI verifies changes. Delivery automation moves tested artifacts toward release."
              ],
              [
                "Logging",
                "A structured log records one event with fields such as trace ID and model version."
              ],
              [
                "Metrics &amp; alerts",
                "Metrics aggregate many events. Alerts fire when a defined condition warrants intervention."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A new container passes a smoke test, yet six of 200 calls time out. Calculate the failure fraction, compare with the release limit and group failures by version. Follow individual traces only after the aggregate tells you where to look. Avoid storing prompt text in routine logs."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Build image"
            ],
            [
              "Process",
              "Replay 200 cases"
            ],
            [
              "Check",
              "6 fail"
            ],
            [
              "Result",
              "Hold above 2%"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "failed, total = 6, 200\nrate = failed / total\nprint(f\"{rate:.1%}\", \"hold\" if rate > .02 else \"continue\")",
          "out": "3.0% hold"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "The release identifier belongs in logs and low-cardinality metrics. A trace ID belongs in per-request events. Putting a different trace ID in each metric label creates a growing number of time series and makes aggregation costly."
        },
        {
          "task": "How many failures fit exactly within the example gate on 200 attempts?",
          "solution": "Four failures give 2%. The code blocks only above the threshold. One extra failure gives 2.5% and triggers the hold."
        },
        {
          "bridge": "rest:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "What would you log for model calls?",
              "a": "Trace ID, approved version identifiers, timings, token usage, status, cost and validation results. Minimize raw user content."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run the console exporter and find the parent trace ID on a child span. Inspect bucket counts and the separate outcomes. To build a Grafana view, expose the registry on a private scrape endpoint, collect it with Prometheus and graph the per-second change of each counter. Send selected spans through a configured collector to a trace backend such as Langfuse only after checking the exported attributes."
        },
        {
          "field": "telemetry",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.telemetry"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Emit only bounded metadata to a local collector or the console.\"\"\"\nimport os,time\nfrom prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest\nfrom opentelemetry.sdk.trace import TracerProvider\nfrom opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter\nfrom .policy import answer\n\nprovider=TracerProvider()\nprovider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))\ntrace=provider.get_tracer(\"orbitdesk\")\nregistry=CollectorRegistry()\nlatency=Histogram(\"orbit_service_seconds\",\"End to end\",registry=registry)\ncalls=Counter(\"orbit_requests\",\"Requests\",[\"outcome\"],registry=registry)\ndef instrumented(q):\n    with latency.time(),trace.start_as_current_span(\"request\") as parent:\n        with trace.start_as_current_span(\"policy.lookup\"):\n            key,text=answer(\"north\",q)\n        outcome=\"answered\" if key else \"abstain\"\n        parent.set_attribute(\"policy.version\",\"v3\")\n        parent.set_attribute(\"answer.outcome\",outcome)\n        calls.labels(outcome).inc()\n        return text\nif __name__==\"__main__\":\n    for q in (\"shipping\",\"shipping cost\"): instrumented(q)\n    print(generate_latest(registry).decode())\n    provider.shutdown()",
          "lang": "python",
          "label": "orbitdesk/telemetry.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How do you diagnose a spike without storing prompts?",
          "solution": "Group by low-cardinality route, release and outcome. Find a sampled trace by a random correlation ID, inspect span durations and replay an approved synthetic equivalent. Test redaction at export."
        },
        {
          "bridge": "opsstudio:2",
          "name": "Instrument a request with OpenTelemetry and Prometheus"
        }
      ],
      "check": [
        "Does one successful smoke test justify promotion?",
        "Hold at a 3% observed failure rate",
        "Promote because the container started",
        "The example release gate is 2%. Check the observation window and compare with the control before claiming causation.",
        0
      ],
      "quiz": [
        "Logging",
        [
          "Docker images package code and dependencies as a versioned unit.",
          "A structured log records one event with fields such as trace ID and model version.",
          "CI verifies changes. Delivery automation moves tested artifacts toward release."
        ],
        1
      ],
      "extra": [
        "Logging",
        "A structured log records one event with fields such as trace ID and model version.",
        [
          "Docker images package code and dependencies as a versioned unit.",
          "CI verifies changes. Delivery automation moves tested artifacts toward release.",
          "Metrics aggregate many events. Alerts fire when a defined condition warrants intervention."
        ]
      ]
    },
    {
      "title": "Accept one job under repeated delivery",
      "definition": "A durable idempotency record connects a caller and operation ID to the original request and response.",
      "mins": 24,
      "tags": [
        "Chapter lab",
        "Python",
        "standard library"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "A user retries after a timeout. Reuse the first job ID only for the same owner, key and payload. Use a database uniqueness constraint to resolve which record is authoritative."
        },
        {
          "flow": [
            [
              "Step 1",
              "Submit"
            ],
            [
              "Step 2",
              "Identify caller"
            ],
            [
              "Step 3",
              "Claim unique key"
            ],
            [
              "Step 4",
              "Compare payload"
            ],
            [
              "Step 5",
              "Return stored ID"
            ]
          ]
        },
        {
          "setup": "backend"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "import sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"\"\"CREATE TABLE jobs(\n id INTEGER PRIMARY KEY, owner TEXT, token TEXT,\n body TEXT, UNIQUE(owner, token))\"\"\")\ndef submit(owner, token, body):\n    with db:\n        db.execute(\"\"\"INSERT INTO jobs(owner,token,body)\n          VALUES(?,?,?) ON CONFLICT(owner,token) DO NOTHING\"\"\",\n          (owner,token,body))\n        job, prior = db.execute(\n            \"SELECT id,body FROM jobs WHERE owner=? AND token=?\",\n            (owner, token)).fetchone()\n        if prior != body:\n            raise ValueError(\"key conflict\")\n        return job\nassert submit(\"a\",\"r\",\"one\") == submit(\"a\",\"r\",\"one\")\nassert submit(\"b\",\"r\",\"one\") != 1\ntry:\n    submit(\"a\",\"r\",\"two\")\nexcept ValueError as e:\n    print(e)\nelse:\n    raise AssertionError(\"conflicting reuse\")\nprint(\"jobs\",db.execute(\"SELECT count(*) FROM jobs\").fetchone()[0])\ndb.close()",
          "out": "key conflict\njobs 2"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "A key identifies one intent. Reusing it for new input would misrepresent the result."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Try a different owner using the same key. Then replace the temporary database with a test file and repeat across connections. A real queue also needs atomic outbox delivery and reconciliation."
        },
        {
          "bridge": "fastapi:2",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://www.postgresql.org/docs/current/tutorial-transactions.html"
          ]
        },
        {
          "iq": [
            {
              "q": "What distinguishes a retry from a new intention?",
              "a": "A caller-scoped operation key with a bound payload. Store the committed result and reject conflicting payloads using that key."
            }
          ]
        }
      ],
      "check": [
        "If one key arrives with a different document, what should happen?",
        "Reject the conflicting request",
        "Quietly return the old result",
        "A key identifies one intent. Reusing it for new input would misrepresent the result.",
        0
      ],
      "quiz": [
        "Accept one job under repeated delivery",
        [
          "A durable idempotency record connects a caller and operation ID to the original request and response.",
          "Docker images package code and dependencies as a versioned unit. CI verifies changes. Delivery automation moves tested artifacts toward release.",
          "PostgreSQL enforces relationships and uniqueness in tables. An index locates matching rows without necessarily scanning the whole table. Writes must maintain it."
        ],
        0
      ]
    }
  ]
});
