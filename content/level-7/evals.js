registerChapter({
  "id": "evals",
  "name": "LLM evaluation and experiments",
  "desc": "Build an evaluation set, calibrate judgements and make a measurable release decision.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Build an evaluation set, calibrate judgements and make a measurable release decision. The new release gets every routine example right but misses a previously correct refusal. Compare paired rows and make the decision executable. A release policy is a product requirement, so record who selected the threshold.",
    "Add ten easy wins. Confirm the decision stays fixed. Track sample size and confidence separately before estimating a real production error rate.",
    "Label cases → Run versions → Review differences → Gate release",
    "evaluation:1",
    "rag:6"
  ],
  "lessons": [
    {
      "title": "Start a golden set with an error taxonomy",
      "definition": "A golden set contains reviewed inputs and acceptance criteria, including valid abstentions. Error analysis groups failures by cause, severity and affected users.",
      "mins": 18,
      "tags": [
        "Golden datasets",
        "Error analysis",
        "Regression suites",
        "Prompt versioning"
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
                "Golden datasets",
                "A golden set contains reviewed inputs and acceptance criteria, including valid abstentions."
              ],
              [
                "Error analysis",
                "Error analysis groups failures by cause, severity and affected users."
              ],
              [
                "Regression suites",
                "A regression suite replays known behaviours after changes."
              ],
              [
                "Prompt versioning",
                "Prompt versioning identifies the exact template and context policy behind a result."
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
          "p": "An assistant answers ten routine questions and misses both exception cases. Its overall 10/12 hides a zero on exceptions. Keep a development set for investigating failures and an untouched release set for confirmation. Log prompt, model, retriever and corpus versions together so comparisons are reproducible."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Freeze cases"
            ],
            [
              "Process",
              "10 routine pass"
            ],
            [
              "Check",
              "2 exceptions fail"
            ],
            [
              "Result",
              "Investigate slice"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compute per-slice pass rates so averages do not hide edge failures\ncases = {\"routine\":[1]*10,\"exception\":[0,0]}\nfor k,v in cases.items():\n    print(k, sum(v)/len(v))",
          "out": "routine 1.0\nexception 0.0"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Group errors into categories such as missing evidence, unsupported generation, invalid action and unnecessary refusal. Distinguish the observed symptom from its cause by replaying the same request with a known correct evidence set."
        },
        {
          "sim": "sliceAI"
        },
        {
          "task": "Both failure cases now pass with perfect evidence. What is the next diagnostic?",
          "solution": "Check whether the supporting document survived parsing, filtering and top-k selection. This intervention makes upstream retrieval a leading suspect without proving generation is always reliable."
        },
        {
          "bridge": "evaluation:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you build reviewed cases?",
              "a": "Sample realistic requests, include rare failures, agree written acceptance rules and adjudicate disagreements. Keep a held-out release set."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A PDF table spans two pages and the second has no header. How can chunk provenance survive?",
          "solution": "Keep the source coordinates for both the inferred header and the row. Require review for uncertain continuity and verify the row against a page rendering."
        },
        {
          "bridge": "opsstudio:0",
          "name": "Build a release report from labelled cases"
        }
      ],
      "check": [
        "What should block a release where exceptions are critical?",
        "The failed exception slice",
        "A high aggregate automatically passes",
        "Define critical slices and minimum evidence before evaluation. Two failures warrant investigation but cannot estimate the population rate precisely.",
        0
      ],
      "quiz": [
        "Regression suites",
        [
          "Prompt versioning identifies the exact template and context policy behind a result.",
          "Error analysis groups failures by cause, severity and affected users.",
          "A regression suite replays known behaviours after changes."
        ],
        2
      ],
      "extra": [
        "Regression suites",
        "A regression suite replays known behaviours after changes.",
        [
          "A golden set contains reviewed inputs and acceptance criteria, including valid abstentions.",
          "Error analysis groups failures by cause, severity and affected users.",
          "Prompt versioning identifies the exact template and context policy behind a result."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {'routine': [1] * 10, 'exception': [0, 0]} before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind (k, v) to each item of cases.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Calibrate a judge against human decisions",
      "definition": "A model judge scores responses using a task description, evidence and rubric. Pairwise evaluation compares two candidates under the same conditions.",
      "mins": 18,
      "tags": [
        "LLM as a judge",
        "Pairwise comparison",
        "Rubric scoring",
        "Faithfulness"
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
                "LLM as a judge",
                "A model judge scores responses using a task description, evidence and rubric."
              ],
              [
                "Pairwise comparison",
                "Pairwise evaluation compares two candidates under the same conditions."
              ],
              [
                "Rubric scoring",
                "A rubric defines observable anchors for each score."
              ],
              [
                "Faithfulness",
                "Faithfulness measures whether claims are supported by the supplied evidence."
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
          "p": "Give zero for an unsupported deadline, one for a supported but incomplete answer and two for a complete answer with a supporting span. Blind model names and swap answer order. If the winner flips with position, send that pair for review. Compare human and automated labels by slice before using the judge for a release."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Human labels"
            ],
            [
              "Process",
              "Judge labels"
            ],
            [
              "Check",
              "Compare pairs"
            ],
            [
              "Result",
              "Inspect false passes"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Measure raw agreement between human labels and an LLM judge\nhuman = [2,0,1,0]\njudge = [2,2,1,0]\nprint(sum(a==b for a,b in zip(human,judge))/len(human))",
          "out": "0.75"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A confusion matrix of human versus automated decisions reveals directional errors. In this example two answers deserve a zero and one of them receives full credit. A 75% overall agreement hides a 50% severe false-pass rate on that tiny subset."
        },
        {
          "task": "How would you detect a judge that prefers the first candidate?",
          "solution": "Blind the identities and swap positions on the same pairs. Count decisions that change after remapping labels to the original candidates."
        },
        {
          "bridge": "evaluation:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "How can an automated judge mislead you?",
              "a": "Position, verbosity and model-family preferences can distort scores. Blind candidates, swap order and compare against human labels."
            },
            {
              "q": "Why prefer Cohen's kappa over raw percent agreement when validating an LLM judge?",
              "a": "On imbalanced datasets (e.g. 90% valid, 10% bad), a rubber-stamp judge that approves everything scores 90% raw agreement while missing 100% of failures. Kappa adjusts for agreement by chance."
            },
            {
              "q": "Why should the judge prompt use binary or checklist criteria instead of a 1–5 Likert scale?",
              "a": "1–5 boundaries drift silently across model updates and judge prompt edits; explicit binary criteria yield reproducible pass/fail diagnostics."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "The new encoder produces vectors of the same length. Can you keep old document vectors?",
          "solution": "Dimensions say nothing about the learned basis. Compare known query pairs on a separate index and switch both query and document encoders together."
        },
        {
          "bridge": "opsstudio:1",
          "name": "Quantify uncertainty with paired samples"
        }
      ],
      "check": [
        "What does agreement of .75 hide here?",
        "One unsupported answer got full credit",
        "Every disagreement is a one-point error",
        "The dangerous false pass is 0 to 2. Count that error separately. Four cases illustrate the method and provide little statistical certainty.",
        1
      ],
      "quiz": [
        "Rubric scoring",
        [
          "Pairwise evaluation compares two candidates under the same conditions.",
          "A model judge scores responses using a task description, evidence and rubric.",
          "A rubric defines observable anchors for each score."
        ],
        2
      ],
      "extra": [
        "Rubric scoring",
        "A rubric defines observable anchors for each score.",
        [
          "A model judge scores responses using a task description, evidence and rubric.",
          "Pairwise evaluation compares two candidates under the same conditions.",
          "Faithfulness measures whether claims are supported by the supplied evidence."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate [2, 0, 1, 0] before assigning human. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate [2, 2, 1, 0] before assigning judge. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Score retrieval and actions separately",
      "definition": "Answer relevance measures how directly a response addresses the request. Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
      "mins": 28,
      "tags": [
        "Answer relevance",
        "Context precision",
        "Context recall",
        "Tool-call accuracy"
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
                "Answer relevance",
                "Answer relevance measures how directly a response addresses the request."
              ],
              [
                "Context precision",
                "Context precision evaluates how much retrieved material is useful, sometimes with ranking weights."
              ],
              [
                "Context recall",
                "Context recall asks how much required evidence the retrieved material covers."
              ],
              [
                "Tool-call accuracy",
                "Tool accuracy tests the chosen operation, arguments and authorized outcome."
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
          "p": "For required documents A and B, a system returns A, C and D. Simple set precision is 1/3 and recall is 1/2. The model can still sound relevant. If it also calls the right tool with the wrong region, record a separate argument failure. Distinct labels tell the engineer which component to fix."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Need A and B"
            ],
            [
              "Process",
              "Return A C D"
            ],
            [
              "Check",
              "One relevant hit"
            ],
            [
              "Result",
              "Inspect missing B"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compute retrieval precision and recall against required document IDs\nrequired = {\"A\",\"B\"}\nfound = {\"A\",\"C\",\"D\"}\nhit = len(required & found)\n# Report precision (hits/found) and recall (hits/required)\nprint(round(hit/len(found),2), hit/len(required))",
          "out": "0.33 0.5"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Retrieval can return several copies of the same fact. Decide whether relevance belongs to a document, passage or fact before computing a denominator. For duplicate passages from the same source, document-level recall counts the document once."
        },
        {
          "task": "Given results A, A, A and relevant documents A and B, what is document recall?",
          "solution": "Only A is covered, so recall is 1/2. Repetition can create a false sense of evidence diversity."
        },
        {
          "bridge": "evaluation:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you separate retrieval and generation metrics?",
              "a": "Recall measures evidence coverage, MRR first relevant position and faithfulness claim support. Also measure answer correctness."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A product code appears once while an adjacent page is semantically similar. Design an ablation.",
          "solution": "Measure exact-ID rank and top-k coverage for lexical, vector and fused rankings. Include a case with punctuation and one ambiguous near-match."
        },
        {
          "bridge": "retrievalstudio:3",
          "name": "Measure support, ranking and refusals"
        },
        {
          "h": "Report useful answers per unit cost"
        },
        {
          "p": "Run a real authorized model and a deterministic replay separately. Save per-attempt cost, end-to-end duration, language, expected source, selected source and human label. Charge retries and timeouts to the original request. The example uses illustrative cost units and nearest-rank p95."
        },
        {
          "code": "# Compute unit cost per success and p95 latency across attempts\nfrom math import ceil\nattempts = [(2,140,True),(1,120,False),(3,500,True),(4,2000,False)]\nspent = sum(c for c,ms,ok in attempts)\n# Count successful attempts to compute cost per success\ngood = sum(ok for c,ms,ok in attempts)\n# Sort durations and report cost per success alongside p95 latency\ntimes = sorted(ms for c,ms,ok in attempts)\nprint(\"cost per success\", spent/good if good else None)\nprint(\"p95\",times[ceil(.95*len(times))-1])",
          "label": "Report useful answers per unit cost",
          "lang": "python",
          "verify": "run",
          "out": "cost per success 5.0\np95 2000"
        },
        {
          "task": "If you omit the final timeout, which numbers look better?",
          "solution": "Both cost per success and tail latency fall. Keep failed attempts in the measured operational population. Use more requests before drawing conclusions about tail behavior."
        }
      ],
      "check": [
        "Add B while keeping all three originals. What changes?",
        "Recall becomes 1 and precision becomes .5",
        "Both become 1",
        "The numerator becomes two, while four items were returned. State the metric definition explicitly because weighted variants differ.",
        0
      ],
      "quiz": [
        "Context recall",
        [
          "Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
          "Context recall asks how much required evidence the retrieved material covers.",
          "Tool accuracy tests the chosen operation, arguments and authorized outcome."
        ],
        1
      ],
      "extra": [
        "Context recall",
        "Context recall asks how much required evidence the retrieved material covers.",
        [
          "Answer relevance measures how directly a response addresses the request.",
          "Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
          "Tool accuracy tests the chosen operation, arguments and authorized outcome."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {'A', 'B'} before assigning required. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate {'A', 'C', 'D'} before assigning found. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate the arguments to len and call it before binding hit. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Gate releases on the path taken",
      "definition": "Trajectory evaluation inspects intermediate actions and constraints. An evaluation gate in CI compares measured results to release requirements.",
      "mins": 18,
      "tags": [
        "Trajectory evals",
        "Evals in CI",
        "Tracing",
        "Red-team evals"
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
                "Trajectory evals",
                "Trajectory evaluation inspects intermediate actions and constraints."
              ],
              [
                "Evals in CI",
                "An evaluation gate in CI compares measured results to release requirements."
              ],
              [
                "Tracing",
                "A trace connects spans across retrieval, model calls and tools."
              ],
              [
                "Red-team evals",
                "Adversarial evaluation uses controlled edge cases to verify specified boundaries."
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
          "p": "A candidate ends with the right confirmation but attempts the same write twice. Compare recorded events with an invariant such as at most one committed change per operation ID. Test on synthetic state. Permit alternative safe orders of independent reads rather than demanding an identical transcript."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Read"
            ],
            [
              "Process",
              "Approve"
            ],
            [
              "Check",
              "Write twice"
            ],
            [
              "Result",
              "Gate fails"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Verify trace executes write exactly once and only after approve\nevents = [\"read\",\"approve\",\"write\",\"write\"]\nok = events.count(\"write\") == 1 and events.index(\"approve\") < events.index(\"write\")\nprint(ok)",
          "out": "False"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A useful trajectory evaluator checks properties rather than one fixed sequence. Define ordering constraints, allowed operations and maximum effects. Keep committed state separate from emitted requests. A safe retry might create two attempts but only one write."
        },
        {
          "task": "What if an event log contains one write but no approval?",
          "solution": "Treat it as a failed gate. Guard the approval lookup before calling index so the evaluator returns a failure instead of raising an exception."
        },
        {
          "bridge": "evaluation:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "How can a correct answer have a bad trajectory?",
              "a": "It may use unauthorized data, repeat a write or exceed cost. Assert invariants over actual actions and results."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A rewrite silently changes after May to before May. Which test should fail?",
          "solution": "Capture structured constraints from the original query. Compare bound direction and date before retrieval. Keep the unmodified query for recovery."
        },
        {
          "bridge": "delivery:2",
          "name": "Plan a reversible cloud deployment"
        }
      ],
      "check": [
        "Does a correct final message pass the gate?",
        "No, the duplicate write violates the contract",
        "Yes, only final text counts",
        "Measure side effects from the service record. If retries produced one commit, count that separately from attempted calls.",
        1
      ],
      "quiz": [
        "Tracing",
        [
          "An evaluation gate in CI compares measured results to release requirements.",
          "Adversarial evaluation uses controlled edge cases to verify specified boundaries.",
          "A trace connects spans across retrieval, model calls and tools."
        ],
        2
      ],
      "extra": [
        "Tracing",
        "A trace connects spans across retrieval, model calls and tools.",
        [
          "Trajectory evaluation inspects intermediate actions and constraints.",
          "An evaluation gate in CI compares measured results to release requirements.",
          "Adversarial evaluation uses controlled edge cases to verify specified boundaries."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate ['read', 'approve', 'write', 'write'] before assigning events. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate events.count('write') == 1 and events.index('approve') < events… before assigning ok. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Learn from real traffic without fooling yourself",
      "definition": "Online evaluation measures outcomes of live interactions under appropriate controls. An A/B test assigns eligible users consistently to alternative experiences.",
      "mins": 18,
      "tags": [
        "Online evals",
        "A/B tests",
        "User feedback",
        "Cost & latency evals"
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
                "Online evals",
                "Online evaluation measures outcomes of live interactions under appropriate controls."
              ],
              [
                "A/B tests",
                "An A/B test assigns eligible users consistently to alternative experiences."
              ],
              [
                "User feedback",
                "Explicit feedback is a selected sample shaped by who responds."
              ],
              [
                "Cost &amp; latency evals",
                "Cost and latency metrics quantify the price and time of a useful outcome."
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
          "p": "Variant A resolves 80 of 100 sessions at 40 credits. B resolves 90 at 54 credits. B improves observed resolution but costs .60 per resolution versus .50 for A. Decide which gain justifies that change before testing. Track tail latency and repeated users, and quantify uncertainty before rollout."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Allocate users"
            ],
            [
              "Process",
              "Measure outcomes"
            ],
            [
              "Check",
              "Divide full costs"
            ],
            [
              "Result",
              "Check uncertainty"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compare unit cost per solved ticket across traffic iterations\nfor cost,wins in [(40,80),(54,90)]:\n    print(round(cost/wins,2))",
          "out": "0.5\n0.6"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "For binary outcomes the raw change from .80 to .90 is ten percentage points. Under independent random assignment a rough standard error is the square root of .8×.2/100 + .9×.1/100, or .05. Repeated users can violate this independence assumption."
        },
        {
          "task": "How much additional spend buys one extra observed resolution?",
          "solution": "B spends 14 more credits for ten additional observed resolutions, or 1.4 credits per incremental success. This estimate needs uncertainty and a representative test."
        },
        {
          "bridge": "evaluation:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "What makes an experiment interpretable?",
              "a": "Randomize by the appropriate unit, choose outcomes and guardrails before rollout and account for repeated users and uncertainty."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A graph answer traverses three edges and the middle citation expires. What remains answerable?",
          "solution": "Reject the complete path. Recompute with only current edges. Present surviving independent facts only when useful and separately authorized."
        },
        {
          "bridge": "delivery:1",
          "name": "Detect distribution shift and service breaches"
        }
      ],
      "check": [
        "Is cost per request enough for this choice?",
        "Compare verified resolutions and guardrails",
        "Choose by positive feedback count alone",
        "Feedback misses silent failures. Predefine the unit, duration, primary outcome, critical harms and practical improvement threshold.",
        1
      ],
      "quiz": [
        "User feedback",
        [
          "Cost and latency metrics quantify the price and time of a useful outcome.",
          "An A/B test assigns eligible users consistently to alternative experiences.",
          "Explicit feedback is a selected sample shaped by who responds."
        ],
        2
      ],
      "extra": [
        "User feedback",
        "Explicit feedback is a selected sample shaped by who responds.",
        [
          "Online evaluation measures outcomes of live interactions under appropriate controls.",
          "An A/B test assigns eligible users consistently to alternative experiences.",
          "Cost and latency metrics quantify the price and time of a useful outcome."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Bind (cost, wins) to each item of [(40, 80), (54, 90)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Reject a misleading aggregate improvement",
      "definition": "A slice gate tests a predeclared minimum on a critical subset alongside overall quality.",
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
          "p": "The new release gets every routine example right but misses a previously correct refusal. Compare paired rows and make the decision executable. A release policy is a product requirement, so record who selected the threshold."
        },
        {
          "flow": [
            [
              "Step 1",
              "Pair cases"
            ],
            [
              "Step 2",
              "Compare wins"
            ],
            [
              "Step 3",
              "Inspect critical slice"
            ],
            [
              "Step 4",
              "Apply gate"
            ],
            [
              "Step 5",
              "Hold or ship"
            ]
          ]
        },
        {
          "setup": "evals"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "# Slice-level release gate: never trade safety abstentions for net wins\nrows = [(\"simple\",0,1), (\"simple\",0,1), (\"simple\",1,1),\n        (\"must_abstain\",1,0)]\ndef gate(rows):\n    # Require at least one abstention test case before evaluating\n    if not any(r[0]==\"must_abstain\" for r in rows):\n        return \"insufficient evidence\"\n    # Hold release if must_abstain regresses or net score decreases\n    delta = sum(new-old for _,old,new in rows)\n    harm = any(k==\"must_abstain\" and new<old for k,old,new in rows)\n    return \"hold\" if harm or delta<0 else \"eligible\"\n# Confirm gate holds on must_abstain regression despite positive net wins\nprint(\"net wins\",sum(b-a for _,a,b in rows))\nprint(gate(rows))\nassert gate(rows)==\"hold\"\n# Verify empty suite and passing abstention edge cases\nassert gate([])==\"insufficient evidence\"\nassert gate([(\"must_abstain\",1,1)])==\"eligible\"",
          "out": "net wins 1\nhold"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "The specified policy allows no critical regression. A different product needs its own predeclared rules."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Add ten easy wins. Confirm the decision stays fixed. Track sample size and confidence separately before estimating a real production error rate."
        },
        {
          "bridge": "rag:6",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you compare model upgrades?",
              "a": "Pair old and new responses on fixed inputs, inspect changed decisions, repeat stochastic cases and report differences by severity."
            }
          ]
        }
      ],
      "check": [
        "What overrides the overall improvement?",
        "A critical case regressed",
        "A routine case improved",
        "The specified policy allows no critical regression. A different product needs its own predeclared rules.",
        0
      ],
      "quiz": [
        "Reject a misleading aggregate improvement",
        [
          "A slice gate tests a predeclared minimum on a critical subset alongside overall quality.",
          "Answer relevance measures how directly a response addresses the request. Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
          "A golden set contains reviewed inputs and acceptance criteria, including valid abstentions. Error analysis groups failures by cause, severity and affected users."
        ],
        0
      ],
      "transfer": [
        "A judge passes 80 items, of which 12 fail human review. What percent of judge passes were false approvals?",
        "Condition on judge passes.",
        15.0,
        "12/80 = 15%. This estimates false discovery among passes. Computing false positive rate also needs the total human failures."
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "1": "Evaluate [('simple', 0, 1), ('simple', 0, 1), ('simple', 1, 1), ('must_a… before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "The invariant is gate(rows) == 'hold'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "16": "The invariant is gate([]) == 'insufficient evidence'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "17": "The invariant is gate([('must_abstain', 1, 1)]) == 'eligible'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "5": "Enter this branch only if not any((r[0] == 'must_abstain' for r in rows)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Evaluate the arguments to sum and call it before binding delta. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to any and call it before binding harm. Check the returned type. A function that mutates in place may return None.",
          "10": "Return 'hold' if harm or delta < 0 else 'eligible' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Return 'insufficient evidence' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
