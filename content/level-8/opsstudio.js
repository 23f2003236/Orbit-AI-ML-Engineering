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
          "p": "Run benchmark first without arguments, then append documents/extra.jsonl. Compare false answers and unanswered requests. Inspect each row that changed. Once a row influences a patch, move it into regression and source new independently labelled examples for the next decision."
        },
        {
          "code": "\"\"\"Re-run with a separate JSONL case file. Results are counts, not forecasts.\"\"\"\nimport json,sys,time,math,statistics\nfrom pathlib import Path\nfrom .policy import answer,baseline,CASES\ndef report(cases,fn):\n    if not cases: raise ValueError(\"empty suite\")\n    times=[]; rows=[]\n    for owner,q,gold in cases:\n        start=time.perf_counter_ns()\n        result=fn(owner,q)\n        times.append((time.perf_counter_ns()-start)/1e6)\n        rows.append(dict(gold=gold,prediction=result,\n           result=\"ok\" if result==gold else \"miss\" if result is None else \"unsupported\"))\n    errors=[i for i,x in enumerate(rows) if x[\"result\"]!=\"ok\"]\n    return dict(size=len(rows),accuracy=(len(rows)-len(errors))/len(rows),\n        coverage=sum(r[\"prediction\"]!=None for r in rows)/len(rows),\n        unsafe=sum(r[\"result\"]==\"unsupported\" for r in rows),\n        p95_ms=sorted(times)[math.ceil(.95*len(rows))-1],failed_indices=errors)\nif __name__==\"__main__\":\n    cases=CASES\n    if len(sys.argv)>1:\n        cases=[json.loads(line) for line in Path(sys.argv[1]).read_text().splitlines() if line.strip()]\n    a=report(cases,baseline)\n    b=report(cases,lambda t,q:answer(t,q)[0])\n    print(json.dumps({\"baseline\":a,\"candidate\":b},indent=2))\n    print(\"eligible for review\" if not b[\"unsafe\"] and b[\"accuracy\"]>=a[\"accuracy\"] else \"hold\")",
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
      ]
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
          "code": "\"\"\"A fixed, paired bootstrap over the rows. Use independent clusters when needed.\"\"\"\nfrom random import Random\nfrom statistics import mean\nfrom .policy import CASES,answer,baseline\ndef compare(rows,seed=23):\n    rng=Random(seed)\n    deltas=[]\n    for t,q,g in rows:\n        old=int(baseline(t,q)==g)\n        new=int(answer(t,q)[0]==g)\n        deltas.append(new-old)\n    if not deltas:raise ValueError(\"supply labelled cases\")\n    draws=sorted(mean(rng.choices(deltas,k=len(rows))) for _ in range(2000))\n    return tuple(round(v,3) for v in (mean(deltas),draws[49],draws[1949]))\nif __name__==\"__main__\":\n    print(\"descriptive only\",compare(CASES))",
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
      ]
    },
    {
      "title": "Instrument a request with OpenTelemetry and Prometheus",
      "definition": "A trace represents one request as nested timed spans. A metric aggregates many events. A log records a particular occurrence.",
      "mins": 40,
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
          "code": "\"\"\"Emit only bounded metadata to a local collector or the console.\"\"\"\nimport os,time\nfrom prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest\nfrom opentelemetry.sdk.trace import TracerProvider\nfrom opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter\nfrom .policy import answer\n\nprovider=TracerProvider()\nprovider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))\ntrace=provider.get_tracer(\"orbitdesk\")\nregistry=CollectorRegistry()\nlatency=Histogram(\"orbit_service_seconds\",\"End to end\",registry=registry)\ncalls=Counter(\"orbit_requests\",\"Requests\",[\"outcome\"],registry=registry)\ndef instrumented(q):\n    with latency.time(),trace.start_as_current_span(\"request\") as parent:\n        with trace.start_as_current_span(\"policy.lookup\"):\n            key,text=answer(\"north\",q)\n        outcome=\"answered\" if key else \"abstain\"\n        parent.set_attribute(\"policy.version\",\"v3\")\n        parent.set_attribute(\"answer.outcome\",outcome)\n        calls.labels(outcome).inc()\n        return text\nif __name__==\"__main__\":\n    for q in (\"shipping\",\"shipping cost\"): instrumented(q)\n    print(generate_latest(registry).decode())\n    provider.shutdown()",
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
          "code": "\"\"\"Metrics endpoint for a bounded local exercise. Stop with Ctrl+C.\"\"\"\nfrom prometheus_client import start_http_server\nfrom .telemetry import instrumented,registry,provider\nimport time\ndef run():\n    server,thread=start_http_server(9109,addr=\"127.0.0.1\",registry=registry)\n    try:\n        for i in range(90):\n            instrumented(\"shipping cost\" if i%3==0 else \"shipping\")\n            time.sleep(1)\n    finally:\n        server.shutdown()\n        server.server_close()\n        thread.join()\n        provider.shutdown()\nif __name__==\"__main__\":run()",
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
      ]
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
          "code": "\"\"\"Measure the running local service. No third-party load targets.\"\"\"\nimport asyncio,math,os,statistics,time\nimport httpx\nasync def run(size):\n    if not os.getenv(\"DEMO_NORTH\"): raise SystemExit(\"set DEMO_NORTH for the local demo\")\n    times=[]; passed=0\n    limit=asyncio.Semaphore(size)\n    async with httpx.AsyncClient(base_url=\"http://127.0.0.1:8000\",timeout=3,trust_env=False) as c:\n        async def once():\n            nonlocal passed\n            start=time.perf_counter()\n            async with limit:\n                try:\n                    r=await c.post(\"/ask\",json={\"question\":\"refund\"},headers={\"x-demo-key\":os.environ[\"DEMO_NORTH\"]})\n                    passed+=int(r.status_code==200 and r.json()[\"source\"]==\"N1\")\n                except (httpx.HTTPError,KeyError,ValueError): pass\n                finally: times.append(1000*(time.perf_counter()-start))\n        await asyncio.gather(*(once() for _ in range(40)))\n    print(size,passed,\"of 40\",\"median ms\",round(statistics.median(times),2),\n          \"p95 ms\",round(sorted(times)[math.ceil(.95*len(times))-1],2))\nif __name__==\"__main__\":\n    for size in (1,4,8):asyncio.run(run(size))",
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
      ]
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
          "code": "labels = [(1,1),(1,0),(1,1),(0,1),(0,0)]\nbad = [judge for human,judge in labels if not human]\nif not bad: raise ValueError('need negative cases')\nprint('false accept', sum(bad)/len(bad))\nassert sum(bad)/len(bad) == 0.5",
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
      ]
    }
  ]
});
