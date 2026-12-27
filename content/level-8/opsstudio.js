registerChapter({
  "id": "opsstudio",
  "level": "L8",
  "name": "Evaluation, traces and performance",
  "icon": "",
  "desc": "Treat every answer as an observable decision. Compare releases on identical inputs before interpreting averages.",
  "intro": [
    "Treat every answer as an observable decision. Compare releases on identical inputs before interpreting averages.",
    "Run both case files and explain why the release recommendation changes. Trace one request and name its slowest stage.",
    "Practice · Run both case files and explain why the release recommendation changes. Trace one request and name its slowest stage.",
    "evals:0",
    "systems:2"
  ],
  "lessons": [
    {
      "title": "Build a release report from labelled cases",
      "definition": "A regression case protects a known behaviour. A separate challenge set probes behaviours that did not drive the last fix.",
      "mins": 26,
      "tags": [
        "Evaluation, traces and performance",
        "Build a release report from labelled cases"
      ],
      "blocks": [
        {
          "p": "Count a supported ID, a correct refusal, a missed answer and an incorrect answer separately. One team might value fewer unsupported claims more than higher coverage. Set that policy before examining the results. Record corpus revision, model version, retrieval configuration and case IDs alongside the run."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Freeze labels"
            ],
            [
              "Stage 2",
              "Replay both"
            ],
            [
              "Stage 3",
              "Slice errors"
            ],
            [
              "Stage 4",
              "Decide"
            ]
          ]
        },
        {
          "field": "benchmark",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.benchmark"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Run with --enforce. Exit 0 permits human review, 1 blocks the release and 2 means invalid inputs. Supply documents/review.jsonl, then try --candidate refuse. A system that refuses everything fails the supported-answer coverage floor even when it makes no unsupported assertions. Keep an independent sample by source and intent outside these regression fixtures."
        },
        {
          "code": "\"\"\"Compare two policies. Exit 0 on pass, 1 on enforced hold, 2 on invalid input.\"\"\"\n# Load and validate JSONL evaluation cases against known tenant docs\nimport argparse,json,math,time\nfrom collections import Counter\nfrom pathlib import Path\n# Import policies and canonical fixture cases\nfrom .policy import answer,baseline,CASES,DOCS\n\ndef load_cases(path):\n    rows=[]\n    # Read UTF-8-SIG JSONL file line by line, skipping blanks\n    for i,line in enumerate(Path(path).read_text(encoding=\"utf-8-sig\").splitlines(),1):\n        if not line.strip():continue\n        row=json.loads(line)\n        # Enforce 3-element [tenant, question, gold_id_or_null] schema\n        if not isinstance(row,list) or len(row)!=3:\n            raise ValueError(f\"row {i} needs owner, question and label (null for refusal)\")\n        # Validate non-empty strings and known (tenant, doc_id) gold labels\n        t,q,g=row\n        if not all(isinstance(v,str) and v.strip() for v in (t,q)):\n            raise ValueError(f\"invalid input on row {i}\")\n        # Ensure non-null gold ID exists in the tenant DOCS registry\n        if g is not None and (t,g) not in [(a,b) for a,b,*_ in DOCS]:\n            raise ValueError(f\"invalid source label on row {i}\")\n        rows.append(row)\n    # Reject empty benchmark suites before returning parsed rows\n    if not rows:raise ValueError(\"empty suite\")\n    return rows\n\n# Run policy over cases and tally supported, refused, missed, unsafe\ndef report(cases,fn):\n    if not cases:raise ValueError(\"empty suite\")\n    times=[]; errors=[]; counts=Counter()\n    # Time each policy evaluation in nanoseconds\n    for i,(owner,q,gold) in enumerate(cases):\n        start=time.perf_counter_ns()\n        # Execute policy function and record elapsed milliseconds\n        got=fn(owner,q)\n        times.append((time.perf_counter_ns()-start)/1e6)\n        # Track elapsed ms per query and classify exact vs error outcomes\n        if got==gold:\n            counts[\"refused\" if gold is None else \"supported\"]+=1\n        # Record misses vs unsafe wrong citations and save error indices\n        else:\n            counts[\"missed\" if got is None else \"unsafe\"]+=1\n            errors.append(i)\n    # Compute accuracy, answerable coverage, and p95 latency\n    n=len(cases)\n    possible=sum(g is not None for _,_,g in cases)\n    return dict(size=n,accuracy=(n-len(errors))/n,\n        # Assemble coverage, refusal, unsafe count, and p95 summary\n        coverage=(counts[\"supported\"]+counts[\"unsafe\"])/n,\n        answerable_coverage=counts[\"supported\"]/possible if possible else None,\n        # Include raw outcome counts, p95 latency, and failed indices\n        supported=counts[\"supported\"],correct_refusals=counts[\"refused\"],\n        misses=counts[\"missed\"],unsafe=counts[\"unsafe\"],\n        p95_ms=sorted(times)[math.ceil(.95*n)-1],failed_indices=errors)\n# Gate release on zero unsafe answers and minimum answerable coverage\ndef passes(old,new,minimum):\n    return (new[\"unsafe\"]==0 and new[\"accuracy\"]>=old[\"accuracy\"]\n            and new[\"answerable_coverage\"] is not None\n            # Require answerable coverage at or above configured minimum\n            and new[\"answerable_coverage\"]>=minimum)\n# Parse CLI options, benchmark baseline vs candidate, and emit JSON\ndef main(argv=None):\n    p=argparse.ArgumentParser()\n    p.add_argument(\"file\",nargs=\"?\")\n    # Enable strict exit code 1 when --enforce fails gate\n    p.add_argument(\"--enforce\",action=\"store_true\")\n    # Configure coverage threshold and candidate policy selector\n    p.add_argument(\"--min-coverage\",type=float,default=.90)\n    p.add_argument(\"--candidate\",choices=[\"current\",\"refuse\",\"legacy\"],default=\"current\")\n    # Validate coverage threshold lies within (0, 1]\n    a=p.parse_args(argv)\n    if not 0<a.min_coverage<=1:p.error(\"coverage must be in (0,1]\")\n    # Load JSONL suite or fall back to built-in 12-case CASES\n    try:rows=load_cases(a.file) if a.file else CASES\n    except (OSError,ValueError) as e:p.error(str(e))\n    old=report(rows,baseline)\n    # Select candidate callable matching --candidate CLI option\n    fn={\"current\":lambda t,q:answer(t,q)[0],\"refuse\":lambda t,q:None,\"legacy\":baseline}[a.candidate]\n    # Benchmark candidate policy against baseline on identical cases\n    new=report(rows,fn)\n    # Return exit code 1 when --enforce is set and release gate fails\n    ok=passes(old,new,a.min_coverage)\n    print(json.dumps(dict(baseline=old,candidate=new,decision=\"eligible for review\" if ok else \"hold\"),indent=2))\n    return int(a.enforce and not ok)\n# Execute CLI and propagate non-zero exit on enforced hold\nif __name__==\"__main__\":raise SystemExit(main())",
          "lang": "python",
          "label": "orbitdesk/benchmark.py"
        },
        {
          "table": {
            "head": [
              "Run",
              "Correct",
              "Interpretation"
            ],
            "rows": [
              [
                "Original comparator",
                "6 / 12",
                "Tag overlap misses variants."
              ],
              [
                "Patched regression",
                "12 / 12",
                "Includes known examples."
              ],
              [
                "First extra run",
                "7 / 9",
                "One unsupported payment answer and one inconsistent dispatch label."
              ],
              [
                "Revised regression",
                "9 / 9",
                "Delivery evidence cannot answer dispatch. Payment requests now abstain. Reused labels require a new blind set."
              ]
            ]
          }
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Can a service that always abstains win an accuracy contest?",
          "solution": "Yes, on a mostly unanswerable set. Report coverage, accuracy among answered cases and refusal accuracy on impossible requests. Set a minimum coverage by product need."
        },
        {
          "bridge": "evals:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://opentelemetry.io/docs/languages/python/"
          ]
        },
        {
          "field": "benchmark",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.benchmark documents/review.jsonl --candidate legacy --enforce"
        },
        {
          "p": "This command must exit 1. Inspect the first failed row, explain the incorrect selection and run again with --candidate current. Never append a success command that masks the failed process status in CI."
        },
        {
          "iq": [
            {
              "q": "Can a service that always abstains win an accuracy contest?",
              "a": "Yes, on a mostly unanswerable set. Report coverage, accuracy among answered cases and refusal accuracy on impossible requests. Set a minimum coverage by product need."
            }
          ]
        }
      ],
      "check": [
        "Which rows can measure the next patch independently?",
        "New sealed cases",
        "Cases used to write the patch",
        "Yes, on a mostly unanswerable set. Report coverage, accuracy among answered cases and refusal accuracy on impossible requests. Set a minimum coverage by product need. Run benchmark first without arguments, then append documents/extra.jsonl.",
        0
      ],
      "quiz": [
        "Build a release report from labelled cases",
        [
          "A paired comparison subtracts the old score from the new score on the same request. Resampling pairs approximates how sensitive the mean is to which requests were observed.",
          "A regression case protects a known behaviour. A separate challenge set probes behaviours that did not drive the last fix.",
          "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 11,
        "guide": {
          "88": "Stop the normal path with SystemExit(main()). Follow the nearest matching handler and check what state has already been written.",
          "9": "Evaluate [] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Bind (i, line) to each item of enumerate(Path(path).read_text(encoding='utf-8-sig').splitlines…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "26": "Stop the normal path with ValueError('empty suite'). Follow the nearest matching handler and check what state has already been written.",
          "27": "Return rows to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "31": "Stop the normal path with ValueError('empty suite'). Follow the nearest matching handler and check what state has already been written.",
          "32": "Evaluate the arguments to Counter and call it before binding counts. Check the returned type. A function that mutates in place may return None.",
          "34": "Bind (i, (owner, q, gold)) to each item of enumerate(cases). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "47": "Evaluate the arguments to len and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "48": "Evaluate the arguments to sum and call it before binding possible. Check the returned type. A function that mutates in place may return None.",
          "49": "Return dict(size=n, accuracy=(n - len(errors)) / n, coverage=(counts['… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "59": "Return new['unsafe'] == 0 and new['accuracy'] >= old['accuracy'] and (… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "65": "Evaluate the arguments to argparse.ArgumentParser and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "66": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "68": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "70": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "71": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "73": "Evaluate the arguments to p.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "74": "Call p.error and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "78": "Evaluate the arguments to report and call it before binding old. Check the returned type. A function that mutates in place may return None.",
          "80": "Evaluate {'current': lambda t, q: answer(t, q)[0], 'refuse': lambda t, q… before assigning fn. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "82": "Evaluate the arguments to report and call it before binding new. Check the returned type. A function that mutates in place may return None.",
          "84": "Evaluate the arguments to passes and call it before binding ok. Check the returned type. A function that mutates in place may return None.",
          "85": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "86": "Return int(a.enforce and (not ok)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Enter this branch only if not line.strip() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "13": "Evaluate the arguments to json.loads and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "15": "Enter this branch only if not isinstance(row, list) or len(row) != 3 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "18": "Bind (t, q, g) to the same object as row. Rebinding one name and changing a shared object have different effects.",
          "19": "Enter this branch only if not all((isinstance(v, str) and v.strip() for v in (t, q))) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "22": "Enter this branch only if g is not None and (t, g) not in [(a, b) for a, b, *_ in DOCS] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "24": "Call rows.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Evaluate the arguments to time.perf_counter_ns and call it before binding start. Check the returned type. A function that mutates in place may return None.",
          "37": "Evaluate the arguments to fn and call it before binding got. Check the returned type. A function that mutates in place may return None.",
          "38": "Call times.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "40": "Enter this branch only if got == gold is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "76": "Evaluate load_cases(a.file) if a.file else CASES before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Stop the normal path with ValueError(f'row {i} needs owner, question and label (null for …. Follow the nearest matching handler and check what state has already been written.",
          "20": "Stop the normal path with ValueError(f'invalid input on row {i}'). Follow the nearest matching handler and check what state has already been written.",
          "23": "Stop the normal path with ValueError(f'invalid source label on row {i}'). Follow the nearest matching handler and check what state has already been written.",
          "41": "Update counts['refused' if gold is None else 'supported'] using 1. Compare before and after. Mutable objects may also change through another reference.",
          "44": "Update counts['missed' if got is None else 'unsafe'] using 1. Compare before and after. Mutable objects may also change through another reference.",
          "45": "Call errors.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "77": "Call p.error and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Quantify uncertainty with paired samples",
      "definition": "A paired comparison subtracts the old score from the new score on the same request. Resampling pairs approximates how sensitive the mean is to which requests were observed.",
      "mins": 26,
      "tags": [
        "Evaluation, traces and performance",
        "Quantify uncertainty with paired samples"
      ],
      "blocks": [
        {
          "p": "A win contributes one, a loss contributes minus one and a tie contributes zero. Four wins and two losses across ten rows give a mean improvement of 0.2. Two systems can have equal average accuracy while failing on completely different customers."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Match requests"
            ],
            [
              "Stage 2",
              "Compute deltas"
            ],
            [
              "Stage 3",
              "Resample"
            ],
            [
              "Stage 4",
              "Inspect spread"
            ]
          ]
        },
        {
          "field": "evals",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.evals"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The seeded loop draws as many deltas as there are rows, with replacement. Sorting the 2000 means gives approximate percentile endpoints. The tiny reused cases make this illustrative. If several questions come from one document, sample documents as groups. A confidence interval cannot undo tuning on test data."
        },
        {
          "code": "\"\"\"A fixed, paired bootstrap over the rows. Use independent clusters when needed.\"\"\"\n# Compute paired bootstrap mean delta and 95% confidence interval\nfrom random import Random\nfrom statistics import mean\nfrom .policy import CASES,answer,baseline\n# Seed RNG and compute per-case binary accuracy deltas\ndef compare(rows,seed=23):\n    rng=Random(seed)\n    deltas=[]\n    # Evaluate baseline and candidate accuracy on each paired case\n    for t,q,g in rows:\n        old=int(baseline(t,q)==g)\n        # Record +1/-1/0 paired improvement for each case\n        new=int(answer(t,q)[0]==g)\n        deltas.append(new-old)\n    if not deltas:raise ValueError(\"supply labelled cases\")\n    # Resample per-case deltas 2,000 times and return 2.5th/97.5th percentiles\n    draws=sorted(mean(rng.choices(deltas,k=len(rows))) for _ in range(2000))\n    # Return mean delta and 95% bootstrap confidence bounds\n    return tuple(round(v,3) for v in (mean(deltas),draws[49],draws[1949]))\nif __name__==\"__main__\":\n    print(\"descriptive only\",compare(CASES))",
          "lang": "python",
          "label": "orbitdesk/evals.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "The range crosses zero. Should we claim a win?",
          "solution": "Report that the observed direction is uncertain under the sampling assumptions. Check important slices and gather independent labels. A safety failure can still block release."
        },
        {
          "bridge": "evals:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://opentelemetry.io/docs/languages/python/"
          ]
        },
        {
          "iq": [
            {
              "q": "The range crosses zero. Should we claim a win?",
              "a": "Report that the observed direction is uncertain under the sampling assumptions. Check important slices and gather independent labels. A safety failure can still block release."
            }
          ]
        }
      ],
      "check": [
        "Two rewrites of the same incident should be sampled how?",
        "Together as a cluster",
        "As unrelated customers",
        "Report that the observed direction is uncertain under the sampling assumptions. Check important slices and gather independent labels. A safety failure can still block release. The seeded loop draws as many deltas as there are rows, with replacement.",
        0
      ],
      "quiz": [
        "Quantify uncertainty with paired samples",
        [
          "A regression case protects a known behaviour. A separate challenge set probes behaviours that did not drive the last fix.",
          "A paired comparison subtracts the old score from the new score on the same request. Resampling pairs approximates how sensitive the mean is to which requests were observed.",
          "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "20": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Evaluate the arguments to Random and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate [] before assigning deltas. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Bind (t, q, g) to each item of rows. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Stop the normal path with ValueError('supply labelled cases'). Follow the nearest matching handler and check what state has already been written.",
          "17": "Evaluate the arguments to sorted and call it before binding draws. Check the returned type. A function that mutates in place may return None.",
          "19": "Return tuple((round(v, 3) for v in (mean(deltas), draws[49], draws[194… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Evaluate the arguments to int and call it before binding old. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to int and call it before binding new. Check the returned type. A function that mutates in place may return None.",
          "14": "Call deltas.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Instrument a request with OpenTelemetry and Prometheus",
      "definition": "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence.",
      "mins": 64,
      "tags": [
        "Evaluation, traces and performance",
        "Instrument a request with OpenTelemetry and Prometheus"
      ],
      "blocks": [
        {
          "p": "Start with a question an operator can act on. Did retrieval slow down or did more requests end without evidence? Use a duration histogram for the former and a counter labelled by bounded outcome for the latter. Raw questions create unbounded time series and can expose private data."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Start span"
            ],
            [
              "Stage 2",
              "Time lookup"
            ],
            [
              "Stage 3",
              "Classify"
            ],
            [
              "Stage 4",
              "Aggregate"
            ]
          ]
        },
        {
          "field": "telemetry",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.telemetry"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Run the console exporter and find the parent trace ID on a child span. Inspect bucket counts and the separate outcomes. To build a Grafana view, expose the registry on a private scrape endpoint, collect it with Prometheus and graph the per-second change of each counter. Send selected spans through a configured collector to a trace backend such as Langfuse only after checking the exported attributes."
        },
        {
          "code": "\"\"\"Emit only bounded metadata to a local collector or the console.\"\"\"\n# Configure OpenTelemetry console exporter and Prometheus metric registry\nimport os,time\nfrom prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest\n# Import OpenTelemetry SDK tracer and console span exporter\nfrom opentelemetry.sdk.trace import TracerProvider\nfrom opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter\nfrom .policy import answer\n\n# Initialize tracer provider and Prometheus CollectorRegistry\nprovider=TracerProvider()\nprovider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))\ntrace=provider.get_tracer(\"orbitdesk\")\n# Create isolated Prometheus registry for service metrics\nregistry=CollectorRegistry()\n# Register request duration histogram and outcome counter\nlatency=Histogram(\"orbit_service_seconds\",\"End to end\",registry=registry)\ncalls=Counter(\"orbit_requests\",\"Requests\",[\"outcome\"],registry=registry)\n# Wrap request and lookup in OTel spans while recording Prometheus stats\ndef instrumented(q):\n    # Time full request and trace nested policy.lookup span\n    with latency.time(),trace.start_as_current_span(\"request\") as parent:\n        with trace.start_as_current_span(\"policy.lookup\"):\n            key,text=answer(\"north\",q)\n        # Classify query outcome as answered or abstain\n        outcome=\"answered\" if key else \"abstain\"\n        # Attach bounded version/outcome tags and increment outcome counter\n        parent.set_attribute(\"policy.version\",\"v5\")\n        parent.set_attribute(\"answer.outcome\",outcome)\n        # Increment Prometheus outcome counter and return text\n        calls.labels(outcome).inc()\n        return text\n# Emit sample traces, print Prometheus exposition text, and flush\nif __name__==\"__main__\":\n    for q in (\"shipping\",\"shipping cost\"): instrumented(q)\n    print(generate_latest(registry).decode())\n    # Flush OpenTelemetry spans cleanly before exit\n    provider.shutdown()",
          "lang": "python",
          "label": "orbitdesk/telemetry.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "How do you diagnose a spike without storing prompts?",
          "solution": "Group by low-cardinality route, release and outcome. Find a sampled trace by a random correlation ID, inspect span durations and replay an approved synthetic equivalent. Test redaction at export."
        },
        {
          "bridge": "evals:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://opentelemetry.io/docs/languages/python/"
          ]
        },
        {
          "h": "Scrape a live metric and explain a panel"
        },
        {
          "p": "Run this local exporter for 90 seconds. It emits two supported requests for each refusal. Inspect http://127.0.0.1:9109/metrics while it runs. If you have a local Prometheus binary, use the supplied configuration from the kit root. In Grafana select that local Prometheus data source and create a time-series panel with the queries below. Wait for several successful scrapes before reading a rate."
        },
        {
          "field": "observe",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.observe"
        },
        {
          "code": "\"\"\"Metrics endpoint for a bounded local exercise. Stop with Ctrl+C.\"\"\"\n# Expose Prometheus metrics on 127.0.0.1:9109 during a 90s demo loop\nfrom prometheus_client import start_http_server\nfrom .telemetry import instrumented,registry,provider\nimport time\n# Start local Prometheus metrics HTTP server on port 9109\ndef run():\n    server,thread=start_http_server(9109,addr=\"127.0.0.1\",registry=registry)\n    try:\n        # Generate periodic answered and abstained requests for 90 seconds\n        for i in range(90):\n            instrumented(\"shipping cost\" if i%3==0 else \"shipping\")\n            time.sleep(1)\n    # Shut down HTTP server, join background thread, and flush spans\n    finally:\n        server.shutdown()\n        server.server_close()\n        # Wait for server thread exit and flush telemetry provider\n        thread.join()\n        provider.shutdown()\nif __name__==\"__main__\":run()",
          "lang": "python",
          "label": "orbitdesk/observe.py"
        },
        {
          "lang": "text",
          "label": "Local collector · terminal B",
          "code": "prometheus --config.file=infra/prometheus.yml --web.listen-address=127.0.0.1:9090"
        },
        {
          "lang": "text",
          "label": "Two independent PromQL queries",
          "code": "sum by (outcome) (rate(orbit_requests_total[30s]))\n\nhistogram_quantile(0.95, sum by (le) (rate(orbit_service_seconds_bucket[30s])))"
        },
        {
          "p": "The first query estimates events per second for each outcome. After a stable window, answered should be about twice abstain. The second estimates the p95 using histogram buckets across instances. Preserve le when aggregating. This is an estimate from bucket counts. Compare it with the nearest-rank client measurement and explain the different timing boundaries. A missing series after shutdown calls for a scrape-health check."
        },
        {
          "task": "All labels disappear after a restart. Does the dashboard prove the service handled zero requests?",
          "solution": "Check up for the scrape target and inspect the process start time. A missing observation differs from a real zero. Rate handles counter resets inside a time range with enough samples. Alert separately on a missing target."
        },
        {
          "h": "From trace to incident report"
        },
        {
          "p": "Open the kit dashboard JSON in Grafana and select a Prometheus data source. Start observe and the local scraper first. Query a synthetic request while the scraper is running. Compare time spent on the client with the server histogram. One trace can explain an outlier. A histogram shows how often outliers occur. The stand-alone exporter uses synthetic calls and is independent of the main API."
        },
        {
          "steps": [
            "Choose an incident ID. Record deployment digest, adapter, corpus revision, prompt version and outcome. Keep raw customer text out of the payload.",
            "For Langfuse or another trace backend, create a separate staging project and configure an authenticated server-side exporter. Use only synthetic requests until the exported payload has been reviewed.",
            "Compare the count and span hierarchy against the local console. Test exporter failure. User requests should survive a temporarily unavailable trace backend. Bound the exporter queue and expose dropped-span counts."
          ]
        },
        {
          "h": "Reproduce an incident from the prompt version"
        },
        {
          "p": "A prompt registry stores immutable prompt versions and movable labels such as staging and production. Resolve the label once per request. Record the resolved version together with the model revision, index snapshot, schema version and experiment ID. Logging a label alone loses the answer after its next move."
        },
        {
          "p": "For a Langfuse-backed workflow, keep the prompt name and resolved numeric version with the generation trace. Capture token counts and a pseudonymous case ID. Compare the candidate and control on identical case IDs before moving a production label. Make cache expiry explicit so rollback has a measurable upper bound."
        },
        {
          "p": "The local example models the same decision without network access. Both versions pass one of two cases. A stricter regression gate holds the candidate because the success moved to a different case. A real rollout needs an atomic, durable promotion record and separate latency gates."
        },
        {
          "field": true,
          "cmd": "uv run --frozen python -m orbitdesk.registry"
        },
        {
          "label": "orbitdesk/registry.py",
          "lang": "python",
          "code": "\"\"\"Reproduce a release with immutable versions and an atomic active pointer.\"\"\"\n# Define immutable Release bundle tracking template, provider, index, schema\nfrom dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Release:\n    # Record prompt template, provider, index revision, and schema\n    template:str\n    provider:str\n    # Track retrieval index revision and output schema version\n    index_rev:int\n    schema:int\n\n# Index paired case results and block on regressions, budget, or unsafe hits\ndef gate(old,new,budget):\n    # Each row is (case_id, passed, unauthorized, latency_ms, cost_in_cents).\n    if not old or not new:raise ValueError(\"empty run\")\n    # Validate non-negative metrics and index rows by unique case ID\n    def index(rows):\n        result={}\n        # Reject duplicate IDs or negative latency/cost values\n        for key,ok,unsafe,ms,cost in rows:\n            if key in result or ms<0 or cost<0:raise ValueError(\"bad row\")\n            # Store per-case pass, unsafe, latency, and cost metrics\n            result[key]=(ok,unsafe,ms,cost)\n        return result\n    # Require identical case IDs before comparing pass/fail regressions\n    a,b=index(old),index(new)\n    if a.keys()!=b.keys():raise ValueError(\"unpaired cases\")\n    # Find any case that passed in old but regressed in new\n    regressions=[key for key in a if a[key][0] and not b[key][0]]\n    money=sum(row[3] for row in b.values())\n    # Hold if regressions, budget overrun, or unsafe outputs occur\n    return (\"hold\" if regressions or money>budget or any(r[1] for r in b.values())\n            else \"canary\"),regressions,money\n\n# Demonstrate holding a release and keeping active pointer on v1\nif __name__==\"__main__\":\n    versions={1:Release(\"Quote {source}\",\"base\",4,1),\n              2:Release(\"Summarize {source}\",\"candidate\",4,1)}\n    # Compare old vs new runs where one case regresses\n    old=[(\"question\",True,False,400,3),(\"unknown\",False,False,500,4)]\n    new=[(\"question\",False,False,150,2),(\"unknown\",True,False,140,2)]\n    # Run release gate with budget=7 and print verdict\n    decision,broken,cost=gate(old,new,7)\n    print(decision,broken,cost)\n    # Keep active pointer on release 1 when gate holds\n    active=1 if decision==\"hold\" else 2\n    print(versions[active])",
          "out": "hold ['question'] 4\nRelease(template='Quote {source}', provider='base', index_rev=4, schema=1)"
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "One process caches a production label for 300 seconds. The team promises rollback within 60 seconds. Design a test that would invalidate that promise."
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Warm the process immediately before switching the label back. Sample resolved versions every five seconds. If the old version survives beyond one minute, shorten the TTL or implement invalidation with acknowledgement. Confirm every serving process converges."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "How do you diagnose a spike without storing prompts?",
              "a": "Group by low-cardinality route, release and outcome. Find a sampled trace by a random correlation ID, inspect span durations and replay an approved synthetic equivalent. Test redaction at export."
            }
          ]
        }
      ],
      "check": [
        "Which label belongs on a request counter?",
        "One of five outcome names",
        "A unique request ID",
        "Group by low-cardinality route, release and outcome. Find a sampled trace by a random correlation ID, inspect span durations and replay an approved synthetic equivalent. Test redaction at export. Run the console exporter and find the parent trace ID on a child span.",
        0
      ],
      "quiz": [
        "Instrument a request with OpenTelemetry and Prometheus",
        [
          "False acceptance is the fraction of truly bad answers incorrectly approved by a judge.",
          "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence.",
          "Concurrency counts in-flight work. Throughput counts completions per second. A percentile describes the distribution of individual observations."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 31,
        "guide": {
          "10": "Evaluate the arguments to TracerProvider and call it before binding provider. Check the returned type. A function that mutates in place may return None.",
          "11": "Call provider.add_span_processor and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate the arguments to provider.get_tracer and call it before binding trace. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to CollectorRegistry and call it before binding registry. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to Histogram and call it before binding latency. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to Counter and call it before binding calls. Check the returned type. A function that mutates in place may return None.",
          "33": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "34": "Call instrumented and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Call provider.shutdown and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Evaluate 'answered' if key else 'abstain' before assigning outcome. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Call parent.set_attribute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Call parent.set_attribute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "30": "Call calls.labels(outcome).inc and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "31": "Return text to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Evaluate the arguments to answer and call it before binding (key, text). Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Test throughput with bounded clients",
      "definition": "Concurrency counts in-flight work. Throughput counts completions per second. A percentile describes the distribution of individual observations.",
      "mins": 26,
      "tags": [
        "Evaluation, traces and performance",
        "Test throughput with bounded clients"
      ],
      "blocks": [
        {
          "p": "Start the local API using the field guide. Run the client in a second terminal against the loopback address. Each group sends 40 requests through a semaphore. Compare successful counts with the median and nearest-rank p95. In 40 sorted values the 38th is p95 and two slower observations sit above it."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Acquire slot"
            ],
            [
              "Stage 2",
              "Send"
            ],
            [
              "Stage 3",
              "Validate"
            ],
            [
              "Stage 4",
              "Record"
            ],
            [
              "Stage 5",
              "Sort"
            ]
          ]
        },
        {
          "field": "latency",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.latency"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Time starts before acquiring a slot, so this includes queueing at the client. Add a second clock after admission to isolate network and service time. Fixed concurrency slows arrivals when the service slows. Compare with a capped fixed-rate arrival test before extrapolating to a busy service."
        },
        {
          "code": "\"\"\"Measure the running local service. No third-party load targets.\"\"\"\n# Run 40 concurrent async POST /ask requests under a Semaphore limit\nimport asyncio,math,os,statistics,time\nimport httpx\n# Verify DEMO_NORTH token is set and create concurrency semaphore\nasync def run(size):\n    if not os.getenv(\"DEMO_NORTH\"): raise SystemExit(\"set DEMO_NORTH for the local demo\")\n    times=[]; passed=0\n    # Bound in-flight HTTP requests to size via Semaphore\n    limit=asyncio.Semaphore(size)\n    async with httpx.AsyncClient(base_url=\"http://127.0.0.1:8000\",timeout=3,trust_env=False) as c:\n        # Measure per-request latency and count valid source=N1 responses\n        async def once():\n            nonlocal passed\n            start=time.perf_counter()\n            # Acquire concurrency slot before issuing POST /ask\n            async with limit:\n                # Post /ask request and count HTTP 200 responses citing N1\n                try:\n                    r=await c.post(\"/ask\",json={\"question\":\"refund\"},headers={\"x-demo-key\":os.environ[\"DEMO_NORTH\"]})\n                    passed+=int(r.status_code==200 and r.json()[\"source\"]==\"N1\")\n                # Ignore failed responses while still recording total elapsed time\n                except (httpx.HTTPError,KeyError,ValueError): pass\n                finally: times.append(1000*(time.perf_counter()-start))\n        # Launch 40 requests concurrently bounded by semaphore size\n        await asyncio.gather(*(once() for _ in range(40)))\n    # Report pass count, median latency, and p95 across concurrency levels\n    print(size,passed,\"of 40\",\"median ms\",round(statistics.median(times),2),\n          \"p95 ms\",round(sorted(times)[math.ceil(.95*len(times))-1],2))\n# Sweep concurrency levels 1, 4, and 8 against local server\nif __name__==\"__main__\":\n    for size in (1,4,8):asyncio.run(run(size))",
          "lang": "python",
          "label": "orbitdesk/latency.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Why could the faster configuration actually be worse?",
          "solution": "Fast errors can dominate a duration sample. Inspect the success count and separate failure latency. Compare with equal payloads, warmed connections and a record of hardware and timeouts."
        },
        {
          "bridge": "evals:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://opentelemetry.io/docs/languages/python/"
          ]
        },
        {
          "iq": [
            {
              "q": "Why could the faster configuration actually be worse?",
              "a": "Fast errors can dominate a duration sample. Inspect the success count and separate failure latency. Compare with equal payloads, warmed connections and a record of hardware and timeouts."
            }
          ]
        }
      ],
      "check": [
        "Which sample is p95 for 40 sorted observations?",
        "The 38th",
        "The 20th",
        "Fast errors can dominate a duration sample. Inspect the success count and separate failure latency. Compare with equal payloads, warmed connections and a record of hardware and timeouts. Time starts before acquiring a slot, so this includes queueing at the client.",
        1
      ],
      "quiz": [
        "Test throughput with bounded clients",
        [
          "A paired comparison subtracts the old score from the new score on the same request. Resampling pairs approximates how sensitive the mean is to which requests were observed.",
          "Concurrency counts in-flight work. Throughput counts completions per second. A percentile describes the distribution of individual observations.",
          "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "30": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Stop the normal path with SystemExit('set DEMO_NORTH for the local demo'). Follow the nearest matching handler and check what state has already been written.",
          "7": "Evaluate 0 before assigning passed. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to asyncio.Semaphore and call it before binding limit. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Call asyncio.run and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Evaluate the arguments to time.perf_counter and call it before binding start. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate await c.post('/ask', json={'question': 'refund'}, headers={'x-d… before assigning r. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Update passed using int(r.status_code == 200 and r.json()['source'] == 'N1'). Compare before and after. Mutable objects may also change through another reference.",
          "23": "Call times.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Calibrate a release judge",
      "definition": "False acceptance is the fraction of truly bad answers incorrectly approved by a judge.",
      "mins": 22,
      "tags": [
        "Evaluation, traces and performance",
        "Calibrate a release judge"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Append ten correct approvals. Does your false acceptance rate improve?"
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "opsstudio"
        },
        {
          "code": "# Compute false-accept rate on negative human-labeled examples\nlabels = [(1,1),(1,0),(1,1),(0,1),(0,0)]\nbad = [judge for human,judge in labels if not human]\n# Guard against division by zero and compute false-accept rate\nif not bad: raise ValueError('need negative cases')\nprint('false accept', sum(bad)/len(bad))\nassert sum(bad)/len(bad) == 0.5",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "false accept 0.5"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Append ten correct approvals. Does your false acceptance rate improve?",
          "solution": "No. Its denominator contains only the two human-rejected cases. Overall accuracy rises, which could hide the issue."
        },
        {
          "iq": [
            {
              "q": "Append ten correct approvals. Does your false acceptance rate improve?",
              "a": "No. Its denominator contains only the two human-rejected cases. Overall accuracy rises, which could hide the issue."
            }
          ]
        }
      ],
      "check": [
        "Which cases determine false acceptance here?",
        "Human rejections",
        "All machine approvals",
        "No. Its denominator contains only the two human-rejected cases. Overall accuracy rises, which could hide the issue.",
        1
      ],
      "quiz": [
        "Calibrate a release judge",
        [
          "A regression case protects a known behaviour. A separate challenge set probes behaviours that did not drive the last fix.",
          "A paired comparison subtracts the old score from the new score on the same request. Resampling pairs approximates how sensitive the mean is to which requests were observed.",
          "False acceptance is the fraction of truly bad answers incorrectly approved by a judge."
        ],
        2
      ],
      "transfer": [
        "A request has a 30 ms serial prefix, parallel spans of 70 and 90 ms, and a 20 ms suffix. What is wall time in ms with no overhead?",
        "Take the slower parallel branch.",
        140.0,
        "30 + max(70,90) + 20 = 140. A sum of 210 double-counts overlap. Optimize the longest path first."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "1": "Evaluate [(1, 1), (1, 0), (1, 1), (0, 1), (0, 0)] before assigning labels. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Build bad by iterating over labels. Follow one retained item through each filter and into the output.",
          "4": "Stop the normal path with ValueError('need negative cases'). Follow the nearest matching handler and check what state has already been written.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "The invariant is sum(bad) / len(bad) == 0.5. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
