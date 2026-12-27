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
          "code": "# Simulate a 3-token admission bucket returning 202 Accepted or 429\ntokens = 3\nfor job in range(4):\n    print(job, 202 if tokens else 429)\n    # Decrement available admission tokens without going negative\n    tokens = max(0, tokens - 1)",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "The client gets 202 and immediately requests a result. Sketch the two responses.",
          "solution": "Return a stable job URL with pending status. The poll reports running or completed. A client retry uses the same key and must receive the same URL."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate 3 before assigning tokens. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind job to each item of range(4). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate the arguments to max and call it before binding tokens. Check the returned type. A function that mutates in place may return None."
        }
      }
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
          "code": "# Key cache entries by (tenant, revision) so updates miss stale keys\ncache = {(\"shop\", 1): \"30 days\"}\nrevision = 2\nkey = (\"shop\", revision)\n# Fall back to database read on revision cache miss\nprint(cache.get(key, \"read database\"))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Two writers change revision 4 simultaneously. Which test catches a lost update?",
          "solution": "Use two transactions conditioned on revision 4. Exactly one update should affect a row. A second successful write indicates a broken compare-and-set."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {('shop', 1): '30 days'} before assigning cache. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 2 before assigning revision. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate ('shop', revision) before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Deduplicate at-least-once event delivery using a seen-ID set\nseen = set()\nfor event in [42, 42, 43]:\n    # Skip events already processed in earlier deliveries\n    if event in seen:\n        continue\n    # Record unseen event ID before emitting side-effect\n    seen.add(event)\n    print(\"produce\", event)",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "The worker crashes between sending a webhook and confirming delivery. Reproduce the duplicate.",
          "solution": "Capture operation IDs in a fake receiver. Fail the first acknowledgement, replay the job and verify a unique receiver record with the same operation ID."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate the arguments to set and call it before binding seen. Check the returned type. A function that mutates in place may return None.",
          "2": "Bind event to each item of [42, 42, 43]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Enter this branch only if event in seen is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Call seen.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Subtract elapsed work and reserve margin to bound downstream timeout\nremaining = 900 - 300 - 100\nreserve = 100\nprint(max(0, min(600, remaining - reserve)))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Four requests wait behind two blocked workers. Which deadline should they inherit?",
          "solution": "Start a monotonic deadline at admission. Include queue time, pass only remaining time to dependencies and report expired queued jobs separately."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Compute 900 - 300 and 100 before applying Sub. Track units or tensor dimensions, then write the result beside remaining.",
          "2": "Evaluate 100 before assigning reserve. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Compute canary failure rate and hold rollout if above the 2% gate\nfailed, total = 6, 200\nrate = failed / total\nprint(f\"{rate:.1%}\", \"hold\" if rate > .02 else \"continue\")",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A release emits traces but no request count. Locate the first broken link.",
          "solution": "Send one known request, inspect the registry, inspect the scrape response and then check the selected dashboard label and time range."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate (6, 200) before assigning (failed, total). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute failed and total before applying Div. Track units or tensor dimensions, then write the result beside rate.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Store idempotent jobs in SQLite keyed by (owner, token)\nimport sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"\"\"CREATE TABLE jobs(\n id INTEGER PRIMARY KEY, owner TEXT, token TEXT,\n body TEXT, UNIQUE(owner, token))\"\"\")\n# Insert once with ON CONFLICT DO NOTHING, then verify body parity\ndef submit(owner, token, body):\n    with db:\n        db.execute(\"\"\"INSERT INTO jobs(owner,token,body)\n          VALUES(?,?,?) ON CONFLICT(owner,token) DO NOTHING\"\"\",\n          (owner,token,body))\n        # Fetch stored row and reject token reuse with a different payload\n        job, prior = db.execute(\n            \"SELECT id,body FROM jobs WHERE owner=? AND token=?\",\n            (owner, token)).fetchone()\n        # Raise conflict error when token is reused for a different payload\n        if prior != body:\n            raise ValueError(\"key conflict\")\n        return job\n# Verify idempotent replay, cross-tenant isolation, and conflict error\nassert submit(\"a\",\"r\",\"one\") == submit(\"a\",\"r\",\"one\")\nassert submit(\"b\",\"r\",\"one\") != 1\n# Confirm reusing a token with a modified body raises ValueError\ntry:\n    submit(\"a\",\"r\",\"two\")\n# Print expected conflict message when token reuse fails\nexcept ValueError as e:\n    print(e)\nelse:\n    # Fail test if conflicting token reuse succeeded unexpectedly\n    raise AssertionError(\"conflicting reuse\")\n# Print total persisted jobs and close the in-memory database\nprint(\"jobs\",db.execute(\"SELECT count(*) FROM jobs\").fetchone()[0])\ndb.close()",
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
      ],
      "transfer": [
        "Three tenants submit the same operation ID twice each with identical payloads. How many jobs under a unique (tenant, operation) key?",
        "Identify distinct composite keys.",
        3.0,
        "Three inserts and three replays. A unique operation ID alone would collapse tenants. Bind the payload hash and reject conflicting replays."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to sqlite3.connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "3": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "The invariant is submit('a', 'r', 'one') == submit('a', 'r', 'one'). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "The invariant is submit('b', 'r', 'one') != 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Call db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Call submit and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "31": "Stop the normal path with AssertionError('conflicting reuse'). Follow the nearest matching handler and check what state has already been written.",
          "9": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Evaluate the arguments to db.execute('SELECT id,body FROM jobs WHERE owner=? AND token=?'… and call it before binding (job, prior). Check the returned type. A function that mutates in place may return None.",
          "17": "Enter this branch only if prior != body is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "19": "Return job to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Stop the normal path with ValueError('key conflict'). Follow the nearest matching handler and check what state has already been written."
        }
      }
    }
  ]
});
