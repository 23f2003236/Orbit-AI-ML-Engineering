registerChapter({
  "id": "relay",
  "name": "Flagship 3 · Streaming AI gateway",
  "level": "L8",
  "icon": "",
  "desc": "Deliver a scoped stream with a bounded fallback, observable stop reasons and a verifiable completion event.",
  "intro": [
    "Deliver a scoped stream with a bounded fallback, observable stop reasons and a verifiable completion event.",
    "Observe the first byte and final verdict independently. Repeat with a timeout and a revoked source.",
    "Build → Test → Explain → Hand over",
    "modelops:0",
    "desk:1"
  ],
  "lessons": [
    {
      "title": "Read an actual incremental stream",
      "definition": "A stream is a sequence of partial events. A client needs an explicit signal to distinguish verified completion from interruption.",
      "mins": 35,
      "tags": [
        "Flagship 3 · Streaming AI gateway",
        "Read an actual incremental stream"
      ],
      "blocks": [
        {
          "p": "Start the service and send POST /events using the kit instructions. The default adapter emits words from an approved quote. With DEMO_PROVIDER set to ollama or vllm and DEMO_MODEL set to your installed model name, the adapter consumes a live local stream. The deliberately narrow copy task lets the host compare each word with approved evidence."
        },
        {
          "flow": [
            [
              "Step 1",
              "Authenticate"
            ],
            [
              "Step 2",
              "Accept"
            ],
            [
              "Step 3",
              "Read one delta"
            ],
            [
              "Step 4",
              "Compare word"
            ],
            [
              "Step 5",
              "Check revision"
            ],
            [
              "Step 6",
              "Verify or stop"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Headers carry a trace ID. Each word must match the next expected word. The server checks revision before releasing a delta and again before final verification. A client must retain an incomplete status until it receives verified. Sensitive answers may require full buffering. Bytes already delivered cannot be recalled. An authorization check and transmission are distinct operations."
        },
        {
          "field": "stream",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.stream"
        },
        {
          "lang": "python",
          "code": "\"\"\"Local provider routing. Stream only prefixes of the approved answer.\"\"\"\n# Stream local excerpt tokens or proxy Ollama/vLLM SSE responses\nimport asyncio, json, time\nimport httpx\nfrom .knowledge import retrieve,current\n\n# Yield words asynchronously from pre-approved answer text\nasync def excerpt(text):\n    for word in text.split(\" \"):\n        await asyncio.sleep(0)\n        # Yield each whitespace-separated word asynchronously\n        yield word\n\n# Open async HTTP stream to local Ollama or vLLM chat endpoint\nasync def local_provider(provider,model,text):\n    ollama=provider==\"ollama\"\n    url=\"http://127.0.0.1:11434/api/chat\" if ollama else \"http://127.0.0.1:8001/v1/chat/completions\"\n    # Send streaming prompt asking provider to echo approved excerpt\n    body={\"model\":model,\"stream\":True,\"messages\":[{\"role\":\"user\",\"content\":\"Copy exactly this sentence and nothing else.\\n\"+text}]}\n    pending=\"\"\n    # Stream HTTP response lines with trust_env=False and 8s timeout\n    async with httpx.AsyncClient(trust_env=False,timeout=8) as client:\n        async with client.stream(\"POST\",url,json=body) as response:\n            response.raise_for_status()\n            # Parse SSE frames, accumulate text, and flush complete words\n            async for line in response.aiter_lines():\n                if not line or line.startswith(\":\"):continue\n                # Strip SSE prefix, parse JSON event, and check provider errors\n                raw=line.removeprefix(\"data:\").strip()\n                # Stop on [DONE], parse JSON frame, and raise on provider error\n                if raw==\"[DONE]\":break\n                event=json.loads(raw)\n                if \"error\" in event:raise ValueError(\"provider failure\")\n                # Accumulate streamed token text from Ollama message payload\n                if ollama:\n                    pending+=event.get(\"message\",{}).get(\"content\") or \"\"\n                # Extract streamed text delta from OpenAI/vLLM choice object\n                elif event.get(\"choices\"):\n                    pending+=event[\"choices\"][0][\"delta\"].get(\"content\") or \"\"\n                # Guard buffer size and split whitespace-delimited tokens\n                if len(pending)>4096:raise ValueError(\"oversize delta\")\n                # Emit complete whitespace-delimited words from buffer\n                while \" \" in pending:\n                    token,pending=pending.split(\" \",1)\n                    # Yield each complete word and stop when Ollama signals done\n                    if token:yield token\n                if ollama and event.get(\"done\"):break\n            else:raise EOFError(\"truncated stream\")\n    # Flush any trailing word after stream closes cleanly\n    if pending:yield pending\n\n# Orchestrate retrieval, prefix verification, and fallback streaming\nasync def events(db,owner,question,disconnected,generate=excerpt,mode=\"rerank\",budget=128):\n    clock=time.perf_counter\n    start=clock()\n    # Emit accepted event and bail out if client already disconnected\n    yield \"accepted\",{}\n    if await disconnected():return\n    # Abstain early or enforce budget before streaming verified words\n    ranks,row=retrieve(db,owner,question,mode)\n    # Emit verified refusal when no unique active document matches\n    if row is None:\n        yield \"verified\",{\"source\":None,\"text\":\"Please clarify. No single supported answer.\"}\n        return\n    # Split approved text into expected words and check token budget\n    _,key,_,text,rev=row\n    expected=text.split()\n    # Stop immediately if approved text exceeds word budget\n    if len(expected)>budget:\n        yield \"stopped\",{\"reason\":\"budget\"}\n        return\n    # Track verified words emitted so far for fallback gating\n    emitted=0\n    # Try primary generator and fall back to excerpt if no tokens emitted\n    for adapter in ([generate,excerpt] if generate is not excerpt else [excerpt]):\n        gen=adapter(text)\n        # Loop until stream ends, checking disconnect and 12s deadline\n        try:\n            while True:\n                # Stop streaming immediately if client disconnects mid-generation\n                if await disconnected():return\n                remaining=12-(clock()-start)\n                if remaining<=0:raise TimeoutError\n                # Await next generated token within remaining 12s deadline\n                try:word=await asyncio.wait_for(anext(gen),timeout=remaining)\n                except StopAsyncIteration:break\n                if await disconnected():return\n                # Abort stream immediately if underlying grant is revoked mid-flight\n                if current(db,owner,key,rev)!=(text,):\n                    yield \"stopped\",{\"reason\":\"revoked\"}\n                    return\n                # Reject any token diverging from exact expected excerpt word\n                if emitted>=len(expected) or word!=expected[emitted]:raise ValueError\n                emitted+=1\n                yield \"delta\",dict(source=key,revision=rev,word=word)\n            # Require complete excerpt match before breaking out of fallback loop\n            if emitted!=len(expected):raise EOFError\n            break\n        # Stop on mid-stream error or switch to excerpt fallback if safe\n        except (TimeoutError,httpx.HTTPError,EOFError,ValueError,KeyError,TypeError,IndexError):\n            # Abort if tokens already streamed or fallback itself failed\n            if emitted or adapter is excerpt:\n                yield \"stopped\",{\"reason\":\"invalid or interrupted stream\"}\n                return\n            # Fall back to deterministic excerpt stream if zero words emitted\n            yield \"fallback\",{\"route\":\"excerpt\"}\n        finally:\n            await gen.aclose()\n    # Re-verify grant once more before emitting final verified event\n    if current(db,owner,key,rev)!=(text,):\n        yield \"stopped\",{\"reason\":\"revoked\"}\n        return\n    # Emit verified completion event with source, revision, and timing\n    yield \"verified\",dict(source=key,text=text,revision=rev,words=emitted,\n                          elapsed_ms=round(1000*(clock()-start),2))",
          "label": "orbitdesk/stream.py"
        },
        {
          "table": {
            "head": [
              "Event",
              "Client action"
            ],
            "rows": [
              [
                "accepted",
                "Start the pending display"
              ],
              [
                "delta",
                "Append a provisional word"
              ],
              [
                "fallback",
                "Record route change"
              ],
              [
                "stopped or unexpected EOF",
                "Discard incomplete result"
              ],
              [
                "verified",
                "Commit the answer and source ID"
              ]
            ]
          }
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Your parser receives a half sentence and then disconnects. Can you persist the half as a verified answer?",
          "solution": "No. Close the upstream iterator, charge work already done and label the attempt incomplete. The regression tests check that a disconnect closes the generator and that revocation prevents final verification."
        },
        {
          "iq": [
            {
              "q": "Your parser receives a half sentence and then disconnects. Can you persist the half as a verified answer?",
              "a": "No. Close the upstream iterator, charge work already done and label the attempt incomplete. The regression tests check that a disconnect closes the generator and that revocation prevents final verification."
            }
          ]
        }
      ],
      "check": [
        "What is the first valid point to cache the final answer?",
        "After verified and a current grant check",
        "After the first word",
        "A matching prefix cannot establish completion.",
        0
      ],
      "quiz": [
        "Read an actual incremental stream",
        [
          "A deadline caps total elapsed time. A retry budget caps additional attempts. Both must include failed work.",
          "A state machine defines which transitions are legal and which events end a stream.",
          "A stream is a sequence of partial events. A client needs an explicit signal to distinguish verified completion from interruption."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 8,
        "guide": {
          "8": "Bind word to each item of text.split(' '). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Evaluate provider == 'ollama' before assigning ollama. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate 'http://127.0.0.1:11434/api/chat' if ollama else 'http://127.0.… before assigning url. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate {'model': model, 'stream': True, 'messages': [{'role': 'user', … before assigning body. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate '' before assigning pending. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "49": "Enter this branch only if pending is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "53": "Evaluate time.perf_counter before assigning clock. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "54": "Evaluate the arguments to clock and call it before binding start. Check the returned type. A function that mutates in place may return None.",
          "57": "Enter this branch only if await disconnected() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "59": "Evaluate the arguments to retrieve and call it before binding (ranks, row). Check the returned type. A function that mutates in place may return None.",
          "61": "Enter this branch only if row is None is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "65": "Bind (_, key, _, text, rev) to the same object as row. Rebinding one name and changing a shared object have different effects.",
          "66": "Evaluate the arguments to text.split and call it before binding expected. Check the returned type. A function that mutates in place may return None.",
          "68": "Enter this branch only if len(expected) > budget is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "72": "Evaluate 0 before assigning emitted. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "74": "Bind adapter to each item of [generate, excerpt] if generate is not excerpt else [excerpt]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "109": "Enter this branch only if current(db, owner, key, rev) != (text,) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "75": "Evaluate the arguments to adapter and call it before binding gen. Check the returned type. A function that mutates in place may return None.",
          "23": "Call response.raise_for_status and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Bind line to each item of response.aiter_lines(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "78": "Recheck True before every iteration. Identify the update or exit that guarantees termination.",
          "96": "Stop the normal path with EOFError. Follow the nearest matching handler and check what state has already been written.",
          "26": "Enter this branch only if not line or line.startswith(':') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "28": "Evaluate the arguments to line.removeprefix('data:').strip and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "30": "Enter this branch only if raw == '[DONE]' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "31": "Evaluate the arguments to json.loads and call it before binding event. Check the returned type. A function that mutates in place may return None.",
          "32": "Stop the normal path with ValueError('provider failure'). Follow the nearest matching handler and check what state has already been written.",
          "34": "Enter this branch only if ollama is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "40": "Stop the normal path with ValueError('oversize delta'). Follow the nearest matching handler and check what state has already been written.",
          "42": "Recheck ' ' in pending before every iteration. Identify the update or exit that guarantees termination.",
          "46": "Enter this branch only if ollama and event.get('done') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "47": "Stop the normal path with EOFError('truncated stream'). Follow the nearest matching handler and check what state has already been written.",
          "80": "Enter this branch only if await disconnected() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "81": "Compute 12 and clock() - start before applying Sub. Track units or tensor dimensions, then write the result beside remaining.",
          "82": "Stop the normal path with TimeoutError. Follow the nearest matching handler and check what state has already been written.",
          "86": "Enter this branch only if await disconnected() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "88": "Enter this branch only if current(db, owner, key, rev) != (text,) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "92": "Stop the normal path with ValueError. Follow the nearest matching handler and check what state has already been written.",
          "93": "Update emitted using 1. Compare before and after. Mutable objects may also change through another reference.",
          "101": "Enter this branch only if emitted or adapter is excerpt is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "35": "Update pending using event.get('message', {}).get('content') or ''. Compare before and after. Mutable objects may also change through another reference.",
          "37": "Enter this branch only if event.get('choices') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "43": "Evaluate the arguments to pending.split and call it before binding (token, pending). Check the returned type. A function that mutates in place may return None.",
          "45": "Enter this branch only if token is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "84": "Evaluate await asyncio.wait_for(anext(gen), timeout=remaining) before assigning word. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "38": "Update pending using event['choices'][0]['delta'].get('content') or ''. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Budget retries and measure useful work",
      "definition": "A deadline caps total elapsed time. A retry budget caps additional attempts. Both must include failed work.",
      "mins": 35,
      "tags": [
        "Flagship 3 · Streaming AI gateway",
        "Budget retries and measure useful work"
      ],
      "blocks": [
        {
          "p": "Suppose 100 requests generated 80 supported answers. Model work cost 10 units, reranking cost 2 and rejected attempts used another 4. The cost per supported answer is 16 divided by 80, or 0.20 units. Dividing 12 by 100 hides failed work and overstates value."
        },
        {
          "flow": [
            [
              "Step 1",
              "Reserve"
            ],
            [
              "Step 2",
              "Attempt"
            ],
            [
              "Step 3",
              "Classify failure"
            ],
            [
              "Step 4",
              "Charge"
            ],
            [
              "Step 5",
              "Retry or stop"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "The example service allows fallback only before the first emitted word. An exhausted deadline stops the next call. Its word budget is a teaching proxy. Meter provider input and output tokens separately in a paid implementation. On pooled systems coordinate tenant limits across replicas and stop retry storms with a circuit breaker."
        },
        {
          "lang": "python",
          "code": "# Classify retry eligibility from sent count, error type, and deadline\ndef next_step(left_ms, sent, attempts, transient):\n    if sent: return \"mark incomplete\"\n    if not transient: return \"fix request\"\n    # Defer when retry cap reached or <400 ms remains in deadline\n    if attempts >= 2 or left_ms < 400: return \"defer\"\n    return \"retry with remaining deadline\"\n# Exercise retry, tight-deadline defer, partial-send, and non-transient cases\nfor case in [(900,0,1,True),(350,0,1,True),(500,2,1,True),(900,0,1,False)]:\n    print(next_step(*case))",
          "label": "Classify before spending another attempt",
          "out": "retry with remaining deadline\ndefer\nmark incomplete\nfix request"
        },
        {
          "bridge": "modelops:1",
          "name": "request budgets and cache keys"
        },
        {
          "bridge": "services:0",
          "name": "the HTTP adapter and admission control"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Measure useful throughput when a fallback doubles successful answers but triples cost.",
          "solution": "Report correct answers per second and cost per correct answer over the same arrivals. If elapsed time is fixed, useful throughput doubles while cost per correct answer grows by 50 percent. Keep the service objective explicit."
        },
        {
          "iq": [
            {
              "q": "Measure useful throughput when a fallback doubles successful answers but triples cost.",
              "a": "Report correct answers per second and cost per correct answer over the same arrivals. If elapsed time is fixed, useful throughput doubles while cost per correct answer grows by 50 percent. Keep the service objective explicit."
            }
          ]
        }
      ],
      "check": [
        "A process has sent a partial answer. Which retry is transparent?",
        "None of the replacement generations",
        "Any fallback with the same temperature",
        "The alternative may disagree with the prefix already sent.",
        1
      ],
      "quiz": [
        "Budget retries and measure useful work",
        [
          "A deadline caps total elapsed time. A retry budget caps additional attempts. Both must include failed work.",
          "A stream is a sequence of partial events. A client needs an explicit signal to distinguish verified completion from interruption.",
          "A state machine defines which transitions are legal and which events end a stream."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "8": "Bind case to each item of [(900, 0, 1, True), (350, 0, 1, True), (500, 2, 1, True), (900,…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Return 'mark incomplete' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Return 'fix request' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Return 'defer' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Return 'retry with remaining deadline' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Lab · Reconstruct client state from events",
      "definition": "A state machine defines which transitions are legal and which events end a stream.",
      "mins": 45,
      "tags": [
        "Flagship 3 · Streaming AI gateway",
        "Lab · Reconstruct client state from events"
      ],
      "blocks": [
        {
          "p": "Write the client before connecting it to the HTTP endpoint. Empty, partial and stopped streams must never appear complete."
        },
        {
          "flow": [
            [
              "Step 1",
              "Pending"
            ],
            [
              "Step 2",
              "Provisional text"
            ],
            [
              "Step 3",
              "Terminal event"
            ],
            [
              "Step 4",
              "Persist or discard"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Here the event names are isolated from the transport. Replace them with parsed SSE frames in a second pass. A missing terminal event is an error even if a complete-looking sentence has arrived."
        },
        {
          "setup": "relay"
        },
        {
          "lang": "python",
          "code": "# Validate client SSE event state transitions and detect protocol errors\ndef consume(events):\n    state = \"new\"\n    for event in events:\n        # Transition new -> open on accepted; allow deltas while open\n        if state == \"new\" and event == \"accepted\": state = \"open\"\n        elif state == \"open\" and event in (\"delta\",\"fallback\"): continue\n        elif state == \"open\" and event in (\"verified\",\"stopped\"): state = event\n        # Reject unexpected events or deltas arriving after terminal state\n        else: return \"protocol error\"\n    return state if state in (\"verified\",\"stopped\") else \"incomplete\"\n# Test valid, incomplete, stopped, and out-of-order event sequences\nfor seq in [\"accepted delta verified\",\"accepted delta\",\"accepted stopped\",\"verified delta\"]:\n    print(consume(seq.split()))\nassert consume([\"accepted\",\"verified\",\"delta\"])==\"protocol error\"",
          "label": "Client protocol test",
          "out": "verified\nincomplete\nstopped\nprotocol error"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "How would you distinguish a verified refusal from a transport failure?",
          "solution": "Read the terminal payload. A successful refusal carries a null source and a clarification message. A cutoff has no valid final event. Report them in separate counters."
        },
        {
          "iq": [
            {
              "q": "How would you distinguish a verified refusal from a transport failure?",
              "a": "Read the terminal payload. A successful refusal carries a null source and a clarification message. A cutoff has no valid final event. Report them in separate counters."
            }
          ]
        }
      ],
      "check": [
        "The last event was a delta. What should the client display?",
        "Incomplete",
        "Verified",
        "Only the terminal event can complete the protocol.",
        0
      ],
      "quiz": [
        "Lab · Reconstruct client state from events",
        [
          "A stream is a sequence of partial events. A client needs an explicit signal to distinguish verified completion from interruption.",
          "A state machine defines which transitions are legal and which events end a stream.",
          "A deadline caps total elapsed time. A retry budget caps additional attempts. Both must include failed work."
        ],
        1
      ],
      "transfer": [
        "A verified excerpt contains 7 words. A stream diverges on word 5. Under prefix checking, how many correct words were sent before stopping?",
        "Reject the first mismatch before emitting it.",
        4.0,
        "Only four deltas escaped. Send a stopped event and keep partial text out of verified history. Test what happens if revocation occurs just before the final event."
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "12": "Bind seq to each item of ['accepted delta verified', 'accepted delta', 'accepted stopped…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is consume(['accepted', 'verified', 'delta']) == 'protocol error'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate 'new' before assigning state. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind event to each item of events. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "10": "Return state if state in ('verified', 'stopped') else 'incomplete' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate 'open' before assigning state. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Enter this branch only if state == 'open' and event in ('delta', 'fallback') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Bind state to the same object as event. Rebinding one name and changing a shared object have different effects.",
          "9": "Return 'protocol error' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
