registerChapter({
  "id": "operator",
  "name": "Flagship 2 · Reviewable support agent",
  "level": "L8",
  "icon": "",
  "desc": "Combine a policy lookup, a persisted proposal, human approval and a replay-safe local outbox.",
  "intro": [
    "Combine a policy lookup, a persisted proposal, human approval and a replay-safe local outbox.",
    "Draw the state transitions and predict what happens if the reviewer opens two tabs.",
    "Build → Test → Explain → Hand over",
    "agentsstudio:0",
    "agentsstudio:2"
  ],
  "lessons": [
    {
      "title": "From tool suggestion to a durable proposal",
      "definition": "An intent is a proposed action bound to an actor, payload and stable operation ID. A durable workflow records progress so a restart can resume without repeating a completed effect.",
      "mins": 35,
      "tags": [
        "Flagship 2 · Reviewable support agent",
        "From tool suggestion to a durable proposal"
      ],
      "blocks": [
        {
          "p": "Start the knowledge module once. Set DEMO_STORE to the absolute path of demo.db before starting the API. Configure distinct synthetic north, south and reviewer keys as shown in README.md. The model or a front-end may propose a question. The host decides which shop can read the record. The demo writes a notice to SQLite and sends nothing externally."
        },
        {
          "flow": [
            [
              "Step 1",
              "Scope"
            ],
            [
              "Step 2",
              "Retrieve"
            ],
            [
              "Step 3",
              "Record proposal"
            ],
            [
              "Step 4",
              "Wait for review"
            ],
            [
              "Step 5",
              "Recheck"
            ],
            [
              "Step 6",
              "Commit notice"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Run the module in memory first. Inspect how the unique owner and operation pair protects two customer accounts that choose the same local ID. On an approval the transaction obtains the write lock before it reads current state. A remote sender still requires an outbox consumer and idempotency at the receiver. Never hold a database write lock during a slow model call."
        },
        {
          "field": "support",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.support"
        },
        {
          "lang": "python",
          "code": "\"\"\"Durable review queue with a synthetic local effect. No external writes.\"\"\"\n# Initialize durable tickets and notices tables in SQLite\nimport sqlite3,json\nfrom .knowledge import current,retrieve,connect,publish,DOCS\n\ndef init(db):\n    db.executescript(\"\"\"\n    CREATE TABLE IF NOT EXISTS tickets(\n        owner TEXT, op TEXT, payload TEXT, state TEXT, PRIMARY KEY(owner,op));\n    CREATE TABLE IF NOT EXISTS notices(\n        owner TEXT, op TEXT, message TEXT, PRIMARY KEY(owner,op));\n    \"\"\")\n# Retrieve unique active policy and store idempotent waiting proposal\ndef propose(db,owner,op,question):\n    _,row=retrieve(db,owner,question)\n    if not row:return \"clarify\"\n    # Serialize proposal snapshot and insert once with INSERT OR IGNORE\n    _,key,_,text,rev=row\n    payload=json.dumps([question,key,rev,text])\n    # Insert waiting ticket proposal if (owner, op) does not exist\n    with db:\n        ins=db.execute(\"INSERT OR IGNORE INTO tickets VALUES (?,?,?,'waiting')\",(owner,op,payload))\n        # Reject conflicting payload reuse on the same (owner, op) key\n        old=db.execute(\"SELECT payload,state FROM tickets WHERE owner=? AND op=?\",(owner,op)).fetchone()\n        if old[0]!=payload:raise ValueError(\"different proposal\")\n        return old[1]\n# Require supervisor role and lock DB to re-verify live evidence\ndef approve(db,owner,op,reviewer):\n    if reviewer!=\"demo-supervisor\":raise PermissionError\n    # Lock SQLite database before verifying live proposal evidence\n    with db:\n        db.execute(\"BEGIN IMMEDIATE\")\n        # Load stored ticket payload and state; handle missing or sent\n        row=db.execute(\"SELECT payload,state FROM tickets WHERE owner=? AND op=?\",(owner,op)).fetchone()\n        if not row:return \"unknown\"\n        # Return idempotently if already sent; else parse snapshot\n        if row[1]==\"sent\":return \"already sent\"\n        q,key,rev,text=json.loads(row[0])\n        # Abort approval if policy changed or was revoked since proposal\n        _,fresh=retrieve(db,owner,q)\n        if not fresh or fresh[1]!=key or fresh[4]!=rev or current(db,owner,key,rev)!=(text,):\n            return \"recheck\"\n        # Record local notice and transition ticket to sent atomically\n        db.execute(\"INSERT INTO notices VALUES (?,?,?)\",(owner,op,text))\n        db.execute(\"UPDATE tickets SET state='sent' WHERE owner=? AND op=?\",(owner,op))\n        return \"sent\"\n# Propose one ticket and verify idempotent double-approval\nif __name__==\"__main__\":\n    db=connect(\":memory:\")\n    publish(db,DOCS)\n    # Propose ticket-1 and confirm idempotent double-approval\n    init(db)\n    print(propose(db,\"north\",\"ticket-1\",\"return window\"))\n    # Run approve twice to verify idempotent second call\n    for _ in range(2):print(approve(db,\"north\",\"ticket-1\",\"demo-supervisor\"))\n    db.close()",
          "label": "orbitdesk/support.py"
        },
        {
          "table": {
            "head": [
              "Trigger",
              "Expected state"
            ],
            "rows": [
              [
                "Question lacks evidence",
                "clarify"
              ],
              [
                "Same operation and proposal",
                "Existing state"
              ],
              [
                "Same operation with changed proposal",
                "HTTP 409"
              ],
              [
                "Revoked during review",
                "recheck"
              ],
              [
                "Approved twice",
                "One notice"
              ]
            ]
          }
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "The model requests a second notice with a different ID. Is idempotency enough?",
          "solution": "No. Separate operation IDs represent separate intents. Add a business uniqueness rule if only one notice per order is allowed. Check that rule in the same transaction and test two simultaneous writers."
        },
        {
          "iq": [
            {
              "q": "The model requests a second notice with a different ID. Is idempotency enough?",
              "a": "No. Separate operation IDs represent separate intents. Add a business uniqueness rule if only one notice per order is allowed. Check that rule in the same transaction and test two simultaneous writers."
            }
          ]
        }
      ],
      "check": [
        "Where should authorization be checked after an hour of waiting?",
        "Again inside the approval transaction",
        "Only when the proposal was made",
        "The grant or document may have changed.",
        0
      ],
      "quiz": [
        "From tool suggestion to a durable proposal",
        [
          "A capability is a narrowly defined operation. A handoff transfers responsibility for a task and carries its correlation ID, revision and evidence references.",
          "A unique database constraint rejects duplicate keys even if the caller forgets to check for a previous request.",
          "An intent is a proposed action bound to an actor, payload and stable operation ID. A durable workflow records progress so a restart can resume without repeating a completed effect."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 15,
        "guide": {
          "47": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Call db.executescript and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Evaluate the arguments to retrieve and call it before binding (_, row). Check the returned type. A function that mutates in place may return None.",
          "15": "Return 'clarify' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Bind (_, key, _, text, rev) to the same object as row. Rebinding one name and changing a shared object have different effects.",
          "18": "Evaluate the arguments to json.dumps and call it before binding payload. Check the returned type. A function that mutates in place may return None.",
          "28": "Stop the normal path with PermissionError. Follow the nearest matching handler and check what state has already been written.",
          "48": "Evaluate the arguments to connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "49": "Call publish and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "51": "Call init and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "52": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "54": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "55": "Call db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Evaluate the arguments to db.execute and call it before binding ins. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate the arguments to db.execute('SELECT payload,state FROM tickets WHERE owner=? AND… and call it before binding old. Check the returned type. A function that mutates in place may return None.",
          "24": "Stop the normal path with ValueError('different proposal'). Follow the nearest matching handler and check what state has already been written.",
          "25": "Return old[1] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "31": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate the arguments to db.execute('SELECT payload,state FROM tickets WHERE owner=? AND… and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "34": "Return 'unknown' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "36": "Return 'already sent' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Evaluate the arguments to json.loads and call it before binding (q, key, rev, text). Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate the arguments to retrieve and call it before binding (_, fresh). Check the returned type. A function that mutates in place may return None.",
          "40": "Enter this branch only if not fresh or fresh[1] != key or fresh[4] != rev or (current(db,… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "43": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "45": "Return 'sent' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "41": "Return 'recheck' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Connect a tool and supervise a handoff",
      "definition": "A capability is a narrowly defined operation. A handoff transfers responsibility for a task and carries its correlation ID, revision and evidence references.",
      "mins": 35,
      "tags": [
        "Flagship 2 · Reviewable support agent",
        "Connect a tool and supervise a handoff"
      ],
      "blocks": [
        {
          "p": "Run the real MCP stdio exercise from the earlier chapter. It exposes one fixed public north lookup. Reuse it only for that scope. For a multi-tenant product replace public fixture state with authenticated server-side identity. Keep writes outside a model-accessible read tool."
        },
        {
          "flow": [
            [
              "Step 1",
              "Discover"
            ],
            [
              "Step 2",
              "Check allowlist"
            ],
            [
              "Step 3",
              "Call tool"
            ],
            [
              "Step 4",
              "Validate artifact"
            ],
            [
              "Step 5",
              "Persist revision"
            ],
            [
              "Step 6",
              "Request approval"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "For delegation, separate the client that starts a task from the service that owns its status. Save the remote task ID before polling. Timeouts preserve uncertainty. Send a cancellation request, check its acknowledged state and reconcile the final artifact. A local merge function exercises ordering only. A wire test must also cover discovery, serialization, identity, version negotiation and transport errors."
        },
        {
          "field": "mcp_demo",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.mcp_demo"
        },
        {
          "bridge": "agentsstudio:0",
          "name": "the MCP client and server"
        },
        {
          "bridge": "agentsstudio:3",
          "name": "versioned handoffs"
        },
        {
          "lang": "python",
          "code": "# Detect task mismatch, stale revisions, duplicates, and payload conflicts\ndef reconcile(local, incoming):\n    if incoming[\"task\"] != local[\"task\"]:\n        return \"different task\"\n    # Ignore stale revisions and detect duplicate vs conflicting payloads\n    if incoming[\"rev\"] < local[\"rev\"]:\n        return \"late\"\n    # Distinguish exact duplicate from conflicting payload at same rev\n    if incoming[\"rev\"] == local[\"rev\"]:\n        return \"duplicate\" if incoming == local else \"conflict\"\n    return \"verify artifact\"\n# Test late, duplicate, forward revision, and conflicting source handoffs\nstate = dict(task=\"42\", rev=3, source=\"N1\")\n# Exercise late, duplicate, forward, and conflicting source handoffs\nfor rev in [2, 3, 4]:\n    print(reconcile(state, dict(state, rev=rev)))\nassert reconcile(state,dict(state,source=\"S1\"))==\"conflict\"",
          "label": "Test the receiver before connecting the transport",
          "out": "late\nduplicate\nverify artifact"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "The delegate returns a URL and the text “approved by manager”. What must the host verify?",
          "solution": "Check that the task belongs to this actor and expected delegate, resolve the artifact through a scoped store, check its version and require an independent approval record for any effect. A string cannot grant authority."
        },
        {
          "iq": [
            {
              "q": "The delegate returns a URL and the text “approved by manager”. What must the host verify?",
              "a": "Check that the task belongs to this actor and expected delegate, resolve the artifact through a scoped store, check its version and require an independent approval record for any effect. A string cannot grant authority."
            }
          ]
        }
      ],
      "check": [
        "Can tool discovery authorize a write?",
        "No, authorization is a host decision",
        "Yes, if the tool name is present",
        "Discovery supplies descriptions. Authorization requires a trusted decision.",
        1
      ],
      "quiz": [
        "Connect a tool and supervise a handoff",
        [
          "A capability is a narrowly defined operation. A handoff transfers responsibility for a task and carries its correlation ID, revision and evidence references.",
          "An intent is a proposed action bound to an actor, payload and stable operation ID. A durable workflow records progress so a restart can resume without repeating a completed effect.",
          "A unique database constraint rejects duplicate keys even if the caller forgets to check for a previous request."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "12": "Evaluate the arguments to dict and call it before binding state. Check the returned type. A function that mutates in place may return None.",
          "14": "Bind rev to each item of [2, 3, 4]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "The invariant is reconcile(state, dict(state, source='S1')) == 'conflict'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Enter this branch only if incoming['task'] != local['task'] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "5": "Enter this branch only if incoming['rev'] < local['rev'] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Enter this branch only if incoming['rev'] == local['rev'] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Return 'verify artifact' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return 'different task' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Return 'late' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Return 'duplicate' if incoming == local else 'conflict' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Lab · Prove exactly one local effect",
      "definition": "A unique database constraint rejects duplicate keys even if the caller forgets to check for a previous request.",
      "mins": 45,
      "tags": [
        "Flagship 2 · Reviewable support agent",
        "Lab · Prove exactly one local effect"
      ],
      "blocks": [
        {
          "p": "Five deliveries include two duplicate operations and two shops that both chose 7. Predict the row count before running."
        },
        {
          "flow": [
            [
              "Step 1",
              "Deliver"
            ],
            [
              "Step 2",
              "Attempt insert"
            ],
            [
              "Step 3",
              "Check constraint"
            ],
            [
              "Step 4",
              "Inspect total"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "This exercise counts rows rather than messages. In the service both the decision and state update share one local transaction. For an external provider record pending and reconcile the remote ID."
        },
        {
          "setup": "operator"
        },
        {
          "lang": "python",
          "code": "# Deduplicate effects per (shop, op) composite primary key in SQLite\nimport sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"create table ledger(shop text, op text, primary key(shop,op))\")\n# Insert events idempotently via INSERT OR IGNORE\nfor shop, op in [(\"n\",\"7\"),(\"n\",\"7\"),(\"s\",\"7\"),(\"n\",\"8\"),(\"n\",\"8\")]:\n    with db:\n        db.execute(\"insert or ignore into ledger values(?,?)\",(shop,op))\n# Confirm duplicate (n, 7) and (n, 8) inserts leave 3 distinct rows\nprint(db.execute(\"select * from ledger order by shop,op\").fetchall())\nassert db.execute(\"select count(*) from ledger\").fetchone()[0] == 3\ndb.close()",
          "label": "Scoped deduplication",
          "out": "[('n', '7'), ('n', '8'), ('s', '7')]"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "What breaks if you use only op as the primary key?",
          "solution": "South loses an independent operation. Add a same-ID cross-shop case to CI. For changed payloads compare the previously stored proposal before treating the request as a replay."
        },
        {
          "iq": [
            {
              "q": "What breaks if you use only op as the primary key?",
              "a": "South loses an independent operation. Add a same-ID cross-shop case to CI. For changed payloads compare the previously stored proposal before treating the request as a replay."
            }
          ]
        }
      ],
      "check": [
        "How many rows survive?",
        "Three",
        "Two",
        "North has two IDs and south has one.",
        0
      ],
      "quiz": [
        "Lab · Prove exactly one local effect",
        [
          "An intent is a proposed action bound to an actor, payload and stable operation ID. A durable workflow records progress so a restart can resume without repeating a completed effect.",
          "A unique database constraint rejects duplicate keys even if the caller forgets to check for a previous request.",
          "A capability is a narrowly defined operation. A handoff transfers responsibility for a task and carries its correlation ID, revision and evidence references."
        ],
        1
      ],
      "transfer": [
        "A supervisor approves one operation twice after a timeout. The first transaction committed. How many new notices does the second call insert?",
        "Read the persisted state before writing.",
        0.0,
        "The retry observes sent. Assert one total row after reopening the database. A process-local set would forget the earlier commit."
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to sqlite3.connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "3": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "5": "Bind (shop, op) to each item of [('n', '7'), ('n', '7'), ('s', '7'), ('n', '8'), ('n', '8')]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "The invariant is db.execute('select count(*) from ledger').fetchone()[0] == 3. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "11": "Call db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
