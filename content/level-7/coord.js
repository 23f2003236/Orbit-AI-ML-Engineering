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
          "code": "# Deterministic router: clarify missing order or verify identity first\ndef route(order, verified):\n    if not order: return \"clarify\"\n    return \"track\" if verified else \"verify\"\n# Verify clarify and track outcomes on sample inputs\nprint(route(None,False), route(42,True))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A 4096-token window reserves 512 for output and 640 for instructions. Which of three passages of 1200, 1100 and 900 tokens fit?",
          "solution": "2944 tokens remain. All three need 3200. Preserve required evidence before ranking optional passages. If all three are required, shorten verified excerpts or decline."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Return 'clarify' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Return 'track' if verified else 'verify' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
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
          "code": "# Filter session attributes to retain only consent-allowed memory\nfacts = [(\"language\",True),(\"temporary_address\",False)]\nprint([k for k,allowed in facts if allowed])",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Temperature falls to zero but repeated answers differ. Design a controlled replay.",
          "solution": "Freeze the prompt bytes, tool responses, model revision, tokenizer and retrieval order. Compare generated IDs and record the runtime. A sampling setting alone cannot freeze upstream changes."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate [('language', True), ('temporary_address', False)] before assigning facts. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Enforce least-privilege tool access via intersection with granted scopes\navailable = {\"search\",\"export\"}\ngranted = {\"search\"}\nprint(sorted(available.intersection(granted)))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A valid JSON response lists an ID from another shop. Where should the request stop?",
          "solution": "Check membership against the scoped candidate set before looking up the text. Reject a mismatched source and count the contract violation separately."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {'search', 'export'} before assigning available. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate {'search'} before assigning granted. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Key committed actions by task name so retries overwrite idempotently\ndone = {}\nfor task,value in [(\"ship\",1),(\"bill\",2),(\"bill\",2)]:\n    done[task] = value\n# Confirm duplicate bill event does not double-count total\nprint(len(done),sum(done.values()))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "The transcript is correct but the account ID is wrong. What two runs isolate the defect?",
          "solution": "Compare transcript-only routing with the same text plus a manually verified account. Inspect normalization and slot binding before revisiting the recognizer."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {} before assigning done. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind (task, value) to each item of [('ship', 1), ('bill', 2), ('bill', 2)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Bind done[task] to the same object as value. Rebinding one name and changing a shared object have different effects."
        }
      }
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
          "code": "# Re-verify live request parameters against human-approved tuple\napproved = (\"order-7\",50)\nfor current in [(\"order-7\",50),(\"order-7\",70)]:\n    print(\"eligible\" if current == approved else \"review\")",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A fine-tune improves average exact match while a language slice falls by ten points. Decide what to ship.",
          "solution": "Compare matched examples by language and severity. Hold if a predeclared floor fails. Determine whether the gain comes from formatting alone."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate ('order-7', 50) before assigning approved. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind current to each item of [('order-7', 50), ('order-7', 70)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Guard idempotent commits against unapproved edits and payload drift\nledger = {}\ndef commit(op, requested, approved):\n    # Block commit unless live payload matches approved tuple\n    if requested != approved:\n        return \"needs review\"\n    # Return confirmed on exact replay or conflict if payload changed\n    if op in ledger:\n        return \"confirmed\" if ledger[op] == requested else \"conflict\"\n    # Persist first approved commit into idempotency ledger\n    ledger[op] = requested\n    return \"committed\"\n# Verify drift rejection, idempotent double-commit, and conflict check\nreview = (\"case-8\",40)\nassert commit(\"e\",(\"case-8\",50),review) == \"needs review\"\n# Execute first approved commit and print status\nprint(commit(\"e\",review,review))\nprint(commit(\"e\",review,review))\n# Verify repeated identical commit returns confirmed without duplicating\nassert len(ledger)==1\n# Confirm new approval cannot overwrite an already-committed op ID\nnew = (\"case-8\",50)\nassert commit(\"e\",new,new) == \"conflict\"\nprint(ledger)",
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
      ],
      "transfer": [
        "A delegated job yields event IDs 1,2,2,4 followed by 3. What is the contiguous checkpoint immediately before 3 arrives?",
        "Persist gaps separately from the acknowledged prefix.",
        2.0,
        "Ignore the replay of 2. Buffer 4 until 3 arrives, then advance to 4. A max-ID checkpoint alone would skip the missing event after restart."
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "1": "Evaluate {} before assigning ledger. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Evaluate ('case-8', 40) before assigning review. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "The invariant is commit('e', ('case-8', 50), review) == 'needs review'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "The invariant is len(ledger) == 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "21": "Evaluate ('case-8', 50) before assigning new. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "The invariant is commit('e', new, new) == 'conflict'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Enter this branch only if requested != approved is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Enter this branch only if op in ledger is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Bind ledger[op] to the same object as requested. Rebinding one name and changing a shared object have different effects.",
          "11": "Return 'committed' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Return 'needs review' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Return 'confirmed' if ledger[op] == requested else 'conflict' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
