registerChapter({
  "id": "agentsstudio",
  "level": "L8",
  "name": "Tools, handoffs and human approval",
  "icon": "",
  "desc": "A model can suggest an action. The host must decide whether that action is still allowed. Build a read path first, then introduce a single controlled change.",
  "intro": [
    "A model can suggest an action. The host must decide whether that action is still allowed. Build a read path first, then introduce a single controlled change.",
    "Show that replaying an approval has no second effect. Change the amount between proposal and approval.",
    "Practice · Show that replaying an approval has no second effect. Change the amount between proposal and approval.",
    "coord:2",
    "coord:4"
  ],
  "lessons": [
    {
      "title": "Connect a real MCP client and server",
      "definition": "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams.",
      "mins": 38,
      "tags": [
        "Tools, handoffs and human approval",
        "Connect a real MCP client and server"
      ],
      "blocks": [
        {
          "p": "A host owns the session and the permission boundary. A server describes a named capability with an input schema. Discovery establishes which tools exist. It does not grant permission to use them. Keep logs off stdout when that channel carries protocol messages."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Spawn"
            ],
            [
              "Stage 2",
              "Initialize"
            ],
            [
              "Stage 3",
              "Discover"
            ],
            [
              "Stage 4",
              "Invoke"
            ],
            [
              "Stage 5",
              "Validate"
            ]
          ]
        },
        {
          "field": "mcp_demo",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.mcp_demo"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Run mcp_demo from the extracted package. The client launches mcp_node under its own interpreter, negotiates a session, inspects the tool list and calls lookup. The server has one fixed demonstration scope. Check both the error flag and the sentence returned. No model is involved, so a failed assertion isolates the integration layer."
        },
        {
          "code": "# Initialize FastMCP server exposing a scoped policy lookup tool\nfrom mcp.server.fastmcp import FastMCP\nfrom orbitdesk.policy import answer\nserver=FastMCP(\"north-public-policy\")\n\n# Register MCP tool enforcing input length and north-tenant scope\n@server.tool()\ndef lookup(question:str)->str:\n    \"\"\"Return an approved public policy excerpt from the north shop only.\"\"\"\n    # Enforce 500-char query limit and look up north-shop policy\n    if len(question)>500: raise ValueError(\"too long\")\n    key,text=answer(\"north\",question)\n    return f\"{key or 'unknown'}: {text}\"\n\n# Run the MCP server over standard I/O transport\nif __name__==\"__main__\":\n    server.run(transport=\"stdio\")",
          "lang": "python",
          "label": "orbitdesk/mcp_node.py · server"
        },
        {
          "code": "# Launch the MCP stdio server subprocess and connect a ClientSession\nimport asyncio,sys,os\nfrom mcp import ClientSession,StdioServerParameters\nfrom mcp.client.stdio import stdio_client\n\n# Build stdio launch parameters for orbitdesk.mcp_node\nasync def main():\n    params=StdioServerParameters(command=sys.executable,args=[\"-m\",\"orbitdesk.mcp_node\"],\n        env={\"PYTHONPATH\":os.getenv(\"PYTHONPATH\",\"\")})\n    # Open bidirectional stdio streams and initialize MCP protocol\n    async with stdio_client(params) as (reader,writer):\n        async with ClientSession(reader,writer) as session:\n            await session.initialize()\n            # Discover tools, call lookup, and assert expected policy response\n            names=[x.name for x in (await session.list_tools()).tools]\n            assert names==[\"lookup\"]\n            # Call lookup tool and verify expected 30-day policy excerpt\n            result=await session.call_tool(\"lookup\",{\"question\":\"return window\"})\n            assert not result.isError\n            # Print discovered tools and assert expected 30-day excerpt\n            print(names,result.content[0].text)\n            assert \"30 days\" in result.content[0].text\n\n# Execute the async MCP stdio client smoke test\nif __name__==\"__main__\": asyncio.run(main())",
          "lang": "python",
          "label": "orbitdesk/mcp_demo.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "What breaks if the server exposes a second tool?",
          "solution": "The inventory assertion fails. Inspect the new schema and keep a separate allowlist in the host. Exercise a denied call without sending it to the server."
        },
        {
          "bridge": "coord:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://github.com/modelcontextprotocol/python-sdk"
          ]
        },
        {
          "h": "Switch transports · Streamable HTTP"
        },
        {
          "p": "Keep the public synthetic north shop unchanged. Start the server in terminal A and run the client in B from the kit folder. Compare a resource that describes scope, a prompt that suggests wording and a tool that actually runs code. Inspect the result before trusting it. This loopback exercise deliberately exposes no writes. Keep it local. A remote deployment also needs an authenticated transport and resource-specific grants."
        },
        {
          "code": "# Start Streamable HTTP MCP server, then run client in a second terminal\nuv run --frozen --no-sync python -m orbitdesk.mcp_http --serve\nuv run --frozen --no-sync python -m orbitdesk.mcp_http",
          "lang": "powershell",
          "label": "Use separate terminals for server and client"
        },
        {
          "label": "src/orbitdesk/mcp_http.py",
          "code": "\"\"\"Loopback Streamable HTTP with one tool, resource and prompt.\"\"\"\n# Import MCP Streamable HTTP client and reuse the FastMCP server\nimport asyncio,sys\nfrom mcp import ClientSession\nfrom mcp.client.streamable_http import streamable_http_client\n# Reuse the FastMCP server instance from mcp_node\nfrom .mcp_node import server\n\n# Expose a read-only MCP resource describing policy scope\n@server.resource(\"policy://north/scope\")\ndef scope()->str:\n    return \"Public north policy excerpts only.\"\n\n# Register a reusable MCP prompt template for grounded answers\n@server.prompt()\ndef explain(question:str)->str:\n    return f\"Look up this question. Return the quote with its source or ask for clarification. Question: {question}\"\n\n# Connect over Streamable HTTP and verify tool, resource, and prompt\nasync def run():\n    async with streamable_http_client(\"http://127.0.0.1:8910/mcp\") as (reader,writer,_):\n        async with ClientSession(reader,writer) as session:\n            # Perform MCP capability handshake with HTTP server\n            await session.initialize()\n            # Confirm expected tool inventory before reading resource and prompt\n            tools=await session.list_tools()\n            if {x.name for x in tools.tools}!={\"lookup\"}:raise RuntimeError(\"inventory changed\")\n            # Read policy scope resource and render prompt template\n            resource=await session.read_resource(\"policy://north/scope\")\n            print(resource.contents[0].text)\n            # Fetch explain prompt template and print prompt text\n            prompt=await session.get_prompt(\"explain\",arguments={\"question\":\"return window\"})\n            print(prompt.messages[0].content.text)\n            # Invoke the lookup tool and check for error-free execution\n            result=await session.call_tool(\"lookup\",{\"question\":\"return window\"})\n            if result.isError:raise RuntimeError(\"lookup failed\")\n            print(result.content[0].text)\n\n# Run as HTTP server with --serve or execute client verification\nif __name__==\"__main__\":\n    if \"--serve\" in sys.argv:\n        server.settings.host=\"127.0.0.1\"\n        # Bind Streamable HTTP server to 127.0.0.1:8910\n        server.settings.port=8910\n        server.run(transport=\"streamable-http\")\n    else:asyncio.run(run())",
          "lang": "python"
        },
        {
          "task": "How do you know the client really contacted the service?",
          "solution": "Inspect the initialization and POST events on port 8910. Stop the server and repeat the client. A new session must fail to initialize. A cached response would make this negative test fail."
        },
        {
          "iq": [
            {
              "q": "What breaks if the server exposes a second tool?",
              "a": "The inventory assertion fails. Inspect the new schema and keep a separate allowlist in the host. Exercise a denied call without sending it to the server."
            }
          ]
        }
      ],
      "check": [
        "Discovery succeeds but the user lacks a grant. What next?",
        "Reject the call at the host",
        "Treat discovery as permission",
        "The inventory assertion fails. Inspect the new schema and keep a separate allowlist in the host. Exercise a denied call without sending it to the server. Run mcp_demo from the extracted package.",
        1
      ],
      "quiz": [
        "Connect a real MCP client and server",
        [
          "A grant associates a user with access to a particular resource. A draft can become stale while generation is in progress.",
          "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams.",
          "Fan-out splits independent questions into bounded work. Fan-in reconciles the returned evidence into one auditable result."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "3": "Evaluate the arguments to FastMCP and call it before binding server. Check the returned type. A function that mutates in place may return None.",
          "15": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Stop the normal path with ValueError('too long'). Follow the nearest matching handler and check what state has already been written.",
          "11": "Evaluate the arguments to answer and call it before binding (key, text). Check the returned type. A function that mutates in place may return None.",
          "12": "Return f'{key or 'unknown'}: {text}' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Call server.run and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Coordinate evidence workers",
      "definition": "Fan-out splits independent questions into bounded work. Fan-in reconciles the returned evidence into one auditable result.",
      "mins": 26,
      "tags": [
        "Tools, handoffs and human approval",
        "Coordinate evidence workers"
      ],
      "blocks": [
        {
          "p": "One question concerns a return and another concerns delivery. A third asks for a price the corpus does not give. A fluent combined paragraph could disguise the missing price. Keep a list of unresolved requests next to the evidence map and make the gaps visible to the caller."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Plan"
            ],
            [
              "Stage 2",
              "Bound workers"
            ],
            [
              "Stage 3",
              "Read"
            ],
            [
              "Stage 4",
              "Reconcile"
            ],
            [
              "Stage 5",
              "Surface gaps"
            ]
          ]
        },
        {
          "field": "research",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.research"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Inspect each ID before synthesizing. A repeated identical excerpt can be merged. Two different excerpts for a single ID require version checks. Compare elapsed time with sequential execution on an artificial slow read. Threads introduce overhead for these tiny local functions."
        },
        {
          "code": "\"\"\"A bounded planner with independent read workers and cited extracts.\"\"\"\n# Deduplicate questions and enforce a 1..4 fan-out scope limit\nfrom concurrent.futures import ThreadPoolExecutor\nfrom .policy import answer\n# Deduplicate questions and enforce 1..4 fan-out bound\ndef research(owner,questions):\n    pending=list(dict.fromkeys(questions))\n    if not 1<=len(pending)<=4: raise ValueError(\"scope\")\n    # Execute policy reads concurrently with at most 2 worker threads\n    def read(q):return q,answer(owner,q)\n    with ThreadPoolExecutor(max_workers=2) as pool:\n        results=dict(pool.map(read,pending))\n    # Partition results into cited evidence and unresolved queries\n    evidence={}; unresolved=[]\n    for q,(key,quote) in results.items():\n        if key is None: unresolved.append(q)\n        # Raise conflict if two questions map same ID to differing text\n        elif key in evidence and evidence[key]!=quote: raise ValueError(\"conflict\")\n        else: evidence[key]=quote\n    return evidence,unresolved\n# Run sample multi-question research fan-out\nif __name__==\"__main__\":\n    print(research(\"north\",[\"shipping\",\"refund\",\"shipping cost\"]))",
          "lang": "python",
          "label": "orbitdesk/research.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "How would you tolerate a single slow source?",
          "solution": "Give each worker the remaining deadline and keep successful excerpts. Report the unfinished question as unresolved. Test cleanup because cancelling a future cannot stop an already running blocking call."
        },
        {
          "bridge": "coord:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://github.com/modelcontextprotocol/python-sdk"
          ]
        },
        {
          "iq": [
            {
              "q": "How would you tolerate a single slow source?",
              "a": "Give each worker the remaining deadline and keep successful excerpts. Report the unfinished question as unresolved. Test cleanup because cancelling a future cannot stop an already running blocking call."
            }
          ]
        }
      ],
      "check": [
        "A missing price blocks only one answer. Which output is honest?",
        "Cited partial answer with a named gap",
        "Infer a price from the delivery time",
        "Give each worker the remaining deadline and keep successful excerpts. Report the unfinished question as unresolved. Test cleanup because cancelling a future cannot stop an already running blocking call. Inspect each ID before synthesizing.",
        1
      ],
      "quiz": [
        "Coordinate evidence workers",
        [
          "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams.",
          "Fan-out splits independent questions into bounded work. Fan-in reconciles the returned evidence into one auditable result.",
          "A grant associates a user with access to a particular resource. A draft can become stale while generation is in progress."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "21": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Evaluate the arguments to list and call it before binding pending. Check the returned type. A function that mutates in place may return None.",
          "7": "Stop the normal path with ValueError('scope'). Follow the nearest matching handler and check what state has already been written.",
          "13": "Evaluate [] before assigning unresolved. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Bind (q, (key, quote)) to each item of results.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "19": "Return (evidence, unresolved) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Return (q, answer(owner, q)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Evaluate the arguments to dict and call it before binding results. Check the returned type. A function that mutates in place may return None.",
          "15": "Call unresolved.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Stop the normal path with ValueError('conflict'). Follow the nearest matching handler and check what state has already been written.",
          "18": "Bind evidence[key] to the same object as quote. Rebinding one name and changing a shared object have different effects."
        }
      }
    },
    {
      "title": "Approval as a transaction",
      "definition": "An intent binds an identifier to a specific action. A confirmation is valid only for the approved payload, scope and lifetime.",
      "mins": 26,
      "tags": [
        "Tools, handoffs and human approval",
        "Approval as a transaction"
      ],
      "blocks": [
        {
          "p": "Suppose a reviewer sees 600 and the action changes to 700. A checkbox attached only to a task number can authorize the wrong amount. Store the proposed fields and compare them in the same transaction that applies a local effect. Record the reviewer independently of the model."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Propose"
            ],
            [
              "Stage 2",
              "Check reviewer"
            ],
            [
              "Stage 3",
              "Compare"
            ],
            [
              "Stage 4",
              "Commit"
            ],
            [
              "Stage 5",
              "Replay"
            ]
          ]
        },
        {
          "field": "tools",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.tools"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Trace the changed amount, original amount and duplicate in order. Inspect the unique constraint and transaction boundary. SQLite memory state ends with the process. Use a file for restart testing. A remote payment would require provider idempotency and reconciliation beyond this transaction."
        },
        {
          "code": "\"\"\"Demonstrate approvals, expiration and atomic local effects.\"\"\"\n# Define immutable financial intent payload and SQLite workflow\nfrom dataclasses import dataclass\nimport sqlite3, time\n\n# Define immutable Intent value object for approval workflow\n@dataclass(frozen=True)\nclass Intent:\n    op:str\n    # Track target recipient and integer amount in cents\n    recipient:str\n    cents:int\n\n# Create intents and ledger tables for two-phase human approval\nclass Workflow:\n    def __init__(self,path=\":memory:\"):\n        self.db=sqlite3.connect(path)\n        self.db.execute(\"\"\"create table if not exists intents (\n        op text primary key,recipient text,cents integer,deadline real,state text)\"\"\")\n        self.db.execute(\"create table if not exists ledger(op text primary key,cents integer)\")\n    # Validate positive integer cents and insert pending intent with TTL\n    def propose(self,item,ttl=60):\n        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError(\"amount\")\n        # Persist pending intent with Unix-timestamp expiration deadline\n        with self.db:\n            self.db.execute(\"insert into intents values(?,?,?,?,'pending')\",\n                (item.op,item.recipient,item.cents,time.time()+ttl))\n    # Require independent human reviewer and lock DB for atomic commit\n    def confirm(self,item,*,reviewer):\n        if reviewer!=\"human-reviewer\": raise PermissionError(\"independent review required\")\n        with self.db:\n            # Acquire immediate write lock and load pending intent row\n            self.db.execute(\"begin immediate\")\n            row=self.db.execute(\"select recipient,cents,deadline,state from intents where op=?\",(item.op,)).fetchone()\n            # Reject mismatched parameters, duplicate commits, or expired TTLs\n            if not row or row[:2]!=(item.recipient,item.cents): return \"review\"\n            if row[3]==\"done\": return \"already committed\"\n            if time.time()>row[2]: return \"expired\"\n            # Append to ledger and mark intent done in one transaction\n            self.db.execute(\"insert into ledger values(?,?)\",(item.op,item.cents))\n            self.db.execute(\"update intents set state='done' where op=?\",(item.op,))\n            return \"committed\"\n# Test mismatch rejection, initial commit, and idempotent replay\nif __name__==\"__main__\":\n    w=Workflow()\n    item=Intent(\"7\",\"shop\",600)\n    # Propose item, test mismatched amount, then double-confirm\n    w.propose(item)\n    for candidate in [Intent(\"7\",\"shop\",700),item,item]:\n        print(w.confirm(candidate,reviewer=\"human-reviewer\"))",
          "lang": "python",
          "label": "orbitdesk/tools.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "The process dies after a remote service accepted an action. How should a restart proceed?",
          "solution": "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action."
        },
        {
          "bridge": "coord:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://github.com/modelcontextprotocol/python-sdk"
          ]
        },
        {
          "iq": [
            {
              "q": "The process dies after a remote service accepted an action. How should a restart proceed?",
              "a": "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action."
            }
          ]
        }
      ],
      "check": [
        "Does an atomic local insert guarantee one remote payment?",
        "No, reconcile external effects separately",
        "Yes, the database covers the network",
        "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action. Trace the changed amount, original amount and duplicate in order.",
        0
      ],
      "quiz": [
        "Approval as a transaction",
        [
          "Fan-out splits independent questions into bounded work. Fan-in reconciles the returned evidence into one auditable result.",
          "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams.",
          "An intent binds an identifier to a specific action. A confirmation is valid only for the approved payload, scope and lifetime."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 22,
        "guide": {
          "43": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "44": "Evaluate the arguments to Workflow and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "45": "Evaluate the arguments to Intent and call it before binding item. Check the returned type. A function that mutates in place may return None.",
          "47": "Call w.propose and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "48": "Bind candidate to each item of [Intent('7', 'shop', 700), item, item]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Evaluate the arguments to sqlite3.connect and call it before binding self.db. Check the returned type. A function that mutates in place may return None.",
          "17": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Stop the normal path with ValueError('amount'). Follow the nearest matching handler and check what state has already been written.",
          "29": "Stop the normal path with PermissionError('independent review required'). Follow the nearest matching handler and check what state has already been written.",
          "49": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "32": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate the arguments to self.db.execute('select recipient,cents,deadline,state from int… and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "35": "Return 'review' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "36": "Return 'already committed' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Return 'expired' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "39": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "40": "Call self.db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "41": "Return 'committed' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Delegate with versioned artifacts",
      "definition": "In an agent-to-agent exchange a task tracks work and an artifact carries a result. A revision distinguishes newer information from delayed delivery.",
      "mins": 50,
      "tags": [
        "Tools, handoffs and human approval",
        "Delegate with versioned artifacts"
      ],
      "blocks": [
        {
          "p": "Use a direct tool call for a bounded lookup. Delegate when another service owns progress, cancellation and a long-lived task. Agree on task identity, a capability description, authorized scopes and terminal states. The exercise implements merge semantics locally. A real A2A integration also needs negotiated protocol messages, transport and identity."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Assign"
            ],
            [
              "Stage 2",
              "Receive artifact"
            ],
            [
              "Stage 3",
              "Compare revision"
            ],
            [
              "Stage 4",
              "Merge"
            ]
          ]
        },
        {
          "field": "pipeline",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.pipeline"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The receiver gets revisions 2, 2, 1 and 3. The second delivery is harmless, the third is stale and the fourth replaces state. Now submit different evidence under revision 3. A conflict must remain visible for review. Persist the revision with the artifact in one conditional write."
        },
        {
          "code": "\"\"\"Validated handoff envelope for an exercise. This is not an A2A wire client.\"\"\"\n# Define frozen handoff artifact keyed by task and monotonic revision\nfrom dataclasses import dataclass\n# Bundle task ID, integer revision, and immutable evidence tuple\n@dataclass(frozen=True)\nclass Artifact:\n    task:str\n    # Track monotonic revision and immutable evidence tuple\n    revision:int\n    evidence:tuple[str,...]\n\n# Reject stale revisions, deduplicate repeats, and flag conflicts\ndef merge(state,new):\n    old=state.get(new.task)\n    if old and old.revision>new.revision:return \"obsolete\"\n    # Ignore duplicate deliveries and reject conflicting same-revision writes\n    if old==new:return \"duplicate\"\n    if old and old.revision==new.revision:raise ValueError(\"conflicting evidence\")\n    # Store newer revision and report stored status\n    state[new.task]=new\n    return \"stored\"\n# Replay out-of-order and duplicate revisions against merge state\nif __name__==\"__main__\":\n    state={}\n    for i in [2,2,1,3]:print(merge(state,Artifact(\"shipping\",i,(\"N2\",))))",
          "lang": "python",
          "label": "orbitdesk/pipeline.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Two workers propose distinct results for the same revision. Why avoid last arrival wins?",
          "solution": "Arrival order depends on the network. Preserve both payloads for inspection and require an authoritative revision from the producer. Reject artifacts from tasks the caller cannot read."
        },
        {
          "bridge": "coord:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://github.com/modelcontextprotocol/python-sdk"
          ]
        },
        {
          "h": "Exchange one synchronous A2A message over HTTP"
        },
        {
          "p": "This client and server implement a text-only subset of A2A 0.3.0 JSON-RPC. The client reads the public agent card, checks a fixed loopback endpoint, sends message/send and matches the response ID. The server answers a single public north question. Try a missing part or an unknown method and inspect the error code. This lab does not implement long-running tasks, authenticated discovery, push delivery or cancellation."
        },
        {
          "code": "# Serve A2A FastAPI app on 8911, then run JSON-RPC client\nuv run --frozen --no-sync uvicorn orbitdesk.delegate:app --host 127.0.0.1 --port 8911\nuv run --frozen --no-sync python -m orbitdesk.delegate",
          "lang": "powershell",
          "label": "Use separate terminals for server and client"
        },
        {
          "label": "src/orbitdesk/delegate.py",
          "code": "\"\"\"Synchronous text-only subset of A2A 0.3 JSON-RPC. Public synthetic data only.\"\"\"\n# Expose A2A Agent Card and JSON-RPC 2.0 endpoint via FastAPI\nimport uuid\nfrom fastapi import FastAPI\nimport httpx\n# Import north-shop policy answer helper\nfrom .policy import answer\n\n# Create FastAPI server and define local A2A base URL\napp=FastAPI()\nBASE=\"http://127.0.0.1:8911\"\n# Publish agent capabilities, transport, and skill metadata\n@app.get(\"/.well-known/agent-card.json\")\ndef card():\n    return dict(protocolVersion=\"0.3.0\",name=\"Public north desk\",version=\"1.0.0\",\n        # Configure JSON-RPC endpoint URL and transport mode\n        description=\"Synthetic north FAQ\",url=BASE+\"/rpc\",preferredTransport=\"JSONRPC\",\n        # Advertise non-streaming text/plain skills in Agent Card\n        capabilities={\"streaming\":False},defaultInputModes=[\"text/plain\"],\n        defaultOutputModes=[\"text/plain\"],skills=[dict(id=\"lookup\",name=\"Read policy\",\n        description=\"Read one public excerpt\",tags=[\"policy\"])])\n\n# Handle JSON-RPC 2.0 message/send requests with strict validation\n@app.post(\"/rpc\")\ndef rpc(body:dict):\n    request_id=body.get(\"id\")\n    # Build JSON-RPC 2.0 error envelope preserving request ID\n    def error(code,message):\n        return dict(jsonrpc=\"2.0\",id=request_id,error=dict(code=code,message=message))\n    # Enforce JSON-RPC version, request ID type, and supported method\n    if body.get(\"jsonrpc\")!=\"2.0\" or not isinstance(request_id,(int,str)):\n        return error(-32600,\"Invalid Request\")\n    if body.get(\"method\")!=\"message/send\":return error(-32601,\"Method not found\")\n    # Validate single text message part and bounded query length\n    try:\n        msg=body[\"params\"][\"message\"]\n        # Unpack the single required message part and text\n        part,=msg[\"parts\"]\n        q=part[\"text\"]\n        # Validate user role, text part kind, and bounded query string\n        if (msg[\"role\"]!=\"user\" or msg[\"kind\"]!=\"message\" or not msg[\"messageId\"]\n                or part[\"kind\"]!=\"text\" or not isinstance(q,str) or not 1<=len(q)<=500):\n            # Reject invalid message structure or >500-char text\n            raise ValueError\n    except (KeyError,TypeError,ValueError):return error(-32602,\"Invalid params\")\n    # Ground reply in north policy store and return agent message\n    key,quote=answer(\"north\",q)\n    result=dict(kind=\"message\",role=\"agent\",messageId=uuid.uuid4().hex,\n                parts=[dict(kind=\"text\",text=f\"{key or 'unknown'}: {quote}\")])\n    # Wrap policy answer in JSON-RPC 2.0 agent message response\n    return dict(jsonrpc=\"2.0\",id=request_id,result=result)\n\n# Discover Agent Card, verify protocol version, and send JSON-RPC call\ndef ask(client,text):\n    info=client.get(BASE+\"/.well-known/agent-card.json\").raise_for_status().json()\n    # Verify Agent Card URL and A2A protocol version 0.3.0\n    if info[\"url\"]!=BASE+\"/rpc\" or info[\"protocolVersion\"]!=\"0.3.0\":\n        raise ValueError(\"unexpected endpoint or version\")\n    # Construct unique request ID and user message payload\n    ident=uuid.uuid4().hex\n    msg=dict(kind=\"message\",role=\"user\",messageId=uuid.uuid4().hex,\n             parts=[dict(kind=\"text\",text=text)])\n    # Assert matching request ID, no RPC error, and agent role in reply\n    reply=client.post(info[\"url\"],json=dict(jsonrpc=\"2.0\",method=\"message/send\",\n                id=ident,params=dict(message=msg))).raise_for_status().json()\n    # Verify matching correlation ID and agent role on reply\n    if reply[\"id\"]!=ident or \"error\" in reply or reply[\"result\"][\"role\"]!=\"agent\":\n        raise ValueError(\"bad reply\")\n    return reply[\"result\"][\"parts\"][0][\"text\"]\n# Run synchronous JSON-RPC client query against local server\nif __name__==\"__main__\":\n    with httpx.Client(timeout=5,trust_env=False) as c:print(ask(c,\"return window\"))",
          "lang": "python"
        },
        {
          "bridge": "operator:1",
          "name": "handoff decisions",
          "source": [
            "A2A v0.3.0 JSON-RPC specification",
            "https://a2a-protocol.org/v0.3.0/specification/"
          ]
        },
        {
          "h": "Persist a task across a dropped connection"
        },
        {
          "p": "A message ID identifies one delivery. A task ID groups work that may continue after the HTTP response. An event revision identifies an observation of that task. Persist all three roles separately when bridging a transport to an internal worker."
        },
        {
          "p": "The earlier HTTP example handles synchronous messages. This companion implements the local state machine behind a longer job. The task and its change record commit together. Resumption reads events after the last persisted cursor. A competing completion loses if cancellation already advanced the revision."
        },
        {
          "p": "For an interoperable deployment, validate the advertised protocol version and capabilities. Map the transport task ID to a tenant-scoped operation after authentication. Expose only permitted history. Accept cancellation as a request until the worker acknowledges a terminal state. The local log below models the ordering problem and leaves transport serialization to the adapter."
        },
        {
          "field": true,
          "cmd": "uv run --frozen python -m orbitdesk.lifecycle"
        },
        {
          "label": "orbitdesk/lifecycle.py",
          "lang": "python",
          "code": "\"\"\"Local task-state lab. Separate a transport message from a durable operation.\"\"\"\n# Define permitted finite-state transitions for durable task ops\nimport sqlite3\n# Enumerate allowed finite-state transitions for async tasks\nALLOWED={\n    \"submitted\":{\"working\",\"canceled\"},\n    # Allow working tasks to pause, complete, fail, or cancel\n    \"working\":{\"input-required\",\"completed\",\"failed\",\"canceled\"},\n    \"input-required\":{\"working\",\"canceled\"}\n}\n\n# Create tasks table and append-only revision history table\ndef setup(db):\n    db.executescript(\"\"\"\n    CREATE TABLE IF NOT EXISTS tasks(\n        tenant TEXT,op TEXT,state TEXT,revision INTEGER,\n        PRIMARY KEY(tenant,op));\n    CREATE TABLE IF NOT EXISTS changes(\n        tenant TEXT,op TEXT,rev INTEGER,state TEXT,\n        PRIMARY KEY(tenant,op,rev));\n    \"\"\")\n\n# Advance task state atomically using optimistic revision check\ndef move(db,tenant,op,expected,state):\n    with db:\n        db.execute(\"BEGIN IMMEDIATE\")\n        # Fetch current state and revision under immediate transaction lock\n        row=db.execute(\"SELECT state,revision FROM tasks WHERE tenant=? AND op=?\",\n                       (tenant,op)).fetchone()\n        # Create new task at revision 1 on initial submitted transition\n        if not row and expected==0 and state==\"submitted\":\n            db.execute(\"INSERT INTO tasks VALUES(?,?,?,1)\",(tenant,op,state))\n        # Verify expected revision and allowed transition before updating\n        elif row and row[1]==expected and state in ALLOWED.get(row[0],()):\n            db.execute(\"UPDATE tasks SET state=?,revision=revision+1 WHERE tenant=? AND op=?\",\n                       (state,tenant,op))\n        # Reject stale revision numbers or forbidden state transitions\n        else:raise ValueError(\"stale, unknown or forbidden transition\")\n        # Append state transition event for incremental client resume\n        db.execute(\"INSERT INTO changes VALUES(?,?,?,?)\",(tenant,op,expected+1,state))\n    return expected+1\n\n# Replay state changes occurring after the client's last_seen rev\ndef resume(db,tenant,op,last_seen):\n    return db.execute(\"\"\"SELECT rev,state FROM changes\n        WHERE tenant=? AND op=? AND rev>? ORDER BY rev\"\"\",(tenant,op,last_seen)).fetchall()\n\n# Walk a task through its lifecycle and query incremental history\nif __name__==\"__main__\":\n    db=sqlite3.connect(\":memory:\")\n    setup(db)\n    # Replay ordered lifecycle transitions and query updates after rev 2\n    states=[\"submitted\",\"working\",\"input-required\",\"working\",\"completed\"]\n    for n,s in enumerate(states):move(db,\"north\",\"op1\",n,s)\n    # Replay changes after rev 2 and close database\n    print(resume(db,\"north\",\"op1\",2))\n    db.close()",
          "out": "[(3, 'input-required'), (4, 'working'), (5, 'completed')]"
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Two workers read revision 2. One cancels, the other completes. Can both append revision 3? What if an external email was already sent?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "The immediate transaction serializes the writers and the second revision check fails. An earlier remote effect survives a local rollback. Use an outbox, downstream deduplication and reconciliation before claiming cancellation prevented delivery."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Two workers propose distinct results for the same revision. Why avoid last arrival wins?",
              "a": "Arrival order depends on the network. Preserve both payloads for inspection and require an authoritative revision from the producer. Reject artifacts from tasks the caller cannot read."
            }
          ]
        }
      ],
      "check": [
        "A delayed revision 1 arrives after 2. Which remains active?",
        "Revision 2",
        "The most recent arrival",
        "Arrival order depends on the network. Preserve both payloads for inspection and require an authoritative revision from the producer. Reject artifacts from tasks the caller cannot read. The receiver gets revisions 2, 2, 1 and 3.",
        1
      ],
      "quiz": [
        "Delegate with versioned artifacts",
        [
          "In an agent-to-agent exchange a task tracks work and an artifact carries a result. A revision distinguishes newer information from delayed delivery.",
          "Fan-out splits independent questions into bounded work. Fan-in reconciles the returned evidence into one auditable result.",
          "An intent binds an identifier to a specific action. A confirmation is valid only for the approved payload, scope and lifetime."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 14,
        "guide": {
          "22": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "13": "Evaluate the arguments to state.get and call it before binding old. Check the returned type. A function that mutates in place may return None.",
          "14": "Return 'obsolete' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Return 'duplicate' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Stop the normal path with ValueError('conflicting evidence'). Follow the nearest matching handler and check what state has already been written.",
          "19": "Bind state[new.task] to the same object as new. Rebinding one name and changing a shared object have different effects.",
          "20": "Return 'stored' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Evaluate {} before assigning state. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Recheck evidence before release",
      "definition": "A grant associates a user with access to a particular resource. A draft can become stale while generation is in progress.",
      "mins": 26,
      "tags": [
        "Tools, handoffs and human approval",
        "Recheck evidence before release"
      ],
      "blocks": [
        {
          "p": "Draw three moments on paper. The reader is allowed to retrieve revision 2. A policy changes or access expires. The response is ready. A cache lookup based only on the question would reuse a draft after the grant disappeared. Bind it to identity, resource versions and the active policy."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Read grants"
            ],
            [
              "Stage 2",
              "Generate"
            ],
            [
              "Stage 3",
              "Recheck"
            ],
            [
              "Stage 4",
              "Release or discard"
            ]
          ]
        },
        {
          "field": "security",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.security"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Compare the three release decisions. A revision mismatch invalidates the draft even when the user is unchanged. The event serializer admits a small outcome vocabulary. Check the resulting log for accidental questions, keys and evidence. For streams, decide which content must be buffered before the first byte leaves."
        },
        {
          "code": "\"\"\"Decisions use trusted host state. Never take grant lists from generated text.\"\"\"\n# Bundle draft answer with claimed principal and source versions\nfrom dataclasses import dataclass\n@dataclass\n# Store generated text alongside claimed principal and versions\nclass Draft:\n    text:str\n    # Bind draft to originating principal and cited doc versions\n    principal:str\n    versions:dict[str,int]\n\n# Verify principal and every cited version against trusted host grants\ndef release(draft,principal,allowed):\n    if not draft.versions or draft.principal!=principal:return \"discard\"\n    # Discard draft if any cited version differs from live grant\n    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return \"discard\"\n    return draft.text\n\n# Whitelist telemetry outcome labels and drop raw internal fields\ndef safe_event(event):\n    outcome=event.get(\"outcome\")\n    if outcome not in (\"ok\",\"review\",\"denied\"):outcome=\"unknown\"\n    # Emit sanitized outcome dict without leaking raw fixture data\n    return {\"outcome\":outcome}\n\n# Test valid grants, stale version mismatch, and empty grants\nif __name__==\"__main__\":\n    x=Draft(\"30 days\",\"a\",{\"r\":2})\n    # Test release decisions under valid, stale, and empty grants\n    for grants in [{\"r\":2},{\"r\":3},{}]:\n        print(release(x,\"a\",grants))\n    print(safe_event({\"outcome\":\"ok\",\"raw\":\"private fixture\"}))",
          "lang": "python",
          "label": "orbitdesk/security.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "How would you test revocation during a slow generation?",
          "solution": "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid."
        },
        {
          "bridge": "coord:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://github.com/modelcontextprotocol/python-sdk"
          ]
        },
        {
          "iq": [
            {
              "q": "How would you test revocation during a slow generation?",
              "a": "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid."
            }
          ]
        }
      ],
      "check": [
        "Can cancelling a stream retract its first chunk?",
        "No, check sensitive content before emission",
        "Yes, closing the connection retracts bytes",
        "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid. Compare the three release decisions.",
        1
      ],
      "quiz": [
        "Recheck evidence before release",
        [
          "A grant associates a user with access to a particular resource. A draft can become stale while generation is in progress.",
          "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams.",
          "In an agent-to-agent exchange a task tracks work and an artifact carries a result. A revision distinguishes newer information from delayed delivery."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 13,
        "guide": {
          "26": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "13": "Return 'discard' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Return 'discard' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Return draft.text to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "20": "Evaluate the arguments to event.get and call it before binding outcome. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate 'unknown' before assigning outcome. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Return {'outcome': outcome} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "27": "Evaluate the arguments to Draft and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "29": "Bind grants to each item of [{'r': 2}, {'r': 3}, {}]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Enforce a bounded tool budget",
      "definition": "A step budget limits how many actions a plan can start. Track failed attempts as well as successes.",
      "mins": 22,
      "tags": [
        "Tools, handoffs and human approval",
        "Enforce a bounded tool budget"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Insert an exception after charging the budget. How can a restart preserve the cap?"
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "agentsstudio"
        },
        {
          "code": "# Simulate bounded read-only tool execution stopping on denial or cap\ndef plan(actions, remaining):\n    used = 0\n    for action in actions:\n        # Deny any non-read action immediately and return calls used\n        if action != 'read': return used, 'denied'\n        # Halt once tool call budget reaches zero and track calls made\n        if remaining <= 0: return used, 'limit'\n        remaining -= 1\n        # Consume one budget unit and increment completed read count\n        used += 1\n    return used, 'done'\n# Verify budget limit, write-tool denial, and zero-budget edge case\nprint(plan(['read']*4, 2))\nprint(plan(['write'], 2))\nassert plan(['read'],0) == (0,'limit')",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "(2, 'limit')\n(0, 'denied')"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Insert an exception after charging the budget. How can a restart preserve the cap?",
          "solution": "Persist reservations by task and step before dispatch. Count uncertain calls and reconcile by the same ID. This in-memory cap ends at restart."
        },
        {
          "iq": [
            {
              "q": "Insert an exception after charging the budget. How can a restart preserve the cap?",
              "a": "Persist reservations by task and step before dispatch. Count uncertain calls and reconcile by the same ID. This in-memory cap ends at restart."
            }
          ]
        }
      ],
      "check": [
        "A tool times out. Should the attempt count?",
        "Yes, it may have run",
        "No, only success consumes resources",
        "Persist reservations by task and step before dispatch. Count uncertain calls and reconcile by the same ID. This in-memory cap ends at restart.",
        0
      ],
      "quiz": [
        "Enforce a bounded tool budget",
        [
          "An intent binds an identifier to a specific action. A confirmation is valid only for the approved payload, scope and lifetime.",
          "A step budget limits how many actions a plan can start. Track failed attempts as well as successes.",
          "Model Context Protocol gives a host a standard way to discover and call tools. A transport carries the messages. Here a subprocess reads and writes protocol frames through standard streams."
        ],
        1
      ],
      "transfer": [
        "Approval refers to revision 2. The source is revoked and reissued with identical text at revision 3. How many old approvals remain valid under exact revision binding?",
        "Check version and active status independently of text.",
        0.0,
        "Identical text cannot prove uninterrupted authority. Invalidate waiting actions, show the new source and obtain fresh approval."
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "The invariant is plan(['read'], 0) == (0, 'limit'). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate 0 before assigning used. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind action to each item of actions. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return (used, 'done') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Return (used, 'denied') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Return (used, 'limit') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Update remaining using 1. Compare before and after. Mutable objects may also change through another reference.",
          "10": "Update used using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
