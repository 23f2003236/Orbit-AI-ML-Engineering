registerChapter({
  "id": "projects",
  "icon": "🧰",
  "level": "L6",
  "name": "Projects Portfolio",
  "desc": "Turn a working prototype into a project with measurable results and a reproducible demo.",
  "intro": [
    "A portfolio project is a testable claim. “I built search” is vague. “On these labelled questions hybrid retrieval recovered two more exact product IDs” gives a reviewer something to verify.",
    "Save one failure before your change, a repeatable command and the result after the change.",
    "problem → baseline → intervention → measurements → remaining failure"
  ],
  "lessons": [
    {
      "title": "What Makes a Good Project",
      "definition": "A project brief identifies a user, decision, measurable outcome and scope.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Make a project claim someone can test"
        },
        {
          "p": "Start with a decision a named user needs to make. “Predict escalation risk” leaves open what happens next. “Choose which 40 of today’s 100 tickets a reviewer should inspect” defines an input, a decision time and a constraint. A reviewer can now ask whether your solution beats an obvious rule and whether the user could actually operate it."
        },
        {
          "flow": [
            [
              "User",
              "Queue supervisor"
            ],
            [
              "Baseline",
              "Longest waits first"
            ],
            [
              "Constraint",
              "40 review slots"
            ],
            [
              "Evidence",
              "Cost and misses"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Write an acceptance test before opening a model notebook. Define a chronological evaluation window, known-at-decision inputs, fallback behaviour, a baseline using the same capacity and a primary error measure. Make it possible to reproduce one output without exposing private data. Attach a small diagram and a script that regenerates the report."
        },
        {
          "lang": "markdown",
          "label": "One-page project brief · adapt to your own evidence",
          "code": "# Review queue experiment\nUser: shift supervisor\nInputs: waiting minutes and repeat count at decision time\nBaseline: longest wait first, ties by stable ticket ID\nConstraint: at most 40 reviews per 100-ticket batch\nLoss: 5 × missed incidents + false reviews\nRelease condition: improve held-out cost without exceeding capacity\nEvidence: fixtures, run command, table of errors, failure report"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Present a negative result honestly"
        },
        {
          "p": "QueueWise’s unconstrained policy flags 71 of 100 cases. Calling it a solution to a 40-slot problem would be misleading. Show this failure, redesign the policy and compare again on fresh data. A credible rejection decision demonstrates judgment even when the more elaborate model loses."
        },
        {
          "iq": [
            {
              "q": "What should a project reviewer be able to verify in five minutes?",
              "a": "The use case, a reproducible local path, a measured comparison, an example failure and how your contribution changed a decision."
            }
          ]
        },
        {
          "task": "Rewrite “built an AI model with 96% accuracy” as an evidence plan.",
          "solution": "Define the label and time horizon, show prevalence and baseline accuracy, report the confusion matrix on untouched cases and state what an error costs. Do not invent missing results."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes\">docs.github.com ↗</a>"
        }
      ],
      "tags": [
        "portfolio",
        "acceptance criteria",
        "baseline"
      ],
      "mins": 8,
      "check": [
        "What makes a baseline comparison fair?",
        "Same cases, capacity and loss function",
        "A different dataset for each approach",
        "The comparison should isolate the decision rule under equivalent conditions.",
        0
      ],
      "quiz": [
        "What Makes a Good Project",
        [
          "A project brief identifies a user, decision, measurable outcome and scope.",
          "An end-to-end operations project connects reproducible training with deployment and observable checks.",
          "An agent project demonstrates controlled tool selection, stopping and recovery."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "ML Prediction Web App",
      "definition": "A prediction web app connects a user interface to validated model inference and understandable feedback.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Build a review queue rather than a score display"
        },
        {
          "p": "Take the Level 3 escalation project and turn it into a working application. A reviewer needs a sorted list, the number of available slots, an explanation of inputs and a way to record the outcome. Let the backend own the ranking policy. The UI should show when inference failed instead of silently substituting a score of zero."
        },
        {
          "flow": [
            [
              "Upload",
              "Unique ticket IDs"
            ],
            [
              "Validate",
              "Ranges and schema"
            ],
            [
              "Rank",
              "At most k rows"
            ],
            [
              "Display",
              "Decision and revision"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Start with the provided QueueWise code. Add a batch request model with a maximum length, require distinct IDs and reject invalid records with indexed errors. Score the batch once, sort by descending score with an explicit ID tie breaker and display the top k. The example uses full-precision scores for ordering and rounds only for display. Decide whether capacity is a ceiling or a target."
        },
        {
          "lang": "python",
          "label": "Extension · run beside model.py on an illustrative batch",
          "code": "# Train baseline model and score synthetic tickets under a review cap\nfrom model import train, probability, features\nm = train()\nrows = [(\"b\",42,2),(\"a\",42,2),(\"c\",5,0)]\n# Validate budget/unique IDs, score rows, and return top-k tickets\ndef select(rows,k):\n    if k<0 or len({r[0] for r in rows})!=len(rows):\n        raise ValueError(\"Invalid budget or duplicate ID\")\n    # Score each ticket row using loaded weights and standardized features\n    scored = [(key,probability(m[\"weights\"],features(w,r))) for key,w,r in rows]\n    return sorted(scored,key=lambda pair:(-pair[1],pair[0]))[:k]\nprint(select(rows,1))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Test the workflow as a user"
        },
        {
          "p": "Submit an empty batch, duplicated IDs, two equal scores and a missing model. Compare with longest-wait-first under the same slot limit. Log the arrival window, policy ID and eventual reviewed outcomes. If results change when input order changes, inspect tie breaking. A fixed batch ranker cannot make immediate online promises without waiting for the batch."
        },
        {
          "iq": [
            {
              "q": "What is the difference between a ranking score and a calibrated probability?",
              "a": "Ranking requires useful ordering. A calibrated probability additionally has to align predicted frequencies with observed event rates. A top-k policy may benefit from good ranking even when probabilities are imperfect."
            }
          ]
        },
        {
          "task": "Two tickets have identical features and IDs b and a. Which should be first under the snippet?",
          "solution": "The lexicographically earlier ID a. If the same customer repeatedly loses ties, consider an explicitly reviewed alternative and measure its impact."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://scikit-learn.org/stable/common_pitfalls.html\">scikit-learn.org ↗</a>"
        }
      ],
      "tags": [
        "prediction app",
        "contract tests",
        "decision policy"
      ],
      "mins": 9,
      "check": [
        "What must change when switching from daily ranking to instant alerts?",
        "The decision policy and evaluation protocol",
        "Only the button label",
        "Future batch members are unknown at the instant an alert must be issued.",
        1
      ],
      "quiz": [
        "ML Prediction Web App",
        [
          "A live demo provides a repeatable path through a working system, including an example failure.",
          "A prediction web app connects a user interface to validated model inference and understandable feedback.",
          "A retrieval chatbot answers from selected documents and exposes supporting sources."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to train and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate [('b', 42, 2), ('a', 42, 2), ('c', 5, 0)] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Enter this branch only if k < 0 or len({r[0] for r in rows}) != len(rows) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Build scored by iterating over rows. Follow one retained item through each filter and into the output.",
          "10": "Return sorted(scored, key=lambda pair: (-pair[1], pair[0]))[:k] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Stop the normal path with ValueError('Invalid budget or duplicate ID'). Follow the nearest matching handler and check what state has already been written."
        }
      }
    },
    {
      "title": "RAG Chatbot",
      "definition": "A retrieval chatbot answers from selected documents and exposes supporting sources.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Make a help-centre bot auditable"
        },
        {
          "p": "Build on the Level 5 help-centre project using a small corpus you have permission to share. Assign a source ID, revision, page and visibility scope to each passage. Include a superseded policy, one table with an exception and a question for which no policy exists. The user should be able to inspect exactly why an answer was given."
        },
        {
          "flow": [
            [
              "Question",
              "Authorized user"
            ],
            [
              "Retrieve",
              "Eligible passages"
            ],
            [
              "Answer",
              "Cited statements"
            ],
            [
              "Verify",
              "Evidence and date"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Write ten answerable questions with gold spans and five unanswerable questions before changing the retriever. Begin with keyword ranking, then evaluate embeddings or fusion using the same split. Count answerable queries with evidence at k. Separately count unsupported questions that received confident answers. Inspect any retrieval hit where the final answer still fails."
        },
        {
          "lang": "python",
          "label": "Evaluate the first failing stage with reviewed fixtures",
          "code": "# Fixtures: (gold_doc_id_or_None, retrieved_ids, model_answered)\ncases = [\n    (\"policy-2\",[\"policy-2\",\"intro\"],True),\n    (\"refund\",[\"intro\"],False),\n    # Include unanswerable case where model erroneously answered\n    (None,[\"old-policy\"],True)]\n# Separate retrieval hit rate on answerable cases from hallucinations\nanswerable = [r for r in cases if r[0] is not None]\nprint(\"Retrieval hits\",sum(g in ids for g,ids,_ in answerable),len(answerable))\nprint(\"Unsupported answers\",sum(g is None and answered for g,ids,answered in cases))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Prove citation support"
        },
        {
          "p": "Store the exact passages passed to generation and grade each material claim against them. A real document ID can accompany a false answer. Add a case where an instruction appears inside a document and ensure the application treats the text as data. Filter by authorization before retrieval and test two users with different allowed documents."
        },
        {
          "iq": [
            {
              "q": "What result would justify a reranker?",
              "a": "Relevant passages already enter a wider candidate pool but often fall outside the final context budget. Demonstrate improvement on the same queries with acceptable latency and cost."
            }
          ]
        },
        {
          "task": "Modify the third fixture to abstain. What changes?",
          "solution": "The false-answer count on unsupported questions drops to zero. Retrieval hits on answerable questions remain one out of two."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2005.11401\">arxiv.org ↗</a>"
        }
      ],
      "tags": [
        "retrieval",
        "grounding",
        "abstention"
      ],
      "mins": 8,
      "check": [
        "Why label evidence using source spans rather than generated chunk IDs?",
        "Chunk boundaries can change between experiments",
        "Chunks always keep the same IDs",
        "Stable document coordinates let several chunking strategies share the same judgment.",
        0
      ],
      "quiz": [
        "RAG Chatbot",
        [
          "A retrieval chatbot answers from selected documents and exposes supporting sources.",
          "An agent project demonstrates controlled tool selection, stopping and recovery.",
          "An end-to-end operations project connects reproducible training with deployment and observable checks."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 7,
        "guide": {
          "1": "Evaluate [('policy-2', ['policy-2', 'intro'], True), ('refund', ['intro'… before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Build answerable by iterating over cases. Follow one retained item through each filter and into the output.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Computer Vision App",
      "definition": "A vision application translates image input into a verifiable decision or annotation.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Detect defects without memorizing the camera"
        },
        {
          "p": "Design an inspection app for a small public or self-created set of product images. Decide first whether the user needs one label per image, a bounding box around each defect or a pixel mask. Classification cannot explain exactly where an operator should inspect. The example evaluates boxes measured in original-image pixels."
        },
        {
          "flow": [
            [
              "Acquire",
              "Grouped product photos"
            ],
            [
              "Split",
              "Hold out physical items"
            ],
            [
              "Predict",
              "Boxes and confidence"
            ],
            [
              "Review",
              "Overlay and errors"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Photographs of the same product from slightly different angles can leak across random splits. Group by physical item or capture session and keep a separate difficult-lighting slice. Train augmentations only on training data. Record resize and padding so predicted boxes can return to original coordinates. Compare a simple heuristic before training a detector."
        },
        {
          "lang": "python",
          "label": "Compute box overlap for one detection",
          "code": "# Compute Intersection-over-Union (IoU) for two [x1, y1, x2, y2] boxes\ndef iou(a,b):\n    def area(x):\n        return max(0,x[2]-x[0])*max(0,x[3]-x[1])\n    # Clamp intersection coordinates and divide intersection area by union\n    overlap = (max(a[0],b[0]),max(a[1],b[1]),\n               min(a[2],b[2]),min(a[3],b[3]))\n    # Compute intersection area and subtract from sum for union\n    inter = area(overlap)\n    union = area(a)+area(b)-inter\n    # Avoid division by zero when both boxes have zero area\n    return inter/union if union else 0\nprint(round(iou((0,0,10,10),(5,0,15,10)),3))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Evaluate the action"
        },
        {
          "p": "The snippet uses half-open coordinates and intersection divided by union. A 10 × 10 prediction shifted right five pixels shares area 50 with the reference. The union is 150 and IoU is one third. Dataset-level detection quality also requires one-to-one matching, class agreement and a confidence ordering. Report missed defects per item and false alarms per image alongside average precision."
        },
        {
          "iq": [
            {
              "q": "Why might a model look excellent indoors and fail on a factory line?",
              "a": "Lighting, motion blur, backgrounds and device changes can shift the input distribution. Hold out a real capture environment and report the gap."
            }
          ]
        },
        {
          "task": "Add two identical predicted boxes around one gold defect. Should both count as true detections?",
          "solution": "No. Under ordinary one-to-one matching one can claim the target. The duplicate should be counted as an extra detection or removed by a validated suppression step."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.pytorch.org/vision/stable/transforms.html\">docs.pytorch.org ↗</a>"
        }
      ],
      "tags": [
        "computer vision",
        "group split",
        "intersection over union"
      ],
      "mins": 8,
      "check": [
        "Which split tests generalization to unfamiliar products?",
        "Group images by physical product",
        "Shuffle near-duplicate frames",
        "Keeping related photographs together reduces identity leakage.",
        1
      ],
      "quiz": [
        "Computer Vision App",
        [
          "A vision application translates image input into a verifiable decision or annotation.",
          "A project README explains purpose, setup, evaluation, limitations and reproduction steps.",
          "A retrieval chatbot answers from selected documents and exposes supporting sources."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b… before assigning overlap. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to area and call it before binding inter. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute area(a) + area(b) and inter before applying Sub. Track units or tensor dimensions, then write the result beside union.",
          "11": "Return inter / union if union else 0 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Return max(0, x[2] - x[0]) * max(0, x[3] - x[1]) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "AI Agent Project",
      "definition": "An agent project demonstrates controlled tool selection, stopping and recovery.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Build an agent that knows when to stop"
        },
        {
          "p": "A useful first agent reads a ticket, finds the applicable policy and drafts a response for a human reviewer. Give it read-only lookup and draft creation. Keep sending outside the demonstration. Start with a fixed workflow and add a model decision only where the next step genuinely varies, such as requesting missing information."
        },
        {
          "flow": [
            [
              "Observe",
              "Read ticket"
            ],
            [
              "Choose",
              "Search or clarify"
            ],
            [
              "Validate",
              "Check tool and budget"
            ],
            [
              "Finish",
              "Draft for review"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Define a typed schema per tool, a trusted source of user scope, a maximum number of calls and a stop condition. Treat tool responses as observations. The simulator below validates proposed tool names against an allowlist. A real tool also needs argument validation and a per-resource permission check before execution."
        },
        {
          "lang": "python",
          "label": "Pure planning simulation · no external tool runs",
          "code": "# Simulate a bounded agent plan allowing only lookup and draft actions\ndef simulate(actions,budget=3):\n    trace = []\n    for name in actions:\n        # Halt on budget cap, disallowed tools, or draft requiring review\n        if len(trace)>=budget:\n            return \"budget\",trace\n        # Block any tool call outside the {lookup, draft} allowlist\n        if name not in {\"lookup\",\"draft\"}:\n            return \"blocked\",trace\n        trace.append(name)\n        # Pause execution for human review whenever draft is reached\n        if name==\"draft\":\n            return \"review\",trace\n    return \"incomplete\",trace\n# Verify disallowed \"send\" blocks and \"draft\" transitions to review\nprint(simulate([\"lookup\",\"send\"]))\nprint(simulate([\"lookup\",\"draft\"]))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Evaluate outcomes and trajectories"
        },
        {
          "p": "Create tasks with known answers, missing data, lookup failure and duplicate observations. Record final correctness, unauthorized attempts blocked, calls per completed task, abstentions and the number of interventions. Compare with the fixed pipeline on identical tasks. A longer chain is justified only if its measured benefit outweighs additional cost and risk."
        },
        {
          "iq": [
            {
              "q": "How do you prevent an approval from being reused for a changed action?",
              "a": "Bind the approval to the exact normalized payload, caller, operation and expiry. Recheck it at execution time. A changed recipient or amount requires a new decision."
            }
          ]
        },
        {
          "task": "Feed four searches to a three-step budget. Should the fourth call execute?",
          "solution": "No. Stop at the boundary and return a reason for review. The simulator below checks the remaining budget before accepting another step."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://modelcontextprotocol.io/specification/latest/architecture\">modelcontextprotocol.io ↗</a>"
        }
      ],
      "tags": [
        "agent tools",
        "approval policy",
        "trace evaluation"
      ],
      "mins": 8,
      "check": [
        "Which component must enforce tool permissions?",
        "Trusted application logic",
        "Only the model’s prompt",
        "The model can propose actions. The surrounding application controls actual capabilities.",
        0
      ],
      "quiz": [
        "AI Agent Project",
        [
          "A prediction web app connects a user interface to validated model inference and understandable feedback.",
          "A project brief identifies a user, decision, measurable outcome and scope.",
          "An agent project demonstrates controlled tool selection, stopping and recovery."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Evaluate [] before assigning trace. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind name to each item of actions. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Return ('incomplete', trace) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Enter this branch only if len(trace) >= budget is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Enter this branch only if name not in {'lookup', 'draft'} is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Call trace.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Enter this branch only if name == 'draft' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Return ('budget', trace) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Return ('blocked', trace) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Return ('review', trace) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "End-to-End MLOps Project",
      "definition": "An end-to-end operations project connects reproducible training with deployment and observable checks.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Turn a training script into a reviewable release"
        },
        {
          "p": "Combine the earlier QueueWise stages into one reproducible release candidate. The goal is to answer which inputs, code, tests and approval led to a specific prediction. Give each run a unique directory with a manifest, validation metrics, model artifact and a small prediction fixture. Preserve rejected candidates too."
        },
        {
          "flow": [
            [
              "Validate",
              "Schema and split"
            ],
            [
              "Train",
              "Model and metadata"
            ],
            [
              "Evaluate",
              "Quality and capacity"
            ],
            [
              "Promote",
              "Only passing candidate"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Start with python model.py and python -m unittest -v. Add a step comparing cost against an approved baseline under the same review limit. Build the container only after validation. Run a smoke request against the built image and record the exact image identity. Store a reason for each failed gate so reviewers can distinguish a broken build from a poor model."
        },
        {
          "lang": "python",
          "label": "Release rule · thresholds are illustrative project requirements",
          "code": "# Evaluate release candidate against cost, alert capacity, and parity\ndef gate(cost,alerts,parity):\n    failures = []\n    # Reject candidate if projected review cost exceeds budget\n    if cost>55:\n        failures.append(\"cost\")\n    # Collect all failing checks before returning release blockers\n    if alerts>40:\n        failures.append(\"capacity\")\n    # Block release if serving parity check failed\n    if not parity:\n        failures.append(\"parity\")\n    return failures\n# Verify capacity and parity violations trigger expected gate blocks\nassert gate(43,67,True)==[\"capacity\"]\nassert gate(42,39,False)==[\"parity\"]\nprint(gate(43,67,True))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Demonstrate an actual rejection"
        },
        {
          "p": "Under an illustrative 40-alert budget the supplied QueueWise validation result has 67 alerts. It fails even though cost 43 is below a hypothetical limit of 55. Show how you would tune a capacity-aware policy using validation data, reserve a fresh final evaluation and restore an earlier compatible release if monitoring worsens."
        },
        {
          "iq": [
            {
              "q": "What is the difference between a registry and a promotion policy?",
              "a": "A registry identifies and stores versions and metadata. The policy states what evidence is required before a version receives traffic."
            }
          ]
        },
        {
          "task": "Set parity to false while all numeric limits pass. Should the model ship?",
          "solution": "No. Mismatched offline and online predictions invalidate the evidence used to select the model. Investigate serialization and feature transformations."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://mlflow.org/docs/latest/ml/tracking/\">mlflow.org ↗</a>"
        }
      ],
      "tags": [
        "pipeline",
        "continuous evaluation",
        "evidence bundle"
      ],
      "mins": 8,
      "check": [
        "Where should a failed candidate go?",
        "A retained report with reasons",
        "Directly to all traffic",
        "A reproducible negative result helps diagnose regressions and prevents accidental promotion.",
        1
      ],
      "quiz": [
        "End-to-End MLOps Project",
        [
          "An end-to-end operations project connects reproducible training with deployment and observable checks.",
          "An evidence table links every portfolio claim to a specific test, artifact or reproducible measurement.",
          "An agent project demonstrates controlled tool selection, stopping and recovery."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "14": "The invariant is gate(43, 67, True) == ['capacity']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "The invariant is gate(42, 39, False) == ['parity']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Evaluate [] before assigning failures. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Enter this branch only if cost > 55 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Enter this branch only if alerts > 40 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Enter this branch only if not parity is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Return failures to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Live Demos & Deployment",
      "definition": "A live demo provides a repeatable path through a working system, including an example failure.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Prepare a demo that survives a cold start"
        },
        {
          "p": "A hiring reviewer may open your project on a phone with no local Python installation. Put an example input and expected output above the setup instructions. A static site such as GitHub Pages can host the book, screenshots and precomputed demonstrations. A running Python API needs a separate runtime. Label recorded or precomputed results clearly."
        },
        {
          "flow": [
            [
              "Open",
              "State the problem"
            ],
            [
              "Try",
              "Known valid ticket"
            ],
            [
              "Break",
              "Out-of-range field"
            ],
            [
              "Explain",
              "Fallback and limits"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "Build a two-minute path. Start with a normal case and change one feature. Show a known failure with a specific validation message. Point to the test that catches it. Finish with a measurable limitation, such as a review queue exceeding capacity. Include a local reproducible path for when a hosted demo sleeps or the provider is unavailable."
        },
        {
          "lang": "text",
          "label": "A short reviewer walkthrough",
          "code": "00–20 s    Show the user, the queue and the review limit\n20–50 s    Submit 42 minutes and two repeat contacts\n50–75 s    Reject 61 minutes and explain the supported range\n75–100 s   Compare model cost with review-all and review-none\n100–120 s  Show the capacity failure and proposed next experiment"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Limit operational exposure"
        },
        {
          "p": "Use synthetic fixtures and keep paid-service keys in a trusted backend. Bound input sizes, requests and spending. Check CORS and HTTPS from the deployed origin. A public demo must handle service failure honestly. Do not present a cached sample as the result of a live inference request. Provide accessible text and keyboard controls."
        },
        {
          "iq": [
            {
              "q": "Why test the demo from a clean browser profile?",
              "a": "Cached credentials, local configuration and private permissions can make a broken public path appear to work on your machine."
            }
          ]
        },
        {
          "task": "The API returns 503 during an interview. What should the interface show?",
          "solution": "Display a clear unavailable state, a retry option and a separately labelled recorded example. Open the local test suite to demonstrate expected behaviour."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages\">docs.github.com ↗</a>"
        }
      ],
      "tags": [
        "demo",
        "reliability",
        "privacy"
      ],
      "mins": 8,
      "check": [
        "Can a static GitHub Pages deployment alone execute app.py as a Python server?",
        "No",
        "Yes",
        "Pages serves static files. The Python service must run elsewhere.",
        0
      ],
      "quiz": [
        "Live Demos & Deployment",
        [
          "A live demo provides a repeatable path through a working system, including an example failure.",
          "A retrieval chatbot answers from selected documents and exposes supporting sources.",
          "An evidence table links every portfolio claim to a specific test, artifact or reproducible measurement."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "READMEs that Sell",
      "definition": "A project README explains purpose, setup, evaluation, limitations and reproduction steps.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Write the first page for a skeptical engineer"
        },
        {
          "p": "A strong README is a verification path. A reviewer should see the user, the decision, one measured result and one limitation before scrolling into installation details. State whether the data is synthetic, public or restricted and include attribution and permissions where required. Link each headline metric to the script or report producing it."
        },
        {
          "flow": [
            [
              "Claim",
              "A measurable result"
            ],
            [
              "Evidence",
              "Report and baseline"
            ],
            [
              "Reproduce",
              "Commands and fixture"
            ],
            [
              "Limits",
              "Known failure mode"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the evidence"
        },
        {
          "p": "The sample below describes the actual QueueWise training run. Its 51 units are a weighted count over 100 synthetic cases. They do not represent money saved in a company. Include the population, split strategy, label definition and cost function beside the number. Keep installation commands copyable and name the expected Python version."
        },
        {
          "lang": "markdown",
          "label": "Example README opening · keep only claims you can reproduce",
          "code": "# QueueWise\nPrioritizes synthetic support tickets for human review.\n\n## Result\nOn 100 held-out examples, FP + 5 × FN was 51.\nAlways reviewing scored 68. Never reviewing scored 160.\nThe selected rule still flags 71 cases, exceeding a 40-slot queue.\n\n## Reproduce with Python 3.13\n    python -m pip install -r requirements-test.txt\n    python model.py\n    python -m unittest -v\n\n## Limitations\nSynthetic data, no public authentication, no live business validation."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Make maintenance visible"
        },
        {
          "p": "Document supported inputs, public example payloads, test commands, model and data provenance, environment assumptions and cleanup. Add a diagram of the request path with ownership of each component. Explain what you built personally when the project is collaborative. Ask another reader to follow the instructions in a clean environment and record every missing step."
        },
        {
          "iq": [
            {
              "q": "What makes an architecture diagram useful in a README?",
              "a": "It identifies boundaries a reviewer can inspect, including where preprocessing happens, what persists, which operations need network access and where failures are handled."
            }
          ]
        },
        {
          "task": "Replace “production-ready” with a narrower statement for the companion.",
          "solution": "Say that the local FastAPI contract and AWS-style adapter have automated tests. State that the service lacks production authentication and has not been load-tested or deployed to AWS."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax\">docs.github.com ↗</a>"
        }
      ],
      "tags": [
        "README",
        "documentation",
        "reproduction"
      ],
      "mins": 9,
      "check": [
        "Which claim is supported by the QueueWise experiment?",
        "51 weighted error units on 100 synthetic examples",
        "Guaranteed reduction in real support costs",
        "The evidence is local and synthetic. Real outcomes need a representative evaluation.",
        1
      ],
      "quiz": [
        "READMEs that Sell",
        [
          "An agent project demonstrates controlled tool selection, stopping and recovery.",
          "A live demo provides a repeatable path through a working system, including an example failure.",
          "A project README explains purpose, setup, evaluation, limitations and reproduction steps."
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
      "title": "Build an evidence table for a portfolio claim",
      "definition": "An evidence table links every portfolio claim to a specific test, artifact or reproducible measurement.",
      "blocks": [
        {
          "p": "A demo claims that a model reduced mistakes. Different mistakes have different costs. Reconstruct the QueueWise test outcomes and compare three policies under several cost assumptions. This exercise uses fixed counts and makes no assertion about performance on new traffic."
        },
        {
          "flow": [
            [
              "Count",
              "41 FP and 2 FN"
            ],
            [
              "Vary",
              "Price each miss"
            ],
            [
              "Compare",
              "Three policies"
            ],
            [
              "Disclose",
              "Where the winner changes"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "There are 32 positives and 68 negatives. Never reviewing misses 32. Reviewing everyone creates 68 false alerts. The fitted model creates 41 false alerts and misses two. With a unit cost per miss the model costs 43 and loses to never reviewing. With a cost of five it wins. With a cost of twenty it loses to reviewing everyone."
        },
        {
          "sim": "qwcost"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "projects"
        },
        {
          "lang": "python",
          "label": "lab_projects.py",
          "code": "# Sweep false-negative cost weights to find the lowest-loss policy\nfor cost in [1,5,20]:\n    losses = {\"none\":32*cost,\"all\":68,\"model\":41+2*cost}\n    print(cost,losses,\"winner\",min(losses,key=losses.get))\n# Verify model loss calculation at cost weight 5\nassert 41+2*5==51",
          "out": "1 {'none': 32, 'all': 68, 'model': 43} winner none\n5 {'none': 160, 'all': 68, 'model': 51} winner model\n20 {'none': 640, 'all': 68, 'model': 81} winner all"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "This sensitivity analysis holds the decisions fixed while changing the value assigned to errors. A new cost model might justify a different cutoff. Select it on a validation set. The test-set comparison should be described as an illustration of policy dependence. Include a separate capacity analysis because review-all uses 100 slots."
        },
        {
          "task": "Find the interval of miss costs c for which the model strictly beats both constant rules.",
          "solution": "Solve 41 + 2c below 32c and below 68. Together these give 41/30 below c below 13.5. At either boundary the model ties one baseline."
        },
        {
          "bridge": "projects:7",
          "name": "READMEs that Sell"
        }
      ],
      "tags": [
        "Chapter lab",
        "baseline",
        "ablation",
        "weighted errors"
      ],
      "mins": 14,
      "check": [
        "Can the same confusion matrix lead to different deployment decisions?",
        "Yes",
        "No",
        "The relative cost of the two errors changes the objective.",
        0
      ],
      "quiz": [
        "Build an evidence table for a portfolio claim",
        [
          "A retrieval chatbot answers from selected documents and exposes supporting sources.",
          "An evidence table links every portfolio claim to a specific test, artifact or reproducible measurement.",
          "A vision application translates image input into a verifiable decision or annotation."
        ],
        1
      ],
      "transfer": [
        "A demo reports 90 successes in 100 requests. Ten successes were cache hits and all other requests were misses. What is the number of successful uncached requests?",
        "Separate response paths.",
        80.0,
        "90 − 10 = 80 successes over 90 misses. Publish both denominators and a cold-start command so reviewers can reproduce the claim."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Bind cost to each item of [1, 5, 20]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "The invariant is 41 + 2 * 5 == 51. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate {'none': 32 * cost, 'all': 68, 'model': 41 + 2 * cost} before assigning losses. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
