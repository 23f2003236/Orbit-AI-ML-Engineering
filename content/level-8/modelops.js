registerChapter({
  "id": "modelops",
  "level": "L8",
  "name": "Model gateways and streaming tools",
  "icon": "",
  "desc": "Use actual local HTTP interfaces with bounded tools, explicit cost decisions and provider-specific parsing.",
  "intro": [
    "Use actual local HTTP interfaces with bounded tools, explicit cost decisions and provider-specific parsing.",
    "Compare one success, one malformed output and one interrupted stream. Report partial answers separately.",
    "Practice · Compare one success, one malformed output and one interrupted stream. Report partial answers separately.",
    "llm:6",
    "agents:1"
  ],
  "lessons": [
    {
      "title": "Build a provider adapter and real tool loop",
      "definition": "An adapter translates one application contract into the provider-specific request, event stream and result shape.",
      "mins": 31,
      "tags": [
        "Model gateways and streaming tools",
        "Build a provider adapter and real tool loop"
      ],
      "blocks": [
        {
          "p": "Run the HTTP example with an installed local model. Ollama streams newline-delimited JSON in this example. The vLLM endpoint uses OpenAI-compatible chat events framed as SSE. Preserve the provider-specific finish marker. Incomplete EOF is an error. Accumulate text for display, but only accept a complete operation after validating the final object and checking permissions."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Model request"
            ],
            [
              "Stage 2",
              "Proposed call"
            ],
            [
              "Stage 3",
              "Authorized read"
            ],
            [
              "Stage 4",
              "Observation"
            ]
          ]
        },
        {
          "field": "gateway",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.gateway NAME --tools"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Read tool_loop from the top. A model proposes a function and arguments. The host allows one read per step, validates the shape and length and supplies its own owner. It appends a tool observation for the next turn. The loop stops after three calls. A final free-form reply is still unverified. Use the stricter source selector in policy.py when the user needs an authoritative quote."
        },
        {
          "code": "\"\"\"Standard-library local HTTP clients. Keep tool authorization on the host.\"\"\"\n# Import standard-library HTTP client and host policy lookup\nimport json, time, os\nfrom urllib.request import Request,urlopen\nfrom .policy import answer\n\n# Send JSON POST request to local Ollama or vLLM endpoint\ndef request(path,body,timeout):\n    return urlopen(Request(path,data=json.dumps(body).encode(),\n                 headers={\"Content-Type\":\"application/json\"}),timeout=timeout)\n\n# Normalize non-streaming and SSE streaming responses across backends\ndef chat(model,messages,backend=\"ollama\",stream=False,tools=None,timeout=30):\n    # Map backend name to local Ollama or vLLM HTTP endpoint\n    endpoints={\"ollama\":\"http://127.0.0.1:11434/api/chat\",\n               \"vllm\":\"http://127.0.0.1:8001/v1/chat/completions\"}\n    # Build request payload and attach tool schemas if provided\n    body=dict(model=model,messages=messages,stream=stream)\n    if tools: body[\"tools\"]=tools\n    # Issue HTTP POST and handle non-streaming single-message JSON\n    with request(endpoints[backend],body,timeout) as response:\n        if not stream:\n            # Extract assistant message from single-turn JSON response\n            data=json.load(response)\n            yield data[\"message\"] if backend==\"ollama\" else data[\"choices\"][0][\"message\"]\n            return\n        # Parse SSE lines, handle provider errors, and yield delta tokens\n        for raw in response:\n            line=raw.decode().strip()\n            if not line or line.startswith(\":\"): continue\n            # Strip SSE data: prefix before parsing JSON frame\n            line=line.removeprefix(\"data:\").strip()\n            # Stop on [DONE] sentinel, parse JSON frame, and fail on errors\n            if line==\"[DONE]\": return\n            event=json.loads(line)\n            if \"error\" in event: raise ValueError(\"provider error\")\n            # Extract backend-specific message delta and stop on completion\n            if backend==\"ollama\":\n                yield event.get(\"message\",{})\n                # Return once Ollama marks stream done, else yield vLLM delta\n                if event.get(\"done\"): return\n            elif event.get(\"choices\"):\n                yield event[\"choices\"][0][\"delta\"]\n    # Fail if stream closes before explicit completion sentinel\n    raise EOFError(\"incomplete stream\")\n\n# Declare strict single-parameter lookup tool schema for the model\nTOOL={\"type\":\"function\",\"function\":{\"name\":\"lookup\",\n    \"description\":\"Read the current shop's public return, shipping or password policy\",\n    # Constrain tool arguments to a single required question string\n    \"parameters\":{\"type\":\"object\",\"properties\":{\"question\":{\"type\":\"string\"}},\n                  \"required\":[\"question\"],\"additionalProperties\":False}}}\n# Run up to 3 turns, validating tool name and question on the host\ndef tool_loop(model,question,owner,invoke=chat):\n    history=[{\"role\":\"user\",\"content\":question}]\n    # Invoke model with lookup tool and append assistant message\n    for _ in range(3):\n        msg=next(invoke(model,history,tools=[TOOL]))\n        history.append(msg)\n        # Inspect assistant message for pending tool calls\n        calls=msg.get(\"tool_calls\",[])\n        # Return text reply when model issues no tool calls\n        if not calls: return msg.get(\"content\",\"\")\n        if len(calls)!=1: raise ValueError(\"one lookup per turn\")\n        # Enforce single lookup call and extract function arguments\n        fn=calls[0][\"function\"]\n        args=fn[\"arguments\"]\n        # Reject unknown tools, wrong arg types, or unexpected keys\n        if fn[\"name\"]!=\"lookup\" or type(args)!=dict or set(args)!={\"question\"}:\n            raise ValueError(\"invalid operation\")\n        q=args[\"question\"]\n        # Enforce non-empty <=500-char string query before host lookup\n        if type(q)!=str or not 1<=len(q)<=500: raise ValueError(\"invalid question\")\n        # Execute host-authorized lookup and append tool output to history\n        result=answer(owner,q)\n        history.append({\"role\":\"tool\",\"tool_name\":\"lookup\",\"content\":json.dumps(result)})\n    raise RuntimeError(\"step limit\")\n\n# Track consecutive transport failures and open circuit during cooldown\nclass Circuit:\n    # Configure failure threshold and cooldown window in seconds\n    def __init__(self,limit=2,cooldown=10):\n        self.limit,self.cooldown=limit,cooldown\n        self.failures,self.retry_after=0,0\n    # Fail fast when open circuit cooldown has not yet elapsed\n    def call(self,fn,clock=time.monotonic):\n        if clock()<self.retry_after: raise RuntimeError(\"open circuit\")\n        try: result=fn()\n        # Trip circuit breaker once consecutive failures reach limit\n        except (TimeoutError,OSError):\n            self.failures+=1\n            # Set retry_after deadline once failure count hits limit\n            if self.failures>=self.limit: self.retry_after=clock()+self.cooldown\n            raise\n        # Reset consecutive failure counter after a successful call\n        self.failures=0\n        return result\n\n# Parse CLI flags to test streaming chat or Ollama tool loop\nif __name__==\"__main__\":\n    import argparse\n    # Parse model name, backend choice, and optional --tools flag\n    p=argparse.ArgumentParser()\n    p.add_argument(\"model\")\n    p.add_argument(\"--backend\",choices=[\"ollama\",\"vllm\"],default=\"ollama\")\n    # Parse optional --tools flag and define test query\n    p.add_argument(\"--tools\",action=\"store_true\")\n    a=p.parse_args()\n    question=\"What is the return window? Use lookup if available.\"\n    # Run Ollama tool loop or stream grounded response to stdout\n    if a.tools:\n        if a.backend!=\"ollama\":p.error(\"this tool loop teaches the Ollama schema\")\n        print(tool_loop(a.model,question,\"north\"))\n    # Stream grounded response directly when --tools is omitted\n    else:\n        prompt=[{\"role\":\"user\",\"content\":\"Use only this source: Returns within 30 days. \"+question}]\n        # Print streamed content deltas without buffering lines\n        for part in chat(a.model,prompt,a.backend,stream=True):\n            print(part.get(\"content\") or \"\",end=\"\",flush=True)\n        print()",
          "lang": "python",
          "label": "orbitdesk/gateway.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "What happens if the model sends two simultaneous writes instead of a lookup?",
          "solution": "The host rejects an unexpected number or operation. Keep the raw result out of the execution path and record a sanitized failure. Treat this as a contract violation, not a retryable timeout."
        },
        {
          "bridge": "llm:6",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.ollama.com/capabilities/tool-calling"
          ]
        },
        {
          "h": "Design a provider contract that survives retries"
        },
        {
          "p": "Normalize replies to one application record containing status, typed fields, finish reason, model revision and usage. Provider A might end with a normal stop and an empty object. Provider B might truncate after a syntactically valid prefix. Parse only a complete response and validate both schema and business rules."
        },
        {
          "p": "Use one request deadline. With 1500 ms left, reserve 250 ms for validation and 200 ms for fallback setup. A primary attempt cannot consume more than 1050 ms if those reserves must survive. A fallback also needs its own remaining inference budget. Reject a route that cannot fit."
        },
        {
          "table": {
            "head": [
              "Observed result",
              "Decision",
              "Measure"
            ],
            "rows": [
              [
                "429 before first byte",
                "Respect retry delay if it fits",
                "Throttle count"
              ],
              [
                "Schema mismatch",
                "Reject and inspect a redacted example",
                "Invalid field rate"
              ],
              [
                "Unknown tool outcome",
                "Reconcile by operation ID",
                "Unresolved effects"
              ],
              [
                "Truncated stream",
                "Stop without splicing",
                "Incomplete responses"
              ]
            ]
          }
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "At 1300 ms, a primary stream has emitted text. Should a second provider silently continue?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Stop and mark the answer incomplete. A new generation can contradict the prefix. Offer an explicit restart and retain a separate attempt ID for accounting."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "What happens if the model sends two simultaneous writes instead of a lookup?",
              "a": "The host rejects an unexpected number or operation. Keep the raw result out of the execution path and record a sanitized failure. Treat this as a contract violation, not a retryable timeout."
            }
          ]
        }
      ],
      "check": [
        "When may a partial tool argument be executed?",
        "After complete validation only",
        "As soon as a prefix parses",
        "The host rejects an unexpected number or operation. Keep the raw result out of the execution path and record a sanitized failure. Treat this as a contract violation, not a retryable timeout. Read tool_loop from the top.",
        1
      ],
      "quiz": [
        "Build a provider adapter and real tool loop",
        [
          "An adapter translates one application contract into the provider-specific request, event stream and result shape.",
          "A transport chunk is an arbitrary slice of bytes. An incremental decoder carries an unfinished character to the next slice.",
          "Constrained output restricts syntax. The application still checks membership in a permitted set, document freshness and business meaning."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 8,
        "guide": {
          "47": "Evaluate {'type': 'function', 'function': {'name': 'lookup', 'descriptio… before assigning TOOL. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "99": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Return urlopen(Request(path, data=json.dumps(body).encode(), headers={… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Evaluate {'ollama': 'http://127.0.0.1:11434/api/chat', 'vllm': 'http://1… before assigning endpoints. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Evaluate the arguments to dict and call it before binding body. Check the returned type. A function that mutates in place may return None.",
          "18": "Bind body['tools'] to the same object as tools. Rebinding one name and changing a shared object have different effects.",
          "44": "Stop the normal path with EOFError('incomplete stream'). Follow the nearest matching handler and check what state has already been written.",
          "54": "Evaluate [{'role': 'user', 'content': question}] before assigning history. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "56": "Bind _ to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "76": "Stop the normal path with RuntimeError('step limit'). Follow the nearest matching handler and check what state has already been written.",
          "102": "Evaluate the arguments to argparse.ArgumentParser and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "103": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "104": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "106": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "107": "Evaluate the arguments to p.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "108": "Evaluate 'What is the return window? Use lookup if available.' before assigning question. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "110": "Enter this branch only if a.tools is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Enter this branch only if not stream is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "27": "Bind raw to each item of response. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "57": "Evaluate the arguments to next and call it before binding msg. Check the returned type. A function that mutates in place may return None.",
          "58": "Call history.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "60": "Evaluate the arguments to msg.get and call it before binding calls. Check the returned type. A function that mutates in place may return None.",
          "62": "Return msg.get('content', '') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "63": "Stop the normal path with ValueError('one lookup per turn'). Follow the nearest matching handler and check what state has already been written.",
          "65": "Evaluate calls[0]['function'] before assigning fn. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "66": "Evaluate fn['arguments'] before assigning args. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "68": "Enter this branch only if fn['name'] != 'lookup' or type(args) != dict or set(args) != {'… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "70": "Evaluate args['question'] before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "72": "Stop the normal path with ValueError('invalid question'). Follow the nearest matching handler and check what state has already been written.",
          "74": "Evaluate the arguments to answer and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "75": "Call history.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "82": "Evaluate (limit, cooldown) before assigning (self.limit, self.cooldown). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "83": "Evaluate (0, 0) before assigning (self.failures, self.retry_after). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "86": "Stop the normal path with RuntimeError('open circuit'). Follow the nearest matching handler and check what state has already been written.",
          "95": "Evaluate 0 before assigning self.failures. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "96": "Return result to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "111": "Call p.error and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "112": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "115": "Evaluate [{'role': 'user', 'content': 'Use only this source: Returns wit… before assigning prompt. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "117": "Bind part to each item of chat(a.model, prompt, a.backend, stream=True). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "119": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Evaluate the arguments to json.load and call it before binding data. Check the returned type. A function that mutates in place may return None.",
          "28": "Evaluate the arguments to raw.decode().strip and call it before binding line. Check the returned type. A function that mutates in place may return None.",
          "29": "Enter this branch only if not line or line.startswith(':') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "31": "Evaluate the arguments to line.removeprefix('data:').strip and call it before binding line. Check the returned type. A function that mutates in place may return None.",
          "33": "Enter this branch only if line == '[DONE]' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "34": "Evaluate the arguments to json.loads and call it before binding event. Check the returned type. A function that mutates in place may return None.",
          "35": "Stop the normal path with ValueError('provider error'). Follow the nearest matching handler and check what state has already been written.",
          "37": "Enter this branch only if backend == 'ollama' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "69": "Stop the normal path with ValueError('invalid operation'). Follow the nearest matching handler and check what state has already been written.",
          "87": "Evaluate the arguments to fn and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "118": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "40": "Enter this branch only if event.get('done') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "41": "Enter this branch only if event.get('choices') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "90": "Update self.failures using 1. Compare before and after. Mutable objects may also change through another reference.",
          "92": "Compute clock() and self.cooldown before applying Add. Track units or tensor dimensions, then write the result beside self.retry_after."
        }
      }
    },
    {
      "title": "Meter a cascade and design cache keys",
      "definition": "A gateway centralizes model eligibility, routing, accounting and fallback decisions. A cascade pays for the cheap attempt before any escalation.",
      "mins": 26,
      "tags": [
        "Model gateways and streaming tools",
        "Meter a cascade and design cache keys"
      ],
      "blocks": [
        {
          "p": "Run a budget of seven credits. The first request spends one. The second spends another one and then five. Nothing is left for the third. If a fallback would violate a tenant’s data rules, the only valid route is refusal or a permitted alternative even with sufficient funds. Compare solved outcomes, not just call counts."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Reserve one"
            ],
            [
              "Stage 2",
              "Try first"
            ],
            [
              "Stage 3",
              "Reserve five if needed"
            ],
            [
              "Stage 4",
              "Reconcile"
            ]
          ]
        },
        {
          "field": "routes",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.routes"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Treat a cache key as a claim that two requests are equivalent. Here it includes principal, tenant, source revision, model and exact question. Extend it with locale, prompt and tool versions where relevant. A distributed implementation must reserve credits atomically before fan-out and reconcile usage even on cancellation."
        },
        {
          "code": "\"\"\"A local request budget. Meter both provisional charges and actual work.\"\"\"\n# Track per-request token/credit budget across cheap->large cascade\nfrom dataclasses import dataclass\n@dataclass\n# Check remaining credits before invoking cheap first-stage model\nclass Budget:\n    left:int\n    # Deduct 1 credit for cheap first-stage inference\n    def run(self,first,second,q):\n        if self.left<1:return \"queue\"\n        self.left-=1\n        # Return cheap stage result immediately when confident\n        value=first(q)\n        if value is not None:return value\n        # Fall back to human review if remaining budget cannot afford escalation\n        if self.left<5:return \"review\"\n        self.left-=5\n        return second(q)\n# Scope cache keys by tenant, principal, revision, model, and query\ndef cache_key(owner,principal,rev,model,question):\n    return owner,principal,rev,model,question\n# Run easy and hard queries to observe budget depletion\nif __name__==\"__main__\":\n    b=Budget(7)\n    # Exercise easy and hard queries to observe budget transitions\n    for q in [\"easy\",\"hard\",\"hard\"]:\n        print(b.run(lambda x:\"cheap\" if x==\"easy\" else None,lambda x:\"large\",q),b.left)",
          "lang": "python",
          "label": "orbitdesk/routes.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "An API response never arrives. Can the gateway immediately refund all reserved tokens?",
          "solution": "Not safely without the provider’s usage semantics. Mark it pending, reconcile later and avoid retry storms that double spend."
        },
        {
          "bridge": "llm:6",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.ollama.com/capabilities/tool-calling"
          ]
        },
        {
          "iq": [
            {
              "q": "An API response never arrives. Can the gateway immediately refund all reserved tokens?",
              "a": "Not safely without the provider’s usage semantics. Mark it pending, reconcile later and avoid retry storms that double spend."
            }
          ]
        }
      ],
      "check": [
        "How much does one escalated job cost here?",
        "Six credits",
        "Five credits",
        "Not safely without the provider’s usage semantics. Mark it pending, reconcile later and avoid retry storms that double spend. Treat a cache key as a claim that two requests are equivalent.",
        0
      ],
      "quiz": [
        "Meter a cascade and design cache keys",
        [
          "A transport chunk is an arbitrary slice of bytes. An incremental decoder carries an unfinished character to the next slice.",
          "A gateway centralizes model eligibility, routing, accounting and fallback decisions. A cascade pays for the cheap attempt before any escalation.",
          "Constrained output restricts syntax. The application still checks membership in a permitted set, document freshness and business meaning."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 9,
        "guide": {
          "22": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "20": "Return (owner, principal, rev, model, question) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Evaluate the arguments to Budget and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "25": "Bind q to each item of ['easy', 'hard', 'hard']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Return 'queue' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Update self.left using 1. Compare before and after. Mutable objects may also change through another reference.",
          "12": "Evaluate the arguments to first and call it before binding value. Check the returned type. A function that mutates in place may return None.",
          "13": "Return value to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Return 'review' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Update self.left using 5. Compare before and after. Mutable objects may also change through another reference.",
          "17": "Return second(q) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Structured outputs and model migration",
      "definition": "Constrained output restricts syntax. The application still checks membership in a permitted set, document freshness and business meaning.",
      "mins": 26,
      "tags": [
        "Model gateways and streaming tools",
        "Structured outputs and model migration"
      ],
      "blocks": [
        {
          "p": "Run the standard-library comparison before enabling a model. The optional local model receives only eligible excerpts and can return an ID or null. It cannot recover an answer omitted upstream. Reject unknown fields and illegal IDs. For production, use properly authenticated identities and versioned evidence. The small English policy rules are intentionally inspectable and incomplete."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Filter access"
            ],
            [
              "Stage 2",
              "Rank records"
            ],
            [
              "Stage 3",
              "Select or abstain"
            ],
            [
              "Stage 4",
              "Recheck excerpt"
            ]
          ]
        },
        {
          "field": "policy",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.policy"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Freeze input and output formats before a provider change. Keep a copy of the old configuration and test temporal phrases, ambiguous intents and unsupported details. Compare source IDs before comparing wording. Log noncompletion separately. A response with the right ID and an invented explanation would fail the direct-quote policy."
        },
        {
          "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\n# Standard-library imports for CLI, regex tokenization, BM25, and local Ollama\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\n# Import standard-library HTTP client for local Ollama requests\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    # Include delivery and password records scoped to north tenant\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\n# Synonym expansion terms per supported policy domain\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    # Define keyword cluster for password reset intent\n    \"password\": \"password credentials login reset\",\n}\n# Phrase canonicalization map before token-based field matching\nALIASES = {\n    \"send my order back\": \"return order\", \"send my item back\": \"return item\",\n    \"send the order back\": \"return order\", \"send my purchase back\": \"return purchase\",\n    # Map colloquial refund and return phrases to canonical tokens\n    \"sending my order back\": \"return order\", \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"sending it back\": \"return\", \"send back\": \"return\", \"sending back\": \"return\", \"ship time\": \"delivery\",\n    # Map passcode and reimbursement phrases to canonical terms\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Only three fields are attested by the supplied corpus. Reject unknown qualifiers.\nCOMMON=set(\"a an the my our this it i we do does can could will would is are have to get how what when where please tell me about your policy for\".split())\n# Define allowed vocabulary sets per supported policy topic\nFIELDS={\n \"returns\": set(\"return returns refund refunds item product order purchase window period long many days before wait deadline last\".split()),\n # Define allowed keywords for delivery and password topics\n \"delivery\":set(\"delivery shipping arrives arrive delivered shipment parcel package time take takes many days working soon long\".split()),\n \"password\":set(\"password credentials login reset change forgot recover update\".split())\n}\n# Classify question into a supported field or abstain (return None)\ndef supported_field(q):\n    if re.search(r\"[^a-zA-Z ?!.,\\t]\",q):return None\n    raw=set(words(q))\n    # \"When will I get my refund?\" asks about settlement, not eligibility.\n    money=raw.intersection({\"refund\",\"refunds\",\"reimbursement\"}) or {\"money\",\"back\"}<=raw\n    if money and raw.intersection({\"when\",\"long\",\"soon\",\"days\",\"time\",\"period\",\"arrive\",\"receive\",\"will\",\"wait\",\"where\"}):\n        return None\n    # Require explicit password/credential context for login/where queries\n    if \"login\" in raw and not raw.intersection({\"password\",\"credentials\"}):\n        return None\n    # Reject ambiguous \"where\" or procedural \"how to return\" queries\n    if \"where\" in raw and not raw.intersection({\"password\",\"credentials\",\"reset\"}):\n        return None\n    # Block procedural how-to-return questions from policy lookup\n    if re.search(r\"\\bhow (do|can|to|should)\\b\",q.lower()) and \"return\" in expand(q):\n        return None\n    # Verify remaining non-stopword tokens stay inside one field's vocabulary\n    meaning=set(expand(q))-COMMON\n    for topic,allowed in FIELDS.items():\n        # Ensure every meaningful query token belongs to the topic's vocabulary\n        if not meaning or not meaning<=allowed:continue\n        if topic==\"password\":\n            # Require both credential and action keywords for password queries\n            if meaning & {\"password\",\"credentials\",\"login\",\"reset\"} and meaning & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n                return topic\n        # Match non-password topics when at least one domain term appears\n        elif meaning & set(TERMS[topic].split()):return topic\n    return None\n\n# Extract lowercase alphabetic tokens\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\n# Normalize phrase aliases before splitting into tokens\ndef expand(q):\n    text = \" \".join(words(q))\n    # Apply word-boundary regex replacements for multi-word aliases\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    # Tokenize alias-normalized query string\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    # Build per-record token frequency counters augmented with domain terms\n    if not records:\n        return []\n    # Count domain terms plus record text tokens per document\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    # Compute average document length across tenant records for BM25\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    # Score each record with BM25 length normalization (k1=1.2, b=0.75)\n    for key,v in vectors.items():\n        total = 0.\n        # Sum IDF-weighted BM25 term contributions per unique query token\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            # Compute smoothed inverse document frequency across tenant corpus\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            # Apply standard BM25 saturation and length normalization\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        # Keep documents with positive BM25 relevance score\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\n# Filter records to tenant scope and rank within the supported field\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    # Return empty candidates if question fails strict field gating\n    topic=supported_field(q)\n    if not topic:return []\n    intents={topic}\n    # Rank tenant rows with BM25 and map eligible topic texts\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    # Return ranked (doc_id, text) pairs matching the gated topic\n    return [(key,by_id[key]) for key in order if key in by_id]\n\n# Ask local Ollama to select one record ID in strict JSON format\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        # Prompt local model to pick one doc ID or return null in JSON\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    # Build HTTP POST request to local Ollama chat endpoint\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    # Parse response and enforce strict {\"id\": str|None} allowlist schema\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    # Reject malformed JSON or IDs outside the allowed candidate dict\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    # Verify returned ID is either null or in allowed candidate IDs\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    # Return validated document ID or None after allowlist check\n    return key\n\n# Abstain unless exactly one eligible candidate exists for the tenant\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    # Refuse when zero or multiple candidates match\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    # Skip LLM call when deterministic testing mode has model=None\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        # Return authoritative text directly from DOCS upon grant match\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\n# Simple keyword-overlap baseline used for regression comparison\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    # Extract query tokens and apply simple return-phrase fallback\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    # Rank tenant docs by raw keyword overlap count\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    # Return None on zero hits or tied top keyword counts\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\n# Twelve regression test cases covering cross-tenant, ambiguity, and refusals\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n # Test natural-language return and refund phrasing across tenants\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n # Include multi-topic, out-of-scope, and unanswerable test cases\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n # Verify unanswerable shipping cost and password length cases abstain\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\n# Score exact matches, misses, and unsafe wrong-citation errors\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        # Run candidate policy function and print debug mismatch if verbose\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        # Classify exact match, false refusal, and unsafe wrong citation\n        correct += got==gold\n        missed += got is None and gold is not None\n        # Count unsupported citations where model chose wrong doc ID\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\n# Run baseline vs v5 regression suite and optional local Ollama model\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    # Support optional local Ollama model name via --model\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    # Evaluate baseline v2 vs gated v5 across all 12 cases\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v5\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    # Optionally benchmark local Ollama model if --model is passed\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        # Surface clear error if local Ollama server or model is unavailable\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
          "lang": "python",
          "label": "orbitdesk/policy.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "The new provider improves fluency but returns more incorrect references. What is your decision?",
          "solution": "Keep the previous release for evidence-sensitive requests until measured correctness recovers. Inspect actual disagreements, not only overall language ratings."
        },
        {
          "bridge": "llm:6",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.ollama.com/capabilities/tool-calling"
          ]
        },
        {
          "iq": [
            {
              "q": "The new provider improves fluency but returns more incorrect references. What is your decision?",
              "a": "Keep the previous release for evidence-sensitive requests until measured correctness recovers. Inspect actual disagreements, not only overall language ratings."
            }
          ]
        }
      ],
      "check": [
        "Which fields may a generated selector set here?",
        "The allowed source ID or null",
        "The tenant and source text",
        "Keep the previous release for evidence-sensitive requests until measured correctness recovers. Inspect actual disagreements, not only overall language ratings. Freeze input and output formats before a provider change.",
        0
      ],
      "quiz": [
        "Structured outputs and model migration",
        [
          "Constrained output restricts syntax. The application still checks membership in a permitted set, document freshness and business meaning.",
          "A gateway centralizes model eligibility, routing, accounting and fallback decisions. A cascade pays for the cheap attempt before any escalation.",
          "A transport chunk is an arbitrary slice of bytes. An incremental decoder carries an unfinished character to the next slice."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 20,
        "guide": {
          "12": "Evaluate [('north', 'N1', 'returns', 'Returns are accepted for 30 days.'… before assigning DOCS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate {'returns': 'returns return refund refunds exchange', 'delivery… before assigning TERMS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Evaluate {'send my order back': 'return order', 'send my item back': 're… before assigning ALIASES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "37": "Evaluate the arguments to set and call it before binding COMMON. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate {'returns': set('return returns refund refunds item product ord… before assigning FIELDS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "183": "Evaluate [('north', 'refund', 'N1'), ('south', 'returns', 'S1'), ('south… before assigning CASES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "210": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "47": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "48": "Evaluate the arguments to set and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "50": "Evaluate raw.intersection({'refund', 'refunds', 'reimbursement'}) or {'m… before assigning money. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "51": "Enter this branch only if money and raw.intersection({'when', 'long', 'soon', 'days', 'ti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "54": "Enter this branch only if 'login' in raw and (not raw.intersection({'password', 'credenti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "57": "Enter this branch only if 'where' in raw and (not raw.intersection({'password', 'credenti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "60": "Enter this branch only if re.search('\\\\bhow (do|can|to|should)\\\\b', q.lower()) and 'retur… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "63": "Compute set(expand(q)) and COMMON before applying Sub. Track units or tensor dimensions, then write the result beside meaning.",
          "64": "Bind (topic, allowed) to each item of FIELDS.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "73": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "77": "Return re.findall('[a-z]+', q.lower()) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "81": "Evaluate the arguments to ' '.join and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "83": "Bind (phrase, replacement) to each item of ALIASES.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "86": "Return words(text) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "91": "Enter this branch only if not records is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "94": "Build vectors by iterating over records. Follow one retained item through each filter and into the output.",
          "97": "Compute sum(map(sum, (v.values() for v in vectors.values()))) and len(vectors) before applying Div. Track units or tensor dimensions, then write the result beside avg.",
          "98": "Evaluate {} before assigning scores. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "100": "Bind (key, v) to each item of vectors.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "113": "Return sorted(scores, key=lambda key: (-scores[key], key)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "117": "Build rows by iterating over docs. Follow one retained item through each filter and into the output.",
          "118": "Evaluate the arguments to expand and call it before binding query. Check the returned type. A function that mutates in place may return None.",
          "120": "Evaluate the arguments to supported_field and call it before binding topic. Check the returned type. A function that mutates in place may return None.",
          "121": "Return [] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "122": "Evaluate {topic} before assigning intents. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "124": "Evaluate the arguments to bm25 and call it before binding order. Check the returned type. A function that mutates in place may return None.",
          "125": "Build by_id by iterating over rows. Follow one retained item through each filter and into the output.",
          "127": "Return [(key, by_id[key]) for key in order if key in by_id] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "131": "Evaluate {'model': model, 'stream': False, 'format': 'json', 'options': … before assigning payload. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "137": "Evaluate the arguments to Request and call it before binding req. Check the returned type. A function that mutates in place may return None.",
          "143": "Enter this branch only if type(obj) is not dict or set(obj) != {'id'} is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "146": "Evaluate obj['id'] before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "147": "Enter this branch only if key is not None and (type(key) is not str or key not in allowed) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "150": "Return key to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "154": "Evaluate the arguments to dict and call it before binding candidates. Check the returned type. A function that mutates in place may return None.",
          "156": "Enter this branch only if len(candidates) != 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "159": "Evaluate choose(model, q, candidates) if model else next(iter(candidates… before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "161": "Bind (owner, doc, _, text) to each item of docs. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "165": "Return (None, 'No verified evidence.') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "169": "Evaluate {'returns': 'refund returns', 'delivery': 'delivery shipping', … before assigning tags. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "171": "Evaluate the arguments to set and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "172": "Enter this branch only if 'send it back' in q.lower() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "175": "Evaluate the arguments to sorted and call it before binding hits. Check the returned type. A function that mutates in place may return None.",
          "178": "Enter this branch only if not hits or hits[0][0] == 0 or (len(hits) > 1 and hits[0][0] ==… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "180": "Return hits[0][1] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "198": "Evaluate 0 before assigning correct. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "199": "Bind (owner, q, gold) to each item of cases. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "208": "Return (correct, missed, unsafe) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "211": "Evaluate the arguments to argparse.ArgumentParser and call it before binding parser. Check the returned type. A function that mutates in place may return None.",
          "212": "Call parser.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "214": "Call parser.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "215": "Evaluate the arguments to parser.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "217": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "218": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "219": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "221": "Enter this branch only if a.model is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "52": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "55": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "58": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "61": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "66": "Enter this branch only if not meaning or not meaning <= allowed is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "67": "Enter this branch only if topic == 'password' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "84": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "92": "Return [] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "101": "Evaluate 0.0 before assigning total. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "103": "Bind t to each item of sorted(set(query)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "111": "Enter this branch only if total > 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "141": "Evaluate the arguments to json.loads and call it before binding obj. Check the returned type. A function that mutates in place may return None.",
          "144": "Stop the normal path with ValueError('bad schema'). Follow the nearest matching handler and check what state has already been written.",
          "148": "Stop the normal path with ValueError('invalid source'). Follow the nearest matching handler and check what state has already been written.",
          "157": "Return (None, 'No single supported answer. Ask a narrower question.') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "163": "Enter this branch only if owner == tenant and key == doc and (candidates.get(doc) == text) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "173": "Call raw.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "179": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "201": "Evaluate the arguments to fn and call it before binding got. Check the returned type. A function that mutates in place may return None.",
          "202": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "204": "Update correct using got == gold. Compare before and after. Mutable objects may also change through another reference.",
          "205": "Update missed using got is None and gold is not None. Compare before and after. Mutable objects may also change through another reference.",
          "207": "Update unsafe using got is not None and got != gold. Compare before and after. Mutable objects may also change through another reference.",
          "69": "Enter this branch only if meaning & {'password', 'credentials', 'login', 'reset'} and mea… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "72": "Return topic to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "104": "Evaluate the arguments to sum and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "106": "Evaluate the arguments to log and call it before binding idf. Check the returned type. A function that mutates in place may return None.",
          "107": "Compute 1.2 and 0.25 + 0.75 * sum(v.values()) / avg before applying Mult. Track units or tensor dimensions, then write the result beside norm.",
          "109": "Update total using idf * v[t] * 2.2 / (v[t] + norm). Compare before and after. Mutable objects may also change through another reference.",
          "112": "Bind scores[key] to the same object as total. Rebinding one name and changing a shared object have different effects.",
          "164": "Return (doc, text) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "223": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "70": "Return topic to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "226": "Stop the normal path with SystemExit('Check installed model and local chat service: ' + t…. Follow the nearest matching handler and check what state has already been written."
        }
      }
    },
    {
      "title": "Parse a split UTF-8 stream",
      "definition": "A transport chunk is an arbitrary slice of bytes. An incremental decoder carries an unfinished character to the next slice.",
      "mins": 22,
      "tags": [
        "Model gateways and streaming tools",
        "Parse a split UTF-8 stream"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Truncate in the middle of the rupee sign and end the stream. Why finalize the decoder?"
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "modelops"
        },
        {
          "code": "# Test incremental UTF-8 decoder across every byte split of multi-byte ₹\nimport codecs\nwire = 'fee ₹5'.encode()\n# Split encoded bytes at every offset to test incremental decoding\nfor i in range(len(wire)+1):\n    decoder = codecs.getincrementaldecoder('utf-8')()\n    # Decode prefix and flush final suffix to confirm zero character loss\n    text = decoder.decode(wire[:i]) + decoder.decode(wire[i:], final=True)\n    assert text == 'fee ₹5'\nprint('all splits passed')",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "all splits passed"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Truncate in the middle of the rupee sign and end the stream. Why finalize the decoder?",
          "solution": "Finalization raises a UnicodeDecodeError for the incomplete sequence. Fail the frame before parsing its JSON. After decoding, also buffer partial lines until a full message is available."
        },
        {
          "iq": [
            {
              "q": "Truncate in the middle of the rupee sign and end the stream. Why finalize the decoder?",
              "a": "Finalization raises a UnicodeDecodeError for the incomplete sequence. Fail the frame before parsing its JSON. After decoding, also buffer partial lines until a full message is available."
            }
          ]
        }
      ],
      "check": [
        "Can an HTTP chunk end inside a character?",
        "Yes, buffer bytes across reads",
        "No, a chunk always ends at a token",
        "Finalization raises a UnicodeDecodeError for the incomplete sequence. Fail the frame before parsing its JSON. After decoding, also buffer partial lines until a full message is available.",
        0
      ],
      "quiz": [
        "Parse a split UTF-8 stream",
        [
          "An adapter translates one application contract into the provider-specific request, event stream and result shape.",
          "A transport chunk is an arbitrary slice of bytes. An incremental decoder carries an unfinished character to the next slice.",
          "A gateway centralizes model eligibility, routing, accounting and fallback decisions. A cascade pays for the cheap attempt before any escalation."
        ],
        1
      ],
      "transfer": [
        "Provider A fails before output in 6 of 40 requests. Fallback B rescues 4. How many final failures?",
        "Count unresolved requests once.",
        2.0,
        "6 − 4 = 2. Log 46 attempts separately from 40 logical requests. After partial output, surface interruption to avoid splicing two answers."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to 'fee ₹5'.encode and call it before binding wire. Check the returned type. A function that mutates in place may return None.",
          "4": "Bind i to each item of range(len(wire) + 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate the arguments to codecs.getincrementaldecoder('utf-8') and call it before binding decoder. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute decoder.decode(wire[:i]) and decoder.decode(wire[i:], final=True) before applying Add. Track units or tensor dimensions, then write the result beside text.",
          "8": "The invariant is text == 'fee ₹5'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
