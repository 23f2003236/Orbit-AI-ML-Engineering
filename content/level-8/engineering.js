registerChapter({
  "id": "engineering",
  "level": "L8",
  "name": "Production Python and testing",
  "icon": "",
  "desc": "Turn a one-file experiment into an installable service with replaceable dependencies. Use the field kit throughout this level.",
  "intro": [
    "Turn a one-file experiment into an installable service with replaceable dependencies. Use the field kit throughout this level.",
    "Prove a failed dependency cannot silently produce an approved answer.",
    "Practice · Prove a failed dependency cannot silently produce an approved answer.",
    "python:5",
    "python:6"
  ],
  "lessons": [
    {
      "title": "Design a package with a typed boundary",
      "definition": "A protocol specifies what a caller needs from another component. A generic preserves the type carried inside a reusable container.",
      "mins": 26,
      "tags": [
        "Production Python and testing",
        "Design a package with a typed boundary"
      ],
      "blocks": [
        {
          "p": "Start from the folder containing pyproject.toml. The source directory contains the importable package. A module provides a focused set of functions. An installed console entry or a module run with -m resolves imports against the environment. The project manifest declares supported versions. The lock records selected dependencies. In a new clone, use uv sync --frozen and run the tests before editing."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Source tree"
            ],
            [
              "Stage 2",
              "Package import"
            ],
            [
              "Stage 3",
              "Inject lookup"
            ],
            [
              "Stage 4",
              "Inspect reply"
            ]
          ]
        },
        {
          "field": "patterns",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.patterns"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Trace the two calls to serve. The boundary receives a tenant and question. It forwards them to a callable, checks the result and returns a versioned Reply. The protocol allows a real lookup or a test double to satisfy the same interface. A Python annotation does not validate untrusted input at runtime. The FastAPI lesson adds that check."
        },
        {
          "code": "\"\"\"Dependency inversion. Only the composition root chooses infrastructure.\"\"\"\nfrom typing import Protocol,TypeVar,Generic\nfrom dataclasses import dataclass\nfrom collections.abc import Callable\nfrom .policy import answer\n\nT=TypeVar(\"T\")\n@dataclass(frozen=True)\nclass Reply(Generic[T]):\n    value:T\n    version:str\nclass Lookup(Protocol):\n    def __call__(self,owner:str,q:str) -> tuple[str|None,str]: ...\ndef serve(owner:str,q:str,lookup:Lookup)->Reply[str]:\n    key,value=lookup(owner,q)\n    return Reply(f\"[{key}] {value}\" if key else \"ask a person\",\"v3\")\nif __name__==\"__main__\":\n    for fn in (answer,lambda owner,q:(None,\"timeout\")):\n        print(serve(\"north\",\"refund\",fn))",
          "lang": "python",
          "label": "orbitdesk/patterns.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Swap the double for a lookup that raises TimeoutError. What should the boundary promise?",
          "solution": "Choose and test an explicit failure contract. Return a distinct temporary-unavailable state or propagate a documented exception. Do not convert the outage into an authoritative policy denial."
        },
        {
          "bridge": "python:5",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.astral.sh/uv/guides/projects/"
          ]
        },
        {
          "iq": [
            {
              "q": "Swap the double for a lookup that raises TimeoutError. What should the boundary promise?",
              "a": "Choose and test an explicit failure contract. Return a distinct temporary-unavailable state or propagate a documented exception. Do not convert the outage into an authoritative policy denial."
            }
          ]
        }
      ],
      "check": [
        "Does a type annotation reject bad network input by itself?",
        "No, validate at runtime",
        "Yes, Python enforces every annotation",
        "Choose and test an explicit failure contract. Return a distinct temporary-unavailable state or propagate a documented exception. Do not convert the outage into an authoritative policy denial. Trace the two calls to serve.",
        1
      ],
      "quiz": [
        "Design a package with a typed boundary",
        [
          "A boundary test probes the smallest legal input, the largest legal input and neighbouring failures.",
          "A protocol specifies what a caller needs from another component. A generic preserves the type carried inside a reusable container.",
          "Concurrency allows work to overlap. A semaphore caps simultaneous operations. A deadline limits how long work remains useful."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 15,
        "guide": {
          "6": "Evaluate the arguments to TypeVar and call it before binding T. Check the returned type. A function that mutates in place may return None.",
          "16": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Evaluate the arguments to lookup and call it before binding (key, value). Check the returned type. A function that mutates in place may return None.",
          "15": "Return Reply(f'[{key}] {value}' if key else 'ask a person', 'v3') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Bind fn to each item of (answer, lambda owner, q: (None, 'timeout')). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Bound concurrency and cancel unfinished work",
      "definition": "Concurrency allows work to overlap. A semaphore caps simultaneous operations. A deadline limits how long work remains useful.",
      "mins": 26,
      "tags": [
        "Production Python and testing",
        "Bound concurrency and cancel unfinished work"
      ],
      "blocks": [
        {
          "p": "Launching 5000 waiting requests can exhaust memory even if only four may run. Start by limiting active calls. With a genuinely unbounded producer, use a bounded queue and a fixed set of consumers so pressure reaches the producer. CPU-bound work can still block the event loop. Move substantial CPU work into an appropriate process or native worker."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Input IDs"
            ],
            [
              "Stage 2",
              "Distinct keys"
            ],
            [
              "Stage 3",
              "Bounded reads"
            ],
            [
              "Stage 4",
              "Results by ID"
            ]
          ]
        },
        {
          "field": "workers",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.workers"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "gather deduplicates IDs in input order. TaskGroup owns the child tasks and waits for them to finish. The timeout wraps acquisition as well as reading, so waiting for a slot spends the same budget. A slow read returns a timeout marker. Other unexpected exceptions cancel sibling work and surface to the caller. This is deliberate structured concurrency."
        },
        {
          "code": "\"\"\"Concurrent, bounded reads. Measure queueing separately from active I/O.\"\"\"\nimport asyncio\nasync def gather(ids,read,limit=2,timeout=.05):\n    if limit<1: raise ValueError(\"positive concurrency required\")\n    slots=asyncio.Semaphore(limit)\n    async def one(key):\n        try:\n            async with asyncio.timeout(timeout):\n                async with slots:\n                    return await read(key)\n        except TimeoutError:\n            return \"timeout\"\n    async with asyncio.TaskGroup() as group:\n        pending={k:group.create_task(one(k)) for k in dict.fromkeys(ids)}\n    return {k:t.result() for k,t in pending.items()}\n\nasync def read(k):\n    await asyncio.sleep(.2 if k==\"slow\" else .001)\n    return k.upper()\n\nif __name__==\"__main__\": print(asyncio.run(gather([\"a\",\"slow\",\"b\",\"a\"],read)))",
          "lang": "python",
          "label": "orbitdesk/workers.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Move the timeout inside the semaphore. Which callers now get more time?",
          "solution": "Queued requests start their timeout after admission. They may spend more than the advertised total deadline. Measure queue and service time separately."
        },
        {
          "bridge": "python:5",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.astral.sh/uv/guides/projects/"
          ]
        },
        {
          "iq": [
            {
              "q": "Move the timeout inside the semaphore. Which callers now get more time?",
              "a": "Queued requests start their timeout after admission. They may spend more than the advertised total deadline. Measure queue and service time separately."
            }
          ]
        }
      ],
      "check": [
        "What does the semaphore bound?",
        "Active reads",
        "Total queued objects",
        "Queued requests start their timeout after admission. They may spend more than the advertised total deadline. Measure queue and service time separately. gather deduplicates IDs in input order.",
        1
      ],
      "quiz": [
        "Bound concurrency and cancel unfinished work",
        [
          "A protocol specifies what a caller needs from another component. A generic preserves the type carried inside a reusable container.",
          "Profiling attributes measured resource use to parts of a program. Cumulative time includes calls a function makes to its children.",
          "Concurrency allows work to overlap. A semaphore caps simultaneous operations. A deadline limits how long work remains useful."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Stop the normal path with ValueError('positive concurrency required'). Follow the nearest matching handler and check what state has already been written.",
          "4": "Evaluate the arguments to asyncio.Semaphore and call it before binding slots. Check the returned type. A function that mutates in place may return None.",
          "14": "Return {k: t.result() for k, t in pending.items()} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Return k.upper() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Build pending by iterating over dict.fromkeys(ids). Follow one retained item through each filter and into the output.",
          "11": "Return 'timeout' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Return await read(key) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Measure CPU time and memory",
      "definition": "Profiling attributes measured resource use to parts of a program. Cumulative time includes calls a function makes to its children.",
      "mins": 26,
      "tags": [
        "Production Python and testing",
        "Measure CPU time and memory"
      ],
      "blocks": [
        {
          "p": "Use one fixed set of cases. Warm the imports and first invocation before profiling. A large cumulative time at the entry point is normal. Descend to repeated work where a change is possible. Use total internal time to locate expensive function bodies. Measure end-to-end latency again without profiler overhead."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Freeze inputs"
            ],
            [
              "Stage 2",
              "Warm up"
            ],
            [
              "Stage 3",
              "Profile hot calls"
            ],
            [
              "Stage 4",
              "Recheck outcomes"
            ]
          ]
        },
        {
          "field": "profiling",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.profiling"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The script replays a known batch thirty times, prints the peak of traced Python allocations and sorts by cumulative time. That peak excludes some native buffers and GPU allocations. Caching tokenization can reduce CPU work, but the cache needs a version and a memory bound. Record those costs before accepting a speedup."
        },
        {
          "code": "import cProfile, pstats, tracemalloc\nfrom .policy import CASES,answer\ndef replay(n):\n    for _ in range(n):\n        for tenant,question,_ in CASES:\n            answer(tenant,question)\nif __name__==\"__main__\":\n    replay(1)\n    tracemalloc.start()\n    p=cProfile.Profile()\n    p.runcall(replay,30)\n    current,peak=tracemalloc.get_traced_memory()\n    tracemalloc.stop()\n    print(\"Python peak bytes\",peak)\n    pstats.Stats(p).strip_dirs().sort_stats(\"cumulative\").print_stats(8)",
          "lang": "python",
          "label": "orbitdesk/profiling.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Run twice with 30 and 300 repetitions. Which numbers can be compared?",
          "solution": "Normalize time by request count, compare peak allocations under equal concurrency and inspect retained state after each run. Avoid treating a tenfold larger total as an automatic regression."
        },
        {
          "bridge": "python:5",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.astral.sh/uv/guides/projects/"
          ]
        },
        {
          "iq": [
            {
              "q": "Run twice with 30 and 300 repetitions. Which numbers can be compared?",
              "a": "Normalize time by request count, compare peak allocations under equal concurrency and inspect retained state after each run. Avoid treating a tenfold larger total as an automatic regression."
            }
          ]
        }
      ],
      "check": [
        "Does tracemalloc report all device allocations?",
        "No, measure the device separately",
        "Yes, all process and GPU memory",
        "Normalize time by request count, compare peak allocations under equal concurrency and inspect retained state after each run. Avoid treating a tenfold larger total as an automatic regression. The script replays a known batch thirty times, prints the peak of traced Python allocations and sorts by cumulative time.",
        0
      ],
      "quiz": [
        "Measure CPU time and memory",
        [
          "A protocol specifies what a caller needs from another component. A generic preserves the type carried inside a reusable container.",
          "A boundary test probes the smallest legal input, the largest legal input and neighbouring failures.",
          "Profiling attributes measured resource use to parts of a program. Cumulative time includes calls a function makes to its children."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "6": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "3": "Bind _ to each item of range(n). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Call replay and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Call tracemalloc.start and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Evaluate the arguments to cProfile.Profile and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "10": "Call p.runcall and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Evaluate the arguments to tracemalloc.get_traced_memory and call it before binding (current, peak). Check the returned type. A function that mutates in place may return None.",
          "12": "Call tracemalloc.stop and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Call pstats.Stats(p).strip_dirs().sort_stats('cumulative').print_sta… and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Bind (tenant, question, _) to each item of CASES. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Call answer and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Pytest, fixtures and dependency isolation",
      "definition": "A fixture prepares controlled state for a test. A test double supplies a predictable substitute. An integration test checks how real components fit together.",
      "mins": 26,
      "tags": [
        "Production Python and testing",
        "Pytest, fixtures and dependency isolation"
      ],
      "blocks": [
        {
          "p": "Read the test function names before opening implementation code. Write a failing test for a number boundary, an invalid action and a missing credential. Use parametrization when only inputs change. Use tmp_path for a unique disposable directory. A monkeypatch can set fixture-only configuration and restore it after a test, keeping execution order irrelevant."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Arrange fixture"
            ],
            [
              "Stage 2",
              "Trigger operation"
            ],
            [
              "Stage 3",
              "Inspect effect"
            ],
            [
              "Stage 4",
              "Restore isolation"
            ]
          ]
        },
        {
          "field": "tests",
          "cmd": "uv run --frozen --no-sync python -m pytest -q"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The replay test closes its connection before re-opening the same database. This distinguishes a real persisted result from an in-memory flag. TestClient runs the web application without a public socket. The tool-loop double tests host logic, not model judgement. Keep these three types of evidence separate in a release review."
        },
        {
          "code": "from orbitdesk.policy import CASES, answer,baseline,evaluate\nfrom orbitdesk.guard import containment_check,check_claim\nfrom orbitdesk.tools import Intent,Workflow\nfrom orbitdesk.research import research\nfrom orbitdesk.gateway import Circuit,tool_loop\nfrom orbitdesk.service import app\nfrom orbitdesk.ingest import chunks\nfrom orbitdesk.retrieval import fuse,metrics\nfrom fastapi.testclient import TestClient\nimport pytest\n\ndef test_regression():\n    assert evaluate(CASES,baseline)==(6,4,2)\n    assert evaluate(CASES,lambda t,q:answer(t,q)[0])==(12,0,0)\n\n@pytest.mark.parametrize(\"term,source\",[(\"3\",\"30\"),(\"3\",\"3.5\"),(\"3%\",\"3\"),(\"5\",\"15\")])\ndef test_boundaries(term,source):\n    assert containment_check(term,[source])==[term]\n\ndef test_review():\n    assert check_claim(\"Free shipping\",[\"Shipping costs 80\"])[0].startswith(\"review\")\n    assert check_claim(\"Refunds take 5 days\",[\"Delivery takes 5 days\"])[0].startswith(\"review\")\n\ndef test_replay(tmp_path):\n    path=tmp_path/\"demo.db\"\n    x=Intent(\"1\",\"a\",100)\n    w=Workflow(path)\n    w.propose(x)\n    with pytest.raises(PermissionError):w.confirm(x,reviewer=\"model\")\n    assert w.confirm(Intent(\"1\",\"a\",120),reviewer=\"human-reviewer\")==\"review\"\n    assert w.confirm(x,reviewer=\"human-reviewer\")==\"committed\"\n    w.db.close()\n    restored=Workflow(path)\n    assert restored.confirm(x,reviewer=\"human-reviewer\")==\"already committed\"\n    assert restored.db.execute(\"select count(*) from ledger\").fetchone()==(1,)\n    restored.db.close()\n\ndef test_limits():\n    with pytest.raises(ValueError): research(\"north\",list(\"12345\"))\n    assert metrics([\"a\",\"a\",\"b\"],{\"a\",\"b\"})[:2]==(.5,1)\n    assert fuse([\"a\",\"b\"],[\"c\",\"b\"])[0]==\"b\"\n\ndef test_circuit():\n    circuit=Circuit(limit=1,cooldown=10)\n    def slow(): raise TimeoutError()\n    with pytest.raises(TimeoutError): circuit.call(slow,lambda:1)\n    with pytest.raises(RuntimeError): circuit.call(slow,lambda:4)\n    assert circuit.call(lambda:12,lambda:12)==12\n\ndef test_tool_loop():\n    def stub(model,messages,tools):\n        if len(messages)==1:\n            yield {\"role\":\"assistant\",\"tool_calls\":[{\"function\":{\"name\":\"lookup\",\"arguments\":{\"question\":\"returns\"}}}]}\n        else:\n            assert \"30 days\" in messages[-1][\"content\"]\n            yield {\"role\":\"assistant\",\"content\":\"done\"}\n    assert tool_loop(\"demo\",\"q\",\"north\",stub)==\"done\"\n\ndef test_span(tmp_path):\n    path=tmp_path/\"test.md\"\n    path.write_text(\"a b c d\")\n    got=list(chunks(path,\"n\",2,3,1))\n    assert [x[\"text\"] for x in got]==[\"a b c\",\"c d\"]\n    with pytest.raises(ValueError):list(chunks(path,\"n\",2,2,2))\n\ndef test_api(monkeypatch):\n    monkeypatch.setenv(\"DEMO_NORTH\",\"first\")\n    monkeypatch.setenv(\"DEMO_SOUTH\",\"second\")\n    client=TestClient(app)\n    data={\"question\":\"refund\"}\n    h={\"x-demo-key\":\"first\"}\n    assert client.post(\"/ask\",json=data).status_code==401\n    assert client.post(\"/ask\",headers=h,json={**data,\"tenant\":\"south\"}).status_code==422\n    assert client.post(\"/ask\",headers=h,json=data).json()[\"source\"]==\"N1\"\n    assert client.post(\"/ask\",headers={\"x-demo-key\":\"second\"},json=data).json()[\"source\"]==\"S1\"\n    assert \"event: verified\" in client.post(\"/events\",headers=h,json=data).text\n    with client.websocket_connect(\"/session\",headers=h) as ws:\n        ws.send_json(data)\n        assert ws.receive_json()[\"source\"]==\"N1\"",
          "lang": "python",
          "label": "tests/test_core.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Why is a 200 status insufficient for the shop boundary test?",
          "solution": "Two customers may both get 200 with the wrong document. Assert expected source and body, then confirm the response to missing credentials and unexpected owner fields."
        },
        {
          "bridge": "python:5",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.astral.sh/uv/guides/projects/"
          ]
        },
        {
          "iq": [
            {
              "q": "Why is a 200 status insufficient for the shop boundary test?",
              "a": "Two customers may both get 200 with the wrong document. Assert expected source and body, then confirm the response to missing credentials and unexpected owner fields."
            }
          ]
        }
      ],
      "check": [
        "Which fixture is suitable for a persistence test?",
        "A disposable on-disk database",
        "A new empty dictionary after each call",
        "Two customers may both get 200 with the wrong document. Assert expected source and body, then confirm the response to missing credentials and unexpected owner fields. The replay test closes its connection before re-opening the same database.",
        1
      ],
      "quiz": [
        "Pytest, fixtures and dependency isolation",
        [
          "A fixture prepares controlled state for a test. A test double supplies a predictable substitute. An integration test checks how real components fit together.",
          "A boundary test probes the smallest legal input, the largest legal input and neighbouring failures.",
          "Concurrency allows work to overlap. A semaphore caps simultaneous operations. A deadline limits how long work remains useful."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 12,
        "guide": {
          "12": "The invariant is evaluate(CASES, baseline) == (6, 4, 2). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "The invariant is evaluate(CASES, lambda t, q: answer(t, q)[0]) == (12, 0, 0). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "17": "The invariant is containment_check(term, [source]) == [term]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "20": "The invariant is check_claim('Free shipping', ['Shipping costs 80'])[0].startswi…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "21": "The invariant is check_claim('Refunds take 5 days', ['Delivery takes 5 days'])[0…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "24": "Compute tmp_path and 'demo.db' before applying Div. Track units or tensor dimensions, then write the result beside path.",
          "25": "Evaluate the arguments to Intent and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate the arguments to Workflow and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "27": "Call w.propose and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "The invariant is w.confirm(Intent('1', 'a', 120), reviewer='human-reviewer') == …. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "30": "The invariant is w.confirm(x, reviewer='human-reviewer') == 'committed'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "31": "Call w.db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "32": "Evaluate the arguments to Workflow and call it before binding restored. Check the returned type. A function that mutates in place may return None.",
          "33": "The invariant is restored.confirm(x, reviewer='human-reviewer') == 'already comm…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "34": "The invariant is restored.db.execute('select count(*) from ledger').fetchone() =…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "35": "Call restored.db.close and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "39": "The invariant is metrics(['a', 'a', 'b'], {'a', 'b'})[:2] == (0.5, 1). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "40": "The invariant is fuse(['a', 'b'], ['c', 'b'])[0] == 'b'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "43": "Evaluate the arguments to Circuit and call it before binding circuit. Check the returned type. A function that mutates in place may return None.",
          "47": "The invariant is circuit.call(lambda: 12, lambda: 12) == 12. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "56": "The invariant is tool_loop('demo', 'q', 'north', stub) == 'done'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "59": "Compute tmp_path and 'test.md' before applying Div. Track units or tensor dimensions, then write the result beside path.",
          "60": "Call path.write_text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "61": "Evaluate the arguments to list and call it before binding got. Check the returned type. A function that mutates in place may return None.",
          "62": "The invariant is [x['text'] for x in got] == ['a b c', 'c d']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "66": "Call monkeypatch.setenv and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "67": "Call monkeypatch.setenv and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "68": "Evaluate the arguments to TestClient and call it before binding client. Check the returned type. A function that mutates in place may return None.",
          "69": "Evaluate {'question': 'refund'} before assigning data. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "70": "Evaluate {'x-demo-key': 'first'} before assigning h. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "71": "The invariant is client.post('/ask', json=data).status_code == 401. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "72": "The invariant is client.post('/ask', headers=h, json={**data, 'tenant': 'south'}…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "73": "The invariant is client.post('/ask', headers=h, json=data).json()['source'] == '…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "74": "The invariant is client.post('/ask', headers={'x-demo-key': 'second'}, json=data…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "75": "The invariant is 'event: verified' in client.post('/events', headers=h, json=dat…. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "28": "Call w.confirm and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "38": "Call research and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Stop the normal path with TimeoutError(). Follow the nearest matching handler and check what state has already been written.",
          "45": "Call circuit.call and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "46": "Call circuit.call and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "51": "Enter this branch only if len(messages) == 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "63": "Call list and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "77": "Call ws.send_json and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "78": "The invariant is ws.receive_json()['source'] == 'N1'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "54": "The invariant is '30 days' in messages[-1]['content']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    },
    {
      "title": "Test a strict batch contract",
      "definition": "A boundary test probes the smallest legal input, the largest legal input and neighbouring failures.",
      "mins": 22,
      "tags": [
        "Production Python and testing",
        "Test a strict batch contract"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Replace type(n) is int with isinstance(n, int) and predict which assertion fails. Restore the original check and add a float."
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "engineering"
        },
        {
          "code": "def accept(n):\n    return type(n) is int and 1 <= n <= 4\nfor n, expected in [(True, False), (0, False), (1, True), (4, True), (5, False)]:\n    assert accept(n) == expected\n    print(repr(n), accept(n))",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "True False\n0 False\n1 True\n4 True\n5 False"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Replace type(n) is int with isinstance(n, int) and predict which assertion fails. Restore the original check and add a float.",
          "solution": "True is an instance of int and compares like one. A strict count rejects it. The explicit type check also rejects 1.0."
        },
        {
          "iq": [
            {
              "q": "Replace type(n) is int with isinstance(n, int) and predict which assertion fails. Restore the original check and add a float.",
              "a": "True is an instance of int and compares like one. A strict count rejects it. The explicit type check also rejects 1.0."
            }
          ]
        }
      ],
      "check": [
        "Which input quietly passes a plain integer instance check?",
        "True",
        "The text 'one'",
        "True is an instance of int and compares like one. A strict count rejects it. The explicit type check also rejects 1.0.",
        0
      ],
      "quiz": [
        "Test a strict batch contract",
        [
          "A boundary test probes the smallest legal input, the largest legal input and neighbouring failures.",
          "Profiling attributes measured resource use to parts of a program. Cumulative time includes calls a function makes to its children.",
          "Concurrency allows work to overlap. A semaphore caps simultaneous operations. A deadline limits how long work remains useful."
        ],
        0
      ],
      "transfer": [
        "Nine independent tasks take 2 s each. A semaphore admits at most four. With ideal scheduling, how many seconds until all complete?",
        "Count waves including a partial wave.",
        6.0,
        "4 + 4 + 1 tasks need three waves. Measure peak in-flight work and inject cancellation to verify permits are returned."
      ],
      "workshop": {
        "block": 4,
        "line": 1,
        "guide": {
          "2": "Bind (n, expected) to each item of [(True, False), (0, False), (1, True), (4, True), (5, False)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "1": "Return type(n) is int and 1 <= n <= 4 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "The invariant is accept(n) == expected. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
