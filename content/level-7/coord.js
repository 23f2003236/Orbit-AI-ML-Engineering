registerChapter({
  "id": "coord",
  "name": "Agent orchestration, MCP and A2A",
  "desc": "Control state, delegate responsibilities and recover from interrupted tool execution.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Control state, delegate responsibilities and recover from interrupted tool execution. A proposed credit changes while the reviewer is away. Compare the exact reviewed tuple before committing. Simulate a missing acknowledgement by replaying the same request. The ledger represents a service that enforces operation identity.",
    "Add a recipient and a review expiry. For deployment replace the in-memory ledger with durable atomic storage. A local checkpoint alone cannot guarantee a remote action occurred once.",
    "Read state → Select action → Check authority → Record result",
    "agents:1",
    "langgraph:2"
  ],
  "lessons": [
    {
      "title": "Choose a workflow before adding autonomy",
      "definition": "A tool call names an operation and proposes structured arguments. An agent loop repeatedly chooses an action from current state and inspects the observation.",
      "mins": 18,
      "tags": [
        "Tool calling",
        "Agent loop",
        "ReAct",
        "Planning"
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
                "Tool calling",
                "A tool call names an operation and proposes structured arguments."
              ],
              [
                "Agent loop",
                "An agent loop repeatedly chooses an action from current state and inspects the observation."
              ],
              [
                "ReAct",
                "ReAct interleaves decisions with observations so new evidence can alter the next step."
              ],
              [
                "Planning",
                "A plan names dependencies and exit criteria before execution."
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
          "p": "A shipment assistant needs an order ID before tracking. When it is absent, the only useful next action is clarification. Once a verified order is found, the carrier lookup becomes available. Write this as ordinary branches first. Add model discretion only where inputs genuinely require a choice."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "No ID"
            ],
            [
              "Process",
              "Clarify ID"
            ],
            [
              "Check",
              "Verify caller"
            ],
            [
              "Result",
              "Read tracking"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "def route(order, verified):\n    if not order: return \"clarify\"\n    return \"track\" if verified else \"verify\"\nprint(route(None,False), route(42,True))",
          "out": "clarify track"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Draw the workflow as states and allowed transitions before writing a prompt. Store evidence that a transition occurred. A model-produced string saying verified is only a claim. The trusted lookup must supply the actual verification state."
        },
        {
          "sim": "stepsAI"
        },
        {
          "task": "A verified session switches to a different order. Can the old authorization carry over?",
          "solution": "Only if current permissions independently cover the new resource. Bind the decision to the session, order and action."
        },
        {
          "bridge": "agents:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "Who decides the next step?",
              "a": "A fixed workflow encodes transitions in advance. An agent chooses among permitted actions at runtime. Use the smallest necessary discretion."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Trace the changed amount, original amount and duplicate in order. Inspect the unique constraint and transaction boundary. SQLite memory state ends with the process. Use a file for restart testing. A remote payment would require provider idempotency and reconciliation beyond this transaction."
        },
        {
          "field": "tools",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.tools"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Demonstrate approvals, expiration and atomic local effects.\"\"\"\nfrom dataclasses import dataclass\nimport sqlite3, time\n\n@dataclass(frozen=True)\nclass Intent:\n    op:str\n    recipient:str\n    cents:int\n\nclass Workflow:\n    def __init__(self,path=\":memory:\"):\n        self.db=sqlite3.connect(path)\n        self.db.execute(\"\"\"create table if not exists intents (\n        op text primary key,recipient text,cents integer,deadline real,state text)\"\"\")\n        self.db.execute(\"create table if not exists ledger(op text primary key,cents integer)\")\n    def propose(self,item,ttl=60):\n        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError(\"amount\")\n        with self.db:\n            self.db.execute(\"insert into intents values(?,?,?,?,'pending')\",\n                (item.op,item.recipient,item.cents,time.time()+ttl))\n    def confirm(self,item,*,reviewer):\n        if reviewer!=\"human-reviewer\": raise PermissionError(\"independent review required\")\n        with self.db:\n            self.db.execute(\"begin immediate\")\n            row=self.db.execute(\"select recipient,cents,deadline,state from intents where op=?\",(item.op,)).fetchone()\n            if not row or row[:2]!=(item.recipient,item.cents): return \"review\"\n            if row[3]==\"done\": return \"already committed\"\n            if time.time()>row[2]: return \"expired\"\n            self.db.execute(\"insert into ledger values(?,?)\",(item.op,item.cents))\n            self.db.execute(\"update intents set state='done' where op=?\",(item.op,))\n            return \"committed\"\nif __name__==\"__main__\":\n    w=Workflow()\n    item=Intent(\"7\",\"shop\",600)\n    w.propose(item)\n    for candidate in [Intent(\"7\",\"shop\",700),item,item]:\n        print(w.confirm(candidate,reviewer=\"human-reviewer\"))",
          "lang": "python",
          "label": "orbitdesk/tools.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The process dies after a remote service accepted an action. How should a restart proceed?",
          "solution": "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action."
        },
        {
          "bridge": "agentsstudio:2",
          "name": "Approval as a transaction"
        }
      ],
      "check": [
        "What should a missing identifier trigger?",
        "Ask for the missing input",
        "Guess a likely order from history",
        "The plan has an unmet dependency. Resolve it before selecting a tool and bind access to the caller.",
        0
      ],
      "quiz": [
        "ReAct",
        [
          "ReAct interleaves decisions with observations so new evidence can alter the next step.",
          "A plan names dependencies and exit criteria before execution.",
          "An agent loop repeatedly chooses an action from current state and inspects the observation."
        ],
        0
      ],
      "extra": [
        "ReAct",
        "ReAct interleaves decisions with observations so new evidence can alter the next step.",
        [
          "A tool call names an operation and proposes structured arguments.",
          "An agent loop repeatedly chooses an action from current state and inspects the observation.",
          "A plan names dependencies and exit criteria before execution."
        ]
      ]
    },
    {
      "title": "Choose what the model gets to remember",
      "definition": "Reflection reviews a proposed result against a checkable criterion. Short-term state holds information for the current task.",
      "mins": 18,
      "tags": [
        "Reflection",
        "Short-term memory",
        "Long-term memory",
        "Context engineering"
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
                "Reflection",
                "Reflection reviews a proposed result against a checkable criterion."
              ],
              [
                "Short-term memory",
                "Short-term state holds information for the current task."
              ],
              [
                "Long-term memory",
                "Long-term memory stores selected facts beyond the session with ownership, retention and correction rules."
              ],
              [
                "Context engineering",
                "Context engineering selects and orders instructions, state, evidence and tools for a call."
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
          "p": "The user prefers Hindi but their temporary delivery address expires today. A language preference may be retained with permission. The address should remain scoped to this operation. A reviewer checks whether the response meets the language preference and whether every asserted delivery status has evidence."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Read preference"
            ],
            [
              "Process",
              "Classify retention"
            ],
            [
              "Check",
              "Store language"
            ],
            [
              "Result",
              "Expire address"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "facts = [(\"language\",True),(\"temporary_address\",False)]\nprint([k for k,allowed in facts if allowed])",
          "out": "['language']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A memory record should include source, scope, creation time and an expiry or review policy. Selecting memories is a retrieval problem. Test that an outdated address cannot silently override a recent correction or be sent to another user."
        },
        {
          "task": "The user corrects their preferred language. What should happen to older summaries?",
          "solution": "Update the authoritative preference, invalidate stale derived summaries and test a subsequent response. A correction must take effect even when older context would rank highly."
        },
        {
          "bridge": "agents:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "What should an agent remember?",
              "a": "Keep task state scoped to the run. Persist only justified longer-lived preferences with ownership, provenance, expiry and correction."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Compare the three release decisions. A revision mismatch invalidates the draft even when the user is unchanged. The event serializer admits a small outcome vocabulary. Check the resulting log for accidental questions, keys and evidence. For streams, decide which content must be buffered before the first byte leaves."
        },
        {
          "field": "security",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.security"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Decisions use trusted host state. Never take grant lists from generated text.\"\"\"\nfrom dataclasses import dataclass\n@dataclass\nclass Draft:\n    text:str\n    principal:str\n    versions:dict[str,int]\n\ndef release(draft,principal,allowed):\n    if not draft.versions or draft.principal!=principal:return \"discard\"\n    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return \"discard\"\n    return draft.text\n\ndef safe_event(event):\n    outcome=event.get(\"outcome\")\n    if outcome not in (\"ok\",\"review\",\"denied\"):outcome=\"unknown\"\n    return {\"outcome\":outcome}\n\nif __name__==\"__main__\":\n    x=Draft(\"30 days\",\"a\",{\"r\":2})\n    for grants in [{\"r\":2},{\"r\":3},{}]:\n        print(release(x,\"a\",grants))\n    print(safe_event({\"outcome\":\"ok\",\"raw\":\"private fixture\"}))",
          "lang": "python",
          "label": "orbitdesk/security.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How would you test revocation during a slow generation?",
          "solution": "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid."
        },
        {
          "bridge": "agentsstudio:4",
          "name": "Recheck evidence before release"
        }
      ],
      "check": [
        "Which fact can cross sessions under this policy?",
        "The permitted language preference",
        "All prior tool responses",
        "Persist the minimum justified fields. Include provenance and a way to correct or remove stale preferences.",
        1
      ],
      "quiz": [
        "Long-term memory",
        [
          "Reflection reviews a proposed result against a checkable criterion.",
          "Context engineering selects and orders instructions, state, evidence and tools for a call.",
          "Long-term memory stores selected facts beyond the session with ownership, retention and correction rules."
        ],
        2
      ],
      "extra": [
        "Long-term memory",
        "Long-term memory stores selected facts beyond the session with ownership, retention and correction rules.",
        [
          "Reflection reviews a proposed result against a checkable criterion.",
          "Short-term state holds information for the current task.",
          "Context engineering selects and orders instructions, state, evidence and tools for a call."
        ]
      ]
    },
    {
      "title": "Connect tools and delegate tasks",
      "definition": "An MCP server exposes agreed capabilities such as tools or resources. An MCP client negotiates capabilities and sends protocol requests on behalf of a host.",
      "mins": 18,
      "tags": [
        "MCP servers",
        "MCP clients",
        "Agent frameworks",
        "A2A protocol"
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
                "MCP servers",
                "An MCP server exposes agreed capabilities such as tools or resources."
              ],
              [
                "MCP clients",
                "An MCP client negotiates capabilities and sends protocol requests on behalf of a host."
              ],
              [
                "Agent frameworks",
                "An orchestration framework can track workflow state, retries and callbacks."
              ],
              [
                "A2A protocol",
                "A2A is a protocol for communication and task exchange between agent systems."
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
          "p": "A support host discovers search and export operations from a document server. The user only has search permission. Compute an eligible tool list before exposing capabilities, then enforce permissions again at execution. If a separate research agent owns a long task, track its task ID, status and returned artifact rather than assuming a synchronous function result."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Discover tools"
            ],
            [
              "Process",
              "Intersect allowed set"
            ],
            [
              "Check",
              "Validate search"
            ],
            [
              "Result",
              "Return evidence"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "available = {\"search\",\"export\"}\ngranted = {\"search\"}\nprint(sorted(available.intersection(granted)))",
          "out": "['search']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Keep protocol roles distinct. A host manages application policy. Its client negotiates a supported session with a server and lists available capabilities. A separate agent receiving a task may choose its own workflow. Record version, request ID and task status across the boundary."
        },
        {
          "task": "A remote task is accepted but takes five minutes. How should a local caller represent it?",
          "solution": "Keep a durable pending state with an external task ID. Poll or subscribe through the supported interface, propagate cancellation and store the final artifact reference."
        },
        {
          "bridge": "agents:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "Where does A2A fit alongside MCP?",
              "a": "Use A2A for agent task delegation and status exchange. An individual agent can use MCP to access its own tools."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run mcp_demo from the extracted package. The client launches mcp_node under its own interpreter, negotiates a session, inspects the tool list and calls lookup. The server has one fixed demonstration scope. Check both the error flag and the sentence returned. No model is involved, so a failed assertion isolates the integration layer."
        },
        {
          "field": "mcp_demo",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.mcp_demo"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "import asyncio,sys,os\nfrom mcp import ClientSession,StdioServerParameters\nfrom mcp.client.stdio import stdio_client\n\nasync def main():\n    params=StdioServerParameters(command=sys.executable,args=[\"-m\",\"orbitdesk.mcp_node\"],\n        env={\"PYTHONPATH\":os.getenv(\"PYTHONPATH\",\"\")})\n    async with stdio_client(params) as (reader,writer):\n        async with ClientSession(reader,writer) as session:\n            await session.initialize()\n            names=[x.name for x in (await session.list_tools()).tools]\n            assert names==[\"lookup\"]\n            result=await session.call_tool(\"lookup\",{\"question\":\"return window\"})\n            assert not result.isError\n            print(names,result.content[0].text)\n            assert \"30 days\" in result.content[0].text\n\nif __name__==\"__main__\": asyncio.run(main())",
          "lang": "python",
          "label": "orbitdesk/mcp_demo.py"
        },
        {
          "endfold": true
        },
        {
          "task": "What breaks if the server exposes a second tool?",
          "solution": "The inventory assertion fails. Inspect the new schema and keep a separate allowlist in the host. Exercise a denied call without sending it to the server."
        },
        {
          "bridge": "agentsstudio:0",
          "name": "Connect a real MCP client and server"
        }
      ],
      "check": [
        "Does a tool listing grant authority?",
        "The host and resource service still enforce policy",
        "Every listed operation is authorized",
        "Discovery is descriptive. Confirm identity, scopes and server trust independently. The set intersection demonstrates filtering, not a complete protocol implementation.",
        0
      ],
      "quiz": [
        "Agent frameworks",
        [
          "An MCP server exposes agreed capabilities such as tools or resources.",
          "An MCP client negotiates capabilities and sends protocol requests on behalf of a host.",
          "An orchestration framework can track workflow state, retries and callbacks."
        ],
        2
      ],
      "extra": [
        "Agent frameworks",
        "An orchestration framework can track workflow state, retries and callbacks.",
        [
          "An MCP server exposes agreed capabilities such as tools or resources.",
          "An MCP client negotiates capabilities and sends protocol requests on behalf of a host.",
          "A2A is a protocol for communication and task exchange between agent systems."
        ]
      ]
    },
    {
      "title": "Hand off state without losing commitments",
      "definition": "Compaction replaces older context with selected summaries and references. A handoff transfers responsibility plus the minimum required state.",
      "mins": 18,
      "tags": [
        "Context compaction",
        "Multi-agent handoffs",
        "Orchestrator-worker",
        "State & checkpoints"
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
                "Context compaction",
                "Compaction replaces older context with selected summaries and references."
              ],
              [
                "Multi-agent handoffs",
                "A handoff transfers responsibility plus the minimum required state."
              ],
              [
                "Orchestrator-worker",
                "An orchestrator assigns limited tasks to workers and combines their results."
              ],
              [
                "State &amp; checkpoints",
                "A checkpoint records a consistent workflow state for later resumption."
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
          "p": "Two workers inspect shipping and billing. Each writes an independently keyed result. If the billing worker retries, appending text twice would duplicate its findings. Store a result by stable task ID and preserve original source IDs, unresolved questions and approval status outside any lossy summary."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Delegate two tasks"
            ],
            [
              "Process",
              "Receive billing"
            ],
            [
              "Check",
              "Replay billing"
            ],
            [
              "Result",
              "Keep two results"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "done = {}\nfor task,value in [(\"ship\",1),(\"bill\",2),(\"bill\",2)]:\n    done[task] = value\nprint(len(done),sum(done.values()))",
          "out": "2 3"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Two independent writers can finish out of order. A merge keyed by task ID handles identical duplicates but still allows a late older result to replace a newer one. Attach attempt numbers and use a conditional update to reject obsolete versions."
        },
        {
          "task": "A second result for billing has a different amount but the same task and attempt. Should it silently replace the first?",
          "solution": "Flag the conflict for reconciliation. An identical replay should be harmless. Conflicting facts require provenance and a decision rule."
        },
        {
          "bridge": "agents:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you share state across workers?",
              "a": "Use versioned records and explicit merge rules. Keep private scratch context out and record provenance of updates."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "The receiver gets revisions 2, 2, 1 and 3. The second delivery is harmless, the third is stale and the fourth replaces state. Now submit different evidence under revision 3. A conflict must remain visible for review. Persist the revision with the artifact in one conditional write."
        },
        {
          "field": "pipeline",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.pipeline"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Validated handoff envelope for an exercise. This is not an A2A wire client.\"\"\"\nfrom dataclasses import dataclass\n@dataclass(frozen=True)\nclass Artifact:\n    task:str\n    revision:int\n    evidence:tuple[str,...]\n\ndef merge(state,new):\n    old=state.get(new.task)\n    if old and old.revision>new.revision:return \"obsolete\"\n    if old==new:return \"duplicate\"\n    if old and old.revision==new.revision:raise ValueError(\"conflicting evidence\")\n    state[new.task]=new\n    return \"stored\"\nif __name__==\"__main__\":\n    state={}\n    for i in [2,2,1,3]:print(merge(state,Artifact(\"shipping\",i,(\"N2\",))))",
          "lang": "python",
          "label": "orbitdesk/pipeline.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Two workers propose distinct results for the same revision. Why avoid last arrival wins?",
          "solution": "Arrival order depends on the network. Preserve both payloads for inspection and require an authoritative revision from the producer. Reject artifacts from tasks the caller cannot read."
        },
        {
          "bridge": "agentsstudio:3",
          "name": "Delegate with versioned artifacts"
        }
      ],
      "check": [
        "What must survive a compressed handoff?",
        "Unresolved constraints and source references",
        "Only the most recent fluent summary",
        "Summaries can omit exceptions. Keep critical state in typed fields and reconcile conflicting versions instead of silently overwriting them.",
        0
      ],
      "quiz": [
        "Orchestrator-worker",
        [
          "Compaction replaces older context with selected summaries and references.",
          "A handoff transfers responsibility plus the minimum required state.",
          "An orchestrator assigns limited tasks to workers and combines their results."
        ],
        2
      ],
      "extra": [
        "Orchestrator-worker",
        "An orchestrator assigns limited tasks to workers and combines their results.",
        [
          "Compaction replaces older context with selected summaries and references.",
          "A handoff transfers responsibility plus the minimum required state.",
          "A checkpoint records a consistent workflow state for later resumption."
        ]
      ]
    },
    {
      "title": "Stop safely when an action is uncertain",
      "definition": "Human review binds a decision to a proposed action and its exact parameters. A stop rule limits time, steps, spend or repeated nonprogress.",
      "mins": 18,
      "tags": [
        "Human in the loop",
        "Stop conditions",
        "Error recovery",
        "Computer use"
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
                "Human in the loop",
                "Human review binds a decision to a proposed action and its exact parameters."
              ],
              [
                "Stop conditions",
                "A stop rule limits time, steps, spend or repeated nonprogress."
              ],
              [
                "Error recovery",
                "Recovery reconciles the last known outcome before attempting additional work."
              ],
              [
                "Computer use",
                "Computer-use agents operate through a user interface whose visible state may change between steps."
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
          "p": "A form shows 50 credits when approved and 70 before submission. Re-read the amount and recipient. On any change, stop for review. If confirmation disappears after submission, check the transaction record. A second click can duplicate an effect even though the screenshot looks unchanged."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Review 50"
            ],
            [
              "Process",
              "Observe 70"
            ],
            [
              "Check",
              "Stop write"
            ],
            [
              "Result",
              "Ask for fresh review"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "approved = (\"order-7\",50)\nfor current in [(\"order-7\",50),(\"order-7\",70)]:\n    print(\"eligible\" if current == approved else \"review\")",
          "out": "eligible\nreview"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A browser or desktop interface can change between observation and action. Re-read the intended destination and values immediately before a critical commit. A verified receipt is stronger evidence of completion than a disabled button or a disappearing spinner."
        },
        {
          "task": "What if a retry repeats an unchanged amount but the recipient changed?",
          "solution": "Reject the stale approval. Bind the recipient, amount, currency, operation, user and relevant expiry together."
        },
        {
          "bridge": "agents:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you protect a consequential write?",
              "a": "Use a preview, exact scoped approval, execution-time policy, duplicate protection and an auditable receipt."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Trace the changed amount, original amount and duplicate in order. Inspect the unique constraint and transaction boundary. SQLite memory state ends with the process. Use a file for restart testing. A remote payment would require provider idempotency and reconciliation beyond this transaction."
        },
        {
          "field": "tools",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.tools"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Demonstrate approvals, expiration and atomic local effects.\"\"\"\nfrom dataclasses import dataclass\nimport sqlite3, time\n\n@dataclass(frozen=True)\nclass Intent:\n    op:str\n    recipient:str\n    cents:int\n\nclass Workflow:\n    def __init__(self,path=\":memory:\"):\n        self.db=sqlite3.connect(path)\n        self.db.execute(\"\"\"create table if not exists intents (\n        op text primary key,recipient text,cents integer,deadline real,state text)\"\"\")\n        self.db.execute(\"create table if not exists ledger(op text primary key,cents integer)\")\n    def propose(self,item,ttl=60):\n        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError(\"amount\")\n        with self.db:\n            self.db.execute(\"insert into intents values(?,?,?,?,'pending')\",\n                (item.op,item.recipient,item.cents,time.time()+ttl))\n    def confirm(self,item,*,reviewer):\n        if reviewer!=\"human-reviewer\": raise PermissionError(\"independent review required\")\n        with self.db:\n            self.db.execute(\"begin immediate\")\n            row=self.db.execute(\"select recipient,cents,deadline,state from intents where op=?\",(item.op,)).fetchone()\n            if not row or row[:2]!=(item.recipient,item.cents): return \"review\"\n            if row[3]==\"done\": return \"already committed\"\n            if time.time()>row[2]: return \"expired\"\n            self.db.execute(\"insert into ledger values(?,?)\",(item.op,item.cents))\n            self.db.execute(\"update intents set state='done' where op=?\",(item.op,))\n            return \"committed\"\nif __name__==\"__main__\":\n    w=Workflow()\n    item=Intent(\"7\",\"shop\",600)\n    w.propose(item)\n    for candidate in [Intent(\"7\",\"shop\",700),item,item]:\n        print(w.confirm(candidate,reviewer=\"human-reviewer\"))",
          "lang": "python",
          "label": "orbitdesk/tools.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The process dies after a remote service accepted an action. How should a restart proceed?",
          "solution": "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action."
        },
        {
          "bridge": "agentsstudio:2",
          "name": "Approval as a transaction"
        }
      ],
      "check": [
        "A confirmation screen disappears. What comes first?",
        "Reconcile the recorded action",
        "Click submit again immediately",
        "A missing acknowledgement leaves the outcome unknown. Verification can avoid a duplicate. Expire old approvals and stop at the assigned limit.",
        1
      ],
      "quiz": [
        "Error recovery",
        [
          "Human review binds a decision to a proposed action and its exact parameters.",
          "Recovery reconciles the last known outcome before attempting additional work.",
          "Computer-use agents operate through a user interface whose visible state may change between steps."
        ],
        1
      ],
      "extra": [
        "Error recovery",
        "Recovery reconciles the last known outcome before attempting additional work.",
        [
          "Human review binds a decision to a proposed action and its exact parameters.",
          "A stop rule limits time, steps, spend or repeated nonprogress.",
          "Computer-use agents operate through a user interface whose visible state may change between steps."
        ]
      ]
    },
    {
      "title": "Resume a paused agent with fresh approval",
      "definition": "A resumable state machine records intent separately from confirmation of the effect.",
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
          "p": "A proposed credit changes while the reviewer is away. Compare the exact reviewed tuple before committing. Simulate a missing acknowledgement by replaying the same request. The ledger represents a service that enforces operation identity."
        },
        {
          "flow": [
            [
              "Step 1",
              "Propose"
            ],
            [
              "Step 2",
              "Pause"
            ],
            [
              "Step 3",
              "Compare approval"
            ],
            [
              "Step 4",
              "Commit once"
            ],
            [
              "Step 5",
              "Reconcile"
            ]
          ]
        },
        {
          "setup": "coord"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "ledger = {}\ndef commit(op, requested, approved):\n    if requested != approved:\n        return \"needs review\"\n    if op in ledger:\n        return \"confirmed\" if ledger[op] == requested else \"conflict\"\n    ledger[op] = requested\n    return \"committed\"\nreview = (\"case-8\",40)\nassert commit(\"e\",(\"case-8\",50),review) == \"needs review\"\nprint(commit(\"e\",review,review))\nprint(commit(\"e\",review,review))\nassert len(ledger)==1\nnew = (\"case-8\",50)\nassert commit(\"e\",new,new) == \"conflict\"\nprint(ledger)",
          "out": "committed\nconfirmed\n{'e': ('case-8', 40)}"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "Approval must bind all meaningful fields. Changing the amount changes the operation."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Add a recipient and a review expiry. For deployment replace the in-memory ledger with durable atomic storage. A local checkpoint alone cannot guarantee a remote action occurred once."
        },
        {
          "bridge": "langgraph:2",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://modelcontextprotocol.io/specification/latest"
          ]
        },
        {
          "iq": [
            {
              "q": "Where should you checkpoint?",
              "a": "At durable step boundaries. Persist task ID, versions, completed actions and pending operations so recovery can reconcile external effects."
            }
          ]
        }
      ],
      "check": [
        "What changes when the amount increases?",
        "Request another approval",
        "Reuse the earlier approval because the ticket matches",
        "Approval must bind all meaningful fields. Changing the amount changes the operation.",
        1
      ],
      "quiz": [
        "Resume a paused agent with fresh approval",
        [
          "Compaction replaces older context with selected summaries and references. A handoff transfers responsibility plus the minimum required state.",
          "A resumable state machine records intent separately from confirmation of the effect.",
          "An MCP server exposes agreed capabilities such as tools or resources. An MCP client negotiates capabilities and sends protocol requests on behalf of a host."
        ],
        1
      ]
    }
  ]
});
