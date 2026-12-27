registerChapter({
  "id": "career",
  "icon": "🎤",
  "level": "L6",
  "name": "Interview Prep",
  "desc": "Practice engineering interviews, code and SQL, then present your work with evidence.",
  "intro": [
    "An interview tests how you make decisions with incomplete information. Start by stating the user goal and constraints. Then propose a baseline, show how you would evaluate it and explain when you would change course.",
    "Give a 90-second explanation of one failure you diagnosed. Separate what you measured from what you inferred.",
    "context → choice → evidence → limitation → next experiment"
  ],
  "project": {
    "title": "QueueWise · Defend a release decision",
    "tags": "Python · FastAPI · operations · interview review",
    "brief": "A support shift has exactly 40 slots per 100-ticket batch. The old threshold flags 71 out of 100 held-out examples. Redesign the policy, demonstrate its behaviour through a local service and prepare a release recommendation. Use the QueueWise download for the API, training script, tests and manifests. The standalone solution below covers the ranking experiment.",
    "steps": [
      "Run the local API and the seven tests. Show the response for 42 minutes and two previous contacts, then demonstrate a rejected input. Explain the API version, model revision and decision rule.",
      "Freeze the trained weights. Rank each fresh batch by raw probability and compare with longest wait first at the same 40-slot limit. Break ties by ticket ID. Score FP + 5 × FN on each batch and record paired differences. Check invariance to input order.",
      "Add a validated batch route using the portfolio chapter. Compare its selected IDs with capacity.py. Identify what happens when a batch has duplicate IDs or fewer than 40 tickets. Keep the original online endpoint separate.",
      "Review Dockerfile, k8s/local.yaml and the CI workflow. Draw a request path, define a readiness signal, a release gate and a rollback trigger. Run infrastructure steps only in an authorized test environment. Mark unexecuted checks explicitly."
    ],
    "give": "Submit the code and tests, a reproducible README, a two-policy results table, an example loss case, a service diagram and a one-page release decision. Include a 90-second interview walkthrough. The reference reports mean cost 61.25 versus 74.75 for the rule and 16 wins across 20 synthetic batches.",
    "review": "The experiment addresses batch ranking, not real-time decisions. Both policies use the same fresh batches. The synthetic generator favours logistic models. Report the 13.5-unit mean difference as a simulation result and identify what real data, operational checks and labels you would need before release.",
    "code": "# Standard-library logistic regression and cost simulation for QueueWise\nfrom math import exp\nfrom random import Random\n\n# Standardize wait minutes and repeat counts with a bias term\ndef features(wait_minutes, repeats):\n    return [1.0, (wait_minutes - 30)/30, (repeats - 2)/2]\n\n# Compute sigmoid probability from linear weights and features\ndef probability(w, x):\n    z = sum(a*b for a,b in zip(w,x,strict=True))\n    return 1/(1+exp(-z))\n\n# Generate 500 synthetic labeled tickets from a fixed ground-truth model\ndef sample():\n    rng = Random(29)\n    rows = []\n    # Sample random wait and repeat counts for 500 synthetic tickets\n    for _ in range(500):\n        wait = rng.randint(0,60)\n        repeats = rng.randint(0,4)\n        # Draw binary label from ground-truth logistic probability\n        x = features(wait,repeats)\n        y = int(rng.random() < probability([-1.2,1.6,1.3],x))\n        # Append feature vector and binary target to training pool\n        rows.append((x,y))\n    return rows\n\n# Train logistic regression via batch gradient descent on 300 rows\ndef train():\n    rows = sample()\n    w = [0.0]*3\n    # Run 150 epochs of batch gradient descent on 300 rows\n    for _ in range(150):\n        grad = [0.0]*3\n        # Accumulate cross-entropy gradients across the training slice\n        for x,y in rows[:300]:\n            err = probability(w,x)-y\n            # Accumulate gradient contribution for each linear weight\n            for j in range(3):\n                grad[j] += err*x[j]\n        w = [a-0.5*g/300 for a,g in zip(w,grad)]\n    # Compute asymmetric review cost (FP + 5*FN) at a given cutoff\n    def evaluate(part, cutoff):\n        pairs = [(probability(w,x)>=cutoff,y) for x,y in part]\n        # Tally false positives and false negatives for asymmetric loss\n        fp = sum(alert and not y for alert,y in pairs)\n        fn = sum(not alert and y for alert,y in pairs)\n        return {\"cost\": fp+5*fn, \"fp\":fp, \"fn\":fn, \"alerts\":sum(a for a,y in pairs)}\n    # Pick validation cutoff minimizing cost, breaking ties higher\n    options = [i/20 for i in range(1,21)]\n    threshold = min(options,key=lambda t:(evaluate(rows[300:400],t)[\"cost\"],-t))\n    test = rows[400:]\n    # Compare tuned model against review-none and review-all baselines\n    report = {\"validation\":evaluate(rows[300:400],threshold),\n              \"test\":evaluate(test,threshold),\n              # Compute baseline costs for reviewing zero vs all test tickets\n              \"review_none_cost\":5*sum(y for _,y in test),\n              \"review_all_cost\":sum(1-y for _,y in test)}\n    return {\"version\":\"qw-1\",\"weights\":w,\"cutoff\":threshold,\"report\":report}\n\n\n# Generate a 100-ticket batch for capacity-constrained comparison\ndef new_batch(seed):\n    rng = Random(seed)\n    rows = []\n    # Draw 100 synthetic tickets with wait and repeat counts\n    for ticket in range(100):\n        minutes = rng.randrange(61)\n        repeats = rng.randrange(5)\n        # Sample synthetic outcome and keep ticket tuple for ranking\n        x = features(minutes,repeats)\n        label = int(rng.random() < probability([-1.2,1.6,1.3],x))\n        # Store ticket tuple with raw wait minutes and feature vector\n        rows.append((ticket, minutes, x, label))\n    return rows\n\n# Evaluate top-k capacity selection and verify order invariance\ndef metrics(rows, ranking, capacity):\n    if not 0 <= capacity <= len(rows):\n        raise ValueError(\"invalid capacity\")\n    # Sort tickets descending by policy score with deterministic ID tie-break\n    ranked = sorted(rows,key=lambda row:(-ranking(row),row[0]))\n    picked = {row[0] for row in ranked[:capacity]}\n    assert len(picked)==capacity\n    # Count false positives inside capacity and missed positives outside\n    fp = sum(i in picked and not y for i,_,_,y in rows)\n    fn = sum(i not in picked and y for i,_,_,y in rows)\n    return fp+5*fn, fp, fn\n\n# Benchmark wait-time heuristic against trained model over 20 batches\ndef compare():\n    w = train()[\"weights\"]\n    policies = {\"wait\":lambda row:row[1],\n                # Store scored batch losses for wait heuristic and trained model\n                \"model\":lambda row:probability(w,row[2])}\n    costs = {name:[] for name in policies}\n    # Score each batch under both policies with a 40-ticket cap\n    for seed in range(100,120):\n        rows = new_batch(seed)\n        # Evaluate each policy under a fixed 40-ticket review capacity\n        for name,rule in policies.items():\n            loss,fp,fn = metrics(rows,rule,40)\n            assert metrics(rows[::-1],rule,40)==(loss,fp,fn)\n            # Record batch cost after verifying reverse-order invariance\n            costs[name].append(loss)\n    for name,values in costs.items():\n        print(name,\"mean cost per batch\",round(sum(values)/len(values),2))\n    # Compute per-batch cost savings of model over wait heuristic\n    diff = [w-m for w,m in zip(costs[\"wait\"],costs[\"model\"],strict=True)]\n    print(\"Mean savings\",round(sum(diff)/len(diff),2))\n    print(\"Batches won\",sum(d>0 for d in diff),\"of\",len(diff))\n\n# Run multi-batch policy comparison when executed as a script\nif __name__==\"__main__\":\n    compare()",
    "out": "wait mean cost per batch 74.75\nmodel mean cost per batch 61.25\nMean savings 13.5\nBatches won 16 of 20"
  },
  "lessons": [
    {
      "title": "ML Interview Questions",
      "definition": "An ML interview case asks you to connect a target, available data and evaluation design to a decision.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Answer a machine-learning design question with numbers"
        },
        {
          "p": "An interviewer asks, “Would you ship a model with 57% accuracy?” Start by asking what a positive decision triggers, what each error costs, how many cases can be reviewed and how the test set was formed. Then reconstruct the counts. A single percentage cannot tell you whether the proposed policy helps this user."
        },
        {
          "flow": [
            [
              "Cases",
              "32 positive, 68 negative"
            ],
            [
              "Decisions",
              "71 flagged"
            ],
            [
              "Errors",
              "41 false, 2 missed"
            ],
            [
              "Result",
              "57 correct"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "There are 30 true positives, 41 false positives, two false negatives and 27 true negatives. Accuracy is 57%, below the 68% achieved by always predicting negative. Recall is 30/32 or 93.75%. Precision is 30/71 or about 42.25%. With a missed case costing five, the model costs 51 units versus 160 for predicting negative and 68 for predicting positive."
        },
        {
          "lang": "python",
          "label": "Reconstruct the QueueWise test report",
          "code": "# Confusion matrix counts from the QueueWise evaluation split\ntp,fp,fn,tn = 30,41,2,27\nn = tp+fp+fn+tn\n# Compute accuracy, precision, recall, and asymmetric FN cost\nprint(\"accuracy\", (tp+tn)/n)\nprint(\"precision\", round(tp/(tp+fp),4))\nprint(\"recall\", tp/(tp+fn))\n# Weight missed positives 5x higher than false alarms\nprint(\"cost\", fp+5*fn)"
        },
        {
          "sim": "qwcost"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Give a recommendation with conditions"
        },
        {
          "p": "A strong answer is “The cost is promising under this loss function, but I would hold release for a 40-slot queue because the model flags 71 tickets. I would compare capacity-constrained policies on representative future data and check subgroup errors.” If pushed on uncertainty, explain how a paired resample preserves the same cases across candidate and baseline."
        },
        {
          "iq": [
            {
              "q": "How would leakage change your confidence in the comparison?",
              "a": "If a feature records resolution information unavailable at prediction time, all metrics from that evaluation become suspect. Rebuild the feature table at the prediction cutoff and repeat the split."
            }
          ]
        },
        {
          "task": "A reviewer says accuracy is the only objective. Which constant baseline beats the model under that objective?",
          "solution": "Never flagging a case gives 68 correct out of 100. Acknowledge it and clarify whether accuracy matches the cost of missed cases before changing metrics."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://scikit-learn.org/stable/modules/model_evaluation.html\">scikit-learn.org ↗</a>"
        }
      ],
      "tags": [
        "interview",
        "metric selection",
        "confusion matrix"
      ],
      "mins": 8,
      "check": [
        "Which number measures how many actual positives the model caught?",
        "30/32",
        "30/71",
        "The first denominator counts true positives plus misses. The second counts alerts.",
        1
      ],
      "quiz": [
        "ML Interview Questions",
        [
          "An ML interview case asks you to connect a target, available data and evaluation design to a decision.",
          "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations.",
          "A coding round assesses correct implementation, complexity analysis and handling of edge cases."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Evaluate (30, 41, 2, 27) before assigning (tp, fp, fn, tn). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute tp + fp + fn and tn before applying Add. Track units or tensor dimensions, then write the result beside n.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "DL & LLM Questions",
      "definition": "An LLM design interview tests whether you can reason about context, reliability, cost and risk.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Handle a deep-learning follow-up without bluffing"
        },
        {
          "p": "A common interview sequence moves from “Explain attention” to “Why did serving run out of memory?” Define queries as the information each position seeks, keys as matching representations and values as the content mixed. A head scales dot products by the square root of key width, masks forbidden positions, applies softmax and uses the probabilities to combine values."
        },
        {
          "flow": [
            [
              "Input",
              "Token vectors"
            ],
            [
              "Match",
              "Scaled QKᵀ"
            ],
            [
              "Normalize",
              "Mask then softmax"
            ],
            [
              "Output",
              "Weighted values"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "During autoregressive decoding past keys and values can be cached. For a dense cache, multiply two tensors by layer count, KV heads, head width, bytes per scalar, retained tokens and batch size. With 32 layers, eight KV heads, width 128, two bytes and 8,192 tokens that is 1 GiB per sequence. Four independent sequences need 4 GiB just for cache payload."
        },
        {
          "lang": "python",
          "label": "Raw KV-cache estimate · grouped-query example",
          "code": "# Estimate FP16 KV-cache GiB for 32 layers, 8 KV heads, head_dim=128\ndef cache_gib(tokens,batch):\n    return 2*32*8*128*2*tokens*batch/2**30\n# Verify KV-cache size scales linearly with total tokens * batch\nprint(cache_gib(8192,4))\nassert cache_gib(8192,4)==cache_gib(16384,2)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Switch from mechanism to diagnosis"
        },
        {
          "p": "If asked why a RAG answer is wrong, inspect whether the correct source existed, was retrieved, survived prompt assembly and actually supported the generated claim. Separate retrieval recall from answer correctness. To reduce memory, compare shorter retained context, grouped KV heads where supported and lower cache precision. Measure quality after every change."
        },
        {
          "iq": [
            {
              "q": "When would you choose retrieval over fine-tuning?",
              "a": "Use retrieval to supply changing, permission-scoped facts and auditable evidence. Use adaptation for stable behaviour when examples show a repeatable gap. A system can use both. Compare with a simpler prompt baseline."
            }
          ]
        },
        {
          "task": "The interviewer doubles retained tokens and halves concurrent sequences. What happens to this cache estimate?",
          "solution": "The product stays the same if all other dimensions and precision remain unchanged. Compute time and scheduling behaviour may still change."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/1706.03762\">arxiv.org ↗</a>"
        }
      ],
      "tags": [
        "attention",
        "RAG design",
        "inference memory"
      ],
      "mins": 8,
      "check": [
        "Which head count enters a grouped-query KV-cache estimate?",
        "Key-value heads",
        "Always the number of query heads",
        "Several queries can share one set of stored keys and values.",
        1
      ],
      "quiz": [
        "DL & LLM Questions",
        [
          "A take-home assignment is a bounded work sample assessed for correctness and reproducibility.",
          "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations.",
          "An LLM design interview tests whether you can reason about context, reliability, cost and risk."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "The invariant is cache_gib(8192, 4) == cache_gib(16384, 2). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Return 2 * 32 * 8 * 128 * 2 * tokens * batch / 2 ** 30 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Python Coding Rounds",
      "definition": "A coding round assesses correct implementation, complexity analysis and handling of edge cases.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Solve a rolling-maximum problem aloud"
        },
        {
          "p": "Given request latencies and window size k, return the maximum in each consecutive window. Clarify invalid inputs, ties and whether data can arrive as a stream. For [4,2,2,7,1] and k=3 the answer is [4,7,7]. A straightforward reference scans every window and costs O(nk). Use it to check an optimized solution."
        },
        {
          "flow": [
            [
              "New index",
              "Drop expired front"
            ],
            [
              "Compare",
              "Remove weaker tails"
            ],
            [
              "Append",
              "Store current index"
            ],
            [
              "Emit",
              "Front value"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "Keep indices in a deque with values in decreasing order. An older value no larger than a new one can never be needed again. The new one is at least as large and expires later. Remove expired indices from the front. Once the first full window exists, the front always points to its maximum."
        },
        {
          "lang": "python",
          "label": "Complete solution · standard library",
          "code": "# Compute sliding-window maxima in O(n) time using a monotonic deque\nfrom collections import deque\ndef maxima(a,k):\n    # Reject invalid window sizes outside [1, len(a)]\n    if not 1<=k<=len(a):\n        raise ValueError(\"invalid window\")\n    # Store indices in decreasing value order within window [i-k+1, i]\n    q,out = deque(),[]\n    for i,x in enumerate(a):\n        # Evict indices that have slid past the left window edge\n        while q and q[0]<=i-k:\n            q.popleft()\n        # Drop smaller tail elements that cannot win future windows\n        while q and a[q[-1]]<=x:\n            q.pop()\n        q.append(i)\n        # Emit the front index value once the first full window forms\n        if i>=k-1:\n            out.append(a[q[0]])\n    return out\n# Validate sliding-window outputs on standard and edge inputs\nassert maxima([4,2,2,7,1],3)==[4,7,7]\nassert maxima([5,5,3,2],2)==[5,5,3]\nprint(maxima([3,1,4],1))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Prove complexity and tie behaviour"
        },
        {
          "p": "An individual insertion can remove many entries, but each index enters once and can leave only once. Total work is O(n) and auxiliary space O(k), excluding output. Using ≤ in the tail comparison favours the newest tied maximum. If asked for the earliest tied index, remove only strictly smaller values."
        },
        {
          "iq": [
            {
              "q": "Why store indices instead of values?",
              "a": "Expiry depends on position. Equal values can have different expiration times. Indices preserve that information and let you return positions if requested."
            }
          ]
        },
        {
          "task": "Trace [5,5,3,2] with k=2. Which index remains after the second 5 arrives?",
          "solution": "Index one replaces index zero under the ≤ rule. The three maxima are 5, 5 and 3. Also test k=1 and k equal to the whole array."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.python.org/3/library/collections.html\">docs.python.org ↗</a>"
        }
      ],
      "tags": [
        "coding interview",
        "deque",
        "sliding window"
      ],
      "mins": 8,
      "check": [
        "What is the total number of deque insertions for n values?",
        "n",
        "n times k",
        "Every input index enters exactly once.",
        0
      ],
      "quiz": [
        "Python Coding Rounds",
        [
          "A coding round assesses correct implementation, complexity analysis and handling of edge cases.",
          "A SQL exercise tests reasoning about row grain, keys, missing values and aggregation.",
          "An ML interview case asks you to connect a target, available data and evaluation design to a decision."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 4,
        "guide": {
          "21": "The invariant is maxima([4, 2, 2, 7, 1], 3) == [4, 7, 7]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "The invariant is maxima([5, 5, 3, 2], 2) == [5, 5, 3]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Enter this branch only if not 1 <= k <= len(a) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Evaluate (deque(), []) before assigning (q, out). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Bind (i, x) to each item of enumerate(a). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "19": "Return out to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Stop the normal path with ValueError('invalid window'). Follow the nearest matching handler and check what state has already been written.",
          "10": "Recheck q and q[0] <= i - k before every iteration. Identify the update or exit that guarantees termination.",
          "13": "Recheck q and a[q[-1]] <= x before every iteration. Identify the update or exit that guarantees termination.",
          "15": "Call q.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Enter this branch only if i >= k - 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "11": "Call q.popleft and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call q.pop and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Call out.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "SQL Rounds",
      "definition": "A SQL exercise tests reasoning about row grain, keys, missing values and aggregation.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Calculate completion rate from a noisy event log"
        },
        {
          "p": "A table stores repeated status updates for each ticket. Report the fraction of each team’s tickets whose latest status is done, including teams with no tickets. Before writing SQL, state the grain. You need one current row per ticket, then one summary row per team. Counting events directly gives extra weight to busy tickets."
        },
        {
          "flow": [
            [
              "Events",
              "Repeated updates"
            ],
            [
              "Window",
              "Newest per ticket"
            ],
            [
              "Left join",
              "Keep empty teams"
            ],
            [
              "Aggregate",
              "Done / tickets"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "Rank by event time descending and break ties by a unique event ID. Use ROW_NUMBER so only one row wins. The latest-row condition belongs inside the join condition to preserve empty teams. Multiplying by 1.0 avoids integer division. NULLIF makes the rate undefined when a team has no tickets. The fixture assigns A a rate of 0.5 and B a NULL rate."
        },
        {
          "lang": "sql",
          "label": "SQLite · paste into a new in-memory database",
          "code": "-- Define team list and raw ticket status event log\nWITH teams(team) AS (VALUES ('A'),('B')),\nevents(id,ticket,team,ts,status) AS (\n  -- Seed sample ticket transition events across timestamps\n  VALUES (1,1,'A',10,'open'),(2,1,'A',11,'done'),\n         (3,2,'A',10,'done'),(4,2,'A',10,'open')\n-- Rank events per ticket by latest timestamp and tie-break id\n), ranked AS (\n SELECT *, ROW_NUMBER() OVER (\n   -- Order per-ticket history newest-first with id tie-breaker\n   PARTITION BY ticket ORDER BY ts DESC,id DESC\n ) AS rn FROM events\n)\n-- Aggregate latest ticket status per team and compute done rate\nSELECT t.team, COUNT(r.ticket) AS tickets,\n  1.0*SUM(CASE WHEN r.status='done' THEN 1 ELSE 0 END)\n  /NULLIF(COUNT(r.ticket),0) AS done_rate\n-- Preserve teams with zero tickets via LEFT JOIN\nFROM teams t LEFT JOIN ranked r\n ON t.team=r.team AND r.rn=1\nGROUP BY t.team ORDER BY t.team"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Discuss alternate interpretations"
        },
        {
          "p": "If a ticket changes teams, this query credits its latest team. If the requested denominator is tickets originally assigned during a week, derive the initial assignment separately and join to an as-of status. Filter to events known before a cutoff before ranking, otherwise future updates leak into historical reports."
        },
        {
          "iq": [
            {
              "q": "What happens if you put r.rn=1 in the WHERE clause instead?",
              "a": "Team B’s NULL-extended row fails the condition. The left join effectively loses teams without matching status rows."
            }
          ]
        },
        {
          "task": "Add a later reopened event for ticket 1. How does team A change?",
          "solution": "Ticket 1 is now open and ticket 2 was already open. Team A still has two tickets, but its done rate becomes zero."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.sqlite.org/windowfunctions.html\">sqlite.org ↗</a>"
        }
      ],
      "tags": [
        "SQL interview",
        "window functions",
        "denominator"
      ],
      "mins": 9,
      "check": [
        "Which count excludes the placeholder row for a team without tickets?",
        "COUNT(r.ticket)",
        "COUNT(*)",
        "The ticket ID is NULL on the unmatched left-join row.",
        0
      ],
      "quiz": [
        "SQL Rounds",
        [
          "A résumé summarizes relevant experience and evidence in a format people and parsing software can read.",
          "A technical profile connects public claims to inspectable work and clear ownership.",
          "A SQL exercise tests reasoning about row grain, keys, missing values and aggregation."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 8,
        "guide": {}
      }
    },
    {
      "title": "Take-home Assignments",
      "definition": "A take-home assignment is a bounded work sample assessed for correctness and reproducibility.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Deliver a small, complete experiment"
        },
        {
          "p": "You receive a CSV and a request to predict ticket escalation. Before coding, read the required output, time limit, allowed tools, data handling requirements and scoring rule. Write down when the decision is made and what a row represents. If the label definition is ambiguous, state the assumption and the risk it creates."
        },
        {
          "flow": [
            [
              "Scope",
              "Define target"
            ],
            [
              "Baseline",
              "Simple rule"
            ],
            [
              "Candidate",
              "Honest comparison"
            ],
            [
              "Report",
              "Failures and rerun"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "Spend the first pass checking duplicate IDs, missingness, leakage and class balance. Freeze a split matching the use case. Build a constant or rule-based baseline before tuning a model. Keep preprocessing inside the fitted pipeline. Compare on the same examples and inspect false positives and false negatives. Leave time for a clean run from the documented entry point."
        },
        {
          "lang": "text",
          "label": "Example three-hour plan · adapt to the stated assignment",
          "code": "00–20 min    Confirm task, scoring rule, inputs and exclusions\n20–50 min    Audit data and freeze a split\n50–80 min    Establish a baseline and test the metric\n80–120 min   Fit one candidate with reproducible preprocessing\n120–145 min  Compare errors and inspect important slices\n145–180 min  Rerun, write findings and check submission files"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Submit evidence the reviewer can use"
        },
        {
          "p": "Deliver the requested artifact first. Include dependency versions, a short command, seed, evaluation script, assumptions, a result table and limitations. Use synthetic fixtures for public examples. Respect restrictions on publishing the assignment or using external tools. If a helper was allowed and materially contributed, describe your use and the checks you performed."
        },
        {
          "iq": [
            {
              "q": "What do you do when a complex candidate loses to a simple baseline?",
              "a": "Report the loss, verify comparison conditions, inspect a useful failure slice and recommend the simpler baseline if it meets requirements. An honest comparison is valuable evidence."
            }
          ]
        },
        {
          "task": "Only 20 minutes remain and your model runs solely in a notebook with hidden state. What comes first?",
          "solution": "Restart and execute in order, remove machine-specific paths and write a reproduction command. Verify that the required output file exists before polishing plots."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.pytest.org/en/stable/getting-started.html\">docs.pytest.org ↗</a>"
        },
        {
          "h": "A take-home you can defend"
        },
        {
          "p": "Set aside 150 minutes. Spend 15 clarifying the prediction boundary, 35 auditing and splitting, 40 fitting a baseline and a challenger, 30 investigating failures and 30 preparing a reproducible handoff. Show an idea that failed and why you rejected it. The example enforces a modest completeness check on the submission."
        },
        {
          "code": "# Compare required take-home deliverables against submitted artifacts\nrequired = {\"data card\",\"split\",\"baseline\",\"error slices\",\"tests\",\"run command\"}\nsubmitted = {\"baseline\",\"split\",\"tests\",\"run command\"}\nprint(\"still missing\",sorted(required-submitted))",
          "label": "A take-home you can defend",
          "lang": "python",
          "verify": "run",
          "out": "still missing ['data card', 'error slices']"
        },
        {
          "task": "Your reviewer halves capacity without warning. What must you revisit?",
          "solution": "Choose a new operating point on development data. Explain the expected impact on misses and workload. Treat the old test report as historical evidence. Submit a pull request with an explicit decision and a failing fixture for a peer to review."
        }
      ],
      "tags": [
        "take-home",
        "timeboxing",
        "error analysis"
      ],
      "mins": 18,
      "check": [
        "Where should feature selection using labels occur?",
        "Inside the training fold",
        "Before splitting the full dataset",
        "Validation labels must not influence the candidate’s feature choices.",
        1
      ],
      "quiz": [
        "Take-home Assignments",
        [
          "A SQL exercise tests reasoning about row grain, keys, missing values and aggregation.",
          "A technical profile connects public claims to inspectable work and clear ownership.",
          "A take-home assignment is a bounded work sample assessed for correctness and reproducibility."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Resume & ATS Optimization",
      "definition": "A résumé summarizes relevant experience and evidence in a format people and parsing software can read.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Write a technically defensible project bullet"
        },
        {
          "p": "A resume bullet is a claim you might need to defend at a whiteboard. Name what you built, the method, the evaluation setting and the result. An applicant tracking system may parse headings and dates, but screening practices vary. Use conventional headings, a readable layout and the file format the employer requests. Avoid unsupported claims about guaranteed ranking."
        },
        {
          "flow": [
            [
              "Role",
              "Read requirements"
            ],
            [
              "Evidence",
              "Match projects"
            ],
            [
              "Bullet",
              "State method and result"
            ],
            [
              "Review",
              "Verify each number"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "For an API-focused role, lead with typed inputs, contract tests and deployment boundaries. For an ML role, lead with data splits, baseline comparisons and failure analysis. The QueueWise result improves weighted cost by 17 units relative to always reviewing, or 25% of 68. State the synthetic setting and review load. Do not convert those units into company revenue or production savings."
        },
        {
          "lang": "text",
          "label": "Worked rewrite · adapt only after doing the work",
          "code": "Weak\nWorked on machine learning and cloud deployment.\n\nEvidence-based example\nEvaluated a logistic ticket classifier on 100 held-out synthetic cases.\nReduced weighted error cost from 68 to 51 versus review-all.\nIdentified that 71 alerts exceeded the planned 40-review capacity."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Make skills inspectable"
        },
        {
          "p": "A skills list should reflect tools you can explain. Link a relevant public repository with a working README and remove private data. Copy the exported document into plain text to check reading order and missing characters. Tailor wording to the role truthfully. A private exercise you only read should remain a learning note until you perform and verify it yourself."
        },
        {
          "iq": [
            {
              "q": "How should a tutorial-derived project appear?",
              "a": "Identify the starting point and give credit. Describe your own extensions, experiments and tests separately. Be able to reproduce the numbers and discuss what failed."
            }
          ]
        },
        {
          "task": "Rewrite the result if you did only the validation test and never deployed it.",
          "solution": "Say “Evaluated a synthetic ticket classifier offline and identified a capacity violation.” Do not claim live deployment or user impact."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/\">careerservices.fas.harvard.edu ↗</a>"
        }
      ],
      "tags": [
        "resume",
        "ATS",
        "evidence"
      ],
      "mins": 8,
      "check": [
        "Which figure is defensible in the example?",
        "25% lower weighted cost than review-all on this synthetic split",
        "25% lower real operating expenses",
        "The experiment measured a defined error cost on synthetic examples only.",
        1
      ],
      "quiz": [
        "Resume & ATS Optimization",
        [
          "A take-home assignment is a bounded work sample assessed for correctness and reproducibility.",
          "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations.",
          "A résumé summarizes relevant experience and evidence in a format people and parsing software can read."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "LinkedIn & GitHub Branding",
      "definition": "A technical profile connects public claims to inspectable work and clear ownership.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Connect your profile to verifiable work"
        },
        {
          "p": "A technical profile helps a reader find evidence for the role you want. Choose a few public projects that demonstrate different skills. For an AI engineering role, one can show rigorous evaluation, another a reliable inference API and another a grounded retrieval system. Each pinned project should work independently for a visitor who has no access to your laptop."
        },
        {
          "flow": [
            [
              "Profile",
              "Role and focus"
            ],
            [
              "Pinned repository",
              "Clear demo path"
            ],
            [
              "Results",
              "Evidence and limits"
            ],
            [
              "Contact",
              "Professional channel"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "Open the profile as a signed-out visitor. Confirm repository visibility, screenshots, links and example data. Write a short project summary covering the question, the comparison and what surprised you. On LinkedIn, describe your actual role and indicate when a project is a self-directed exercise. Link to the specific report or release that supports the result."
        },
        {
          "lang": "markdown",
          "label": "Example project summary for a completed personal extension",
          "code": "# Project spotlight\nQuestion: Can a low-cost model prioritize a fixed review queue?\nMy extension: Compare a fixed threshold with a capacity-limited policy.\nEvidence: Link the held-out report and exact experiment command.\nLimitation: Synthetic traffic cannot establish real staffing impact.\nNext experiment: Evaluate label delay and recent traffic separately."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Distinguish team work from personal work"
        },
        {
          "p": "List concrete responsibilities, credit collaborators and respect employer or assignment confidentiality. If the original repository is private, publish a separate sanitized example only when authorized. Keep personal contact details to the level you intend to expose publicly. A reproducible project and a thoughtful decision log are stronger evidence than an activity count alone."
        },
        {
          "iq": [
            {
              "q": "How do you make a forked repository informative?",
              "a": "Link the upstream source, summarize your changes, point to relevant commits and report an independent test or experiment. Avoid implying ownership of the whole upstream system."
            }
          ]
        },
        {
          "task": "A profile headline says “deployed ML services” but the demo uses recorded responses. How should the claim change?",
          "solution": "Label the demo as a recorded walkthrough and describe any real local service separately. Link the deployment proof only when such a deployment exists."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.github.com/en/account-and-profile/how-tos/profile-customization/pinning-items-to-your-profile\">docs.github.com ↗</a>"
        }
      ],
      "tags": [
        "GitHub",
        "LinkedIn",
        "project narrative"
      ],
      "mins": 8,
      "check": [
        "What should a project link make easy to inspect?",
        "The work supporting the claim",
        "Only the total number of commits",
        "A reviewer needs to connect the stated contribution to an artifact or experiment.",
        1
      ],
      "quiz": [
        "LinkedIn & GitHub Branding",
        [
          "A take-home assignment is a bounded work sample assessed for correctness and reproducibility.",
          "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations.",
          "A technical profile connects public claims to inspectable work and clear ownership."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "HR & Salary Talk",
      "definition": "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Explain a trade-off and ask precise offer questions"
        },
        {
          "p": "A behavioural question asks for evidence of how you acted. Use situation, task, action and result to give a compact answer. State your contribution, what alternatives you considered, what evidence changed your decision and what you learned. Use coursework or a personal project honestly when you have no production experience."
        },
        {
          "flow": [
            [
              "Situation",
              "Limited review team"
            ],
            [
              "Task",
              "Choose a policy"
            ],
            [
              "Action",
              "Compare cost and load"
            ],
            [
              "Result",
              "Hold infeasible release"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the answer"
        },
        {
          "p": "A practice answer is “In a synthetic support exercise I compared a classifier with two constant rules. I found that it reduced weighted error cost to 51 from 68 for reviewing every case. I also checked workload and found it flagged 71 cases for a 40-slot queue. I recommended holding the release and testing constrained ranking.” Follow with the next experiment instead of inventing an outcome."
        },
        {
          "lang": "text",
          "label": "Practice dialogue · replace examples with your own experience",
          "code": "Recruiter: What are you looking for in your next role?\nCandidate: I want ownership of evaluation and inference reliability.\n           How does this team measure a successful model release?\n\nRecruiter: Do you have questions about the package?\nCandidate: Could you share the fixed range, variable-pay criteria\n           and any one-time components separately?\n           I would also like to understand the review cycle."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Make compensation terms comparable"
        },
        {
          "p": "Ask which figures are fixed pay, target variable compensation, one-time payments or equity. Ask about payment timing, eligibility, vesting, review cycles, location, notice expectations and any repayment conditions. Compare written components on the same time horizon. A target bonus is conditional. Request time to review unclear terms and avoid inventing competing offers."
        },
        {
          "iq": [
            {
              "q": "How should you respond to an unfamiliar framework question?",
              "a": "State what you have used, identify the closest concept you know and describe a small experiment to verify your understanding. Avoid claiming experience you do not have."
            }
          ]
        },
        {
          "task": "An interviewer asks about a failure. Rewrite “the data was bad” with ownership.",
          "solution": "Explain which validation you missed, how it affected evaluation, the check you added and what evidence showed the fix worked. If you have no measured result, say what remains unknown."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://careerservices.fas.harvard.edu/channels/prepare-for-an-interview/\">careerservices.fas.harvard.edu ↗</a>"
        }
      ],
      "tags": [
        "behavioural interview",
        "STAR",
        "compensation"
      ],
      "mins": 9,
      "check": [
        "Which statement is most useful when a package combines fixed and variable pay?",
        "Ask for the fixed, target and one-time components in writing",
        "Treat the full headline number as guaranteed recurring pay",
        "Components can have different timing and eligibility. Clarifying them prevents an inaccurate comparison.",
        1
      ],
      "quiz": [
        "HR & Salary Talk",
        [
          "A résumé summarizes relevant experience and evidence in a format people and parsing software can read.",
          "A take-home assignment is a bounded work sample assessed for correctness and reproducibility.",
          "A behavioural discussion explores decisions, collaboration and expectations through concrete past situations."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Solve a timed SQL and Python reconciliation",
      "definition": "Reconciliation compares results across two implementations and explains differences in rows or totals.",
      "blocks": [
        {
          "p": "A hiring exercise gives you repeated decisions for each ticket. Report the latest known review count at time five. Resolve ties using event ID. Solve the problem using SQL, then write an independent Python reference and compare them. Allow yourself fifteen minutes before looking at the code."
        },
        {
          "flow": [
            [
              "Events",
              "Five status changes"
            ],
            [
              "Cutoff",
              "Time ≤ 5"
            ],
            [
              "Tie break",
              "Largest event ID"
            ],
            [
              "Aggregate",
              "One review"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Ticket A has two events at time four. Event two wins and requests review. B has a later update at time six that is not yet visible, so its earlier zero stands. C contributes zero. A query that ranks all events and filters away future winners afterwards would incorrectly remove B from the denominator."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "career"
        },
        {
          "lang": "python",
          "label": "lab_career.py",
          "code": "# Load synthetic ticket flag events into an in-memory SQLite table\nimport sqlite3\nrows = [(1,\"A\",4,0),(2,\"A\",4,1),(3,\"B\",2,0),(4,\"B\",6,1),(5,\"C\",5,0)]\n# Create in-memory table and insert sample ticket flag events\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE e(id INTEGER,ticket TEXT,t INTEGER,flag INTEGER)\")\n# Query latest status per ticket up to t<=5 using ROW_NUMBER\ndb.executemany(\"INSERT INTO e VALUES (?,?,?,?)\",rows)\nanswer = db.execute(\"\"\"\nWITH ranked AS (\n SELECT flag, ROW_NUMBER() OVER (\n  PARTITION BY ticket ORDER BY t DESC,id DESC) AS rn\n FROM e WHERE t<=?\n)\nSELECT COUNT(*),COALESCE(SUM(flag),0) FROM ranked WHERE rn=1\n\"\"\",(5,)).fetchone()\n# Recompute the same latest-per-ticket reconciliation in pure Python\nlatest = {}\nfor i,key,t,flag in reversed(rows):\n    # Keep only the newest event per ticket at or before t=5\n    if t<=5 and (key not in latest or (t,i)>latest[key][:2]):\n        latest[key]=(t,i,flag)\n# Assert SQL and Python aggregations match exactly\nref = len(latest),sum(item[2] for item in latest.values())\nassert answer==ref==(3,1)\nprint(\"Tickets, reviews\",answer)",
          "out": "Tickets, reviews (3, 1)"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Explain your invariant aloud. After each Python update the dictionary stores the largest eligible pair of timestamp and ID seen for that ticket. The SQL window imposes the same total order independently. With a unique event ID the result is deterministic. In a larger system verify whether event time or arrival time should define eligibility."
        },
        {
          "task": "Reverse the input order. Does the result change? Then remove the SQL tie breaker and explain the risk.",
          "solution": "With both ordering keys, the result stays fixed. Without the unique secondary key, rows at time four are peers and either one may be selected. One lucky run cannot prove determinism."
        },
        {
          "bridge": "career:3",
          "name": "SQL Rounds"
        }
      ],
      "tags": [
        "Chapter lab",
        "SQLite",
        "window function",
        "independent test"
      ],
      "mins": 14,
      "check": [
        "Where must the as-of filter be applied?",
        "Before the window ranks events",
        "Only after choosing the latest event in all history",
        "Future events must not compete with earlier eligible events.",
        0
      ],
      "quiz": [
        "Solve a timed SQL and Python reconciliation",
        [
          "A SQL exercise tests reasoning about row grain, keys, missing values and aggregation.",
          "Reconciliation compares results across two implementations and explains differences in rows or totals.",
          "An LLM design interview tests whether you can reason about context, reliability, cost and risk."
        ],
        1
      ],
      "transfer": [
        "A revised pipeline cuts p95 from 800 to 600 ms on matched traffic. What is the relative reduction in percent?",
        "Use the original value as baseline.",
        25.0,
        "200/800 = 25%. Describe concurrency, sample size and quality guardrail. Calling this 25% higher throughput would require a separate measurement."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate [(1, 'A', 4, 0), (2, 'A', 4, 1), (3, 'B', 2, 0), (4, 'B', 6, 1)… before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate the arguments to sqlite3.connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "5": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Call db.executemany and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Evaluate the arguments to db.execute('\\nWITH ranked AS (\\n SELECT flag, ROW_NUMBER() OVER… and call it before binding answer. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate {} before assigning latest. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Bind (i, key, t, flag) to each item of reversed(rows). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Evaluate (len(latest), sum((item[2] for item in latest.values()))) before assigning ref. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "The invariant is answer == ref == (3, 1). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Enter this branch only if t <= 5 and (key not in latest or (t, i) > latest[key][:2]) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Evaluate (t, i, flag) before assigning latest[key]. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    }
  ]
});
