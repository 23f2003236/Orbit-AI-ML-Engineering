registerChapter({
  "id": "langgraph",
  "icon": "🕸️",
  "level": "L5",
  "name": "LangGraph",
  "desc": "Production agent workflows as graphs — state, routing and multi-agent systems.",
  "intro": [
    "A graph describes possible routes through a program. A ticket may move from retrieval to an answer, clarification or escalation. State records the information carried across those routes.",
    "Draw the path for missing evidence. Add a stop after one failed clarification and verify it terminates.",
    "state → node update → reducer → conditional edge → next node"
  ],
  "synopsis": "Control state, routing and recovery across multi-step AI applications.",
  "lessons": [
    {
      "title": "Why LangGraph?",
      "definition": "LangGraph represents stateful workflows as nodes connected by transitions.",
      "mins": 15,
      "tags": [
        "langgraph",
        "state machines",
        "agents",
        "control flow",
        "LangChain 1.x"
      ],
      "blocks": [
        {
          "p": "<b>LangGraph</b> is a low-level orchestration framework that models LLM applications as <b>state machines</b>: you define a shared <i>state</i>, <i>nodes</i> that read and update it, and <i>edges</i> that decide what runs next. Chains (LangChain LCEL, tutorial pipelines) are straight lines — prompt, model, parse, done. Agents are not straight lines: they loop (call a tool, look at the result, try again), branch (if the document is a table do X, else Y), and pause (wait for a human to approve a refund). The moment your app needs <b>loops, branches, or resumable pauses</b>, a chain fights you and a graph fits you. LangGraph 1.0 went stable in late 2025, and it is not a side project: LangChain's own agent framework (create_agent) is built on it, and it runs serious production agents — Klarna's assistant service and Uber's internal multi-agent platform both ship on it."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Chain vs graph — the mental model"
        },
        {
          "p": "A chain is <b>data flow</b>: output of step 1 feeds step 2, and if you need a decision you hack it with an if-statement around the whole chain. A graph is <b>control flow over shared memory</b>: every node sees the same state dict, writes back the keys it owns, and edges (including conditional ones and cycle-back edges) decide the next node from the current state. The loop-back edge is the signature move — it is what lets an agent 'think, act, observe, repeat' without you hand-writing a while loop."
        },
        {
          "fig": {
            "t": "Chain vs Graph: linear data flow vs a cyclic state machine",
            "cap": "Left: LCEL-style chain — one direction, no memory of decisions. Right: LangGraph — nodes mutate shared state, a conditional edge routes, and a cycle edge lets the agent retry until done.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><text x=\"150\" y=\"28\" fill=\"#e8ecf4\" font-size=\"15\" font-weight=\"bold\" text-anchor=\"middle\">Chain (LCEL)</text><rect x=\"20\" y=\"60\" width=\"120\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"80\" y=\"87\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">prompt</text><rect x=\"180\" y=\"60\" width=\"120\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"240\" y=\"87\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">model</text><rect x=\"340\" y=\"60\" width=\"120\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"400\" y=\"87\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">parser</text><line x1=\"140\" y1=\"82\" x2=\"178\" y2=\"82\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"300\" y1=\"82\" x2=\"338\" y2=\"82\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><text x=\"230\" y=\"150\" fill=\"#77839a\" font-size=\"12\" text-anchor=\"middle\">one direction — no loops, no shared state</text><rect x=\"20\" y=\"170\" width=\"440\" height=\"90\" rx=\"10\" fill=\"#12161f\" stroke=\"#232b3a\"/><text x=\"240\" y=\"205\" fill=\"#8b95a8\" font-size=\"12.5\" text-anchor=\"middle\">needs a retry or a branch?</text><text x=\"240\" y=\"226\" fill=\"#8b95a8\" font-size=\"12.5\" text-anchor=\"middle\">= rewrite the pipeline in Python</text><text x=\"660\" y=\"28\" fill=\"#e8ecf4\" font-size=\"15\" font-weight=\"bold\" text-anchor=\"middle\">Graph (LangGraph)</text><rect x=\"560\" y=\"52\" width=\"110\" height=\"44\" rx=\"8\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.75\"/><text x=\"615\" y=\"79\" fill=\"#b7f2cd\" font-size=\"13\" text-anchor=\"middle\">agent (LLM)</text><rect x=\"750\" y=\"52\" width=\"90\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"795\" y=\"79\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">tools</text><rect x=\"560\" y=\"160\" width=\"110\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"615\" y=\"187\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">validate</text><rect x=\"740\" y=\"160\" width=\"100\" height=\"44\" rx=\"8\" fill=\"#16211a\" stroke=\"#60a5fa\" stroke-opacity=\"0.75\"/><text x=\"790\" y=\"187\" fill=\"#cfe4fb\" font-size=\"13\" text-anchor=\"middle\">human OK</text><line x1=\"670\" y1=\"74\" x2=\"748\" y2=\"74\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"795\" y1=\"96\" x2=\"795\" y2=\"158\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"740\" y1=\"182\" x2=\"672\" y2=\"182\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"615\" y1=\"158\" x2=\"615\" y2=\"98\" stroke=\"#4ade80\" stroke-width=\"2.5\" stroke-dasharray=\"6 4\" marker-end=\"url(#arg)\"/><text x=\"660\" y=\"130\" fill=\"#4ade80\" font-size=\"12\" text-anchor=\"middle\">loop back</text><text x=\"660\" y=\"240\" fill=\"#77839a\" font-size=\"12\" text-anchor=\"middle\">cycles + conditional edges = agent behaviour</text></svg>"
          }
        },
        {
          "h": "Your first graph, for real"
        },
        {
          "p": "Enough theory — here is a complete graph in 20 lines. Three nodes share one TypedDict state: <code>ingest</code> normalises text, <code>stats</code> computes word count, <code>reply</code> writes the final message. Note the contract: every node receives the full state and returns <b>only the keys it changes</b> — that partial-update rule is the core of everything that follows."
        },
        {
          "code": "# Import StateGraph primitives and TypedDict for typed graph state\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define graph State schema shared across all pipeline nodes\nclass State(TypedDict):\n    text: str\n    words: int\n    reply: str\n\n# Node 1: normalize whitespace and lowercase input text\ndef ingest(s: State) -> dict:\n    return {'text': s['text'].strip().lower()}\n\n# Node 2: count words in normalized text\ndef stats(s: State) -> dict:\n    return {'words': len(s['text'].split())}\n\n# Node 3: format summary reply from word count and cleaned text\ndef reply(s: State) -> dict:\n    return {'reply': f\"got {s['words']} words: {s['text']!r}\"}\n\n# Assemble linear 3-node StateGraph from START through END\ng = StateGraph(State)\ng.add_node('ingest', ingest)\ng.add_node('stats', stats)\n# Wire sequential edges: START -> ingest -> stats -> reply -> END\ng.add_node('reply', reply)\ng.add_edge(START, 'ingest')\ng.add_edge('ingest', 'stats')\n# Complete edges, compile graph into runnable app, and invoke with initial state\ng.add_edge('stats', 'reply')\ng.add_edge('reply', END)\n\n# Compile StateGraph and run sample input through all three nodes\napp = g.compile()\nprint(app.invoke({'text': '  LangGraph is a State Machine  ', 'words': 0, 'reply': ''}))",
          "lang": "python",
          "label": "first_graph.py — a 3-node pipeline as a state machine",
          "out": "{'text': 'langgraph is a state machine', 'words': 5, 'reply': \"got 5 words: 'langgraph is a state machine'\"}"
        },
        {
          "p": "Two things to notice. First, <code>app.invoke()</code> returns the <b>final state</b>, not a message — the state dict is the product. Second, we never passed <code>text</code> between functions: every node read what it needed from shared state. In a chain you thread values by hand; in a graph you declare them once and the framework routes them."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Where LangGraph sits in the stack"
        },
        {
          "p": "LangGraph does not replace your LLM calls, your prompt library, or your vector store — it replaces the <b>if/while scaffolding</b> you would otherwise hand-roll around them. The division of labour in a modern GenAI stack: model SDKs (or LangChain chat models) do the calling; LangChain LCEL composes straight-line pipelines; LangGraph owns anything with stateful control flow; LangSmith observes all of it. A useful rule of thumb from the LangGraph docs themselves: if your 'agent' is one model call with tools and no custom logic, use the prebuilt <code>create_react_agent</code> and do not open the graph API; the graph API earns its cost the day you need custom state, custom routing, or checkpoints."
        },
        {
          "table": {
            "head": [
              "Concern",
              "LCEL chain",
              "LangGraph"
            ],
            "rows": [
              [
                "Control flow",
                "Sequential only (pipe |)",
                "Branches, cycles, parallel steps"
              ],
              [
                "Shared state",
                "Implicit, per-step values",
                "Explicit typed state, reducers"
              ],
              [
                "Loops (retry / agent steps)",
                "Not modelled",
                "First-class cycle edges"
              ],
              [
                "Pause for human input",
                "No",
                "interrupt() + resume"
              ],
              [
                "Persistence across runs",
                "No",
                "Checkpointers per thread"
              ],
              [
                "Streaming",
                "Token-level",
                "Token, node, and state-level"
              ],
              [
                "Best for",
                "Prompt → model → parse",
                "Agents, workflows, multi-agent systems"
              ]
            ],
            "cap": "Pick the smallest tool that fits: chains for pipelines, graphs for anything with decisions or loops."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When NOT to reach for LangGraph"
        },
        {
          "p": "Honest engineering: graphs have real costs. Every node boundary is a serialization + checkpoint point you must reason about; state schemas are public API you will version; and a 3-step linear flow gets <i>longer</i> in graph form than in plain Python. The failure mode to avoid is graph-washing — drawing a diagram of a for-loop. Reach for LangGraph when at least one of these is true: the flow needs conditional routing on model output, an agent loop with a bounded cycle, a durable pause (human approval, async callback), parallel workers writing into one state, or replayable runs for debugging. A summariser, a RAG one-shot, a classifier — all remain chains, and that is fine. Teams that get this right write most of their app in plain Python and reserve the graph for the control-flow core; teams that get it wrong end up with 40-node diagrams nobody can debug. The sweet spot, confirmed by every production LangGraph codebase we have inspected: <b>5–15 nodes</b>, one screen of state, reviewers can trace any edge."
        },
        {
          "kgrid": [
            {
              "i": "🕸️",
              "t": "Graph = control flow over state",
              "d": "Nodes mutate a typed shared state; edges (incl. cycles) decide what runs next. Chains thread values; graphs own them."
            },
            {
              "i": "🔁",
              "t": "The loop-back edge is the agent",
              "d": "Cycles are first-class — think/act/observe/repeat is a cycle edge, not a hand-written while loop."
            },
            {
              "i": "🧩",
              "t": "Partial updates are the contract",
              "d": "A node returns only the keys it changed. Unlisted keys survive untouched — that is the whole state model."
            },
            {
              "i": "🚫",
              "t": "Not everything is a graph",
              "d": "Linear flows stay chains. Graphs pay off with branching, loops, pauses, or parallel writes."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Version note — the 0.x → 1.0 break",
            "text": "LangGraph 1.0 (Oct 2025) removed most 0.x aliases: MemorySaver is now InMemorySaver, MessageGraph is gone (use a reducer), and create_react_agent moved to langgraph-prebuilt. Most tutorials online still teach 0.2 — check imports before copying. This chapter targets langgraph 1.x; everything here runs on 1.3.x."
          }
        },
        {
          "iq": [
            {
              "q": "Why does LangGraph model apps as graphs instead of just giving you an agent while-loop?",
              "a": "Because the graph is the auditable artifact: nodes are the units you test, edges are the decisions you review, cycles are bounded and visible, and every step boundary is a checkpoint you can replay or resume. A hand-written while loop hides all of that in one function — state lives in local variables, retries are ad-hoc, and there is nowhere to hook persistence, human interrupts, or per-step streaming. The graph trades a little ceremony for four things a while loop cannot give you: durable state, resumable pauses, conditional routing you can inspect, and step-level observability."
            },
            {
              "q": "Your teammate says \"we already have LangChain chains, why add LangGraph?\" — what is the honest answer?",
              "a": "Keep the chains. LangGraph and LCEL solve different problems and compose: a chain is a straight-line data flow (prompt → model → parse) with no notion of shared state or looping; the moment a flow needs a decision on model output, a bounded retry loop, a human approval pause, or parallel workers merging into one state, you would be hand-rolling that in Python around the chain — and that hand-rolled scaffolding is exactly what LangGraph replaces with inspectable nodes, edges, and checkpointers. The practical answer: leave the linear pipelines as chains, migrate the control-flow core to a graph, and let them call each other (a chain can live inside one node)."
            },
            {
              "q": "What does app.invoke() return, and why is that design significant?",
              "a": "The final state dict — the merged result of every node update along the executed path. That is significant because it makes the state, not a message, the product: callers read whatever keys they care about (reply, words, draft), intermediate values stay available for debugging, and the same dict shape is what a checkpointer persists for resume and time-travel. It also forces the good habit of designing your state schema deliberately — the state is your app database, and invoke() is literally showing you the database after the run."
            },
            {
              "q": "A node crashes halfway through a 10-node workflow. What does the graph model give you that a plain Python script does not?",
              "a": "With a checkpointer attached, every completed super-step was persisted before the crash: the run is replayable from the last checkpoint (invoke(None, config) resumes), the state history shows exactly which node failed and what the state looked like going in, and you can fix the bug, update_state to patch a value, and resume without re-running the expensive upstream nodes (LLM calls, retrievals). In a plain script you start over and lose the lineage. That is the whole durability argument for graphs — checkpointing is not a bolt-on, it falls out of the step-by-step execution model."
            },
            {
              "q": "When is using LangGraph actually the WRONG choice?",
              "a": "When the flow is genuinely linear with no branching, looping, pausing, or parallel merging — a one-shot RAG pipeline or a classifier chain is shorter, faster to review, and easier to test as an LCEL chain or plain Python. Also wrong: when team members must hand-edit flow logic constantly and there is no discipline around state schema versioning (the schema is public API), and for ultra-latency-critical single calls where per-step serialization overhead is pure loss. And strategically: if you only need the prebuilt ReAct loop with default behaviour, create_react_agent (which is built on LangGraph anyway) gives you the agent without you authoring a graph. Graph-washing a for-loop is the anti-pattern to avoid."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the first_graph example so it counts characters instead of words, then add a 4th node \"shout\" that uppercases the reply. Print the final state — verify unlisted keys really do survive untouched between nodes.",
            "Draw (on paper or in a diagram tool) the graph for a support-ticket agent: classify → either refund_draft or escalate → human approval → send. Mark which edges are conditional and where you would place an interrupt().",
            "Install langgraph in a fresh venv (pip install langgraph) and run pip show langgraph to confirm you got 1.x — then adapt any 0.2 tutorial snippet you find online to 1.x by fixing its imports."
          ]
        }
      ],
      "check": [
        "A workflow must pause for review and resume with prior results. Which design supports it?",
        "Explicit state with persisted checkpoints",
        "One unrecorded prompt",
        "A checkpoint records progress at a boundary. Resume requires a stable thread identity and compatible state.",
        1
      ],
      "quiz": [
        "Why LangGraph?",
        [
          "A multi-agent graph coordinates specialized workers through shared state and defined handoffs.",
          "A replay-safe merge gives the same intended state when the same event is delivered twice.",
          "LangGraph represents stateful workflows as nodes connected by transitions."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 12,
        "guide": {
          "23": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "24": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "31": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "32": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Evaluate the arguments to g.compile and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Return {'text': s['text'].strip().lower()} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Return {'words': len(s['text'].split())} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "20": "Return {'reply': f'got {s['words']} words: {s['text']!r}'} to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Nodes & Edges",
      "definition": "A node performs work. An edge defines where execution can continue.",
      "mins": 16,
      "tags": [
        "nodes",
        "edges",
        "START/END",
        "partial updates",
        "fan-out"
      ],
      "blocks": [
        {
          "p": "Nodes and edges are the moving parts of every graph. A <b>node</b> is any callable that takes the state and returns a dict of updates — plain functions, so testing is trivial (call it with a state dict, assert on the return). An <b>edge</b> declares control flow: <code>add_edge('a', 'b')</code> says run a then b; the sentinels <code>START</code> and <code>END</code> mark entry and exit. Everything else — routing, loops, parallelism — is a variation on these two primitives, which is why this topic drills the details before anything fancy."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The node contract, demonstrated"
        },
        {
          "p": "The one rule: a node returns <b>only what it changes</b>. Returning the whole state is not just wasteful — it is how you accidentally clobber keys another parallel node wrote. Watch a four-node pipeline where each node touches exactly one key; the rest of the state rides along untouched:"
        },
        {
          "code": "# Import StateGraph and TypedDict for partial-update node pipeline\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define State keys updated independently by each specialized node\nclass State(TypedDict):\n    raw: str\n    clean: str\n    # Include extracted keywords list and final summary fields\n    keywords: list\n    summary: str\n\n# Collapse extra spaces and lowercase raw input, updating only 'clean'\ndef clean(s):\n    t = ' '.join(s['raw'].split()).lower()\n    return {'clean': t}                    # touches ONLY clean\n\n# Filter stopwords and emit top-4 keywords, updating only 'keywords'\ndef extract(s):\n    stop = {'the', 'a', 'an', 'of', 'and', 'to'}\n    ks = [w for w in s['clean'].split() if w not in stop]\n    return {'keywords': ks[:4]}            # touches ONLY keywords\n\n# Draft summary string from extracted keywords\ndef summarize(s):\n    return {'summary': f\"about: {', '.join(s['keywords'])}\"}\n\n# Append status badge to existing summary\ndef report(s):\n    return {'summary': s['summary'] + '  [ok]'}\n\n# Register all four nodes in StateGraph\ng = StateGraph(State)\ng.add_node('clean', clean)\ng.add_node('extract', extract)\n# Wire sequential pipeline edges from START to END\ng.add_node('summarize', summarize)\ng.add_node('report', report)\ng.add_edge(START, 'clean')\n# Connect clean -> extract -> summarize -> report -> END\ng.add_edge('clean', 'extract')\ng.add_edge('extract', 'summarize')\ng.add_edge('summarize', 'report')\n# Compile and execute pipeline on noisy log text\ng.add_edge('report', END)\n\nstate = {'raw': '  The   Agent  read  the Log of  the  System ',\n         # Initialize empty output keys and print final merged state\n         'clean': '', 'keywords': [], 'summary': ''}\nprint(g.compile().invoke(state))",
          "lang": "python",
          "label": "nodes_pipeline.py — each node returns only its own key",
          "out": "{'raw': '  The   Agent  read  the Log of  the  System ', 'clean': 'the agent read the log of the system', 'keywords': ['agent', 'read', 'log', 'system'], 'summary': 'about: agent, read, log, system  [ok]'}"
        },
        {
          "p": "Read the output carefully: <code>raw</code> came through unmodified because no node ever returned it; <code>clean</code> was written once and then left alone; <code>summary</code> was written twice — <code>summarize</code> first, <code>report</code> overwriting it after (sequential writes to the same key are fine; it is <i>parallel</i> writes that need a reducer, next topic). This is the entire state model — there is no magic, just dict merges in execution order."
        },
        {
          "h": "Edges: the four kinds you actually use"
        },
        {
          "p": "Four edge kinds cover essentially every flow. Normal edges are unconditional hops. The START edge(s) define entry — you can have several, which fan-out. Conditional edges attach a router function to a node (next topic). And the implicit END edges terminate the run."
        },
        {
          "table": {
            "head": [
              "Edge kind",
              "API",
              "Semantics"
            ],
            "rows": [
              [
                "Entry",
                "add_edge(START, 'a')",
                "First node(s) to run; multiple entry edges fan-out in parallel"
              ],
              [
                "Normal",
                "add_edge('a', 'b')",
                "Unconditional: after a always run b"
              ],
              [
                "Conditional",
                "add_conditional_edges('a', router)",
                "router(state) returns node name(s) — branches and loops"
              ],
              [
                "Exit",
                "add_edge('a', END)",
                "Ends the run; final state returned to caller"
              ],
              [
                "Command (in-node)",
                "return Command(goto='b', update={...})",
                "Node itself decides next step and payload — dynamic control"
              ]
            ],
            "cap": "Ninety percent of graphs need only entry + normal + conditional edges."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Fan-out: parallel nodes in one super-step"
        },
        {
          "p": "Add two edges from the same source and LangGraph runs both targets <b>in parallel</b> within the same super-step — then waits for all of them before proceeding (a barrier). This is real parallelism for I/O-bound work (two retrieval calls, two API fetches) and it is one line of graph wiring. The catch: parallel nodes must write <b>different keys</b>, or provide a reducer — we deliberately give each writer its own key here:"
        },
        {
          "code": "# Import StateGraph, TypedDict, and time to demonstrate parallel fan-out\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\nimport time\n\n# Define State holding query, independent branch results, and merged output\nclass State(TypedDict):\n    query: str\n    web_results: list\n    # Include separate list keys so parallel branches do not collide\n    db_results: list\n    merged: str\n\n# Simulate slow HTTP web search node sleeping 0.2s\ndef web_search(s):\n    time.sleep(0.2)                        # pretend: slow HTTP call\n    return {'web_results': [f\"web hit for {s['query']}\"]}\n\n# Simulate slower SQL DB search node sleeping 0.3s\ndef db_search(s):\n    time.sleep(0.3)                        # pretend: slower SQL call\n    return {'db_results': [f\"db hit for {s['query']}\"]}\n\n# Barrier node combining web_results and db_results once both finish\ndef merge(s):\n    return {'merged': f\"{len(s['web_results'])} web + {len(s['db_results'])} db\"}\n\n# Register web, db, and merge nodes on StateGraph\ng = StateGraph(State)\ng.add_node('web', web_search)\ng.add_node('db', db_search)\n# Fan out from START to web and db in parallel, converging at merge\ng.add_node('merge', merge)\ng.add_edge(START, 'web')\ng.add_edge(START, 'db')                # fan-out: web and db run together\n# Wait for both web and db edges at merge before transitioning to END\ng.add_edge('web', 'merge')\ng.add_edge('db', 'merge')              # barrier: merge waits for BOTH\ng.add_edge('merge', END)\n\n# Time parallel execution (~0.3s wall-clock instead of 0.5s sequential)\nt0 = time.time()\nout = g.compile().invoke({'query': 'langgraph', 'web_results': [], 'db_results': [], 'merged': ''})\nprint(out)\nprint(f\"took {time.time() - t0:.2f}s (0.2s + 0.3s in parallel, not 0.5s)\")",
          "lang": "python",
          "label": "fan_out.py — parallel retrieval branches, one barrier",
          "out": "{'query': 'langgraph', 'web_results': ['web hit for langgraph'], 'db_results': ['db hit for langgraph'], 'merged': '1 web + 1 db'}\ntook 0.30s (0.2s + 0.3s in parallel, not 0.5s)"
        },
        {
          "p": "The timings tell the story: two sleeps totalling 0.5s finish in ~0.3s because the nodes ran concurrently. The <code>merge</code> node acted as a <b>join</b> — it only executed after both branches completed. And both branch nodes wrote distinct keys (<code>web_results</code>, <code>db_results</code>); had they written the same key without a reducer, the invocation would have raised an error on the spot. That constraint is the next topic's subject."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Design rules that keep graphs reviewable"
        },
        {
          "p": "From production codebases, four rules pay for themselves. <b>One job per node:</b> a node that calls the LLM, parses, and writes three keys is a chain pretending to be a node — split it, and each piece becomes testable. <b>State keys are API:</b> once other nodes (or checkpoints) depend on a key, renaming it breaks replays — pick names like <code>draft</code>, <code>critique</code>, <code>approved</code> and document their owner. <b>Nodes are pure where possible:</b> a node that only transforms state is trivially unit-testable; push HTTP and model calls to the few nodes that need them. <b>Bound every cycle:</b> any loop-back edge must have a visible termination condition in state (a <code>retries</code> counter the router checks), because an unbounded agent loop is a burning wallet. Teams that skip these end up with graphs where nobody can tell which node owns which key — and that ambiguity shows up as overwritten state in production."
        },
        {
          "note": {
            "t": "warn",
            "title": "Do not mutate state in place",
            "text": "A node that does state['x'].append(...) mutates the caller's dict and will corrupt checkpoints and parallel runs. Always return new values: return {'history': s['history'] + [item]} (or use a reducer that does the merge for you). LangGraph applies your returned dict as an update; it does not diff object mutations."
          }
        },
        {
          "kgrid": [
            {
              "i": "📦",
              "t": "Node = (state) → partial dict",
              "d": "Plain functions, trivially unit-testable. Return only changed keys; everything else persists."
            },
            {
              "i": "🔀",
              "t": "Same source, two edges = parallel",
              "d": "Fan-out runs nodes concurrently, then barriers at the join. I/O-bound branches get real speedups."
            },
            {
              "i": "🧾",
              "t": "State keys are public API",
              "d": "Whoever writes a key owns it. Rename = broken checkpoints. Design the schema like a DB."
            },
            {
              "i": "🛑",
              "t": "Every cycle needs a bound",
              "d": "Loop-back edges must check a counter/flag in state. Unbounded agent loops burn money."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does a node return a partial dict instead of the full state?",
              "a": "Three reasons. Correctness: under parallel execution two nodes returning full state would clobber each other — one would overwrite the other key with a stale value; partial updates make concurrent writes to distinct keys safe by construction. Clarity: the return dict documents exactly what the node owns, so reviewers see dataflow at a glance. Efficiency: the framework only merges and (with a checkpointer) serializes what changed. The full-state style also breaks reducers — an accidental full return bypasses the merge function you carefully attached to a key."
            },
            {
              "q": "Two nodes run in parallel and both write state[\"score\"] without a reducer. What happens and why?",
              "a": "The invocation fails with InvalidUpdateError — \"Can receive only one value per step. Use an Annotated key to handle multiple values.\" LangGraph refuses to silently pick a winner because there is no deterministic, meaningful choice: the nodes finished at different times and the \"last\" write depends on scheduling. The fix is to declare merge semantics explicitly: Annotated[int, operator.add] to sum contributions, a custom reducer for max/last-with-priority, or restructure so each writer has its own key. The error is the design forcing function — conflicting parallel writes must be a decision, not an accident."
            },
            {
              "q": "How would you convert a slow sequential flow (3 API calls, 0.4s each) into a faster graph without changing its output?",
              "a": "Check the data dependency first: if the calls are independent, give each its own node, wire all three from the same source with parallel edges, and add a merge node that every branch feeds into — LangGraph runs them concurrently and barriers at the merge, so wall time drops from 1.2s to ~0.4s. Two caveats: the nodes must write distinct keys (or share a reducer like operator.add to collect results), and this only helps for I/O-bound work — CPU-bound Python nodes still hold the GIL unless the executor threads them (LangGraph nodes run in threads, so I/O parallelism is real, CPU parallelism mostly is not). If the calls DO depend on each other, no graph shape will help — the dependency is the serialisation."
            },
            {
              "q": "What is a super-step and why does the join node wait for all branches?",
              "a": "A super-step (Pregel model — LangGraph borrows from Google's Pregel/BSP) is one round of execution: all nodes that became active run concurrently, their updates are collected, reducers merge them, and the resulting state decides which nodes activate for the next super-step. The join waits because it only becomes active in the super-step AFTER all its predecessors from the fan-out have completed — that barrier is what makes parallel writes safe to merge deterministically. Thinking in super-steps also explains state history: each checkpoint corresponds to one super-step boundary, which is exactly the granularity of replay and resume."
            },
            {
              "q": "A reviewer complains your \"graph\" is just a linear pipeline dressed up — are they right, and what would justify the graph?",
              "a": "Probably yes, for now. A pure A→B→C→D flow has no branching, no cycles, no parallel writes, no pauses — an LCEL chain or three function calls in a row express it with less ceremony, and reviewers can read it faster. The graph earns its keep when control flow becomes conditional (route on classifier output), cyclic (agent retries with a bound), parallel (fan-out retrieval), or resumable (human approval mid-flow) — at that point the chain needs hand-rolled Python scaffolding that is harder to review than the graph would have been. The honest engineering answer: keep it a chain until at least one of those shows up, then migrate the control-flow core to a graph without rewriting the working nodes."
            }
          ]
        },
        {
          "hw": [
            "Build a 5-node graph for a job-application screener: normalize → extract_skills → extract_years → merge (fan-out for the two extractors) → verdict. Each extractor sleeps briefly to simulate an API; verify with time.time() that the extractors really run in parallel.",
            "Deliberately break it: make extract_skills and extract_years both write the same key without a reducer, capture the InvalidUpdateError with try/except, and print the message. Then fix it two ways — distinct keys, and an operator.add reducer — and confirm both compile and run.",
            "Write unit tests for two of your nodes as plain functions (no graph): call clean(state) directly and assert on its return dict. Note how the node contract makes this possible."
          ]
        }
      ],
      "check": [
        "Two graph nodes each return one field. Why prefer small explicit updates?",
        "They limit unintended overwrites",
        "They guarantee all operations run in parallel",
        "Define the fields each node owns. The graph still controls scheduling and merge behaviour.",
        0
      ],
      "quiz": [
        "Nodes & Edges",
        [
          "A node performs work. An edge defines where execution can continue.",
          "Production workflow design adds limits, recovery, tracing and controlled side effects.",
          "A replay-safe merge gives the same intended state when the same event is delivered twice."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 14,
        "guide": {
          "32": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "33": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "34": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "36": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "37": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "38": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "40": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "41": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "46": "Evaluate {'raw': '  The   Agent  read  the Log of  the  System ', 'clean… before assigning state. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "49": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to ' '.join(s['raw'].split()).lower and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "15": "Return {'clean': t} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Evaluate {'the', 'a', 'an', 'of', 'and', 'to'} before assigning stop. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Build ks by iterating over s['clean'].split(). Follow one retained item through each filter and into the output.",
          "21": "Return {'keywords': ks[:4]} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "25": "Return {'summary': f'about: {', '.join(s['keywords'])}'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "29": "Return {'summary': s['summary'] + '  [ok]'} to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "State & Reducers",
      "definition": "State holds shared values and a reducer defines how updates to a field combine.",
      "mins": 17,
      "tags": [
        "TypedDict",
        "reducers",
        "Annotated",
        "add_messages",
        "InvalidUpdateError"
      ],
      "blocks": [
        {
          "p": "The <b>state schema</b> is the contract of the whole graph: every node reads it, every node writes into it, checkpointers serialize it, and reviewers judge your design by it. <b>Reducers</b> are the merge functions attached to individual keys — they decide what happens when two updates land on the same key, whether sequentially across steps or concurrently in a parallel super-step. Master this topic and the rest of LangGraph is plumbing; get it wrong and you will ship state bugs that only appear under parallelism."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Schemas: TypedDict, Pydantic, or dataclass"
        },
        {
          "p": "Three ways to declare state, in increasing strictness. <b>TypedDict</b> — the default in every tutorial: zero runtime validation, pure type hints, merges are plain dict updates. <b>Pydantic BaseModel</b> — validates on every update (a node returning <code>score='high'</code> against <code>score: int</code> fails loudly at runtime, not three nodes later), and gives you defaults. <b>dataclass</b> — middle ground, rarely needed. Our house rule: TypedDict while prototyping, Pydantic the day the graph has more than one author or touches production data. Reducers attach via <code>Annotated</code> either way — they are orthogonal to schema choice:"
        },
        {
          "code": "# Import Annotated and operator.add to contrast overwrite vs reducer state keys\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import Annotated, TypedDict\nimport operator\n\n# Define plain overwrite 'counter' alongside append-reducer 'log'\nclass State(TypedDict):\n    counter: int                     # plain key: LAST write wins\n    log: Annotated[list, operator.add]   # reducer: writes are MERGED\n\n# Increment counter and append 'bump' to log list\ndef bump(s):\n    return {'counter': s['counter'] + 1, 'log': ['bump']}\n\n# Append 'tagged' to log without touching counter\ndef tag(s):\n    return {'log': ['tagged']}          # log is appended, counter untouched\n\n# Build and wire sequential bump -> tag StateGraph\ng = StateGraph(State)\ng.add_node('bump', bump)\ng.add_node('tag', tag)\n# Connect START -> bump -> tag -> END and invoke with initial state\ng.add_edge(START, 'bump')\ng.add_edge('bump', 'tag')\ng.add_edge('tag', END)\n\n# Verify counter overwrites to 1 while log accumulates ['start', 'bump', 'tagged']\nprint(g.compile().invoke({'counter': 0, 'log': ['start']}))",
          "lang": "python",
          "label": "overwrite_vs_reducer.py — same graph, two merge semantics",
          "out": "{'counter': 1, 'log': ['start', 'bump', 'tagged']}"
        },
        {
          "p": "One output, two behaviours. <code>counter</code> has no reducer: when <code>bump</code> returned 1 it simply replaced the value — last write wins. <code>log</code> has <code>operator.add</code> as its reducer: each returned list was <b>concatenated</b> onto the existing one, so 'start' survives and 'bump' and 'tagged' accumulate. The reducer is invoked on every write to that key, sequential or parallel, with signature <code>reducer(current, update) → new</code>."
        },
        {
          "h": "What happens with NO reducer on parallel writes"
        },
        {
          "p": "This is the error you will hit in week one, so meet it in a controlled setting. Two nodes fan out from START and both write <code>v</code>, which has no reducer:"
        },
        {
          "code": "# Import StateGraph to demonstrate concurrent write conflict detection\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define plain integer key 'v' without a reducer\nclass State(TypedDict):\n    v: int\n\n# Define two parallel nodes both writing conflicting values to 'v'\ndef a(s): return {'v': 1}\ndef b(s): return {'v': 2}\n\n# Fan out START -> a and START -> b in the same super-step\ng = StateGraph(State)\ng.add_node('a', a)\ng.add_node('b', b)\n# Wire both parallel branches to END without a merge reducer\ng.add_edge(START, 'a')\ng.add_edge(START, 'b')          # parallel super-step\ng.add_edge('a', END)\ng.add_edge('b', END)\n\n# Invoke graph and catch InvalidUpdateError raised by conflicting writes\ntry:\n    print(g.compile().invoke({'v': 0}))\nexcept Exception as e:\n    # Print exception type and first diagnostic line\n    print(type(e).__name__)\n    print(str(e).splitlines()[0])",
          "lang": "python",
          "label": "conflict.py — LangGraph refuses to guess a winner",
          "out": "InvalidUpdateError\nAt key 'v': Can receive only one value per step. Use an Annotated key to handle multiple values."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The reducer you will use most: add_messages"
        },
        {
          "p": "Chat apps append messages — but naively appending breaks edits and dedup. LangGraph ships <code>add_messages</code>, the reducer behind every conversational state: it appends new messages, but any incoming message with an <b>id matching an existing one replaces it in place</b> (that is how message editing works), and it coerces dicts into message objects. It is the pattern to copy for your own 'collection with identity' keys:"
        },
        {
          "code": "# Import add_messages reducer for LangGraph chat-history state\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import Annotated, TypedDict\nfrom langgraph.graph.message import add_messages\n\n# Annotate messages list with add_messages for ID-aware append/upsert\nclass State(TypedDict):\n    messages: Annotated[list, add_messages]\n\n# Append user message turn to conversation state\ndef user_speaks(s):\n    return {'messages': [{'role': 'user', 'content': 'book a table'}]}\n\n# Append assistant reply turn to conversation state\ndef assistant_speaks(s):\n    return {'messages': [{'role': 'assistant', 'content': 'for how many people?'}]}\n\n# Build linear user -> bot StateGraph\ng = StateGraph(State)\ng.add_node('user', user_speaks)\ng.add_node('bot', assistant_speaks)\n# Connect START -> user -> bot -> END\ng.add_edge(START, 'user')\ng.add_edge('user', 'bot')\ng.add_edge('bot', END)\n\n# Invoke graph and inspect converted HumanMessage/AIMessage objects\nout = g.compile().invoke({'messages': []})\nfor m in out['messages']:\n    print(type(m).__name__, ':', m.content)",
          "lang": "python",
          "label": "add_messages.py — append with identity-aware replace",
          "out": "HumanMessage : book a table\nAIMessage : for how many people?"
        },
        {
          "p": "Note what the reducer did for free: dicts became proper <code>HumanMessage</code>/<code>AIMessage</code> objects (the canonical message types every provider adapter understands). In an agent loop the same key accumulates the whole transcript across super-steps — model call appends, tool result appends, loop-back edge repeats — and <code>add_messages</code> quietly guarantees the transcript never loses a line to a parallel write."
        },
        {
          "h": "Writing your own reducer"
        },
        {
          "p": "Any function <code>(current, update) → new</code> works. The classic custom one: merge dicts keeping the max (scores), or keep the highest-priority value. Keep reducers <b>pure and commutative-aware</b> — they must behave the same regardless of update order, because under parallelism order is scheduling-dependent:"
        },
        {
          "code": "# Import Annotated and TypedDict to define a custom parallel-safe reducer\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import Annotated, TypedDict\n\n# Merge agent score dicts by taking element-wise maximum (commutative)\ndef merge_best(current: dict, update: dict) -> dict:\n    \"\"\"Keep the highest score per agent. Order-independent.\"\"\"\n    out = dict(current)\n    # Iterate over incoming scores and retain highest score per agent\n    for agent, score in update.items():\n        out[agent] = max(out.get(agent, float('-inf')), score)\n    return out\n\n# Attach custom merge_best reducer to scores key in State\nclass State(TypedDict):\n    scores: Annotated[dict, merge_best]\n    winner: str\n\n# Run two parallel judge nodes and a downstream winner-selection node\ndef judge_a(s): return {'scores': {'coder': 7, 'reviewer': 9}}\ndef judge_b(s): return {'scores': {'coder': 9, 'planner': 6}}\ndef pick(s):\n    # Select agent with highest merged score\n    w = max(s['scores'], key=s['scores'].get)\n    return {'winner': w}\n\n# Register j1, j2, and pick nodes on StateGraph\ng = StateGraph(State)\ng.add_node('j1', judge_a)\ng.add_node('j2', judge_b)\n# Fan out START to j1 and j2 in parallel, then converge at pick\ng.add_node('pick', pick)\ng.add_edge(START, 'j1')\ng.add_edge(START, 'j2')          # both judges run in parallel\n# Join parallel judge outputs into pick before END\ng.add_edge('j1', 'pick')\ng.add_edge('j2', 'pick')\ng.add_edge('pick', END)\n\n# Invoke graph and verify commutative max-score merge\nprint(g.compile().invoke({'scores': {}, 'winner': ''}))",
          "lang": "python",
          "label": "custom_reducer.py — order-independent merge, parallel-safe",
          "out": "{'scores': {'coder': 9, 'reviewer': 9, 'planner': 6}, 'winner': 'coder'}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Reducer design: the rules that matter"
        },
        {
          "p": "Four rules from hard experience. <b>Purity is mandatory:</b> a reducer that reads time or IO makes parallel merges non-deterministic and breaks replay — same input, same merge, always. <b>Think about order:</b> under parallel execution your reducer may receive updates in any order; max/min/set-union are safe, 'last one wins' is not. <b>Match the type to the reducer:</b> putting operator.add on an int key means every write is a sum — great for counters, catastrophic if a node meant to replace the value; if both semantics are needed, use two keys. <b>Document owners:</b> in the schema class, a comment naming which nodes write each key prevents the cross-team 'who appends to context?' archaeology. And one scale note: reducers run on every super-step merge, so keep them O(small) — an O(n log n) merge over a 10k-item list on every step of a hot loop is a real cost."
        },
        {
          "table": {
            "head": [
              "Reducer",
              "Merge semantics",
              "Typical key"
            ],
            "rows": [
              [
                "(none)",
                "Last write replaces",
                "Scalar values: current_step, verdict"
              ],
              [
                "operator.add",
                "Concatenate / sum",
                "logs, retrieved_docs, counters"
              ],
              [
                "add_messages",
                "Append; replace by id; coerce dicts",
                "messages (any chat app)"
              ],
              [
                "Custom fn",
                "Your merge — max, union, priority",
                "scores, votes, merged drafts"
              ],
              [
                "lambda a, b: b or a",
                "Update wins if truthy (fallback-style)",
                "optional overrides"
              ]
            ],
            "cap": "Choose merge semantics per key at schema time — this table is the design review checklist."
          }
        },
        {
          "note": {
            "t": "info",
            "title": "Pydantic + Annotated works too",
            "text": "class State(BaseModel) with a field typed Annotated[list, operator.add] gives you validation AND merge semantics — the reducer rides on the annotation exactly as with TypedDict. Use it when nodes receive external data worth validating at write time."
          }
        },
        {
          "kgrid": [
            {
              "i": "🧬",
              "t": "Schema = contract",
              "d": "TypedDict to prototype, Pydantic to validate. Keys and their reducers are the public API of your graph."
            },
            {
              "i": "➕",
              "t": "Reducers merge, they do not replace",
              "d": "Annotated[key, fn] — fn(current, update) → new, invoked on every write, sequential or parallel."
            },
            {
              "i": "🚨",
              "t": "The error is the design tool",
              "d": "InvalidUpdateError on parallel writes means you have not decided merge semantics — decide it explicitly."
            },
            {
              "i": "🧭",
              "t": "Reducers must be order-safe",
              "d": "Parallel updates arrive in scheduling order. max/union are safe; \"last wins\" is not."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Explain exactly when a reducer runs — once per node, once per step, or once per key?",
              "a": "Once per key per super-step, per received update: when a node's returned dict includes key K, the reducer for K runs with (current value of K, returned value) and its result becomes the new value of K. In a parallel super-step where three nodes each return K, the reducer runs three times (once per update, in scheduling order — which is why order-safety matters). Keys a node does not mention never touch their reducer. Sequential writes across different super-steps go through the same path, which is why an accumulating reducer like operator.add produces the same result whether the writers ran in parallel or in sequence."
            },
            {
              "q": "Why is operator.add dangerous on an int key like \"score\"?",
              "a": "Because it turns every write into a sum. A node that intends \"set score to 90\" actually adds 90 to whatever is there — after two \"set\" calls your score is 180. This bug is nasty because it is invisible in a single-node test and only shows when multiple nodes (or repeated loop iterations) write the key. Fix by intent: if the key means \"current value\", leave it reducer-less (replace semantics) and serialize the writers; if it means \"accumulated total\", keep operator.add and rename the key to make the semantics obvious (total_score, token_budget_used). When both semantics are needed, carry two keys — the schema should make each write's meaning unambiguous."
            },
            {
              "q": "How does add_messages make message editing possible?",
              "a": "It is identity-aware: each message carries an id, and when an update arrives with an id that already exists in the list, the reducer REPLACES the existing message in place instead of appending. So the \"edit the draft\" flow is: the assistant message about to be revised already has id X; the new version is returned with the same id X; add_messages swaps it in at its original position. Dicts without ids get generated ones and append. This one behaviour powers edit-and-resume UX (user fixes the model's bad tool call) and LangGraph's time-travel branching — both are just \"return the corrected message with the same id\"."
            },
            {
              "q": "Your custom reducer collects votes from parallel judge nodes. Why must it not depend on update order, and how do you write it safely?",
              "a": "Because in a parallel super-step the framework applies updates in scheduling order — thread timing decides which update arrives first, so an order-dependent reducer (last-wins, first-wins, append-to-string) yields different final states across runs of the same graph: a non-determinism that poisons tests, replay, and fairness. Write order-safe merges: for max/min scores use max(current.get(k, -inf), v); for vote collections use sets or dict increments (Counter-style); for prioritised values, carry the priority IN the payload and compare on it. Then verify by property test: run the fan-out many times and assert the merged state is identical every time."
            },
            {
              "q": "When would you choose Pydantic state over TypedDict, and what do you gain concretely?",
              "a": "The moment state receives data you do not fully control: user input, LLM structured output, third-party API responses. TypedDict annotations are erased at runtime — a node can return score=\"high\" against score: int and the graph happily stores it; the failure surfaces three nodes later as a confusing TypeError. Pydantic validates every update at write time, so the bad write fails immediately with a precise message naming the field — turning a distant mystery bug into a local one. You also get defaults (fewer \"did you initialise every key?\" bugs at invoke time) and serialization checks for free with checkpointing. Cost: slightly heavier merges and no dict-literal ergonomics. Rule: TypedDict solo-prototyping, Pydantic once data crosses a trust boundary or a teammate."
            }
          ]
        },
        {
          "hw": [
            "Build a voting graph: three parallel \"judge\" nodes each return {\"votes\": [\"agent-a\"]} style lists under an operator.add reducer, plus a tally node that counts votes and writes a winner key. Run it 10 times and assert the final tally is identical every run.",
            "Take the conflict.py example and fix it three different ways: (1) distinct keys, (2) operator.add reducer, (3) a custom \"keep the max\" reducer. Print the final state of each variant and explain in a comment which semantics fits which product scenario.",
            "Extend add_messages demo: invoke the graph a second time on the same compiled app with an input message that has the SAME id as the assistant message, and prove the reducer replaced it in place (print the message list before and after)."
          ]
        }
      ],
      "check": [
        "Two parallel nodes add findings. What should determine how those writes combine?",
        "A reducer with defined merge semantics",
        "Whichever network response happens last",
        "Choose how to handle ordering and duplicate IDs. An append-only reducer may duplicate work during replay.",
        1
      ],
      "quiz": [
        "State & Reducers",
        [
          "State holds shared values and a reducer defines how updates to a field combine.",
          "A replay-safe merge gives the same intended state when the same event is delivered twice.",
          "Conditional routing chooses the next step from an explicit decision over state."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "19": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "20": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Return {'counter': s['counter'] + 1, 'log': ['bump']} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Return {'log': ['tagged']} to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Conditional Routing",
      "definition": "Conditional routing chooses the next step from an explicit decision over state.",
      "mins": 18,
      "tags": [
        "conditional edges",
        "router",
        "Command(goto)",
        "branching",
        "triage"
      ],
      "blocks": [
        {
          "p": "Conditional edges are where a graph stops being a pipeline and starts being a program. Instead of 'always run B after A', a <b>router</b> inspects the current state and returns which node(s) to run next — one name for a branch, several for a dynamic fan-out, or a <code>Command(goto=...)</code> when the node itself should decide. Routing is how classifier → specialised handler flows, agent retry loops, and escalation paths get built; it is also where sloppy teams hide unbounded cycles, so we will build the guard rails in from the first example."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The triage pattern: classify, then route"
        },
        {
          "p": "The most common production shape: one cheap classifier node, several specialised handlers, an END from each. Here is a support-ticket triage graph. The router is a plain function of state — deliberately <i>not</i> an LLM, so the run is deterministic and free; in a real system you would swap in a structured-output classifier node and the wiring would not change:"
        },
        {
          "code": "# Import StateGraph and TypedDict for conditional support ticket routing\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define State carrying ticket text, predicted category, and handler reply\nclass State(TypedDict):\n    ticket: str\n    category: str\n    answer: str\n\n# Rule-based classifier assigning billing, tech, or general category\ndef classify(s):\n    t = s['ticket'].lower()\n    if 'refund' in t or 'invoice' in t:\n        # Route refund/invoice tickets to billing and errors/crashes to tech\n        c = 'billing'\n    elif 'error' in t or 'crash' in t:\n        c = 'tech'\n    # Default remaining tickets to general support queue\n    else:\n        c = 'general'\n    return {'category': c}\n\n# Define billing, tech, and general handler nodes\ndef billing(s):\n    return {'answer': 'refunds team: 7-day policy, auto-approved under $50'}\n\n# Return SLA guidance for technical support tickets\ndef tech(s):\n    return {'answer': 'tech queue: attach logs, expect SLA 4h'}\n\n# Return standard response SLA for general inquiries\ndef general(s):\n    return {'answer': 'general inbox: reply within 24h'}\n\n# Routing function returning the target node name from state\ndef route(s):\n    return s['category']          # name of the next node\n\n# Register classifier and handler nodes on StateGraph\ng = StateGraph(State)\ng.add_node('classify', classify)\ng.add_node('billing', billing)\n# Add tech and general nodes and wire START -> classify\ng.add_node('tech', tech)\ng.add_node('general', general)\ng.add_edge(START, 'classify')\n# Branch dynamically from classify using add_conditional_edges\ng.add_conditional_edges('classify', route)   # router returns node name\ng.add_edge('billing', END)\ng.add_edge('tech', END)\n# Connect general handler to END and compile graph\ng.add_edge('general', END)\n\n# Test billing, tech, and general tickets through compiled router\napp = g.compile()\nfor t in ['I want a refund for order 881', 'App crashes on startup', 'Do you ship to Canada?']:\n    out = app.invoke({'ticket': t, 'category': '', 'answer': ''})\n    print(f\"{t!r:42} -> {out['category']:8} | {out['answer']}\")",
          "lang": "python",
          "label": "triage.py — one classifier, three handlers",
          "out": "'I want a refund for order 881'            -> billing  | refunds team: 7-day policy, auto-approved under $50\n'App crashes on startup'                   -> tech     | tech queue: attach logs, expect SLA 4h\n'Do you ship to Canada?'                   -> general  | general inbox: reply within 24h"
        },
        {
          "p": "One graph, three behaviours, selected per input at runtime. The router returned the <i>name</i> of the node as a string — that is the whole mechanism. Notice each handler edge goes to <code>END</code>: branches that finish independently keep the graph honest (no accidental fall-through to another branch's handler)."
        },
        {
          "fig": {
            "t": "Triage graph with a conditional edge",
            "cap": "classify writes category to state; the conditional edge reads it and picks exactly one handler. Each handler terminates at END.",
            "svg": "<svg viewBox=\"0 0 780 250\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arc\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#f59e0b\"/></marker></defs><rect x=\"30\" y=\"95\" width=\"130\" height=\"50\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"95\" y=\"125\" fill=\"#b7f2cd\" font-size=\"14\" text-anchor=\"middle\">classify</text><rect x=\"330\" y=\"25\" width=\"130\" height=\"44\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"395\" y=\"52\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">billing</text><rect x=\"330\" y=\"98\" width=\"130\" height=\"44\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"395\" y=\"125\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">tech</text><rect x=\"330\" y=\"172\" width=\"130\" height=\"44\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"395\" y=\"199\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">general</text><rect x=\"600\" y=\"98\" width=\"80\" height=\"44\" rx=\"9\" fill=\"#12161f\" stroke=\"#39435a\"/><text x=\"640\" y=\"125\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">END</text><circle cx=\"240\" cy=\"120\" r=\"14\" fill=\"#f59e0b\" fill-opacity=\"0.15\" stroke=\"#f59e0b\"/><text x=\"240\" y=\"125\" fill=\"#fbbf24\" font-size=\"13\" text-anchor=\"middle\">?</text><line x1=\"160\" y1=\"120\" x2=\"224\" y2=\"120\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"254\" y1=\"110\" x2=\"328\" y2=\"52\" stroke=\"#f59e0b\" stroke-width=\"2\" marker-end=\"url(#arc)\"/><line x1=\"254\" y1=\"120\" x2=\"328\" y2=\"120\" stroke=\"#f59e0b\" stroke-width=\"2\" marker-end=\"url(#arc)\"/><line x1=\"254\" y1=\"130\" x2=\"328\" y2=\"190\" stroke=\"#f59e0b\" stroke-width=\"2\" marker-end=\"url(#arc)\"/><line x1=\"460\" y1=\"47\" x2=\"620\" y2=\"102\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"460\" y1=\"120\" x2=\"598\" y2=\"120\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"460\" y1=\"194\" x2=\"620\" y2=\"138\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><text x=\"240\" y=\"155\" fill=\"#fbbf24\" font-size=\"11.5\" text-anchor=\"middle\">router reads</text><text x=\"240\" y=\"169\" fill=\"#fbbf24\" font-size=\"11.5\" text-anchor=\"middle\">state['category']</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Two router forms: mapping and free-string"
        },
        {
          "p": "<code>add_conditional_edges</code> takes an optional third argument — a <b>mapping</b> from router return values to node names. Two benefits: the mapping is self-documenting (reviewers see the branch table in one line), and unknown router outputs fail fast instead of silently matching a node name that happens to exist. The free-string form is terser but couples your router's return values to node names invisibly:"
        },
        {
          "code": "# Import StateGraph and TypedDict to demonstrate explicit branch mapping\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define State holding numeric score and final verdict string\nclass State(TypedDict):\n    score: int\n    verdict: str\n\n# Map numeric score thresholds to branch keys ('pass', 'retry', 'fail')\ndef grade(s):\n    if s['score'] >= 80: return 'pass'\n    if s['score'] >= 50: return 'retry'\n    return 'fail'\n\n# Define dedicated handler nodes for each routing branch\ndef do_pass(s):  return {'verdict': 'ship it'}\ndef do_retry(s): return {'verdict': 'one more attempt allowed'}\ndef do_fail(s):  return {'verdict': 'rejected'}\n\n# Register nodes and map router return keys explicitly to node names\ng = StateGraph(State)\ng.add_node('pass', do_pass); g.add_node('retry', do_retry); g.add_node('fail', do_fail)\ng.add_conditional_edges(\n    # Provide explicit branch table mapping grade() outputs to target nodes\n    START, grade,\n    {'pass': 'pass', 'retry': 'retry', 'fail': 'fail'}   # explicit branch table\n)\n# Terminate all three branch nodes at END\nfor n in ('pass', 'retry', 'fail'):\n    g.add_edge(n, END)\n\n# Run sample scores (91, 64, 12) through compiled conditional graph\napp = g.compile()\nfor sc in (91, 64, 12):\n    out = app.invoke({'score': sc, 'verdict': ''})\n    print(f\"score={sc:3} -> {out['verdict']}\")",
          "lang": "python",
          "label": "router_mapping.py — explicit branch table",
          "out": "score= 91 -> ship it\nscore= 64 -> one more attempt allowed\nscore= 12 -> rejected"
        },
        {
          "h": "Loops: the router is your while-condition"
        },
        {
          "p": "A conditional edge back to an earlier node creates a cycle — the agent loop. The discipline: the loop condition lives IN THE STATE (a counter or a done flag) and the router checks it, so the cycle is bounded and inspectable. Here is a retry-until-valid loop that gives up after 3 attempts:"
        },
        {
          "code": "# Import StateGraph and TypedDict to build a bounded retry loop\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define State tracking draft text, retry count, and loop status\nclass State(TypedDict):\n    draft: str\n    attempts: int\n    status: str\n\n# Increment attempt counter and simulate draft succeeding on attempt 3\ndef generate(s):\n    n = s['attempts'] + 1\n    # fake generator: gets it right on attempt 3\n    # Return valid draft once attempts >= 3; otherwise emit INVALID stub\n    draft = 'VALID: order confirmed' if n >= 3 else f'INVALID attempt {n}'\n    return {'draft': draft, 'attempts': n, 'status': 'generated'}\n\n# Validate whether generated draft passes the 'VALID' prefix check\ndef check(s):\n    ok = s['draft'].startswith('VALID')\n    return {'status': 'done' if ok else 'retrying'}\n\n# Exit loop on success or max_attempts >= 3; otherwise loop back to generate\ndef route(s):\n    if s['status'] == 'done':      return 'approved'\n    if s['attempts'] >= 3:         return 'give_up'   # THE safety net\n    return 'generate'                                 # loop back\n\n# Register generator, checker, approved, and escalation nodes\ng = StateGraph(State)\ng.add_node('generate', generate)\ng.add_node('check', check)\n# Add terminal approved and give_up escalation handlers\ng.add_node('approved', lambda s: {'status': 'approved'})\ng.add_node('give_up', lambda s: {'status': 'escalated to human'})\ng.add_edge(START, 'generate')\n# Wire generate -> check and conditional loop/exit edges\ng.add_edge('generate', 'check')\ng.add_conditional_edges('check', route)\ng.add_edge('approved', END)\n# Terminate give_up at END and invoke bounded retry graph\ng.add_edge('give_up', END)\n\nout = g.compile().invoke({'draft': '', 'attempts': 0, 'status': ''})\nprint(out)",
          "lang": "python",
          "label": "bounded_loop.py — cycle with a visible exit condition",
          "out": "{'draft': 'VALID: order confirmed', 'attempts': 3, 'status': 'approved'}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Command(goto): when the node owns the routing"
        },
        {
          "p": "Sometimes the decision and the update belong together — a validator that both patches state and reroutes. Instead of splitting across a node + router, the node returns a <code>Command</code>: what to update AND where to go next. This keeps related logic in one place (and is the only way to navigate into a <i>named subgraph node</i> dynamically):"
        },
        {
          "code": "# Import Command to combine state updates and dynamic routing in one return\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.types import Command\nfrom typing import TypedDict\n\n# Define State tracking numeric value x and chosen execution path\nclass State(TypedDict):\n    x: int\n    via: str\n\n# Validate x: negative values jump to repair with auto-fixed update\ndef validate(s):\n    if s['x'] < 0:\n        # fix the value AND jump straight to the repair node\n        # Use Command(goto=..., update=...) to route and mutate state atomically\n        return Command(goto='repair', update={'x': 0, 'via': 'auto-fixed'})\n    return Command(goto='process', update={'via': 'clean'})\n\n# Define repair and process nodes for repaired vs clean inputs\ndef repair(s):\n    return {'x': s['x'] + 10}\n\n# Multiply state value by 3 in main process node\ndef process(s):\n    return {'x': s['x'] * 3}\n\n# Build graph without conditional edges since validate returns Command\ng = StateGraph(State)\ng.add_node('validate', validate)\ng.add_node('repair', repair)\n# Register process node and wire START -> validate and repair -> process\ng.add_node('process', process)\ng.add_edge(START, 'validate')\ng.add_edge('repair', 'process')\n# Terminate process at END and compile graph\ng.add_edge('process', END)\n\n# Test both positive (clean) and negative (repaired) paths\napp = g.compile()\nprint(app.invoke({'x': 5,  'via': ''}))   # clean path\nprint(app.invoke({'x': -7, 'via': ''}))   # repair path",
          "lang": "python",
          "label": "command_goto.py — update + route in one return",
          "out": "{'x': 15, 'via': 'clean'}\n{'x': 30, 'via': 'auto-fixed'}"
        },
        {
          "p": "Validate jumped straight past the normal edge order: negative input never visited <code>process</code> via the plain path — <code>goto</code> rerouted mid-flight, and the update landed before the target node ran. Use routers (declarative, visible in the graph) for structure, and <code>Command</code> (imperative, local) for decisions that are inseparable from a specific node's logic. A graph full of goto-Commands is unreadable; one or two at genuine decision points is idiomatic."
        },
        {
          "note": {
            "t": "warn",
            "title": "Routers must be cheap and pure",
            "text": "The router runs between super-steps on every pass — an LLM call inside a router hides an expensive, flaky step in your control flow. If routing needs intelligence, make it a NODE that writes a decision key (classifier with structured output), then keep the router a dumb dict lookup on that key. You get logging, retries, and checkpointing on the LLM call for free."
          }
        },
        {
          "kgrid": [
            {
              "i": "🔀",
              "t": "Router = function of state",
              "d": "add_conditional_edges(node, router) — the router returns node names. Pure, cheap, inspectable."
            },
            {
              "i": "📋",
              "t": "Mapping = branch table",
              "d": "The third argument documents branches and fails fast on unknown outputs. Prefer it in production."
            },
            {
              "i": "🔄",
              "t": "Cycles with a state-bound exit",
              "d": "Loop-back edges are the agent loop; keep the bound (attempts, budget) IN state where reviewers can see it."
            },
            {
              "i": "🎯",
              "t": "Command(goto) for local decisions",
              "d": "Update + reroute in one return. Use sparingly — routers keep the structure visible."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Where should the intelligence live: in the router function, or in a classifier node before it?",
              "a": "In a node, almost always. A router runs between super-steps: whatever it does is invisible to tracing, has no retries, no checkpoint, and no unit seam — and an LLM call inside it makes your control flow slow, flaky, and expensive. The idiomatic split: a classifier node writes category (or confidence) into state (structured output, retry policy, LangSmith trace), then the router is a dumb lookup — return s[\"category\"] or a mapping dict. You get the intelligence where it is observable and the routing where it is readable. The only logic that belongs in a router is comparing/deriving from state that already exists."
            },
            {
              "q": "How do you guarantee an agent loop-back edge cannot run forever?",
              "a": "Put the bound in state and make the router enforce it: a counter (attempts, tool_calls) or budget (tokens, dollars) that increments every iteration, and the router checks the bound BEFORE it can return the loop-back target — bound exceeded routes to a give_up/escalate node instead. Three details make this robust: increment the counter in the loop body node (not the router), check the bound as the FIRST condition (so it fires even if the model keeps asking), and route the exhaustion case to a distinct node that writes a distinct state (escalated=true) so monitoring can tell \"finished\" from \"gave up\". Also consider a hard timeout at the app level as the final backstop — state bounds for logic, wall-clock for emergencies."
            },
            {
              "q": "add_conditional_edges with a mapping vs without — when does the difference actually bite?",
              "a": "The mapping form fails fast: if the router returns a value with no entry, LangGraph raises immediately with a clear message. Without a mapping, the returned string is matched directly against node names — typos surface as \"Node not found\" at runtime (still an error, but only when that branch executes, possibly in production on the rare input). The mapping also decouples router vocabulary from node names — your router can return semantic labels (pass/retry/fail) while nodes are named do_pass/attempt_2/reject, which keeps refactors from breaking routers. Bite scenario: a router returning LLM-derived labels (\"Pass\", \"PASS\", \" pass\") — with a mapping you normalize once in the mapping keys; without, you chase case-sensitive node-name mismatches."
            },
            {
              "q": "What does Command(goto) do that a conditional edge cannot?",
              "a": "It lets a node pair its state update with the routing decision atomically and target a node dynamically — no router function sees the intermediate state. Practical uses: a validator that patches the value and jumps to repair in one step (no second node needed to notice the patched flag); navigating INTO a subgraph's internal nodes dynamically (routers only see the current graph level); and interrupt/resume flows where the resume payload decides the next node. Trade-off: goto is imperative and invisible in the static graph diagram — reviewers must read the node to know it can route. Convention: structure (always-possible branches) in conditional edges, local tactical decisions (validate-and-jump, resume-where-needed) in Command."
            },
            {
              "q": "Design check: a triage graph routes urgent tickets to a handler that loops up to 5 attempts, then escalates. Where do the number 5 and the escalation live?",
              "a": "Both in state, never as bare literals in the router. attempts is a state key incremented by the loop body each pass — it makes the count visible in checkpoints (you can see a live ticket at attempt 3) and replayable after crashes. max_attempts belongs in config: either a constant in the schema documentation, or better, passed via the config/configurable dict at invoke time so ops can tune it without a deploy. The escalation TARGET is a node (escalate_to_human) whose result state marks escalated=true — monitoring queries that flag instead of coding thresholds into alerts. The router then reads all three: if attempts >= max_attempts → escalate; elif status done → approved; else loop. Numbers in code rot; numbers in state/config get tuned."
            }
          ]
        },
        {
          "hw": [
            "Extend triage.py with a fourth category \"urgent\" (keywords: asap, outage, down) that routes to a page_oncall node, and print the routing table you added. Test with a ticket containing \"production is down\".",
            "Build a bounded polishing loop: a critic node that keeps returning \"too short\" until the draft exceeds 40 characters (generator adds a sentence each pass), with a hard cap of 4 attempts that routes to accept_anyway. Print attempts and final draft.",
            "Refactor the mapping-form router so router labels are semantic (\"pass\"/\"retry\"/\"fail\") while node names are implementation names — then rename a node and confirm the graph still runs because the router vocabulary never changed."
          ]
        }
      ],
      "check": [
        "A router emits an unexpected label. What prevents an uncontrolled loop?",
        "A defined fallback and step limit",
        "Retrying the same route forever",
        "Constrain valid routes, record the unexpected state and terminate or escalate within a budget.",
        1
      ],
      "quiz": [
        "Conditional Routing",
        [
          "A multi-agent graph coordinates specialized workers through shared state and defined handoffs.",
          "Conditional routing chooses the next step from an explicit decision over state.",
          "Production workflow design adds limits, recovery, tracing and controlled side effects."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "40": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "41": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "45": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "46": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "48": "Call g.add_conditional_edges and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "49": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "50": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "52": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "55": "Evaluate the arguments to g.compile and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "56": "Bind t to each item of ['I want a refund for order 881', 'App crashes on startup', 'Do…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Evaluate the arguments to s['ticket'].lower and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "13": "Enter this branch only if 'refund' in t or 'invoice' in t is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Return {'category': c} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "25": "Return {'answer': 'refunds team: 7-day policy, auto-approved under $50… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "29": "Return {'answer': 'tech queue: attach logs, expect SLA 4h'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "33": "Return {'answer': 'general inbox: reply within 24h'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Return s['category'] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "57": "Evaluate the arguments to app.invoke and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "58": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Evaluate 'billing' before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Enter this branch only if 'error' in t or 'crash' in t is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "17": "Evaluate 'tech' before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate 'general' before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Multi-Agent Graphs",
      "definition": "A multi-agent graph coordinates specialized workers through shared state and defined handoffs.",
      "mins": 19,
      "tags": [
        "supervisor",
        "multi-agent",
        "Send API",
        "map-reduce",
        "specialists"
      ],
      "blocks": [
        {
          "p": "One agent with ten tools degrades: the system prompt bloats, tool-choice accuracy drops, and every mistake shares one context window. The production answer is <b>specialists</b> — small agents that each own one job, one prompt, a few tools — and a <b>supervisor</b> that routes work between them. In LangGraph this is not a framework feature you enable; it is nodes, conditional edges, and shared state applied at a higher level of abstraction, which is exactly why it stays debuggable. This topic builds the three patterns you will actually ship: supervisor-with-workers, map-reduce fan-out, and the wiring mistakes to avoid."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The supervisor pattern, end to end"
        },
        {
          "p": "A supervisor node looks at the state and picks the next specialist; specialists do focused work and write results back; a loop-back edge lets the supervisor call multiple specialists in sequence; a done-flag ends the run. Here is a complete, runnable mini-system — research → draft → review — with deterministic stand-ins for the LLM calls (swap in a chat model per node and the wiring is unchanged):"
        },
        {
          "code": "# Import StateGraph, Annotated, and operator.add for supervisor multi-agent graph\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import Annotated, TypedDict\nimport operator\n\n# Define shared State with additive facts list and supervisor step cursor\nclass State(TypedDict):\n    task: str\n    facts: Annotated[list, operator.add]   # researcher appends\n    # Track generated draft, review verdict, step counter, and completion flag\n    draft: str\n    review: str\n    step: int                              # supervisor's cursor\n    done: bool\n\n# Provide local lookup facts for LangGraph and LangChain topics\nKNOWLEDGE = {\n    'langgraph': 'LangGraph 1.0 GA Oct 2025, state machines for agents',\n    'langchain': 'LangChain 1.x agent framework built on LangGraph',\n}\n\n# Advance supervisor cursor each time control returns from a worker\ndef supervisor(s):\n    return {'step': s['step'] + 1}          # advance the cursor EVERY visit\n\n# Route sequentially to research -> write -> review -> finish by step\ndef route(s):\n    # cursor already advanced: step 1 -> first specialist, 4 -> finish\n    return ['research', 'write', 'review', 'finish'][min(s['step'] - 1, 3)]\n\n# Research worker: append matching topic fact to shared facts list\ndef research(s):\n    key = 'langgraph' if 'graph' in s['task'].lower() else 'langchain'\n    return {'facts': [KNOWLEDGE[key]]}\n\n# Writer worker: assemble draft report from accumulated facts\ndef write(s):\n    return {'draft': f\"Report on {s['task']}: \" + '; '.join(s['facts'])}\n\n# Reviewer worker: verify draft length and presence of supporting facts\ndef review(s):\n    ok = len(s['draft']) > 40 and s['facts']\n    return {'review': 'approved' if ok else 'needs more research'}\n\n# Finish node: mark multi-agent workflow complete\ndef finish(s):\n    return {'done': True}\n\n# Register supervisor, three specialist workers, and finish node\ng = StateGraph(State)\ng.add_node('supervisor', supervisor)\ng.add_node('research', research)\n# Add write, review, and finish nodes to graph\ng.add_node('write', write)\ng.add_node('review', review)\ng.add_node('finish', finish)\n\n# Connect START -> supervisor and route conditionally to specialists\ng.add_edge(START, 'supervisor')\ng.add_conditional_edges('supervisor', route)\n# Return control from every worker back to supervisor for next step\nfor w in ('research', 'write', 'review'):\n    g.add_edge(w, 'supervisor')            # workers report back, supervisor routes again\ng.add_edge('finish', END)\n\n# Invoke supervisor graph and print accumulated facts, draft, and review\nout = g.compile().invoke({'task': 'Summarize LangGraph for the team',\n                          'facts': [], 'draft': '', 'review': '',\n                          'step': 0, 'done': False})\n# Display final supervisor outputs\nprint('facts  :', out['facts'])\nprint('draft  :', out['draft'])\nprint('review :', out['review'])\nprint('done   :', out['done'])",
          "lang": "python",
          "label": "supervisor.py — cursor-driven specialist routing",
          "out": "facts  : ['LangGraph 1.0 GA Oct 2025, state machines for agents']\ndraft  : Report on Summarize LangGraph for the team: LangGraph 1.0 GA Oct 2025, state machines for agents\nreview : approved\ndone   : True"
        },
        {
          "fig": {
            "t": "Supervisor architecture",
            "cap": "Workers never talk to each other directly — they report to state, and the supervisor routes the next step. Bounded by the step cursor, not by model goodwill.",
            "svg": "<svg viewBox=\"0 0 780 240\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><rect x=\"300\" y=\"25\" width=\"150\" height=\"48\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"375\" y=\"54\" fill=\"#b7f2cd\" font-size=\"14\" text-anchor=\"middle\">supervisor</text><rect x=\"60\" y=\"130\" width=\"130\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"125\" y=\"158\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">research</text><rect x=\"260\" y=\"130\" width=\"130\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"325\" y=\"158\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">write</text><rect x=\"460\" y=\"130\" width=\"130\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"525\" y=\"158\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">review</text><rect x=\"660\" y=\"130\" width=\"80\" height=\"46\" rx=\"9\" fill=\"#12161f\" stroke=\"#39435a\"/><text x=\"700\" y=\"158\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">finish</text><line x1=\"345\" y1=\"73\" x2=\"140\" y2=\"128\" stroke=\"#4ade80\" stroke-width=\"2\" marker-end=\"url(#arg)\"/><line x1=\"375\" y1=\"73\" x2=\"325\" y2=\"128\" stroke=\"#4ade80\" stroke-width=\"2\" marker-end=\"url(#arg)\"/><line x1=\"405\" y1=\"73\" x2=\"510\" y2=\"128\" stroke=\"#4ade80\" stroke-width=\"2\" marker-end=\"url(#arg)\"/><line x1=\"432\" y1=\"73\" x2=\"680\" y2=\"128\" stroke=\"#4ade80\" stroke-width=\"2\" marker-end=\"url(#arg)\"/><line x1=\"125\" y1=\"128\" x2=\"330\" y2=\"75\" stroke=\"#8b95a8\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar)\"/><line x1=\"325\" y1=\"128\" x2=\"368\" y2=\"75\" stroke=\"#8b95a8\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar)\"/><line x1=\"525\" y1=\"128\" x2=\"405\" y2=\"75\" stroke=\"#8b95a8\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar)\"/><text x=\"190\" y=\"105\" fill=\"#4ade80\" font-size=\"11.5\" text-anchor=\"middle\">dispatch</text><text x=\"470\" y=\"105\" fill=\"#77839a\" font-size=\"11.5\" text-anchor=\"middle\">report to state</text><text x=\"375\" y=\"215\" fill=\"#77839a\" font-size=\"12\" text-anchor=\"middle\">step cursor in state bounds the cycle — supervisor cannot loop forever</text></svg>"
          }
        },
        {
          "p": "Three design choices make this production-shaped rather than tutorial-shaped. <b>The cursor lives in state</b> (<code>step</code>, incremented on every supervisor visit) — after a crash mid-pipeline, a checkpoint tells you exactly which specialist completed. <b>Workers share nothing directly</b> — research writes facts, write reads facts; the state schema is the only interface, so you can replace any specialist without touching the others. <b>The cycle is bounded</b> — the supervisor's route table is finite, so there is no way to loop forever (contrast with LLM-supervisors that 'decide' the next worker: still bound them with a max_hops key)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Map-reduce: Send fans out dynamic parallel workers"
        },
        {
          "p": "The supervisor handles sequential specialists. For <b>many parallel subtasks</b> — summarise each of 50 documents, classify each of 200 tickets — the <code>Send</code> API fans out one worker instance <i>per item</i>, all running in the same super-step, with a reducer collecting results. The number of workers is decided at runtime from the state, which static parallel edges cannot do:"
        },
        {
          "code": "# Import Send for dynamic map-reduce fan-out over runtime state lists\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.types import Send\nfrom typing import Annotated, TypedDict\nimport operator\n\n# Define State containing input docs, additive summaries, and final digest\nclass State(TypedDict):\n    docs: list\n    summaries: Annotated[list, operator.add]\n    digest: str\n\n# Emit one Send('map_worker', ...) task per document in runtime state\ndef fan_out(s):\n    # one Send per doc: each becomes an independent 'map_worker' run\n    return [Send('map_worker', {'doc': d}) for d in s['docs']]\n\n# Map worker: summarize a single document and emit list for reducer merge\ndef map_worker(s):\n    words = s['doc'].split()\n    return {'summaries': [f\"{words[0]}... ({len(words)} words)\"]}\n\n# Reduce node: aggregate all worker summaries into a single digest\ndef reduce(s):\n    # NOTE: never return s['summaries'] back into a summed key --\n    # the reducer would append the whole list onto itself.\n    return {'digest': f\"{len(s['summaries'])} summaries merged\"}\n\n# Register map_worker and reduce nodes and wire conditional fan-out\ng = StateGraph(State)\ng.add_node('map_worker', map_worker)\ng.add_node('reduce', reduce)\n# Fan out from START via fan_out, then converge map_worker -> reduce -> END\ng.add_conditional_edges(START, fan_out, ['map_worker'])\ng.add_edge('map_worker', 'reduce')\ng.add_edge('reduce', END)\n\n# Invoke map-reduce graph with four documents and inspect merged summaries\nout = g.compile().invoke({\n    'docs': ['RAG pipelines retrieve facts', 'Agents call tools in loops',\n             'Embeddings map text to vectors', 'Guardrails filter outputs'],\n    # Initialize empty summaries/digest and print sorted worker outputs\n    'summaries': [], 'digest': '',\n})\nprint('workers ran:', len(out['summaries']))\n# Print each worker summary and final merged digest\nfor s_ in sorted(out['summaries']):\n    print(' -', s_)\nprint('digest:', out['digest'])",
          "lang": "python",
          "label": "send_fanout.py — N parallel workers from runtime state",
          "out": "workers ran: 4\n - Agents... (5 words)\n - Embeddings... (5 words)\n - Guardrails... (3 words)\n - RAG... (4 words)\ndigest: 4 summaries merged"
        },
        {
          "p": "Read the mechanism: <code>fan_out</code> ran once and returned four <code>Send('map_worker', {...})</code> instructions; LangGraph spawned four parallel <code>map_worker</code> instances, each with its <i>own private input</i> (<code>doc</code>); all four wrote into <code>summaries</code> through the <code>operator.add</code> reducer (which is why parallel writes merged instead of crashing); and <code>reduce</code> executed once after the barrier (writing its own <code>digest</code> key — a reduce node must never feed a summed key back into itself, or the reducer appends the list onto itself). Swap <code>map_worker</code>'s body for an LLM call and this is the standard large-corpus summarisation architecture."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choosing the topology — and the failure modes"
        },
        {
          "p": "Three topologies cover the space. <b>Supervisor</b>: a hub routes among specialists — most controllable, easiest to debug, single point of congestion; use when the flow has a natural orchestrator. <b>Network</b>: any agent can hand off to any other (agent-to-agent <code>Command(goto)</code>) — flexible, but the conversation paths explode combinatorially and debugging means reading traces; reserve for genuinely peer-to-peer flows like writer-critic iteration. <b>Hierarchical</b>: supervisors of supervisors — a research-team supervisor under a top-level planner; this is how you scale past ~5 specialists before the top-level prompt drowns. Two failure modes to engineer against from day one. <b>Whispering chains:</b> agent A writes to B, B to C, and the original user intent decays at each hop — mitigate by carrying an immutable <code>original_task</code> key that every prompt includes verbatim. <b>Parallel clobbering:</b> two specialists edit the same draft key — mitigate with per-writer keys (<code>draft_a</code>, <code>draft_b</code>) plus a merge node, or a voting reducer like the one you built in the last topic. And keep <b>one shared scratchpad only if semantics are append-only</b> — mutable shared scratchpads are the multi-agent equivalent of a global variable everyone writes and nobody owns."
        },
        {
          "table": {
            "head": [
              "Topology",
              "Routing",
              "Strength",
              "Watch out for"
            ],
            "rows": [
              [
                "Supervisor",
                "Hub decides next worker",
                "Predictable, debuggable, bounded",
                "Hub prompt bloat; serialization point"
              ],
              [
                "Network (hand-offs)",
                "Agents route peer-to-peer",
                "Flexible iteration (writer↔critic)",
                "Path explosion; hard to bound"
              ],
              [
                "Hierarchical",
                "Supervisors compose",
                "Scales past 5-6 specialists",
                "Latency; state mapping between layers"
              ],
              [
                "Map-reduce (Send)",
                "Runtime fan-out per item",
                "Massive parallel throughput",
                "Reducer cost; per-item failure handling"
              ]
            ],
            "cap": "Most production systems: a supervisor at top, Send-style fan-out inside one or two nodes, hierarchy only when it hurts."
          }
        },
        {
          "note": {
            "t": "warn",
            "title": "An LLM supervisor still needs hard bounds",
            "text": "When the supervisor itself is an LLM deciding the next worker, wrap the decision in the same discipline as any agent loop: max_hops in state, checked by the router before any dispatch, and a finish path that is always available. LLM routers drift; state counters do not."
          }
        },
        {
          "kgrid": [
            {
              "i": "🏢",
              "t": "Specialists beat generalists",
              "d": "Small agents with narrow prompts and few tools outperform one mega-agent — and each is testable alone."
            },
            {
              "i": "🧵",
              "t": "Cursor in state, not in the model",
              "d": "Pipeline position is a state key: checkpointable, resumable, auditable. LLM decisions get bounded by it."
            },
            {
              "i": "📤",
              "t": "Send = runtime fan-out",
              "d": "Send('worker', private_input) spawns N parallel instances — with a reducer collecting results safely."
            },
            {
              "i": "🚫",
              "t": "Workers never share mutable keys",
              "d": "Distinct keys per writer, or reducers. Mutable shared scratchpads are multi-agent globals."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why give each specialist its own node and prompt instead of one agent with all tools?",
              "a": "Three compounding reasons. Tool-choice accuracy: an LLM choosing among 3 relevant tools beats one choosing among 30 — irrelevant options are distractors, and misfires compound across steps. Context hygiene: each specialist sees only what its job needs, so the research specialist is not re-reading the review rubric and vice versa — shorter prompts, cheaper calls, less attention dilution. Ownership and testing: a specialist is a node with a typed input/output slice of state, so you can unit-test it against fake states, swap its model, or replay its checkpoints without touching the rest. The one-agent-with-all-tools design fails slowly and invisibly (prompt bloat, drift), while specialists fail loudly and locally."
            },
            {
              "q": "How does the Send API differ from static parallel edges (two START edges)?",
              "a": "Static parallel edges are compiled into the graph: fixed targets, fixed count, known at build time. Send is a runtime instruction: a conditional-edge function RETURNS a list of Send(worker, private_input) objects, so the number of worker instances — and each one's input — is computed from the state at execution time. Four documents today, four hundred tomorrow, same graph. The other half of the contract: because N instances run concurrently, their shared writes MUST go through a reducer (operator.add on the results key), which is exactly the state-reducer discipline from langgraph:2. Static edges for known parallelism; Send for data-dependent fan-out."
            },
            {
              "q": "In the supervisor demo, why does the cursor (step) live in state rather than a Python variable in the supervisor function?",
              "a": "Because state is the only thing that survives between super-steps — and between crashes. A local variable resets every time the supervisor node runs; a state key persists into every checkpoint, which gives you for free: resumability (crash after review → resume at step 2, not from scratch), observability (any trace shows the cursor; you can see a stalled run stuck at 1), auditability (the state history proves which specialist ran when), and time travel (fork the run from step 1 with a different specialist). It also enforces the discipline that the graph's progress is data, not control-flow hidden in Python — which is what makes the same supervisor rerunnable and inspectable."
            },
            {
              "q": "What is \"whispering chain\" degradation in multi-agent systems and how do you prevent it?",
              "a": "Each agent summarises what it received before passing work to the next — and each summary drops nuance (\"budget ~40k\" becomes \"limited budget\" becomes \"budget constraints\") so by agent C the original constraint is gone and the output violates requirements nobody wrote down anymore. Prevention is architectural: carry an immutable original_task (and any hard constraints) in state keys that every agent's prompt includes verbatim — never re-summarised by intermediaries; have each worker echo the constraint in its output so the chain re-anchors it; and prefer supervisor topologies where the orchestrator holds the original task and dispatches with full context each time, rather than pure peer-to-peer relays. Test for it deliberately: give a constraint that only the first agent sees and assert it appears in the final output."
            },
            {
              "q": "When is a hierarchical (supervisor-of-supervisors) topology actually justified?",
              "a": "When specialist count makes the top-level routing prompt unusable — past roughly 5-6 specialists, one supervisor's prompt carries too many worker descriptions and its routing accuracy decays; grouping workers into teams (research-team supervisor, ops-team supervisor) restores per-decision focus at the cost of an extra hop. It is also justified organisationally: different teams own different subgraphs, and the hierarchy maps to ownership boundaries — the top supervisor knows teams, not workers. Costs you accept for that: extra latency (an extra LLM hop per dispatch), state mapping between layers (subgraph state schemas must translate), and harder global observability (you read two traces instead of one). Justification test: if a flat supervisor's routing is measurably degrading or team boundaries exist, go hierarchical; if neither, stay flat."
            }
          ]
        },
        {
          "hw": [
            "Add a \"critic\" specialist to supervisor.py that can send the flow BACK to write (return needs_more_research and have the supervisor route to write once more) — keep it bounded with a revisions counter in state. Print the final state showing revisions.",
            "Build a Send-based map-reduce over 6 product reviews: each worker counts positive/negative sentiment keywords, the reducer merges counts via a custom reducer (summing dicts), and a reduce node writes verdict. Run it and print per-review counts.",
            "Convert supervisor.py so research and write run in parallel (Send both, or static parallel edges with distinct keys) and only review waits. Confirm output equivalence and note the speedup in a comment."
          ]
        }
      ],
      "check": [
        "Two specialists disagree about a result. What should decide the final output?",
        "A stated evidence or verification rule",
        "Always the last speaker",
        "A coordinator needs a conflict policy. Independent checks matter when agents share the same underlying biases.",
        0
      ],
      "quiz": [
        "Multi-Agent Graphs",
        [
          "A multi-agent graph coordinates specialized workers through shared state and defined handoffs.",
          "State holds shared values and a reducer defines how updates to a field combine.",
          "LangGraph represents stateful workflows as nodes connected by transitions."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 16,
        "guide": {
          "16": "Evaluate {'langgraph': 'LangGraph 1.0 GA Oct 2025, state machines for ag… before assigning KNOWLEDGE. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "49": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "50": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "51": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "53": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "54": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "55": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "58": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "59": "Call g.add_conditional_edges and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "61": "Bind w to each item of ('research', 'write', 'review'). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "63": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "66": "Evaluate the arguments to g.compile().invoke and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "70": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "71": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "72": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "73": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Return {'step': s['step'] + 1} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Return ['research', 'write', 'review', 'finish'][min(s['step'] - 1, 3)] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "32": "Evaluate 'langgraph' if 'graph' in s['task'].lower() else 'langchain' before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "33": "Return {'facts': [KNOWLEDGE[key]]} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Return {'draft': f'Report on {s['task']}: ' + '; '.join(s['facts'])} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "41": "Evaluate len(s['draft']) > 40 and s['facts'] before assigning ok. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "42": "Return {'review': 'approved' if ok else 'needs more research'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "46": "Return {'done': True} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "62": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Human-in-the-Loop",
      "definition": "Human review suspends an operation until a person can inspect the proposed action and decide.",
      "mins": 17,
      "tags": [
        "interrupt()",
        "Command(resume)",
        "checkpointer",
        "approval flows",
        "HITL"
      ],
      "blocks": [
        {
          "p": "Some actions must not run unattended: sending money, deleting data, emailing a customer. LangGraph's <b>human-in-the-loop</b> mechanism is <code>interrupt()</code> — a node calls it, the graph <b>pauses and persists</b> at that exact point, the value you passed (the draft, the question, the proposed action) is returned to the caller, and later a <code>Command(resume=...)</code> continues the run as if nothing happened. It is a first-class control-flow primitive, not a polling hack: the pause is checkpointed, so the process can crash, deploy, or restart between the interrupt and the resume."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The approval gate"
        },
        {
          "p": "The canonical flow: an agent drafts something, a review node interrupts to ask a human, and the resume value decides the path. One prerequisite — a <b>checkpointer</b>, because resumability means the state must be persisted at the pause:"
        },
        {
          "code": "# Import InMemorySaver, interrupt, and Command for human-in-the-loop pause/resume\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom langgraph.types import interrupt, Command\nfrom typing import TypedDict\n\n# Define State storing draft text and human approval boolean\nclass State(TypedDict):\n    draft: str\n    ok: bool\n\n# Pause execution with interrupt() and surface draft payload to caller\ndef review(s):\n    # PAUSE here: value surfaces to the caller, run freezes\n    answer = interrupt({'draft': s['draft'], 'question': 'Approve this draft?'})\n    return {'ok': answer['approved']}    # runs AFTER resume\n\n# Build single-node review graph compiled with an in-memory checkpointer\ng = StateGraph(State)\ng.add_node('review', review)\ng.add_edge(START, 'review')\n# Wire review -> END and compile with InMemorySaver for thread persistence\ng.add_edge('review', END)\napp = g.compile(checkpointer=InMemorySaver())\n\n# Assign thread_id to bind paused checkpoint to this ticket\ncfg = {'configurable': {'thread_id': 'ticket-42'}}\n\n# --- first call: runs until the interrupt, then stops ---\n# Invoke until interrupt() pauses run and inspect surfaced payload\nr1 = app.invoke({'draft': 'Q3 refund: $480 to Acme', 'ok': False}, cfg)\nprint('paused with :', r1['__interrupt__'][0].value)\nprint('run stopped :', {k: r1[k] for k in ('draft', 'ok')})\n\n# --- human approves: resume the SAME thread ---\n# Resume paused thread with human approval via Command(resume=...)\nr2 = app.invoke(Command(resume={'approved': True}), cfg)\nprint('after resume:', r2)",
          "lang": "python",
          "label": "approval_gate.py — pause, persist, resume",
          "out": "paused with : {'draft': 'Q3 refund: $480 to Acme', 'question': 'Approve this draft?'}\nrun stopped : {'draft': 'Q3 refund: $480 to Acme', 'ok': False}\nafter resume: {'draft': 'Q3 refund: $480 to Acme', 'ok': True}"
        },
        {
          "p": "Follow the timeline. The first <code>invoke</code> ran the review node up to <code>interrupt()</code>, froze, and returned a result containing <code>__interrupt__</code> — the payload the node passed (the draft and the question) is what your UI renders as an approval card. Nothing after the interrupt executed: <code>ok</code> is still False. Hours later (or after a deploy — state is in the checkpointer), a second invoke with <code>Command(resume=...)</code> on the <b>same thread_id</b> re-entered the node at the interrupt, handed the human's answer back as the return value of <code>interrupt()</code>, and finished the node. The graph never re-ran what came before."
        },
        {
          "h": "Resuming with corrections, not just yes/no"
        },
        {
          "p": "The resume payload is arbitrary — approvals are the boring case. The more valuable pattern: the human <b>fixes the input</b> and the flow continues with better data. Here the interrupt asks for missing information mid-conversation:"
        },
        {
          "code": "# Import LangGraph state, memory checkpointer, and interrupt/Command types\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom langgraph.types import interrupt, Command\n# Import TypedDict and add_messages reducer for conversational state\nfrom typing import Annotated, TypedDict\nfrom langgraph.graph.message import add_messages\n\n# Define chat State using add_messages reducer\nclass State(TypedDict):\n    messages: Annotated[list, add_messages]\n\n# Pause inside collect_details to request missing delivery address from user\ndef collect_details(s):\n    # agent realised it needs info it does not have\n    user_reply = interrupt({'missing': 'delivery address',\n                            # Append resumed user reply as a new user message in state\n                            'asked': 'Where should the order ship?'})\n    return {'messages': [{'role': 'user', 'content': user_reply}]}\n\n# Read resumed delivery address from latest message and confirm order\ndef confirm(s):\n    addr = s['messages'][-1].content\n    return {'messages': [{'role': 'assistant',\n                          'content': f\"Order confirmed, shipping to: {addr}\"}]}\n\n# Build collect -> confirm graph compiled with InMemorySaver checkpointer\ng = StateGraph(State)\ng.add_node('collect', collect_details)\ng.add_node('confirm', confirm)\n# Connect START -> collect -> confirm -> END and compile with persistence\ng.add_edge(START, 'collect')\ng.add_edge('collect', 'confirm')\ng.add_edge('confirm', END)\napp = g.compile(checkpointer=InMemorySaver())\n\n# Start order thread and pause when agent asks for shipping address\ncfg = {'configurable': {'thread_id': 'order-7'}}\nr1 = app.invoke({'messages': [{'role': 'user', 'content': 'buy the gift card'}]}, cfg)\nprint('agent asks      :', r1['__interrupt__'][0].value['asked'])\n\n# Resume thread with address string and print full message history\nr2 = app.invoke(Command(resume='221B Baker Street, London'), cfg)\nfor m in r2['messages']:\n    print(f\"{m.type:9}: {m.content}\")",
          "lang": "python",
          "label": "interrupt_info.py — the resume payload is new input",
          "out": "agent asks      : Where should the order ship?\nhuman    : buy the gift card\nhuman    : 221B Baker Street, London\nai       : Order confirmed, shipping to: 221B Baker Street, London"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The full production loop"
        },
        {
          "p": "In a real service the pattern generalises to any async boundary. The graph runs until an interrupt; your API returns the <code>__interrupt__</code> payload to the client (Slack approval card, admin dashboard, email link); a webhook endpoint later calls <code>invoke(Command(resume=decision), same_thread_id)</code>. Four rules make it safe. <b>thread_id is the join key</b> — one thread per business object (ticket-42, order-7), and the resume must target exactly it. <b>Validate the resume value</b> — it comes from a human (or a script pretending to be one); a node that trusts it unvalidated reopens the hole the gate closed. <b>Interrupts are checkpoints</b> — with SqliteSaver/PostgresSaver the pause survives restarts; with InMemorySaver it dies with the process (dev only). <b>Timeout the gate</b> — a pending interrupt forever is a stuck business object; run a sweeper that resumes stale threads with a 'timed out, escalating' payload."
        },
        {
          "table": {
            "head": [
              "HITL pattern",
              "interrupt payload",
              "resume payload",
              "Typical use"
            ],
            "rows": [
              [
                "Approve/reject",
                "the proposed action",
                "{'approved': bool}",
                "Refunds, sends, deletes"
              ],
              [
                "Edit before run",
                "the draft",
                "{'draft': 'edited text'}",
                "Outbound emails, docs"
              ],
              [
                "Missing info",
                "{'missing': 'field'}",
                "the value as a string",
                "Forms, onboarding flows"
              ],
              [
                "Review & reroute",
                "draft + options",
                "{'choice': 'option_b'}",
                "Escalations, A/B judgment"
              ],
              [
                "Tool-call gate",
                "tool name + args",
                "{'approved': bool}",
                "High-risk tool execution"
              ]
            ],
            "cap": "Same primitive, five products. The payload schema is your UI contract — version it like an API."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Gate the tool, not the whole agent"
        },
        {
          "p": "Putting an interrupt on every agent step makes humans the bottleneck; putting it on none is how an agent emails your entire customer list. The surgical placement: gate <b>individual high-risk tool calls</b> and let everything else flow. In a custom agent, that means the tool-execution node checks a policy (<code>RISKY = {'send_email', 'refund'}</code>) and interrupts only when the proposed call is on the list — the resume approves it, edits the arguments, or rejects (looping back to the model with a 'user rejected: pick another approach' message, which is far more useful than a dead stop). This is exactly the shape of LangGraph's prebuilt <code>human_in_the_loop</code> tool-interrupt support in <code>create_react_agent</code> (1.x: pass <code>interrupt_on</code> tool policy) — but now you know what it does under the hood, because you have built the primitive yourself. One more practice from production: log the full audit tuple (thread_id, proposed action, resume value, resume timestamp, resume identity) — the gate is also your compliance artifact, and 'who approved what, when' is the question auditors ask first."
        },
        {
          "note": {
            "t": "info",
            "title": "Static breakpoints still exist",
            "text": "compile(interrupt_before=['node']) / interrupt_after pauses BEFORE or AFTER named nodes unconditionally — useful for debugging (freeze before the expensive LLM call, inspect state). But for product flows prefer interrupt(): the pause condition lives in your code, where policies belong."
          }
        },
        {
          "kgrid": [
            {
              "i": "⏸️",
              "t": "interrupt() freezes, checkpointed",
              "d": "The pause persists in the checkpointer — resume after a deploy or a crash on the same thread_id."
            },
            {
              "i": "📬",
              "t": "Resume payload is your UI contract",
              "d": "Approvals, edits, missing info — same primitive. Validate what comes back; it is human input."
            },
            {
              "i": "🗝️",
              "t": "thread_id joins the halves",
              "d": "One thread per business object. The sweeper resumes stale gates before they rot."
            },
            {
              "i": "🎯",
              "t": "Gate risky tools, not every step",
              "d": "Interrupt only on high-risk actions. Approvals on everything make humans the bottleneck."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does interrupt() require a checkpointer, mechanically?",
              "a": "Because the pause is implemented as state, not as a held connection. When a node calls interrupt(), the graph serialises its full state (including the interrupt value and the node position) into the checkpointer under the thread_id and unwinds the call stack — invoke() returns to your code. There is no suspended coroutine waiting in memory; the resume is a FRESH invoke that loads the checkpoint, sees a pending interrupt, injects the resume payload as the return value of interrupt(), and re-executes the node from its start (code before the interrupt in that node re-runs — keep it side-effect-free or idempotent). Without a checkpointer there is nowhere to persist the pause, so resume across calls (or across processes) is impossible. That design is why pauses survive deploys and crashes."
            },
            {
              "q": "The resume value comes from a human — so why does the node still need to validate it?",
              "a": "Because the resume path is also an API endpoint, and endpoints do not know they are talking to a human. A buggy UI, a script, a replayed request, or a compromised approver can send approved=true on a $500k refund — or other malformed JSON that breaks your node. The gate node should treat resume payloads exactly like user input: schema-validate (pydantic), re-check authorisation (is THIS user allowed to approve THIS amount?), and clamp (amount ≤ policy limit). Human-in-the-loop shifts trust one step; it does not remove the need for it. The gate is a control, not a courtesy."
            },
            {
              "q": "What happens to code BEFORE the interrupt() call inside the node when the graph resumes?",
              "a": "It re-runs. Resume re-executes the whole node from its beginning, with interrupt() returning the payload instead of raising. That is the sharpest edge in HITL: if the node did side effects before the interrupt (called an API, wrote a row, sent a notification), they happen AGAIN on resume. Design rule: nodes that interrupt must be pure until the interrupt — compute the proposal, interrupt, THEN act on the answer. If side effects before the pause are unavoidable, make them idempotent (idempotency key in state) and note it in the node docstring. Review HITL nodes like you review retry logic — anything that can run twice must tolerate it."
            },
            {
              "q": "Design a timeout policy for approval interrupts: what times out, what happens, and who is notified?",
              "a": "The gate key is (thread_id, interrupt_id) with a deadline derived from the action risk: low-risk edits 24h, financial approvals 2-4h, destructive actions 30-60min. A sweeper job (cron or the platform scheduler) queries the checkpointer for threads with pending interrupts past deadline and resumes them with a timeout sentinel — never silently approve: the timeout path routes to escalation (re-assign to a human backup, or a safe default like reject-with-reason). Notify on two events: reminder to the approver before deadline (60-70% elapsed), and the escalation notice after. Critically, the timeout decision is DATA (timeout=true in state) so the audit trail shows \"expired, escalated\" rather than a mysterious approval. Without this, your HITL backlog silently becomes a queue of dead tickets — the feature that was supposed to add safety becomes the leak."
            },
            {
              "q": "How would you test an interrupt-based flow end to end, given that a human is supposed to be in the middle?",
              "a": "The human is just a resume payload — inject it programmatically. Unit level: call the gate node directly with a state, assert the interrupt value schema; then assert node behaviour for each resume variant (approved, edited, rejected, timeout, garbage). Integration level: run the compiled graph with InMemorySaver, invoke to get the __interrupt__ payload, validate it against the UI contract, then invoke Command(resume=...) with each variant and assert the final state and side effects (mocked). Resilience level: between pause and resume, simulate a process restart (new app instance, same checkpointer file / same thread_id) and prove the resume still lands; and simulate a WRONG thread_id to prove it fails loudly. Finally, a soak test: run 50 approval threads with randomised resume delays and variants to catch the ordering bugs no single run shows. The human never needs to be real until UAT."
            }
          ]
        },
        {
          "hw": [
            "Extend approval_gate.py with a rejection path: if the resume says approved=False, route to a revise node that produces a new draft and interrupts AGAIN (max 2 cycles, then escalate). Print the full state after each invoke.",
            "Build a tool gate: a fake agent proposes one of 3 tools (search, send_email, refund) per run; the execution node interrupts ONLY for send_email and refund, passing tool name + args. Resume each interrupt with approval and with rejection, and print what happened in each case.",
            "Add the sweeper: a function that walks a dict of pending thread deadlines and resumes expired ones with {'timeout': True}; make the timeout path mark state escalated=True. Prove it works by forging an expired deadline."
          ]
        }
      ],
      "check": [
        "A human approved order A. Its amount changes before execution. Is the old approval sufficient?",
        "No",
        "Yes",
        "Bind approval to the exact proposed action. A material change requires a fresh decision.",
        0
      ],
      "quiz": [
        "Human-in-the-Loop",
        [
          "Human review suspends an operation until a person can inspect the proposed action and decide.",
          "Production workflow design adds limits, recovery, tracing and controlled side effects.",
          "A node performs work. An edge defines where execution can continue."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 14,
        "guide": {
          "18": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "19": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Evaluate the arguments to g.compile and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate {'configurable': {'thread_id': 'ticket-42'}} before assigning cfg. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Evaluate the arguments to app.invoke and call it before binding r1. Check the returned type. A function that mutates in place may return None.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "36": "Evaluate the arguments to app.invoke and call it before binding r2. Check the returned type. A function that mutates in place may return None.",
          "37": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to interrupt and call it before binding answer. Check the returned type. A function that mutates in place may return None.",
          "15": "Return {'ok': answer['approved']} to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Checkpointing & Memory",
      "definition": "A checkpoint persists progress so a workflow can resume from a known state.",
      "mins": 17,
      "tags": [
        "InMemorySaver",
        "SqliteSaver",
        "thread_id",
        "time travel",
        "state history"
      ],
      "blocks": [
        {
          "p": "A <b>checkpointer</b> saves the graph's full state after every super-step, keyed by a <b>thread_id</b> you pass at invoke time. Two capabilities fall out of that one mechanism. <b>Memory:</b> invoke again on the same thread and the graph continues where it left off — chat history, pipeline progress, agent scratchpads all come back. <b>Time travel:</b> the history of states is retained, so you can inspect any past step, replay from a checkpoint, or fork the run with an edited value. In dev you use <code>InMemorySaver</code>; in production a persistent saver (SQLite, Postgres, Redis) so threads survive restarts."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Memory: same thread continues, new thread starts fresh"
        },
        {
          "p": "The demo that makes it click: one compiled graph, two threads, two invokes on each. The graph holds a message list with <code>add_messages</code> and simply echoes back. Watch the second invoke on thread A remember the first:"
        },
        {
          "code": "# Import InMemorySaver and add_messages for isolated multi-thread memory\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom typing import Annotated, TypedDict\nfrom langgraph.graph.message import add_messages\n\n# Define conversation State with add_messages history reducer\nclass State(TypedDict):\n    messages: Annotated[list, add_messages]\n\n# Echo latest user message with deterministic assistant message ID\ndef echo(s):\n    last = s['messages'][-1].content\n    return {'messages': [{'role': 'assistant', 'content': f\"you said: {last}\",\n                          'id': f\"echo-{len(s['messages'])}\"}]}\n\n# Compile echo graph with InMemorySaver for per-thread state persistence\ng = StateGraph(State)\ng.add_node('echo', echo)\ng.add_edge(START, 'echo')\n# Connect echo -> END and compile checkpointer-backed app\ng.add_edge('echo', END)\napp = g.compile(checkpointer=InMemorySaver())\n\n# Helper invoking graph on a specific thread_id and returning turn count\ndef say(thread, text):\n    cfg = {'configurable': {'thread_id': thread}}\n    out = app.invoke({'messages': [{'role': 'user', 'content': text}]}, cfg)\n    return len(out['messages'])\n\n# Interleave turns across 'alice' and 'bob' threads to prove isolation\nprint('A turn 1 msgs:', say('alice', 'hi, I am Alice'))\nprint('A turn 2 msgs:', say('alice', 'what is my name?'))\nprint('B turn 1 msgs:', say('bob', 'what is my name?'))\nprint('A turn 3 msgs:', say('alice', 'summarize our chat'))\n\n# Reload and print Alice's persisted conversation history from checkpoint\ncfg_a = {'configurable': {'thread_id': 'alice'}}\nfor m in app.invoke(None, cfg_a)['messages']:\n    print(f\"  {m.type:9}: {m.content}\")",
          "lang": "python",
          "label": "threads.py — per-thread memory from checkpointing",
          "out": "A turn 1 msgs: 2\nA turn 2 msgs: 4\nB turn 1 msgs: 2\nA turn 3 msgs: 6\n  human    : hi, I am Alice\n  ai       : you said: hi, I am Alice\n  human    : what is my name?\n  ai       : you said: what is my name?\n  human    : summarize our chat\n  ai       : you said: summarize our chat"
        },
        {
          "p": "The mechanics: with a checkpointer attached, every invoke on thread <code>alice</code> loaded the previous final state as the starting point, so messages accumulated (2 → 4 → 6). Thread <code>bob</code> started from an empty thread — one message in, one out. And note the last trick: <b>invoking with None as input</b> re-runs nothing but returns the thread's current state — the cheapest way to read a conversation's memory. If you have built chat history by hand (list you append to and pass back every call), this replaces it: the transcript is the checkpoint, not a variable you smuggle through every request."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "State history and time travel"
        },
        {
          "p": "The checkpointer keeps not just the latest state but <b>every super-step boundary</b>. <code>get_state_history</code> walks them newest-first, each entry showing the state values and what was about to run (<code>next</code>). This is the debugging superpower: when a run went wrong, you read the history like a flight recorder:"
        },
        {
          "code": "# Import InMemorySaver to inspect per-step checkpoint history\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom typing import TypedDict\n\n# Define State holding an integer x doubled on each loop iteration\nclass State(TypedDict):\n    x: int\n\n# Double x and loop until x reaches at least 16\ndef double(s): return {'x': s['x'] * 2}\n\ng = StateGraph(State)\n# Register double node and wire conditional self-loop until stop condition\ng.add_node('double', double)\ng.add_edge(START, 'double')\ndef stop(s): return 'END' if s['x'] >= 16 else 'double'\ng.add_conditional_edges('double', stop)   # loop back = cycle until x >= 16\n\n# Compile with InMemorySaver and run doubling loop on thread 'tt'\napp = g.compile(checkpointer=InMemorySaver())\ncfg = {'configurable': {'thread_id': 'tt'}}\nprint(app.invoke({'x': 1}, cfg))\n\n# Iterate get_state_history() from newest checkpoint back to initial state\nprint('--- history (newest first) ---')\nfor st in app.get_state_history(cfg):\n    print(f\"values={st.values} next={st.next}\")",
          "lang": "python",
          "label": "history.py — the flight recorder",
          "out": "{'x': 16}\n--- history (newest first) ---\nvalues={'x': 16} next=()\nvalues={'x': 8} next=('double',)\nvalues={'x': 4} next=('double',)\nvalues={'x': 2} next=('double',)\nvalues={'x': 1} next=('double',)\nvalues={} next=('__start__',)"
        },
        {
          "p": "Now the time-travel move. <b>Replay:</b> invoke with a historical checkpoint's config (<code>invoke(None, past.config)</code>) and the graph re-runs forward from that point — determinism you can demonstrate. <b>Fork:</b> <code>update_state(past.config, ...)</code> patches the value AT that historical point and returns the config of a new branch checkpoint; resume that branch with <code>invoke(None, new_cfg)</code> and only the remaining nodes re-execute. The classic use: a bad value at step 2 ruined the run — fix it there and replay forward, without re-paying for steps 0-1:"
        },
        {
          "code": "# Import InMemorySaver to demonstrate deterministic replay and time-travel forks\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom typing import TypedDict\n\n# Define simple integer State doubled by a single node\nclass State(TypedDict):\n    x: int\n\ndef double(s): return {'x': s['x'] * 2}\n\n# Compile single-step double graph with in-memory checkpointer\ng = StateGraph(State)\ng.add_node('double', double)\ng.add_edge(START, 'double')\ng.add_edge('double', END)\n# Bind thread_id 'tt' and run initial invocation with x=5\napp = g.compile(checkpointer=InMemorySaver())\ncfg = {'configurable': {'thread_id': 'tt'}}\n\nprint('run 1        :', app.invoke({'x': 5}, cfg))\n\n# pick a PAST super-step: state x=5, node 'double' about to run\n# Locate historical checkpoint right before 'double' executed on x=5\npast = next(s for s in app.get_state_history(cfg)\n            if s.values == {'x': 5} and s.next == ('double',))\nprint('fork point   :', past.values, past.next)\n\n# pure replay: same checkpoint, same outcome (determinism proof)\n# Replay from past checkpoint to verify deterministic output\nprint('replay       :', app.invoke(None, past.config))\n\n# patch the value AT that historical point -> update_state forks a new branch\n# Fork timeline by patching x=100 at past checkpoint via update_state\nnew_cfg = app.update_state(past.config, {'x': 100})\nst = app.get_state(new_cfg)\nprint('patched fork :', st.values, st.next)\n# Resume forked branch forward and compare against original thread head\nprint('forked run   :', app.invoke(None, new_cfg))   # resume forward\nprint('thread latest:', app.get_state(cfg).values)",
          "lang": "python",
          "label": "time_travel.py — patch a checkpoint, replay forward",
          "out": "run 1        : {'x': 10}\nfork point   : {'x': 5} ('double',)\nreplay       : {'x': 10}\npatched fork : {'x': 100} ('double',)\nforked run   : {'x': 200}\nthread latest: {'x': 200}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choosing a saver, and what memory is NOT"
        },
        {
          "p": "The saver is a storage decision, nothing more — same code, swap the instance. <b>InMemorySaver:</b> zero setup, dies with the process; tests and notebooks only. <b>SqliteSaver</b> (langgraph-checkpoint-sqlite): single-process persistence, perfect for local tools and small services; async variant available. <b>PostgresSaver</b> (langgraph-checkpoint-postgres): the production default — multi-process safe, transactional, survives deploys; pair with TTL cleanup for thread retention. <b>RedisSaver</b>: fast TTL-native option when threads are short-lived. Sizing intuition: each checkpoint is the full serialized state per super-step — a chat agent with a 30k-token transcript writes a few hundred KB per step; hundreds of concurrent threads means real storage, which is why production setups keep transcripts trimmed (langchain:4's token-based trimming) and purge dead threads. And the boundary that trips everyone: <b>checkpoint memory is short-term</b> — exact state of an active conversation. It is NOT long-term knowledge. 'The user's name is Ada, prefers Python, capped the budget at ₹40k' does not belong in a transcript checkpoint you will trim next week; it belongs in a <b>store</b> (LangGraph's cross-thread <code>BaseStore</code> / your own user-profile DB) that any thread can read. Checkpoint = the conversation's RAM; store = the user's profile. Two different lifetimes, two different mechanisms."
        },
        {
          "table": {
            "head": [
              "Saver",
              "Persistence",
              "Use when",
              "Watch out"
            ],
            "rows": [
              [
                "InMemorySaver",
                "Process RAM",
                "Tests, demos, notebooks",
                "Everything lost on restart"
              ],
              [
                "SqliteSaver",
                "Local .sqlite file",
                "Single-process apps, CLI tools",
                "Concurrent writers need care"
              ],
              [
                "PostgresSaver",
                "Postgres",
                "Production services, multi-replica",
                "Needs schema migration on upgrades"
              ],
              [
                "RedisSaver",
                "Redis (TTL)",
                "Short-lived threads, high churn",
                "TTL must exceed longest flow"
              ],
              [
                "(no checkpointer)",
                "None",
                "Stateless one-shot chains",
                "No memory, no interrupts, no replay"
              ]
            ],
            "cap": "Same graph code, four durability levels — choose per deployment, not per feature."
          }
        },
        {
          "note": {
            "t": "warn",
            "title": "Config is not optional once you checkpoint",
            "text": "invoke(state, config) with {'configurable': {'thread_id': ...}} — forget the thread_id and every call lands on a shared default thread: users see each other's conversations. Generate thread ids at the API boundary (one per session/business object), and treat them like session cookies: never log full transcripts under ids you would not want joined."
          }
        },
        {
          "kgrid": [
            {
              "i": "🧠",
              "t": "Checkpoint = conversation RAM",
              "d": "Same thread_id continues where it left off; new thread starts clean. Memory without hand-managed lists."
            },
            {
              "i": "🎞️",
              "t": "History is a flight recorder",
              "d": "Every super-step is snapshotted — debug by reading state + next, not by re-running."
            },
            {
              "i": "⏪",
              "t": "Patch and replay",
              "d": "update_state + invoke(None) forks from any checkpoint — fix a bad value, re-run forward only."
            },
            {
              "i": "🗄️",
              "t": "Short-term vs long-term",
              "d": "Checkpoints hold the live thread; durable facts (user profile) belong in a store, not the transcript."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "What exactly does invoking with None as input do, and name two uses.",
              "a": "It resumes from the thread's latest checkpoint without applying a new input — the graph replays forward from where the state stands (if the last super-step completed, effectively a no-op that returns current state; if the run was interrupted, it continues it). Use 1: read memory — invoke(None, cfg) on a chat thread returns the accumulated messages without adding anything, the cheapest \"load conversation\" call for rendering a UI. Use 2: resume after interrupt — after an interrupt() pause, the human answer arrives via Command(resume=...), but any flow that paused via interrupt_before or crashed mid-super-step resumes cleanly by invoking None on the same thread config. It is also the counterpart of update_state: patch, then invoke(None) to re-execute from the patched checkpoint (time travel)."
            },
            {
              "q": "Your production chat agent \"forgets\" user preferences after a week. Checkpointer or store — what went wrong?",
              "a": "It was never the checkpointer's job. Checkpoints hold the ACTIVE thread's exact state, and transcripts get trimmed (token budgets, langchain:4) or threads expire — so anything that lives only in the message history is guaranteed to rot: week-old preferences scrolled out of the window or the thread was purged. Durable facts belong in a store keyed by USER (not thread): LangGraph's BaseStore across threads, or your own profiles table. The flow at conversation start: load profile from store, inject as a system-message section, continue. Fix architecturally: a remember-this path in the graph that writes facts to the store (with timestamps for staleness), and a retrieval step that hydrates them per session. Rule of thumb: if deleting the thread must not delete the fact, the fact goes in the store."
            },
            {
              "q": "How large can checkpoint storage grow, and how do you keep it sane in production?",
              "a": "Per checkpoint, the full serialized state — a chat agent with a 30k-token transcript plus tool scratchpads is easily 100-400KB, and a 20-step run writes 20 of them. Multiply by threads-per-day and it is GBs per week for a moderately busy service. Controls, in order of leverage: trim transcripts in-state (token-based trimming keeps each snapshot small — the transcript IS the dominant term), configure retention (PostgresSaver/Redis TTLs — purge threads idle beyond N days; keep the last K checkpoints rather than unbounded history for closed threads), and separate hot from cold (recent threads in Postgres/Redis, completed threads exported to object storage if you need audit). Also profile your state: a node stuffing raw retrieved documents (100KB each) into state multiplies every checkpoint — store references/ids in state and re-fetch on demand."
            },
            {
              "q": "What does get_state_history give you that logs do not?",
              "a": "Logs are text about the run; state history is the run, replayable. Each entry has the complete state values, the next node(s) about to execute, the step metadata, and a checkpoint id you can fork from. Concretely: when a bug report says \"the agent replied wrong at 14:32\", logs tell you what nodes ran; state history shows the EXACT messages, retrieval results, and router inputs at each super-step — including the one where the bad decision happened. Then the killer move: fork from the checkpoint just before the bad step, patch the offending value, replay forward, and diff the new outcome against the old — a controlled experiment on production state. Logs answer what happened; history answers what was true, and what would have happened if it had been different."
            },
            {
              "q": "Multi-replica deployment: replica A starts thread 42, request 2 hits replica B. What breaks and what is the fix?",
              "a": "With InMemorySaver, everything: B has no idea thread 42 exists — no memory, fresh state, and any interrupt-resume lands on a graph that never paused. The fix is a shared, durable checkpointer: PostgresSaver (production default — transactional, multi-writer safe, survives deploys) or RedisSaver for short-lived threads. Then the remaining subtlety is concurrent writers on the SAME thread: two requests racing on one conversation can interleave super-steps — prevent at the API layer with per-thread serialization (sticky routing, a per-thread lock, or a queue: thread-level mutex in the service) because the checkpointer guarantees consistent snapshots, not conflict resolution for simultaneous writers. Also plan the migration path: saver schema versions advance with langgraph releases; run the provided setup/migrate in deploys."
            }
          ]
        },
        {
          "hw": [
            "Build a two-thread demo with a graph that has a \"notes: Annotated[list, operator.add]\" key; prove notes from thread X never leak into thread Y, and that invoke(None) returns X's notes without adding anything.",
            "Recreate the time-travel flow on your own graph: run a 4-step pipeline, read get_state_history, pick a mid-run checkpoint with update_state on its config, replay with invoke(None), and print both the old and new final states.",
            "Swap InMemorySaver for SqliteSaver (pip install langgraph-checkpoint-sqlite): run the threads demo, restart the Python process, and prove alice's thread survived by invoking None and printing messages. Note what you had to change (imports only)."
          ]
        }
      ],
      "check": [
        "An external write succeeds just before a crash and the checkpoint is missing. Can replay repeat the write?",
        "Yes",
        "No",
        "The checkpoint and external side effect may have separate commit boundaries. Use a stable operation ID and destination-side deduplication.",
        1
      ],
      "quiz": [
        "Checkpointing & Memory",
        [
          "A checkpoint persists progress so a workflow can resume from a known state.",
          "LangGraph represents stateful workflows as nodes connected by transitions.",
          "Production workflow design adds limits, recovery, tracing and controlled side effects."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "17": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "18": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Evaluate the arguments to g.compile and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Evaluate {'configurable': {'thread_id': 'alice'}} before assigning cfg_a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "38": "Bind m to each item of app.invoke(None, cfg_a)['messages']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Evaluate s['messages'][-1].content before assigning last. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Return {'messages': [{'role': 'assistant', 'content': f'you said: {las… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "26": "Evaluate {'configurable': {'thread_id': thread}} before assigning cfg. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Evaluate the arguments to app.invoke and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "28": "Return len(out['messages']) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "39": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Production Patterns",
      "definition": "Production workflow design adds limits, recovery, tracing and controlled side effects.",
      "mins": 18,
      "tags": [
        "streaming",
        "RetryPolicy",
        "subgraphs",
        "LangSmith",
        "deployment"
      ],
      "blocks": [
        {
          "p": "The gap between a working notebook and a production agent is four disciplines: <b>visibility</b> (stream what is happening, trace every step), <b>resilience</b> (transient failures retry, permanent ones fail fast), <b>composition</b> (graphs compose into graphs so teams can own pieces), and <b>operation</b> (deployment, config, monitoring). None of them are afterthoughts you add later — each is cheapest to design in while the graph is small. This topic closes the LangGraph chapter with the patterns that separate demos from systems."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Streaming: see the graph think"
        },
        {
          "p": "<code>.stream()</code> is invoke's diagnostic twin: instead of the final state, it emits an event per super-step. The <code>updates</code> mode yields one dict per node — node name mapped to the keys it wrote. This is the first tool you reach for when 'the graph does something weird':"
        },
        {
          "code": "# Import StateGraph and operator.add to compare updates vs values streaming\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import Annotated, TypedDict\nimport operator\n\n# Define State with additive retrieved list and final grounded answer\nclass State(TypedDict):\n    query: str\n    retrieved: Annotated[list, operator.add]\n    answer: str\n\n# Define two parallel retrieval nodes and a downstream answer node\ndef retrieve_a(s): return {'retrieved': ['doc-a1', 'doc-a2']}\ndef retrieve_b(s): return {'retrieved': ['doc-b1']}\ndef answer(s):     return {'answer': f\"grounded in {len(s['retrieved'])} docs\"}\n\n# Build diamond graph: START -> (ra, rb) -> answer -> END\ng = StateGraph(State)\ng.add_node('ra', retrieve_a)\ng.add_node('rb', retrieve_b)\n# Wire parallel edges from START to ra/rb and converge at answer\ng.add_node('answer', answer)\ng.add_edge(START, 'ra')\ng.add_edge(START, 'rb')          # parallel retrieval\n# Finish diamond edges and prepare stream runs\ng.add_edge('ra', 'answer')\ng.add_edge('rb', 'answer')\ng.add_edge('answer', END)\n\nprint('--- updates mode ---')\n# Stream per-node state deltas using stream_mode='updates'\nfor ev in g.compile().stream({'query': 'rag', 'retrieved': [], 'answer': ''},\n                             stream_mode='updates'):\n    print(ev)\n\nprint('--- values mode (state after each step) ---')\n# Stream full state snapshots after each super-step with stream_mode='values'\nfor ev in g.compile().stream({'query': 'rag', 'retrieved': [], 'answer': ''},\n                             stream_mode='values'):\n    print(ev)",
          "lang": "python",
          "label": "streaming.py — node-level and state-level event streams",
          "out": "--- updates mode ---\n{'ra': {'retrieved': ['doc-a1', 'doc-a2']}}\n{'rb': {'retrieved': ['doc-b1']}}\n{'answer': {'answer': 'grounded in 3 docs'}}\n--- values mode (state after each step) ---\n{'query': 'rag', 'retrieved': [], 'answer': ''}\n{'query': 'rag', 'retrieved': ['doc-a1', 'doc-a2', 'doc-b1'], 'answer': ''}\n{'query': 'rag', 'retrieved': ['doc-a1', 'doc-a2', 'doc-b1'], 'answer': 'grounded in 3 docs'}"
        },
        {
          "p": "The two modes answer different questions. <b>updates</b> — who did what: perfect for progress UIs ('retrieving… answering…') and for attributing a state change to its node. <b>values</b> — what is true now: the full state after each super-step, which is what you diff when debugging. (Two more modes matter for LLM apps: <code>messages</code> streams token-by-token from chat-model nodes so users see text appear, and <code>custom</code> lets nodes emit progress events from inside long work — <code>get_stream_writer()</code> in 1.x.) Because stream events come from the same execution as invoke, turning on streaming changes nothing about your graph's semantics — it is free observability."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Resilience: retry the transient, fail the permanent"
        },
        {
          "p": "Flaky things (HTTP 502s, rate limits, connection resets) deserve retries; deterministic bugs (your KeyError) do not — retrying those just wastes time and hides the error. LangGraph builds this distinction into <code>RetryPolicy</code>: attach one per node, and it retries the exception classes its <code>retry_on</code> predicate accepts — by default connection errors and 5xx responses — while letting your own bugs raise immediately:"
        },
        {
          "code": "# Import RetryPolicy to recover from transient errors while failing fast on bugs\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.types import RetryPolicy\nfrom typing import TypedDict\n\n# Define integer State and track attempt counts for simulated flaky API\nclass State(TypedDict):\n    x: int\n\nattempts = []\n# Record attempt count and simulate transient failure on first two calls\ndef flaky_api(s):\n    attempts.append(1)\n    if len(attempts) < 3:\n        # Raise ConnectionError before third attempt succeeds\n        raise ConnectionError('transient network blip')   # retryable\n    return {'x': 42}\n\n# Attach RetryPolicy(max_attempts=3) to fetch node\ng = StateGraph(State)\ng.add_node('fetch', flaky_api,\n           retry_policy=RetryPolicy(max_attempts=3, initial_interval=0.01))\n# Wire fetch node and invoke compiled graph across transient failures\ng.add_edge(START, 'fetch')\ng.add_edge('fetch', END)\n\nprint(g.compile().invoke({'x': 0}), '— survived', len(attempts), 'attempts')\n\n# a real bug: NOT retryable by default policy\n# Build second graph raising RuntimeError to verify non-retryable bug crash\ng2 = StateGraph(State)\ndef buggy(s):\n    raise RuntimeError('my own logic error')   # default_retry_on says: let it crash\n# Compile without matching retry policy and catch immediate RuntimeError\ng2.add_node('buggy', buggy)\ng2.add_edge(START, 'buggy'); g2.add_edge('buggy', END)\ntry:\n    # Invoke buggy graph and confirm immediate failure propagation\n    g2.compile().invoke({'x': 0})\nexcept RuntimeError as e:\n    print('RuntimeError surfaced immediately (no retry):', e)",
          "lang": "python",
          "label": "retry.py — transient retried, bugs surfaced",
          "out": "{'x': 42} — survived 3 attempts\nRuntimeError surfaced immediately (no retry): my own logic error"
        },
        {
          "p": "The design intent is worth internalising: <code>default_retry_on</code> deliberately returns False for RuntimeError, ValueError and friends — those are usually <i>your</i> bugs, and retries would bury them under noise. Connection errors and 5xx are usually <i>the world's</i> flakiness, and those retry. For model calls specifically, add exponential backoff (the policy's <code>initial_interval</code> × <code>backoff_factor</code>) and a <code>max_attempts</code> small enough that a page arrives before the queue backs up — 3 attempts is the sane default. And remember the L5 chapter-1 lesson: retries need the call to be <b>idempotent or safe to duplicate</b>; a retried send_email that actually fired twice is worse than a failure."
        },
        {
          "h": "Composition: subgraphs as team boundaries"
        },
        {
          "p": "A compiled graph is itself a node — <b>subgraphs</b> let you compose systems without one giant state. The parent schema passes its keys down; the child runs as a unit (with its own internal checkpoints if you give it a checkpointer); the parent sees only the shared keys. This is how a multi-team codebase stays sane: the payments team ships <code>payments_graph</code>, the retrieval team ships <code>retrieval_graph</code>, the orchestrator imports both:"
        },
        {
          "code": "# Import StateGraph to compose a compiled subgraph inside a parent graph\nfrom langgraph.graph import StateGraph, START, END\nfrom typing import TypedDict\n\n# Define shared State schema used by both child and parent graphs\nclass S(TypedDict):\n    x: int\n    tag: str\n\n# --- child graph (another team's component) ---\n# Define and compile child subgraph that doubles x and tags state\ndef double(s): return {'x': s['x'] * 2, 'tag': 'doubled'}\nc = StateGraph(S)\nc.add_node('double', double)\n# Wire child START -> double -> END and compile to reusable Runnable\nc.add_edge(START, 'double')\nc.add_edge('double', END)\nchild = c.compile()\n\n# --- parent graph uses the child as ONE node ---\n# Define parent pre/post nodes and mount compiled child as a single node\ndef seed(s): return {'x': s['x'] + 1}\ndef show(s): return {'tag': s['tag'] + ' then shown'}\n\n# Register seed, compiled child_app, and show nodes on parent graph\np = StateGraph(S)\np.add_node('seed', seed)\np.add_node('child_app', child)     # the compiled graph IS the node\n# Wire parent edges START -> seed -> child_app -> show -> END\np.add_node('show', show)\np.add_edge(START, 'seed')\np.add_edge('seed', 'child_app')\n# Invoke parent graph and verify state flows through nested subgraph\np.add_edge('child_app', 'show')\np.add_edge('show', END)\n\nprint(p.compile().invoke({'x': 4, 'tag': ''}))",
          "lang": "python",
          "label": "subgraph.py — compiled graph as a node",
          "out": "{'x': 10, 'tag': 'doubled then shown'}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Tracing, deployment, and the operations checklist"
        },
        {
          "p": "When a graph is 12 nodes deep with LLM calls inside half of them, streaming shows you the skeleton but not the <i>contents</i> of each model call. That is the job of <b>LangSmith</b>: set <code>LANGSMITH_TRACING=true</code> plus your API key, and every node, model call, tool call, and token count lands in a nested trace you can diff across runs, annotate for evals, and alert on (it reads the same run tree your checkpoints describe, so traces join up with thread ids). For deployment you have three realistic shapes. <b>Self-hosted service:</b> wrap the compiled app in FastAPI — invoke/stream per request, checkpointer Postgres behind it, thread ids minted at the API boundary; you own scaling and retention. <b>LangGraph Platform / langgraph-server:</b> the official runtime that adds task queues for background runs, cron jobs, double-texting handling, and managed Postgres checkpoints — the fastest path when you want interrupts + resumable runs without building the plumbing. <b>Serverless:</b> stateless one-shot graphs on Lambda/Cloud Run are fine, but interrupts and time travel need durable state — do not attempt HITL on ephemeral infrastructure. Whatever the shape, the pre-flight checklist is the same: state schema versioned and reviewed, every cycle bounded by state, retry policies on all I/O nodes, checkpointer matched to durability needs, streaming + tracing on from day one, and an eval harness (rag:6's golden set) wired into CI so graph changes are judged by outputs, not by vibes."
        },
        {
          "table": {
            "head": [
              "Failure",
              "Detection",
              "First response"
            ],
            "rows": [
              [
                "Agent loop burns tokens",
                "steps/tokens counters in state vs alert threshold",
                "Bound the cycle (attempts/budget), escalate to human"
              ],
              [
                "Retrieval returns junk",
                "RAGAS faithfulness dropping in evals",
                "Re-check chunking/embeddings; add reranker"
              ],
              [
                "Parallel write crashes",
                "InvalidUpdateError in logs",
                "Add the missing reducer (langgraph:2)"
              ],
              [
                "Model provider 429/5xx",
                "RetryPolicy retries exhausting",
                "Backoff + fallback model node (cheap model degrades)"
              ],
              [
                "Thread stuck at interrupt",
                "Sweeper finds stale pending gates",
                "Timeout resume → escalate path (langgraph:5)"
              ],
              [
                "Silent quality drift",
                "LangSmith eval trend / golden-set CI",
                "Bisect with time travel; diff node outputs"
              ]
            ],
            "cap": "Every production incident has a first response — write yours down before the pager writes it for you."
          }
        },
        {
          "note": {
            "t": "info",
            "title": "The 10-minute production baseline",
            "text": "Before any LangGraph service ships, at minimum: Pydantic state schema, RetryPolicy on every I/O node, PostgresSaver with thread retention, streaming endpoint (updates for UI, values for debugging), LANGSMITH_TRACING on, bounded cycles verified by a test that forces the bound, and one golden-set eval in CI. Skip two of these and you will meet the corresponding row of the incident table within a month."
          }
        },
        {
          "kgrid": [
            {
              "i": "📡",
              "t": "Stream before you debug",
              "d": "updates = who did what; values = what is true now. Same semantics as invoke — free observability."
            },
            {
              "i": "🛡️",
              "t": "Retry the world, not yourself",
              "d": "RetryPolicy retries connection/5xx by default; your RuntimeErrors surface. Idempotency before retries."
            },
            {
              "i": "🧱",
              "t": "Subgraphs are team boundaries",
              "d": "Compiled graphs compose as nodes — own your schema slice, share only the keys that matter."
            },
            {
              "i": "🚦",
              "t": "Baseline before launch",
              "d": "Schema, retries, durable checkpointer, streaming, tracing, bounded cycles, CI evals. Non-negotiables."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "updates vs values vs messages streaming modes — which for which consumer?",
              "a": "updates for progress UIs and attribution: one event per node with exactly what it wrote (\"retrieving…\", \"drafting…\"), compact and easy to map to UI steps. values for debugging and audit: full state after each super-step — you diff consecutive snapshots to find the step where things went wrong. messages for chat UX: token-level deltas from chat-model nodes, so text streams like ChatGPT instead of appearing in one blob; it is the only mode the end user should typically see. custom for long-running nodes that want to report internal progress (per-document progress inside a map-reduce node via get_stream_writer). Production setups often run two streams simultaneously (messages to the user, updates to an internal dashboard) — stream() accepts multiple modes and labels the events."
            },
            {
              "q": "Why does default retry_on deliberately NOT retry RuntimeError?",
              "a": "Because in Python, RuntimeError/ValueError/KeyError are usually logic bugs — deterministic, code-owned failures where a retry adds latency and noise while guaranteeing the same crash. ConnectionError/5xx are environmental — transient, third-party-owned, and genuinely fixed by waiting and trying again. The default encodes the senior judgment: distinguish \"the world hiccuped\" from \"I wrote a bug\", and never let retries launder bugs into flakiness. You can override per node (retry_on=custom predicate) when you know better — e.g. a parser that occasionally hits a malformed payload you DO want retried — but the burden of proof is on you, and the override should be documented in the node."
            },
            {
              "q": "What breaks if you deploy a graph with InMemorySaver behind 3 replicas?",
              "a": "Thread state is replica-local memory, so a conversation that started on replica A has no state on B — turns lose history, interrupts pause into the void (resume arrives at B, which never paused), and time travel reads an empty history. Even single-replica it dies on every deploy. Fix: shared durable checkpointer (PostgresSaver standard) + per-thread request serialization so two replicas do not race super-steps on one thread. The subtler second-order break: any flow using interrupt() becomes route-dependent — the HTTP response with the approval card must be joinable later from ANY replica, which only works once the pending interrupt lives in shared storage. Rule: InMemorySaver is for tests; the moment there are two processes or one restart, it is Postgres/Redis."
            },
            {
              "q": "How do subgraphs keep multi-team development sane, and what is the interface discipline?",
              "a": "A compiled graph used as a node is a component with a schema-shaped contract: the parent sees only the shared state keys, the child's internal nodes, edges, and checkpoints stay private, and each team tests their subgraph standalone before integration. That is exactly how you avoid the 40-node diagram nobody can review — the orchestrator graph reads as 5 components, each expandable on demand. The discipline that makes it work: agree on the SHARED keys like an API (names, types, reducers — a reducer mismatch between parent and child state is a classic bug), document which keys the child reads vs writes vs must-not-touch, and version schema changes (renaming a shared key is a breaking change — deprecate, bridge, then remove). Private keys stay private: if a child needs its own scratch space, it declares its own keys rather than squatting on the parent's."
            },
            {
              "q": "Walk through your first hour responding to \"the agent suddenly answers worse today\".",
              "a": "Triage by layer, cheapest signal first. (1) Blast radius: one thread or all? All → environment/model change; one → state or input-specific. (2) External causes: provider deprecation notice, model version drift, upstream doc/site changed (RAG corpus rot), dependency upgrade shipped yesterday. (3) Replay evidence: pull the thread's state history — compare a good run's node-by-node updates against the bad run; the first diverging node localises the layer (retrieval vs generation vs routing). (4) The eval harness: run the golden set from rag:6 against current prod config and against the last-known-good config — the score delta plus per-example diffs usually names the culprit. (5) Mitigate: time-travel fork a failing case, patch the suspected input (e.g. swap retrieval results), replay, and confirm the fix hypothesis before shipping code. Then write the incident row into the failure table — the next one starts from a checklist, not a blank page."
            }
          ]
        },
        {
          "hw": [
            "Build a RAG-ish graph where the retrieve node raises ConnectionError twice then succeeds; attach RetryPolicy(max_attempts=3, initial_interval=0.01) and prove the run completes. Then raise ValueError instead and show it crashes fast.",
            "Compose a 2-layer system: a child graph that summarizes text (3 nodes), a parent that routes long vs short inputs (conditional edge) and calls the child only for long ones. Print the streaming updates of one long input.",
            "Instrument your graph from hw set 1 with LANGSMITH_TRACING concepts without an account: wrap each node to log (node name, duration, output keys) via stream events, and write a 20-line \"poor man's LangSmith\" that dumps the run tree as JSON. Note what you still miss without real tracing."
          ]
        }
      ],
      "check": [
        "A workflow repeatedly receives a permanent validation error. Should it spend its entire retry budget unchanged?",
        "No",
        "Yes",
        "Separate correctable input errors from transient failures. Repair or escalate a permanent error immediately.",
        1
      ],
      "quiz": [
        "Production Patterns",
        [
          "A node performs work. An edge defines where execution can continue.",
          "LangGraph represents stateful workflows as nodes connected by transitions.",
          "Production workflow design adds limits, recovery, tracing and controlled side effects."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 17,
        "guide": {
          "17": "Evaluate the arguments to StateGraph and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "18": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Call g.add_node and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "26": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Call g.add_edge and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Bind ev to each item of g.compile().stream({'query': 'rag', 'retrieved': [], 'answer': …. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Bind ev to each item of g.compile().stream({'query': 'rag', 'retrieved': [], 'answer': …. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Return {'retrieved': ['doc-a1', 'doc-a2']} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Return {'retrieved': ['doc-b1']} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Return {'answer': f'grounded in {len(s['retrieved'])} docs'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Make state merges safe to replay",
      "definition": "A replay-safe merge gives the same intended state when the same event is delivered twice.",
      "blocks": [
        {
          "p": "Two workers produce the same finding and a retry repeats one result. Plain list concatenation stores three copies. Define a state reducer keyed by stable finding ID, then test whether changing merge order and replaying an update changes the result."
        },
        {
          "flow": [
            [
              "Worker A",
              "F1 found"
            ],
            [
              "Worker B",
              "F1 and F2 found"
            ],
            [
              "Merge",
              "Two unique keys"
            ],
            [
              "Replay A",
              "Still two findings"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Idempotence means merging an update twice has the same effect as once. Commutativity means two compatible updates can arrive in either order. Associativity means regrouping the same compatible updates preserves the result. A dictionary union with explicit disagreement detection has these properties for consistent records."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "langgraph"
        },
        {
          "code": "# Import Annotated and TypedDict for conflict-detecting state reducer lab\nfrom typing import Annotated, TypedDict\n# Merge finding dicts idempotently while raising on conflicting values\ndef merge(old, update):\n    out = old.copy()\n    for key,value in update.items():\n        # Fail loudly if same finding key maps to two different values\n        if key in out and out[key]!=value:\n            raise ValueError(\"conflicting evidence\")\n        out[key] = value\n    # Return merged copy without mutating existing state dict\n    return out\n\n# Annotate findings dict with custom conflict-safe merge reducer\nclass State(TypedDict):\n    findings: Annotated[dict[str,str], merge]\n\n# Verify commutativity, idempotency, and associativity of merge()\na,b = {\"F1\":\"late\"}, {\"F1\":\"late\",\"F2\":\"missing\"}\nboth = merge(a,b)\nassert both==merge(b,a)==merge(both,a)\n# Assert associativity and print sorted merged findings\nassert merge(merge(a,b),a)==merge(a,merge(b,a))\nprint(sorted(both.items()))",
          "lang": "python",
          "label": "lab_langgraph.py",
          "out": "[('F1', 'late'), ('F2', 'missing')]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "In a graph, attach this reducer to a findings field using an annotated state type. Let nodes return partial updates and keep previous state immutable. When IDs disagree, choose a review path or a version policy. Dictionary equality ignores insertion order, so sort IDs before rendering a deterministic prompt."
        },
        {
          "task": "Change the text under F1 in worker B. Why should a last-write-wins update be treated carefully?",
          "solution": "Parallel execution order could pick different facts on different runs. This reducer raises a conflict. A versioned design could instead compare explicit revisions and retain provenance."
        },
        {
          "bridge": "langgraph:6",
          "name": "Checkpointing & Memory",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "reducers",
        "idempotence",
        "conflict detection"
      ],
      "check": [
        "Does a replay-safe in-memory reducer guarantee an external email is sent only once?",
        "No",
        "Yes",
        "An external side effect has its own commit boundary. It requires a separate delivery or deduplication strategy.",
        0
      ],
      "quiz": [
        "Make state merges safe to replay",
        [
          "A replay-safe merge gives the same intended state when the same event is delivered twice.",
          "LangGraph represents stateful workflows as nodes connected by transitions.",
          "A multi-agent graph coordinates specialized workers through shared state and defined handoffs."
        ],
        0
      ],
      "transfer": [
        "Two parallel nodes each emit one new item after a shared state of size 3. An append reducer receives deltas only. What is final length?",
        "Both branches read the same snapshot.",
        5.0,
        "3+1+1 = 5. Returning two full lists would produce 11. Store stable IDs and deduplicate when replay is possible."
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "18": "Evaluate ({'F1': 'late'}, {'F1': 'late', 'F2': 'missing'}) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate the arguments to merge and call it before binding both. Check the returned type. A function that mutates in place may return None.",
          "20": "The invariant is both == merge(b, a) == merge(both, a). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "The invariant is merge(merge(a, b), a) == merge(a, merge(b, a)). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Evaluate the arguments to old.copy and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "5": "Bind (key, value) to each item of update.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return out to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Enter this branch only if key in out and out[key] != value is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Bind out[key] to the same object as value. Rebinding one name and changing a shared object have different effects.",
          "8": "Stop the normal path with ValueError('conflicting evidence'). Follow the nearest matching handler and check what state has already been written."
        }
      }
    }
  ]
});
