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
          "code": "cases = {\"routine\":[1]*10,\"exception\":[0,0]}\nfor k,v in cases.items():\n    print(k, sum(v)/len(v))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "Run benchmark first without arguments, then append documents/extra.jsonl. Compare false answers and unanswered requests. Inspect each row that changed. Once a row influences a patch, move it into regression and source new independently labelled examples for the next decision."
        },
        {
          "field": "benchmark",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.benchmark"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Re-run with a separate JSONL case file. Results are counts, not forecasts.\"\"\"\nimport json,sys,time,math,statistics\nfrom pathlib import Path\nfrom .policy import answer,baseline,CASES\ndef report(cases,fn):\n    if not cases: raise ValueError(\"empty suite\")\n    times=[]; rows=[]\n    for owner,q,gold in cases:\n        start=time.perf_counter_ns()\n        result=fn(owner,q)\n        times.append((time.perf_counter_ns()-start)/1e6)\n        rows.append(dict(gold=gold,prediction=result,\n           result=\"ok\" if result==gold else \"miss\" if result is None else \"unsupported\"))\n    errors=[i for i,x in enumerate(rows) if x[\"result\"]!=\"ok\"]\n    return dict(size=len(rows),accuracy=(len(rows)-len(errors))/len(rows),\n        coverage=sum(r[\"prediction\"]!=None for r in rows)/len(rows),\n        unsafe=sum(r[\"result\"]==\"unsupported\" for r in rows),\n        p95_ms=sorted(times)[math.ceil(.95*len(rows))-1],failed_indices=errors)\nif __name__==\"__main__\":\n    cases=CASES\n    if len(sys.argv)>1:\n        cases=[json.loads(line) for line in Path(sys.argv[1]).read_text().splitlines() if line.strip()]\n    a=report(cases,baseline)\n    b=report(cases,lambda t,q:answer(t,q)[0])\n    print(json.dumps({\"baseline\":a,\"candidate\":b},indent=2))\n    print(\"eligible for review\" if not b[\"unsafe\"] and b[\"accuracy\"]>=a[\"accuracy\"] else \"hold\")",
          "lang": "python",
          "label": "orbitdesk/benchmark.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Can a service that always abstains win an accuracy contest?",
          "solution": "Yes, on a mostly unanswerable set. Report coverage, accuracy among answered cases and refusal accuracy on impossible requests. Set a minimum coverage by product need."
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
      ]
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
          "code": "human = [2,0,1,0]\njudge = [2,2,1,0]\nprint(sum(a==b for a,b in zip(human,judge))/len(human))",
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
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "The seeded loop draws as many deltas as there are rows, with replacement. Sorting the 2000 means gives approximate percentile endpoints. The tiny reused cases make this illustrative. If several questions come from one document, sample documents as groups. A confidence interval cannot undo tuning on test data."
        },
        {
          "field": "evals",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.evals"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"A fixed, paired bootstrap over the rows. Use independent clusters when needed.\"\"\"\nfrom random import Random\nfrom statistics import mean\nfrom .policy import CASES,answer,baseline\ndef compare(rows,seed=23):\n    rng=Random(seed)\n    deltas=[]\n    for t,q,g in rows:\n        old=int(baseline(t,q)==g)\n        new=int(answer(t,q)[0]==g)\n        deltas.append(new-old)\n    if not deltas:raise ValueError(\"supply labelled cases\")\n    draws=sorted(mean(rng.choices(deltas,k=len(rows))) for _ in range(2000))\n    return tuple(round(v,3) for v in (mean(deltas),draws[49],draws[1949]))\nif __name__==\"__main__\":\n    print(\"descriptive only\",compare(CASES))",
          "lang": "python",
          "label": "orbitdesk/evals.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The range crosses zero. Should we claim a win?",
          "solution": "Report that the observed direction is uncertain under the sampling assumptions. Check important slices and gather independent labels. A safety failure can still block release."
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
      ]
    },
    {
      "title": "Score retrieval and actions separately",
      "definition": "Answer relevance measures how directly a response addresses the request. Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
      "mins": 18,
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
          "code": "required = {\"A\",\"B\"}\nfound = {\"A\",\"C\",\"D\"}\nhit = len(required & found)\nprint(round(hit/len(found),2), hit/len(required))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "The audit filters permitted records, scores ranking and checks attached claims. For graded relevance define gains explicitly. For questions without a gold document, use separate refusal and false-answer rates. The extractive gate deliberately routes paraphrases to review. Measure the review burden before deciding whether to add a calibrated semantic judge."
        },
        {
          "field": "ranking",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.ranking"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Compare source coverage with claim support. No vector API needed.\"\"\"\nfrom .guard import check_claim\nfrom .retrieval import metrics\ndef audit(gold,ranked,claims,authorized):\n    if len(ranked)!=len(set(ranked)): raise ValueError(\"duplicate IDs\")\n    eligible=[k for k in ranked if k in authorized][:2]\n    recall,rr,ndcg=metrics(eligible,gold)\n    checks=[]\n    for key,claim in claims:\n        status=check_claim(claim,[authorized[key]])[0] if key in eligible else \"missing citation\"\n        checks.append(status)\n    return round(recall,3), round(rr,3), round(ndcg,3), checks\nif __name__==\"__main__\":\n    docs={\"r\":\"Returns take 30 days.\",\"s\":\"Shipping takes 5 days.\"}\n    print(audit({\"r\"},[\"s\",\"r\"],[(\"r\",\"Returns take 3 days.\")],docs))\n    print(audit({\"r\"},[\"r\"],[(\"r\",docs[\"r\"])],docs))",
          "lang": "python",
          "label": "orbitdesk/ranking.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The answer states free delivery with no digits. Is an empty missing-number list sufficient?",
          "solution": "No. The numeric guard has nothing to compare. Require evidence for the proposition or abstain. A rule for numbers cannot verify every claim."
        },
        {
          "bridge": "retrievalstudio:3",
          "name": "Measure support, ranking and refusals"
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
      ]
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
          "code": "events = [\"read\",\"approve\",\"write\",\"write\"]\nok = events.count(\"write\") == 1 and events.index(\"approve\") < events.index(\"write\")\nprint(ok)",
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
          "h": "From principle to implementation"
        },
        {
          "p": "Read the decision order in rollout. Check access failures before latency. Compare the canary with a simultaneous control. The kit also contains infra/main.tf. Run terraform init -backend=false and terraform plan inside infra. At 48 requests per second, 10 per worker and a 70 percent target, round 48 divided by 7 up to seven workers. This plan computes capacity locally without provisioning a cloud resource."
        },
        {
          "field": "rollout",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.rollout"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Predeclared offline promotion criteria.\"\"\"\nfrom .shift import stats\ndef decide(reference,candidate,violations):\n    if violations:return \"stop: policy\"\n    base,new=stats(reference),stats(candidate)\n    if min(base[\"n\"],new[\"n\"])<100:return \"collect more\"\n    if new[\"breaches\"]*100>new[\"n\"]:return \"stop: SLO\"\n    if new[\"p95\"]>base[\"p95\"]*1.1:return \"stop: tail\"\n    return \"review quality\"\nif __name__==\"__main__\":\n    control=[100]*100\n    for candidate in [[110]*100,[130]*100,[100]*98+[None]*2]:\n        print(decide(control,candidate,0))",
          "lang": "python",
          "label": "orbitdesk/rollout.py"
        },
        {
          "endfold": true
        },
        {
          "task": "What must be versioned along with the image?",
          "solution": "Record the prompt, model, tokenizer, policy, feature flags, index and schema. Route back to the compatible bundle, drain old jobs by version and verify with one known answer and one refusal."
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
      ]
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
          "code": "for cost,wins in [(40,80),(54,90)]:\n    print(round(cost/wins,2))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "The latency fixture has 96 fast requests, three slow ones and one timeout. A good p95 coexists with four deadline breaches. Preserve the timeout in the denominator. Compare conditional quality by language and then reweight each release using a single fixed traffic distribution."
        },
        {
          "field": "shift",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.shift"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "from collections import Counter\nfrom math import ceil\ndef stats(ms):\n    if not ms:raise ValueError(\"missing requests\")\n    safe=sorted(t if t is not None else float(\"inf\") for t in ms)\n    return {\"n\":len(ms),\"p95\":safe[ceil(.95*len(ms))-1],\n            \"breaches\":sum(t>1000 for t in safe)}\ndef tv(left,right):\n    a,b=Counter(left),Counter(right)\n    if not a or not b:raise ValueError(\"empty slice\")\n    return .5*sum(abs(a[k]/len(left)-b[k]/len(right)) for k in a.keys()|b.keys())\nif __name__==\"__main__\":\n    print(stats([110]*96+[1300]*3+[None]))\n    print(\"traffic mix shift\",round(tv([\"en\"]*8+[\"hi\"]*2,[\"en\"]*5+[\"hi\"]*5),3))",
          "lang": "python",
          "label": "orbitdesk/shift.py"
        },
        {
          "endfold": true
        },
        {
          "task": "What if every language has unchanged quality but overall accuracy falls?",
          "solution": "Check mixture weights. Publish per-language results and a fixed-mix estimate next to observed traffic. Add fresh labels for the growing segment before choosing an intervention."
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
      ]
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
          "code": "rows = [(\"simple\",0,1), (\"simple\",0,1), (\"simple\",1,1),\n        (\"must_abstain\",1,0)]\ndef gate(rows):\n    if not any(r[0]==\"must_abstain\" for r in rows):\n        return \"insufficient evidence\"\n    delta = sum(new-old for _,old,new in rows)\n    harm = any(k==\"must_abstain\" and new<old for k,old,new in rows)\n    return \"hold\" if harm or delta<0 else \"eligible\"\nprint(\"net wins\",sum(b-a for _,a,b in rows))\nprint(gate(rows))\nassert gate(rows)==\"hold\"\nassert gate([])==\"insufficient evidence\"\nassert gate([(\"must_abstain\",1,1)])==\"eligible\"",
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
      ]
    }
  ]
});
