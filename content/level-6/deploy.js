registerChapter({
  "id": "deploy",
  "icon": "🚀",
  "level": "L6",
  "name": "Model Deployment",
  "desc": "Compare prediction runtimes, batch jobs, demos, optimization and hosted inference.",
  "intro": [
    "Deployment makes a tested capability available to users or other programs. A model file alone cannot explain how to prepare inputs, allocate resources or recover from failure.",
    "Replay a fixed request set through both versions and compare the actual outputs, errors and response times.",
    "load → warm up → check readiness → route traffic → monitor"
  ],
  "lessons": [
    {
      "title": "Serialize — pickle & ONNX",
      "definition": "Serialization saves an object or graph in a transferable form. Only load pickle artifacts you trust.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Choose an artifact your runtime can consume"
        },
        {
          "p": "Serialization stores a fitted model for later use. A Python pickle can reconstruct Python objects, including behaviours that execute code during loading. Load pickle, joblib and similar objects only from trusted, verified sources in a controlled compatible environment. A user-uploaded model is untrusted. QueueWise stores a short list of weights and metadata as JSON and implements the prediction function separately."
        },
        {
          "flow": [
            [
              "Training object",
              "Weights and transform"
            ],
            [
              "Export",
              "JSON or graph"
            ],
            [
              "Load",
              "Validate inputs"
            ],
            [
              "Parity",
              "Compare predictions"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "ONNX represents a computation graph with typed inputs and operators. A compatible converter translates supported operations and a runtime executes the graph. For a supported scikit-learn estimator, a common path is skl2onnx conversion with an example float32 input followed by onnxruntime.InferenceSession on the verified output. Inspect get_inputs() and get_outputs() before assuming output order, label mapping or shape."
        },
        {
          "lang": "python",
          "label": "QueueWise · validate a plain-data artifact",
          "code": "# Load serialized model JSON and validate weight shape and finiteness\nimport json, math\nfrom pathlib import Path\nm = json.loads(Path(\"model.json\").read_text())\n# Confirm artifact contains exactly 3 linear weights\nassert len(m[\"weights\"])==3\n# Check cutoff bounds and print validated artifact metadata\nassert all(math.isfinite(v) for v in m[\"weights\"])\nassert 0<=m[\"cutoff\"]<=1\nprint(m[\"version\"],m[\"cutoff\"])"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Test the conversion boundary"
        },
        {
          "p": "Run the original and exported models on the same representative examples. Check maximum absolute error, classification decisions near the cutoff, empty batches and unsupported dtypes. A graph may omit preprocessing done outside the model object. Even non-pickle formats need validation and resource isolation for untrusted inputs. Conversion is not a security guarantee."
        },
        {
          "iq": [
            {
              "q": "Why might JSON work for this model but be unsuitable for a complex network?",
              "a": "Three coefficients and known preprocessing are easy to specify. A network requires graph structure, tensor shapes, operators and potentially millions of binary weights."
            }
          ]
        },
        {
          "task": "The exported predictor returns two scores per row. Which column represents escalation?",
          "solution": "Inspect the training class order and exported output schema. Verify against a known positive case. A hardcoded index can invert class meaning."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://scikit-learn.org/stable/model_persistence.html\">scikit-learn.org ↗</a>"
        }
      ],
      "tags": [
        "pickle",
        "ONNX",
        "model persistence"
      ],
      "mins": 8,
      "check": [
        "Can you safely inspect an unknown pickle by loading it first?",
        "No",
        "Yes",
        "Loading itself can execute embedded behaviour. Reject untrusted serialized Python objects.",
        1
      ],
      "quiz": [
        "Serialize — pickle & ONNX",
        [
          "An inference endpoint validates input and uses a loaded model to return a prediction.",
          "Serverless services abstract resource management. Edge inference runs near the source of data.",
          "Serialization saves an object or graph in a transferable form. Only load pickle artifacts you trust."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to json.loads and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "5": "The invariant is len(m['weights']) == 3. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "7": "The invariant is all((math.isfinite(v) for v in m['weights'])). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "8": "The invariant is 0 <= m['cutoff'] <= 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Serve with FastAPI",
      "definition": "An inference endpoint validates input and uses a loaded model to return a prediction.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Size a prediction service"
        },
        {
          "p": "A local API handles one request in 50 ms. Under an idealized one-at-a-time service model a worker can complete about 20 requests per second. Two such workers might approach 40 if they do not compete for another bottleneck. This is a capacity estimate to test. FastAPI workers can also process concurrent work, so count effective inference slots separately."
        },
        {
          "flow": [
            [
              "Arrival",
              "30 calls per second"
            ],
            [
              "Dispatch",
              "2 inference slots"
            ],
            [
              "Service",
              "50 ms per call"
            ],
            [
              "Utilization",
              "75% idealized"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "Run the command below and verify /ready. Each worker imports the app and initializes its own model state. For a large model, estimate resident memory before increasing the count. Four processes each using 1.5 GiB of private weights need roughly 6 GiB just for weights. Shared pages, accelerator allocation and runtime buffers affect actual memory."
        },
        {
          "lang": "powershell",
          "label": "QueueWise folder · example with two worker processes",
          "code": "# Serve FastAPI app with two Uvicorn workers on localhost port 8000\npython -m uvicorn app:app --host 127.0.0.1 --port 8000 --workers 2"
        },
        {
          "map": "deploy:1"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Bound queue growth"
        },
        {
          "p": "At 50 arrivals per second and 40 completions per second, backlog grows by ten each second until demand falls or admission is limited. Set a maximum queue length, request deadlines and an explicit overload response. Test sustained throughput, tail latency and error rates together. A higher concurrency setting can improve throughput while making long waits unacceptable."
        },
        {
          "iq": [
            {
              "q": "Why can worker multiplication hurt a GPU-backed model?",
              "a": "Independent processes may duplicate weights and compete for the same device. A single dedicated inference worker with a bounded batching queue can be easier to control."
            }
          ]
        },
        {
          "task": "Under the simple two-slot assumption, how many requests accumulate during a 20-second burst at 50 requests per second?",
          "solution": "The excess is 10 per second, so about 200 wait, assuming an empty initial queue, unlimited storage and no cancellations."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/deployment/server-workers/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "workers",
        "throughput",
        "backpressure"
      ],
      "mins": 8,
      "check": [
        "Can you combine the development reload flag with a production multi-worker plan?",
        "Use separate commands",
        "Always use both",
        "Reload watches code for development and should be kept separate from multi-worker serving.",
        1
      ],
      "quiz": [
        "Serve with FastAPI",
        [
          "An inference endpoint validates input and uses a loaded model to return a prediction.",
          "Batch inference processes groups of requests together. Online inference responds during an interaction.",
          "Gradio connects input and output widgets to a callable for rapid model demonstrations."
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
      "title": "Batch vs Real-time",
      "definition": "Batch inference processes groups of requests together. Online inference responds during an interaction.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Choose a delivery mode by the deadline"
        },
        {
          "p": "Predicting tomorrow’s staffing needs can wait for a scheduled job. Blocking a user action needs a response during that interaction. A stream consumes ongoing events and may update decisions continuously. Ask when the answer loses value, how late events arrive and what happens if a result is duplicated before choosing infrastructure."
        },
        {
          "flow": [
            [
              "Input",
              "Two ticket records"
            ],
            [
              "Validate",
              "Feature ranges"
            ],
            [
              "Score",
              "Shared model function"
            ],
            [
              "Write",
              "Key by ID and version"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "The same model.py function can serve a batch and a web endpoint. The batch below runs in one process and stores only the latest value for each key. A production job should preserve snapshot identity, write errors separately and reconcile the number of accepted, rejected and published rows. Preserve the reporting timestamp if the same ticket is scored again later."
        },
        {
          "lang": "python",
          "label": "Batch scoring from the same model module",
          "code": "# Reuse Pydantic Ticket schema and scorer for offline batch inference\nimport json\nfrom pathlib import Path\nfrom model import score\n# Import Ticket Pydantic contract for input validation\nfrom app import Ticket\nm = json.loads(Path(\"model.json\").read_text())\n# Validate each row via Ticket and score against the loaded model\nout = {}\nfor key,w,r in [(\"a\",42,2),(\"b\",10,0)]:\n    ticket = Ticket(wait_minutes=w, repeats=r)\n    # Key output predictions by record ID and model version\n    out[(key,m[\"version\"])] = score(m,**ticket.model_dump())\nprint(out)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Estimate the deadline"
        },
        {
          "p": "One million rows at 2,000 rows per second need 500 seconds of scoring. Add feature reads, cold start, retries and output commits before promising a ten-minute deadline. Microbatching combines requests briefly to improve device use. A five-millisecond batch window also consumes up to five milliseconds of the latency budget."
        },
        {
          "iq": [
            {
              "q": "How would you prevent partial output from being read as complete?",
              "a": "Write to a new run location, validate counts and schema, then publish a completion marker or switch a transactional pointer. Readers consume only committed runs."
            }
          ]
        },
        {
          "task": "What happens if the same ID and version occur twice with different input times?",
          "solution": "The dictionary overwrites the earlier score. Include the feature snapshot or scoring timestamp in the identity if both decisions must remain auditable."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html\">docs.aws.amazon.com ↗</a>"
        },
        {
          "h": "Replay an interrupted batch"
        },
        {
          "p": "Batch and API paths should call one scoring function and agree on units, missing values and model version. Simulate an interrupted import by replaying a subset. Treat the same key with changed data as a conflict. For durable work persist the input and output atomically."
        },
        {
          "code": "# Simulate idempotent batch replay backed by a composite primary key\nimport sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE results (rev, id, x, p, PRIMARY KEY(rev,id))\")\n# Deterministic scoring helper and transactional batch processor\ndef score(x):\n    return round(x/(x+10),6)\n# Process batch rows inside an atomic SQLite transaction\ndef process(rows):\n    with db:\n        # Insert once per (rev, id) and fail if replay alters values\n        for rev,key,x in rows:\n            db.execute(\"INSERT OR IGNORE INTO results VALUES (?,?,?,?)\",(rev,key,x,score(x)))\n            # Read back persisted row to verify idempotent replay parity\n            saved = db.execute(\"SELECT x,p FROM results WHERE rev=? AND id=?\",(rev,key)).fetchone()\n            if saved != (x,score(x)):\n                raise ValueError(\"conflicting replay\")\n# Replay an interrupted batch and print persisted results\nrows = [(\"v1\",\"a\",10),(\"v1\",\"b\",30)]\nprocess(rows[:1])\n# Re-run full batch to verify already-scored rows do not duplicate\nprocess(rows)\nprint(db.execute(\"SELECT id,p FROM results ORDER BY id\").fetchall())",
          "label": "Replay an interrupted batch",
          "lang": "python",
          "verify": "run",
          "out": "[('a', 0.5), ('b', 0.75)]"
        },
        {
          "task": "Change the input for b while keeping v1. How should a correction be represented?",
          "solution": "Rollback the conflicting transaction and issue a new input revision. Include that revision in the durable key so original outputs remain auditable."
        }
      ],
      "tags": [
        "batch inference",
        "streaming",
        "deduplication"
      ],
      "mins": 18,
      "check": [
        "Which task naturally fits scheduled batch inference?",
        "Overnight scoring of an inventory snapshot",
        "A user waiting for immediate autocomplete",
        "The inventory has a shared deadline and no individual interactive wait.",
        1
      ],
      "quiz": [
        "A replay changes input under an existing batch key. What should the service do?",
        [
          "Reject the conflict and request a new revision.",
          "Overwrite the old result.",
          "Append a second charge."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to json.loads and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate {} before assigning out. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Bind (key, w, r) to each item of [('a', 42, 2), ('b', 10, 0)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to Ticket and call it before binding ticket. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to score and call it before binding out[key, m['version']]. Check the returned type. A function that mutates in place may return None."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Streamlit Demos",
      "definition": "Streamlit builds interactive data applications by rerunning a script in response to changes.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Build a form that explains a prediction"
        },
        {
          "p": "A useful demo tells reviewers what to enter, what output means and where it can fail. Streamlit runs a Python script to produce a web interface and normally reruns it after widget interactions. A form collects several inputs before triggering a submission. Use the supplied synthetic model and show the version next to each result."
        },
        {
          "flow": [
            [
              "Form",
              "Bounded integers"
            ],
            [
              "Submit",
              "One scoring call"
            ],
            [
              "Output",
              "Score and decision"
            ],
            [
              "Context",
              "Synthetic model"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "In the activated companion environment run python -m pip install streamlit, save the example and run python -m streamlit run dashboard.py. Try 42 minutes and two contacts. Vary only the wait time, submit again and explain why the score changes. The example calls local model.py directly, so the FastAPI server need not run."
        },
        {
          "lang": "python",
          "label": "Save as dashboard.py beside model.py · optional streamlit package",
          "code": "# Cache loaded model across Streamlit reruns keyed by revision\nfrom pathlib import Path\nimport json, streamlit as st\nfrom model import score, ROOT\n\n# Invalidate cached resource automatically when model.json mtime changes\n@st.cache_resource\ndef load(revision):\n    return json.loads((ROOT/\"model.json\").read_text())\n\n# Render sliders inside st.form so inputs batch before submission\nst.title(\"QueueWise · synthetic ticket demo\")\nm = load((ROOT/\"model.json\").stat().st_mtime_ns)\n# Group slider inputs in st.form to prevent reruns on every drag\nwith st.form(\"ticket\"):\n    wait = st.slider(\"Wait in minutes\",0,60,42)\n    repeats = st.slider(\"Repeat contacts\",0,4,2)\n    # Submit all slider values together in one rerun\n    submitted = st.form_submit_button(\"Score ticket\")\n# Display JSON prediction output only when the form is submitted\nif submitted:\n    st.json(score(m,wait,repeats))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Cache only what should be shared"
        },
        {
          "p": "st.cache_resource can reuse an expensive loaded model across reruns and, by default, across users. Shared resources must be safe to use concurrently. Never put a particular user’s confidential record in a shared cached resource. Include an artifact revision in the cache key or arrange explicit invalidation. Use session state for interaction history when appropriate."
        },
        {
          "iq": [
            {
              "q": "Why put both fields in a form?",
              "a": "Otherwise changing a single control can trigger the script before the user has entered the complete case. A form makes evaluation deliberate and avoids unnecessary inference."
            }
          ]
        },
        {
          "task": "You replace model.json with a new version while the app is running. What could keep the old result visible?",
          "solution": "A cached loader with an unchanged key may return the previous object. The example includes the file modification time as a simple local invalidation signal. Use immutable release IDs in deployment."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.streamlit.io/develop/api-reference/caching-and-state/st.cache_resource\">docs.streamlit.io ↗</a>"
        }
      ],
      "tags": [
        "Streamlit",
        "reruns",
        "session state"
      ],
      "mins": 8,
      "check": [
        "Does this demo require a running HTTP prediction backend?",
        "No",
        "Yes",
        "It imports the same scoring code directly and reads the local artifact.",
        0
      ],
      "quiz": [
        "Streamlit Demos",
        [
          "Gradio connects input and output widgets to a callable for rapid model demonstrations.",
          "Streamlit builds interactive data applications by rerunning a script in response to changes.",
          "Serialization saves an object or graph in a transferable form. Only load pickle artifacts you trust."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 8,
        "guide": {
          "11": "Call st.title and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate the arguments to load and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "20": "Enter this branch only if submitted is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Return json.loads((ROOT / 'model.json').read_text()) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Evaluate the arguments to st.slider and call it before binding wait. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to st.slider and call it before binding repeats. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to st.form_submit_button and call it before binding submitted. Check the returned type. A function that mutates in place may return None.",
          "21": "Call st.json and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Gradio Demos",
      "definition": "Gradio connects input and output widgets to a callable for rapid model demonstrations.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Wrap one prediction function in a demo"
        },
        {
          "p": "Gradio connects ordinary Python functions to web inputs and outputs. Start with a pure function you can test without opening a browser. The order of input components matches positional arguments. A JSON component is useful when the reviewer should inspect the score, decision and revision together."
        },
        {
          "flow": [
            [
              "Sliders",
              "Wait and repeats"
            ],
            [
              "Adapter",
              "Validate integer values"
            ],
            [
              "Predictor",
              "Shared score function"
            ],
            [
              "Output",
              "JSON object"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "Run python -m pip install gradio, save the file and run python demo.py. Open the local URL printed by the program. Two sliders provide a valid range, but a direct caller could bypass the UI. The adapter therefore checks numeric integrity and uses the same Ticket schema as the API. Direct function calls give a fast smoke test."
        },
        {
          "lang": "python",
          "label": "Save as demo.py in QueueWise · optional gradio package",
          "code": "# Load model artifact and validate slider inputs via Pydantic Ticket\nimport json, gradio as gr\nfrom app import Ticket\n# Import deterministic scoring function and project root path\nfrom model import score, ROOT\nmodel = json.loads((ROOT/\"model.json\").read_text())\n\n# Reject non-integer inputs before building the Ticket payload\ndef predict(wait, repeats):\n    if any(type(x) not in (int,float) or not float(x).is_integer()\n           for x in [wait,repeats]):\n        # Abort early when non-integer values are passed\n        raise ValueError(\"Use integer counts\")\n    # Validate integer counts through the shared Pydantic schema\n    ticket = Ticket(wait_minutes=int(wait),repeats=int(repeats))\n    return score(model,**ticket.model_dump())\n\n# Launch a local-only Gradio interface with sliders and JSON output\nif __name__==\"__main__\":\n    demo = gr.Interface(fn=predict, inputs=[\n        gr.Slider(0,60,value=42,step=1,label=\"Minutes\"),\n        # Configure repeat-contact slider and JSON response display\n        gr.Slider(0,4,value=2,step=1,label=\"Repeat contacts\")],\n        outputs=gr.JSON(),title=\"QueueWise · synthetic demo\")\n    demo.launch(share=False)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Keep state and exposure explicit"
        },
        {
          "p": "Model loading outside the click handler avoids repeated disk reads. Avoid global lists containing user submissions because multiple sessions can share one process. For expensive inference set an explicit concurrency policy and test simultaneous requests. The example uses local launch without a public sharing link. Public demos need quotas, authorization where appropriate and input controls."
        },
        {
          "iq": [
            {
              "q": "When would you choose this over a custom dashboard?",
              "a": "A single callable with clear inputs and outputs is quick to showcase. A workflow with several pages, persistent user state and complex navigation may benefit from a fuller application framework."
            }
          ]
        },
        {
          "task": "Swap the input component order. Why can an obviously incorrect result sometimes pass validation?",
          "solution": "A small wait value and repeat count can both fit the other field’s range. A named fixture such as 42 and 2 exposes the mismatch immediately."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://github.com/gradio-app/gradio\">github.com ↗</a>"
        }
      ],
      "tags": [
        "Gradio",
        "inference UI",
        "input validation"
      ],
      "mins": 8,
      "check": [
        "Which layer should enforce required ranges even if a slider already does so?",
        "Server-side validation",
        "Only the visual widget",
        "The function may be invoked outside the intended interface.",
        1
      ],
      "quiz": [
        "Gradio Demos",
        [
          "Streamlit builds interactive data applications by rerunning a script in response to changes.",
          "Gradio connects input and output widgets to a callable for rapid model demonstrations.",
          "Serverless services abstract resource management. Edge inference runs near the source of data."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to json.loads and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "18": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Enter this branch only if any((type(x) not in (int, float) or not float(x).is_integer() f… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Evaluate the arguments to Ticket and call it before binding ticket. Check the returned type. A function that mutates in place may return None.",
          "15": "Return score(model, **ticket.model_dump()) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Evaluate the arguments to gr.Interface and call it before binding demo. Check the returned type. A function that mutates in place may return None.",
          "24": "Call demo.launch and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Stop the normal path with ValueError('Use integer counts'). Follow the nearest matching handler and check what state has already been written."
        }
      }
    },
    {
      "title": "Optimization & Quantization",
      "definition": "Quantization represents some values with fewer bits to reduce resource needs, potentially changing accuracy.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Measure accuracy after reducing precision"
        },
        {
          "p": "Quantization represents selected values using a smaller set of levels. In a simple symmetric scheme, choose a scale from the largest absolute value, round each value divided by that scale to an integer and multiply back to approximate the original. The gap is rounding error. Benchmark memory, throughput and quality on the actual runtime."
        },
        {
          "flow": [
            [
              "Weights",
              "−1, 0.1, 0.7"
            ],
            [
              "Scale",
              "1 / 127"
            ],
            [
              "Integers",
              "−127, 13, 89"
            ],
            [
              "Restore",
              "Approximate floats"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "A float32 tensor with one million weights needs about 4 MB of raw values. INT8 uses about 1 MB plus scales and metadata. This estimate excludes activations, temporary buffers and unconverted layers. Dynamic approaches can estimate activation scales at runtime. Static approaches use representative calibration data to choose them in advance."
        },
        {
          "lang": "python",
          "label": "Symmetric quantization of a tiny weight vector",
          "code": "# Symmetric int8 quantization using max-abs scaling to [-127, 127]\nweights = [-1.0,0.1,0.7]\nscale = max(map(abs,weights))/127 or 1.0\nq = [max(-127,min(127,round(w/scale))) for w in weights]\n# Dequantize integers to floats and report max quantization error\nrestored = [i*scale for i in q]\nprint(q)\nprint([round(v,5) for v in restored])\n# Verify symmetric quantization error stays within half a step\nprint(\"max error\",max(abs(a-b) for a,b in zip(weights,restored)))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Protect the decision boundary"
        },
        {
          "p": "An outlier sets a very large scale in a per-tensor scheme and can collapse small values. Compare per-channel scaling where supported. Re-evaluate representative slices and threshold-crossing rates. A device lacking optimized integer operators can spend more time converting formats than it saves on arithmetic. Warm both variants before collecting latency percentiles."
        },
        {
          "iq": [
            {
              "q": "Why can an optimized model be smaller yet slower?",
              "a": "Unsupported kernels, fallback operators, conversion overhead and small batches can dominate. Profile the deployed execution path before promising a speedup."
            }
          ]
        },
        {
          "task": "Replace the last value with 100. What happens to 0.1?",
          "solution": "The scale grows to about 0.787. The ratio for 0.1 rounds to zero, so that small weight is lost under this scheme."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html\">onnxruntime.ai ↗</a>"
        }
      ],
      "tags": [
        "quantization",
        "INT8",
        "benchmarking"
      ],
      "mins": 8,
      "check": [
        "Does reducing weight storage by four guarantee a fourfold latency gain?",
        "No",
        "Yes",
        "Latency also includes memory movement, kernels, preprocessing and request overhead.",
        1
      ],
      "quiz": [
        "Optimization & Quantization",
        [
          "An inference endpoint validates input and uses a loaded model to return a prediction.",
          "Serialization saves an object or graph in a transferable form. Only load pickle artifacts you trust.",
          "Quantization represents some values with fewer bits to reduce resource needs, potentially changing accuracy."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Evaluate [-1.0, 0.1, 0.7] before assigning weights. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate max(map(abs, weights)) / 127 or 1.0 before assigning scale. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Build q by iterating over weights. Follow one retained item through each filter and into the output.",
          "5": "Build restored by iterating over q. Follow one retained item through each filter and into the output.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Deploy on Cloud",
      "definition": "A cloud deployment provisions compute, networking, identity and observability for a release.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Release to a managed container service"
        },
        {
          "p": "A managed container platform usually accepts a registry image and creates a revision with CPU, memory, identity and networking settings. Read the runtime contract first. On Cloud Run the ingress container must listen on the assigned port on all interfaces. QueueWise uses a fixed port of 8000. Configure the platform’s container port to match or adapt the launcher to the assigned PORT variable."
        },
        {
          "flow": [
            [
              "Registry",
              "Approved digest"
            ],
            [
              "Revision",
              "Private staging"
            ],
            [
              "Canary",
              "Small traffic share"
            ],
            [
              "Promote",
              "After checks"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "A concrete Cloud Run rehearsal starts with an authorized project and registry. Select the reviewed image, choose a region, require authentication, set port 8000 and configure memory, timeout and maximum instances. Use a service account with only required access. From an authorized client verify readiness and the golden prediction. Keep the public teaching demo separate from any private data."
        },
        {
          "lang": "text",
          "label": "Provider-neutral release checklist · no paid resources created",
          "code": "Preflight   image digest, model revision, port, resource limits\nPrivate     GET /ready, golden prediction, malformed payload\nCanary      compare p95, errors, review load, saturation\nDecision    promote, hold or restore previous routing\nCleanup     remove unused paid resources after verification"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Stage a reversible change"
        },
        {
          "p": "Keep the prior revision available. Move a small share to the new version only after readiness checks. Compare latency, errors, score distribution and queue load within similar cohorts. Use enough observations and mature labels before making quality claims. Return traffic to the prior version if a hard guardrail fails. Inspect ongoing costs and remove unused resources."
        },
        {
          "iq": [
            {
              "q": "What is the difference between shadow and canary traffic?",
              "a": "Shadowing duplicates requests for observation while the original result controls the response. A canary serves the new result to a subset of users. Suppress side effects on the shadow path and respect data permissions."
            }
          ]
        },
        {
          "task": "A canary passes 100 calls but receives no long tickets. Can you certify the long-ticket slice?",
          "solution": "No. Run targeted fixtures or collect adequate representative coverage. Absence of a failure on an absent slice is uninformative."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.cloud.google.com/run/docs/container-contract\">docs.cloud.google.com ↗</a>"
        }
      ],
      "tags": [
        "managed containers",
        "canary",
        "rollback"
      ],
      "mins": 8,
      "check": [
        "Which component should be available before moving the first traffic?",
        "A known rollback target",
        "Only a release announcement",
        "Reversal should be possible before users depend on the new revision.",
        0
      ],
      "quiz": [
        "Deploy on Cloud",
        [
          "A cloud deployment provisions compute, networking, identity and observability for a release.",
          "Serverless services abstract resource management. Edge inference runs near the source of data.",
          "Batch inference processes groups of requests together. Online inference responds during an interaction."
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
      "title": "Serverless & Edge",
      "definition": "Serverless services abstract resource management. Edge inference runs near the source of data.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Place inference near its constraints"
        },
        {
          "p": "Serverless inference delegates capacity management to a provider. Some services can scale to zero, so the next request may initialize a runtime and load weights. Edge inference runs on or near a device, reducing network dependence but adding memory, battery and update constraints. Compare both to a warm always-on endpoint under the same workload."
        },
        {
          "flow": [
            [
              "Requests",
              "1,000 calls"
            ],
            [
              "Warm",
              "980 at 80 ms"
            ],
            [
              "Cold",
              "20 at 2080 ms"
            ],
            [
              "Tail",
              "p99 = 2080 ms"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Test the serving path"
        },
        {
          "p": "Here the cold-start penalty is 2,000 ms with probability 0.02. Average latency is 80 + 0.02 × 2,000 = 120 ms. That mean hides an unacceptable experience for twenty calls. With nearest-rank percentiles, p95 stays at 80 ms and p99 jumps to 2,080 ms. Model bursty arrivals and simultaneous cold starts separately."
        },
        {
          "lang": "python",
          "label": "Expected latency under a simplified cold-start mixture",
          "code": "# Model 98% warm (80ms) and 2% cold-start (2080ms) latency mixture\nfrom math import ceil\nfrom statistics import mean\nsamples = [80]*980 + [2080]*20\n# Compute mean, p95, and p99 latency across the bimodal sample\ndef percentile(p):\n    return sorted(samples)[ceil(p*len(samples))-1]\nprint(mean(samples),percentile(.95),percentile(.99))"
        },
        {
          "sim": "qwcold"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose a failure plan"
        },
        {
          "p": "For a sporadic asynchronous task, a cold start may be acceptable. For offline mobile classification, test a compressed model on representative devices and keep a compatible fallback revision. Use a controlled artifact distribution process and verify update compatibility. A cloud fallback must respect consent, availability and data residency requirements."
        },
        {
          "iq": [
            {
              "q": "Why put initialization outside a serverless request handler when supported?",
              "a": "A warm execution environment can reuse the model. Reuse is an optimization. Each fresh environment must still initialize safely and cannot depend on previous requests."
            }
          ]
        },
        {
          "task": "If cold starts rise to 10% while timings stay fixed, what happens to mean and p95?",
          "solution": "Mean becomes 280 ms. The slowest 10% now include the 95th percentile, so nearest-rank p95 becomes 2,080 ms."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "serverless",
        "edge",
        "cold start"
      ],
      "mins": 8,
      "check": [
        "Which measurement reveals the original 2% cold tail better?",
        "p99",
        "p50",
        "The median is in the warm majority. The 99th percentile falls among cold calls.",
        0
      ],
      "quiz": [
        "Serverless & Edge",
        [
          "Serialization saves an object or graph in a transferable form. Only load pickle artifacts you trust.",
          "Batch inference processes groups of requests together. Online inference responds during an interaction.",
          "Serverless services abstract resource management. Edge inference runs near the source of data."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "3": "Compute [80] * 980 and [2080] * 20 before applying Add. Track units or tensor dimensions, then write the result beside samples.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Return sorted(samples)[ceil(p * len(samples)) - 1] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Replay traffic before a canary promotion",
      "definition": "Traffic replay runs recorded requests against a candidate without serving its outputs to users.",
      "blocks": [
        {
          "p": "A smaller runtime has lower median latency but sporadic expensive fallbacks. Compare its paired predictions and p95 with the current release using identical synthetic inputs. A candidate must stay below 200 ms p95 and flip at most one of 100 decisions."
        },
        {
          "flow": [
            [
              "Baseline",
              "100 calls at 120 ms"
            ],
            [
              "Candidate",
              "94 fast, 6 slow"
            ],
            [
              "Tail",
              "p95 = 400 ms"
            ],
            [
              "Policy",
              "Hold promotion"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The new median is 70 ms. At the nearest-rank 95th position only 94 requests have completed quickly. The next latency is 400 ms. Two decisions also change when scores cross 0.15. Small numerical changes near a cutoff can produce large workflow changes."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "deploy"
        },
        {
          "lang": "python",
          "label": "lab_deploy.py",
          "code": "# Define p95 helper and synthetic canary latency/prediction vectors\nfrom math import ceil\nfrom statistics import median\n# Compute 95th percentile latency from sorted samples\ndef p95(values):\n    return sorted(values)[ceil(.95*len(values))-1]\nlatency = [70]*94+[400]*6\n# Count decision flips across cutoff and enforce canary release gates\nold = [.8]*98+[.149,.151]\nnew = [.8]*98+[.151,.149]\nflips = sum((x>=.15)!=(y>=.15) for x,y in zip(old,new,strict=True))\n# Approve canary only when p95 <= 200 ms and flips <= 1\napproved = p95(latency)<=200 and flips<=1\n# Confirm canary blocks when flips exceed the single-flip threshold\nassert not approved and flips==2\nprint(\"Median\",median(latency),\"p95\",p95(latency),\"flips\",flips,\"release\",approved)",
          "out": "Median 70.0 p95 400 flips 2 release False"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "A real performance test should match arrival pattern, warm-up, resource allocation and input mix. A flip count is a diagnostic, not proof of regression. Use labels to measure whether changed decisions are better. For the exercise, the release contract requires investigation before promotion."
        },
        {
          "task": "Reduce slow requests from six to five. Does that make the release pass?",
          "solution": "Nearest-rank p95 falls to 70 ms, but two decisions still flip. The quality gate independently blocks promotion. Inspect p99 too because five slow calls remain."
        },
        {
          "bridge": "deploy:6",
          "name": "Deploy on Cloud"
        }
      ],
      "tags": [
        "Chapter lab",
        "percentiles",
        "latency",
        "quality gate"
      ],
      "mins": 14,
      "check": [
        "Which result should be shown to an operator alongside median latency?",
        "A tail percentile and failure count",
        "Only the fastest single request",
        "An extreme tail can be invisible to the median and still affect users.",
        0
      ],
      "quiz": [
        "Replay traffic before a canary promotion",
        [
          "A cloud deployment provisions compute, networking, identity and observability for a release.",
          "Gradio connects input and output widgets to a callable for rapid model demonstrations.",
          "Traffic replay runs recorded requests against a candidate without serving its outputs to users."
        ],
        2
      ],
      "transfer": [
        "A 5% canary sees exactly its share of 400 requests. Three canary requests fail. What is its failure rate in percent?",
        "Use canary traffic as the denominator.",
        15.0,
        "3/20 = 15%. The aggregate contribution is only 0.75 percentage points. Compare like-for-like traffic and inspect failed traces before promotion."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "6": "Compute [70] * 94 and [400] * 6 before applying Add. Track units or tensor dimensions, then write the result beside latency.",
          "8": "Compute [0.8] * 98 and [0.149, 0.151] before applying Add. Track units or tensor dimensions, then write the result beside old.",
          "9": "Compute [0.8] * 98 and [0.151, 0.149] before applying Add. Track units or tensor dimensions, then write the result beside new.",
          "10": "Evaluate the arguments to sum and call it before binding flips. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate p95(latency) <= 200 and flips <= 1 before assigning approved. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "The invariant is not approved and flips == 2. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Return sorted(values)[ceil(0.95 * len(values)) - 1] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
