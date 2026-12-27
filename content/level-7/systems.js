registerChapter({
  "id": "systems",
  "name": "AI system design and economics",
  "desc": "Balance response time, workload, access boundaries and cost across an entire application.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Balance response time, workload, access boundaries and cost across an entire application. Compare always using a larger model with routing by a small model’s confidence. The small call still costs money on escalations. Use held-out labels only to score the simulated choices, never to choose a route.",
    "Sweep thresholds on separate validation data. Add a confident but wrong small response. Inspect both quality loss and cost, including cases where the large model fails.",
    "Classify traffic → Select eligible route → Measure service → Compare cost",
    "backend:0",
    "inference:0"
  ],
  "lessons": [
    {
      "title": "Route by capability and remaining budget",
      "definition": "A router chooses an eligible model for each request type. A fallback is an alternative path used under specified failure conditions.",
      "mins": 18,
      "tags": [
        "Model routing",
        "Fallbacks",
        "LLM gateway",
        "Provider rate limits"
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
                "Model routing",
                "A router chooses an eligible model for each request type."
              ],
              [
                "Fallbacks",
                "A fallback is an alternative path used under specified failure conditions."
              ],
              [
                "LLM gateway",
                "A gateway applies shared request policy, accounting and provider adapters."
              ],
              [
                "Provider rate limits",
                "Rate limits constrain requests, tokens or concurrent activity over a period."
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
          "p": "A summarizer needs 3000 tokens. A provider allows 60 requests and 90000 tokens per minute. At that size tokens cap steady demand at 30 requests per minute, before bursts or output changes. Reserve expected use per request. If a second provider is not approved for this data, degrade to a safe response."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "60 requests"
            ],
            [
              "Process",
              "90000 tokens"
            ],
            [
              "Check",
              "3000 each"
            ],
            [
              "Result",
              "30 requests fit"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compute max requests within a 90k TPM quota, capped at 60 RPM\nfor size in [1000,3000,6000]:\n    print(size,min(60,90000//size))",
          "out": "1000 60\n3000 30\n6000 15"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "At a gateway, reserve capacity using an estimate of requested output and provider accounting rules. Reconcile against reported usage when a call finishes. A steady average of 30 per minute does not imply you can burst all 30 in the first second."
        },
        {
          "task": "At 6000 tokens per job, how much capacity remains under this simple model?",
          "solution": "The token budget permits 15 complete jobs per minute. Any other applicable constraint can lower that number."
        },
        {
          "bridge": "backend:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "How does cascading choose a model?",
              "a": "Start with an eligible low-cost path and escalate on validated uncertainty or task complexity. Price both attempts and routing errors."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A model fits at startup but fails at four parallel requests. What can change while weights stay fixed?",
          "solution": "Measure KV cache, activation workspace and allocator overhead as context and concurrency grow. Cap admitted tokens and measure again."
        },
        {
          "bridge": "modelops:1",
          "name": "Meter a cascade and design cache keys"
        }
      ],
      "check": [
        "Will doubling the request quota help at 3000 tokens?",
        "No, tokens remain the bottleneck",
        "Yes, throughput immediately doubles",
        "Check both dimensions and actual provider accounting. Coordinate retries at one layer so a quota error does not multiply traffic.",
        1
      ],
      "quiz": [
        "LLM gateway",
        [
          "A fallback is an alternative path used under specified failure conditions.",
          "A router chooses an eligible model for each request type.",
          "A gateway applies shared request policy, accounting and provider adapters."
        ],
        2
      ],
      "extra": [
        "LLM gateway",
        "A gateway applies shared request policy, accounting and provider adapters.",
        [
          "A router chooses an eligible model for each request type.",
          "A fallback is an alternative path used under specified failure conditions.",
          "Rate limits constrain requests, tokens or concurrent activity over a period."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Bind size to each item of [1000, 3000, 6000]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Choose what can be safely reused",
      "definition": "A semantic cache reuses past answers for sufficiently equivalent requests. A prefix cache reuses computation for compatible token prefixes but still generates a fresh continuation.",
      "mins": 18,
      "tags": [
        "Semantic caching",
        "Prefix caching",
        "Multi-tenancy",
        "Context management"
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
                "Semantic caching",
                "A semantic cache reuses past answers for sufficiently equivalent requests."
              ],
              [
                "Prefix caching",
                "A prefix cache reuses computation for compatible token prefixes but still generates a fresh continuation."
              ],
              [
                "Multi-tenancy",
                "Multi-tenancy shares infrastructure while preserving customer boundaries."
              ],
              [
                "Context management",
                "Context management decides which instructions, documents and history enter each request."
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
          "p": "“Can I return this?” has the same wording across stores. One permits seven days and another thirty. Even a perfect semantic match cannot resolve permissions. Scope cache entries by tenant, relevant identity, policy version and locale, then recheck eligibility. Prefer exact matching for decisions with material consequences."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Find same text"
            ],
            [
              "Process",
              "Check tenant"
            ],
            [
              "Check",
              "Check revision"
            ],
            [
              "Result",
              "Reuse or miss"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Key cached answers by (tenant, revision, topic) to isolate tenants\ncache = {(\"north\",\"v2\",\"returns\"):7}\nfor t in [\"north\",\"south\"]:\n    print(cache.get((t,\"v2\",\"returns\"),\"miss\"))",
          "out": "7\nmiss"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Answer caching and prefix caching save different work. An answer hit bypasses generation entirely and may reuse a consequential decision. Prefix reuse still computes a continuation. Cache keys for final answers must encode the conditions that determine correctness."
        },
        {
          "task": "A user's role changes during the cache lifetime. Can a previous answer be displayed?",
          "solution": "Recheck permissions before serving and invalidate access-dependent entries. Time to live alone cannot enforce immediate revocation."
        },
        {
          "bridge": "backend:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "Can two users share an answer cache?",
              "a": "Only with demonstrably equivalent access and context. Scope keys by identity where needed, data revision and policy. Recheck on reads."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "Batching improves throughput while a short request waits behind a long one. How do you expose starvation?",
          "solution": "Mix fixed short and long prompts, plot wait and duration by group and inspect maximum wait. Add an admission or fairness bound."
        },
        {
          "bridge": "agentsstudio:4",
          "name": "Recheck evidence before release"
        }
      ],
      "check": [
        "The wording matches but the policy version changed. Reuse?",
        "Invalidate or recompute",
        "Trust the similarity score",
        "A version change can alter the correct answer without changing the wording. Include index revisions when evidence changes separately.",
        1
      ],
      "quiz": [
        "Multi-tenancy",
        [
          "A prefix cache reuses computation for compatible token prefixes but still generates a fresh continuation.",
          "Multi-tenancy shares infrastructure while preserving customer boundaries.",
          "Context management decides which instructions, documents and history enter each request."
        ],
        1
      ],
      "extra": [
        "Multi-tenancy",
        "Multi-tenancy shares infrastructure while preserving customer boundaries.",
        [
          "A semantic cache reuses past answers for sufficiently equivalent requests.",
          "A prefix cache reuses computation for compatible token prefixes but still generates a fresh continuation.",
          "Context management decides which instructions, documents and history enter each request."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {('north', 'v2', 'returns'): 7} before assigning cache. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind t to each item of ['north', 'south']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Break latency into observable stages",
      "definition": "Token budgets allocate room to instructions, context and generation. Streaming exposes partial output as it becomes available.",
      "mins": 18,
      "tags": [
        "Token budgets",
        "Streaming responses",
        "Time to first token",
        "Throughput vs latency"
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
                "Token budgets",
                "Token budgets allocate room to instructions, context and generation."
              ],
              [
                "Streaming responses",
                "Streaming exposes partial output as it becomes available."
              ],
              [
                "Time to first token",
                "Time to first token measures delay from a defined start to the first generated token."
              ],
              [
                "Throughput vs latency",
                "Throughput measures work per time across requests while latency measures a single request’s wait."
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
          "p": "A request spends 120 ms queued, 80 retrieving, 300 preparing input and 50 producing the first token. TTFT is 550 ms. Another 19 tokens at 25 ms each yield 1025 ms total. Increasing batch size might improve fleet throughput yet add queue delay. Measure both under equivalent load."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "120 queued"
            ],
            [
              "Process",
              "80 retrieval"
            ],
            [
              "Check",
              "350 model start"
            ],
            [
              "Result",
              "550 ms first token"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Sum TTFT stages and add 19 streaming inter-token intervals (25ms each)\nfirst = sum([120,80,300,50])\nprint(first,first+19*25)",
          "out": "550 1025"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Record client and server timestamps at consistent boundaries. A first network byte can be a header or status event. A first generated token can be whitespace. For user experience, define the first meaningful content and track cancellations separately."
        },
        {
          "task": "What is total latency if the later tokens take 15 ms each?",
          "solution": "550 + 19 × 15 = 835 ms. The time to first token is unchanged because the optimization starts afterward."
        },
        {
          "bridge": "backend:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "Where does the TTFT clock start?",
              "a": "Define an explicit request boundary, then time to the first generated token. Measure connection setup and meaningful content separately."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "Workers need 90 seconds to start. Traffic exceeds capacity by 12 jobs per second. Estimate the backlog.",
          "solution": "About 1080 jobs accumulate before new capacity appears. Include drain time, queue limits and cancellation in the scaling plan."
        },
        {
          "bridge": "opsstudio:3",
          "name": "Test throughput with bounded clients"
        }
      ],
      "check": [
        "Which change directly reduces TTFT in this breakdown?",
        "Cut queue wait by 80 ms",
        "Only speed up tokens two through twenty",
        "Later generation affects completion time. Measure first useful content separately from an empty connection event.",
        0
      ],
      "quiz": [
        "Time to first token",
        [
          "Streaming exposes partial output as it becomes available.",
          "Time to first token measures delay from a defined start to the first generated token.",
          "Throughput measures work per time across requests while latency measures a single request’s wait."
        ],
        1
      ],
      "extra": [
        "Time to first token",
        "Time to first token measures delay from a defined start to the first generated token.",
        [
          "Token budgets allocate room to instructions, context and generation.",
          "Streaming exposes partial output as it becomes available.",
          "Throughput measures work per time across requests while latency measures a single request’s wait."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate the arguments to sum and call it before binding first. Check the returned type. A function that mutates in place may return None.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Design a resumable background pipeline",
      "definition": "Batch inference groups requests to reuse compute. Async processing separates acceptance from later completion.",
      "mins": 18,
      "tags": [
        "Batch inference",
        "Async pipelines",
        "Queue-based agents",
        "Idempotent tools"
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
                "Batch inference",
                "Batch inference groups requests to reuse compute."
              ],
              [
                "Async pipelines",
                "Async processing separates acceptance from later completion."
              ],
              [
                "Queue-based agents",
                "A queue-based agent records work for a worker and reports progress through durable state."
              ],
              [
                "Idempotent tools",
                "An idempotent tool prevents redelivery from duplicating a committed effect."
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
          "p": "Batch 105 records in groups of 20. A worker exits after persisting group three but before acknowledging it. Resume with stored completion IDs. For mixed successes track individual rows as well, otherwise a whole-batch retry can reproduce completed writes."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "105 rows"
            ],
            [
              "Process",
              "20 per batch"
            ],
            [
              "Check",
              "6 groups"
            ],
            [
              "Result",
              "3 left"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# List remaining batch indices not yet recorded in completed set\nfrom math import ceil\ncompleted = {0,1,2}\nprint([b for b in range(ceil(105/20)) if b not in completed])",
          "out": "[3, 4, 5]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "The oldest item in a partially filled batch may wait indefinitely when traffic slows. Use a maximum wait in addition to maximum size. Record enqueue and service times separately so slow batching is visible even when model inference is fast."
        },
        {
          "task": "Two workers receive the same final batch and each writes five outputs. What invariant should hold?",
          "solution": "Each logical row and version has one committed output. Use stable row identities and reconcile repeated deliveries before counting completed work."
        },
        {
          "bridge": "backend:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "Which workload tolerates batch inference?",
              "a": "Independent jobs with flexible deadlines, such as overnight classification. Track item-level failures and completion deadlines."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A canary is faster and emits more unsupported answers. Which artifact should be restored?",
          "solution": "Restore the compatible model, prompt, retrieval index, policy and feature flags. Re-run one known refusal and one answer before expanding traffic."
        },
        {
          "bridge": "services:3",
          "name": "Redis, Celery and stale results"
        }
      ],
      "check": [
        "How many untouched groups remain?",
        "Three, including a short final group",
        "Two, because partial groups are discarded",
        "There are six groups indexed zero through five. Define a flush timeout so a small final group does not wait indefinitely.",
        1
      ],
      "quiz": [
        "Queue-based agents",
        [
          "Batch inference groups requests to reuse compute.",
          "A queue-based agent records work for a worker and reports progress through durable state.",
          "An idempotent tool prevents redelivery from duplicating a committed effect."
        ],
        1
      ],
      "extra": [
        "Queue-based agents",
        "A queue-based agent records work for a worker and reports progress through durable state.",
        [
          "Batch inference groups requests to reuse compute.",
          "Async processing separates acceptance from later completion.",
          "An idempotent tool prevents redelivery from duplicating a committed effect."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "2": "Evaluate {0, 1, 2} before assigning completed. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Compare architectures by cost per success",
      "definition": "Retrieval supplies external facts. Training can adapt repeated behaviours. Observability connects outcomes to events, traces, resource use and versions.",
      "mins": 18,
      "tags": [
        "RAG vs fine-tuning",
        "Observability",
        "Cost per request",
        "Cost optimization"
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
                "RAG vs fine-tuning",
                "Retrieval supplies external facts. Training can adapt repeated behaviours."
              ],
              [
                "Observability",
                "Observability connects outcomes to events, traces, resource use and versions."
              ],
              [
                "Cost per request",
                "Request cost includes model, retrieval, tools, infrastructure and retries."
              ],
              [
                "Cost optimization",
                "Optimization looks for the lowest sustainable cost satisfying required quality and latency."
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
          "p": "A cheaper model costs .03 credits per call but resolves only 50 of 100 tickets. A second costs .05 and resolves 90. At one call per ticket, costs per success are .06 and .0556. Include escalations and failed requests. A routing experiment must also measure misclassification costs."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Compare prices"
            ],
            [
              "Process",
              "Count solved"
            ],
            [
              "Check",
              "Include failed calls"
            ],
            [
              "Result",
              "Divide total spend"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compare model tiers by cost per 100 successfully solved requests\nfor price,solved in [(.03,50),(.05,90)]:\n    print(round(100*price/solved,4))",
          "out": "0.06\n0.0556"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "For a two-stage cascade the expected model cost is the cheap call plus the escalation probability times the expensive call. It can exceed direct use if the first model rarely resolves a request. Add retrieval and escalation overhead to compare real architectures."
        },
        {
          "sim": "costAI"
        },
        {
          "task": "A cheap call costs 1, a second costs 5 and 90% escalate. Is it cheaper than going direct?",
          "solution": "Expected spend is 1 + .9 × 5 = 5.5 versus 5. The break-even escalation probability is .8 before other costs."
        },
        {
          "bridge": "backend:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "How would you forecast monthly spend?",
              "a": "Multiply traffic by measured token and tool distributions, include retry rates and fixed costs, then present low, expected and peak scenarios."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "The provider disconnects after 14 words. Can a second provider silently continue?",
          "solution": "Stop the partial answer and mark it unverified. A new attempt needs explicit boundaries. Before first output a fallback can be safe within the remaining deadline."
        },
        {
          "bridge": "modelops:1",
          "name": "Meter a cascade and design cache keys"
        }
      ],
      "check": [
        "Which has lower measured cost per resolution here?",
        "The second model",
        "The first model because each call costs less",
        "Divide all spend by confirmed successes. Check the same representative traffic and confidence bounds before claiming a general saving.",
        0
      ],
      "quiz": [
        "Cost per request",
        [
          "Request cost includes model, retrieval, tools, infrastructure and retries.",
          "Retrieval supplies external facts. Training can adapt repeated behaviours.",
          "Optimization looks for the lowest sustainable cost satisfying required quality and latency."
        ],
        0
      ],
      "extra": [
        "Cost per request",
        "Request cost includes model, retrieval, tools, infrastructure and retries.",
        [
          "Retrieval supplies external facts. Training can adapt repeated behaviours.",
          "Observability connects outcomes to events, traces, resource use and versions.",
          "Optimization looks for the lowest sustainable cost satisfying required quality and latency."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Bind (price, solved) to each item of [(0.03, 50), (0.05, 90)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Compare a cascade against a single model",
      "definition": "A cascade tries a lower-cost candidate and escalates selected requests using an observable rule.",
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
          "p": "Compare always using a larger model with routing by a small model’s confidence. The small call still costs money on escalations. Use held-out labels only to score the simulated choices, never to choose a route."
        },
        {
          "flow": [
            [
              "Step 1",
              "Request"
            ],
            [
              "Step 2",
              "Cheap call"
            ],
            [
              "Step 3",
              "Threshold"
            ],
            [
              "Step 4",
              "Optional escalation"
            ],
            [
              "Step 5",
              "Score and cost"
            ]
          ]
        },
        {
          "setup": "systems"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "# confidence, small correct, large correct\ncases = [(.96,1,1),(.93,0,1),(.65,0,1),(.52,0,0)]\n# Evaluate confidence-threshold cascade routing from small to large model\ndef compare(t):\n    cost = wins = 0\n    # Escalate low-confidence queries at 5x extra cost and tally wins\n    for confidence,small,big in cases:\n        escalate = confidence < t\n        cost += 1 + 5*escalate\n        # Credit cascade accuracy from large model on escalations, else small\n        wins += big if escalate else small\n    return wins,cost\n# Sweep confidence thresholds and compare against direct large-model cost\nfor threshold in (0,.8,.95,1):\n    print(threshold, compare(threshold))\n# Print direct large-model accuracy and cost baseline\nprint(\"direct\",sum(row[2] for row in cases),5*len(cases))\nassert compare(.95)==(3,19)",
          "out": "0 (1, 4)\n0.8 (2, 14)\n0.95 (3, 19)\n1 (3, 24)\ndirect 3 20"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "At high escalation rates the cascade may cost more than direct service. Include retries and infrastructure in a real estimate."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Sweep thresholds on separate validation data. Add a confident but wrong small response. Inspect both quality loss and cost, including cases where the large model fails."
        },
        {
          "bridge": "inference:0",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
          ]
        },
        {
          "iq": [
            {
              "q": "Which optimization saves money safely?",
              "a": "Break down input, output, retries and tool charges. Remove redundant work and recheck cost per verified success."
            }
          ]
        }
      ],
      "check": [
        "Do escalated requests pay for the cheap call?",
        "Yes, both calls were made",
        "No, fallback erases prior cost",
        "At high escalation rates the cascade may cost more than direct service. Include retries and infrastructure in a real estimate.",
        1
      ],
      "quiz": [
        "Compare a cascade against a single model",
        [
          "A cascade tries a lower-cost candidate and escalates selected requests using an observable rule.",
          "Token budgets allocate room to instructions, context and generation. Streaming exposes partial output as it becomes available.",
          "Retrieval supplies external facts. Training can adapt repeated behaviours. Observability connects outcomes to events, traces, resource use and versions."
        ],
        0
      ],
      "transfer": [
        "A router spends ₹1 on every request and escalates 15% to a ₹6 model. What is total cost for exactly 100 requests?",
        "An escalation pays for both calls.",
        190.0,
        "100 + 15 × 6 = 190. Compare to ₹600 for the larger model alone and check critical misses separately on requests that never escalated."
      ],
      "workshop": {
        "block": 4,
        "line": 1,
        "guide": {
          "1": "Evaluate [(0.96, 1, 1), (0.93, 0, 1), (0.65, 0, 1), (0.52, 0, 0)] before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Bind threshold to each item of (0, 0.8, 0.95, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "The invariant is compare(0.95) == (3, 19). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "4": "Evaluate 0 before assigning cost. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Bind (confidence, small, big) to each item of cases. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return (wins, cost) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate confidence < t before assigning escalate. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Update cost using 1 + 5 * escalate. Compare before and after. Mutable objects may also change through another reference.",
          "10": "Update wins using big if escalate else small. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
