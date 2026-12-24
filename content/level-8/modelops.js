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
          "code": "\"\"\"Standard-library local HTTP clients. Keep tool authorization on the host.\"\"\"\nimport json, time, os\nfrom urllib.request import Request,urlopen\nfrom .policy import answer\n\ndef request(path,body,timeout):\n    return urlopen(Request(path,data=json.dumps(body).encode(),\n                 headers={\"Content-Type\":\"application/json\"}),timeout=timeout)\n\ndef chat(model,messages,backend=\"ollama\",stream=False,tools=None,timeout=30):\n    endpoints={\"ollama\":\"http://127.0.0.1:11434/api/chat\",\n               \"vllm\":\"http://127.0.0.1:8001/v1/chat/completions\"}\n    body=dict(model=model,messages=messages,stream=stream)\n    if tools: body[\"tools\"]=tools\n    with request(endpoints[backend],body,timeout) as response:\n        if not stream:\n            data=json.load(response)\n            yield data[\"message\"] if backend==\"ollama\" else data[\"choices\"][0][\"message\"]\n            return\n        for raw in response:\n            line=raw.decode().strip()\n            if not line or line.startswith(\":\"): continue\n            line=line.removeprefix(\"data:\").strip()\n            if line==\"[DONE]\": return\n            event=json.loads(line)\n            if \"error\" in event: raise ValueError(\"provider error\")\n            if backend==\"ollama\":\n                yield event.get(\"message\",{})\n                if event.get(\"done\"): return\n            elif event.get(\"choices\"):\n                yield event[\"choices\"][0][\"delta\"]\n    raise EOFError(\"incomplete stream\")\n\nTOOL={\"type\":\"function\",\"function\":{\"name\":\"lookup\",\n    \"description\":\"Read the current shop's public return, shipping or password policy\",\n    \"parameters\":{\"type\":\"object\",\"properties\":{\"question\":{\"type\":\"string\"}},\n                  \"required\":[\"question\"],\"additionalProperties\":False}}}\ndef tool_loop(model,question,owner,invoke=chat):\n    history=[{\"role\":\"user\",\"content\":question}]\n    for _ in range(3):\n        msg=next(invoke(model,history,tools=[TOOL]))\n        history.append(msg)\n        calls=msg.get(\"tool_calls\",[])\n        if not calls: return msg.get(\"content\",\"\")\n        if len(calls)!=1: raise ValueError(\"one lookup per turn\")\n        fn=calls[0][\"function\"]\n        args=fn[\"arguments\"]\n        if fn[\"name\"]!=\"lookup\" or type(args)!=dict or set(args)!={\"question\"}:\n            raise ValueError(\"invalid operation\")\n        q=args[\"question\"]\n        if type(q)!=str or not 1<=len(q)<=500: raise ValueError(\"invalid question\")\n        result=answer(owner,q)\n        history.append({\"role\":\"tool\",\"tool_name\":\"lookup\",\"content\":json.dumps(result)})\n    raise RuntimeError(\"step limit\")\n\nclass Circuit:\n    def __init__(self,limit=2,cooldown=10):\n        self.limit,self.cooldown=limit,cooldown\n        self.failures,self.retry_after=0,0\n    def call(self,fn,clock=time.monotonic):\n        if clock()<self.retry_after: raise RuntimeError(\"open circuit\")\n        try: result=fn()\n        except (TimeoutError,OSError):\n            self.failures+=1\n            if self.failures>=self.limit: self.retry_after=clock()+self.cooldown\n            raise\n        self.failures=0\n        return result\n\nif __name__==\"__main__\":\n    import argparse\n    p=argparse.ArgumentParser()\n    p.add_argument(\"model\")\n    p.add_argument(\"--backend\",choices=[\"ollama\",\"vllm\"],default=\"ollama\")\n    p.add_argument(\"--tools\",action=\"store_true\")\n    a=p.parse_args()\n    question=\"What is the return window? Use lookup if available.\"\n    if a.tools:\n        if a.backend!=\"ollama\":p.error(\"this tool loop teaches the Ollama schema\")\n        print(tool_loop(a.model,question,\"north\"))\n    else:\n        prompt=[{\"role\":\"user\",\"content\":\"Use only this source: Returns within 30 days. \"+question}]\n        for part in chat(a.model,prompt,a.backend,stream=True):\n            print(part.get(\"content\") or \"\",end=\"\",flush=True)\n        print()",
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
        "line": 6,
        "guide": {
          "33": "Evaluate {'type': 'function', 'function': {'name': 'lookup', 'descriptio… before assigning TOOL. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "69": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Return urlopen(Request(path, data=json.dumps(body).encode(), headers={… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Evaluate {'ollama': 'http://127.0.0.1:11434/api/chat', 'vllm': 'http://1… before assigning endpoints. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to dict and call it before binding body. Check the returned type. A function that mutates in place may return None.",
          "13": "Bind body['tools'] to the same object as tools. Rebinding one name and changing a shared object have different effects.",
          "31": "Stop the normal path with EOFError('incomplete stream'). Follow the nearest matching handler and check what state has already been written.",
          "38": "Evaluate [{'role': 'user', 'content': question}] before assigning history. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "39": "Bind _ to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "53": "Stop the normal path with RuntimeError('step limit'). Follow the nearest matching handler and check what state has already been written.",
          "71": "Evaluate the arguments to argparse.ArgumentParser and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "72": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "73": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "74": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "75": "Evaluate the arguments to p.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "76": "Evaluate 'What is the return window? Use lookup if available.' before assigning question. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "77": "Enter this branch only if a.tools is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Enter this branch only if not stream is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "19": "Bind raw to each item of response. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "40": "Evaluate the arguments to next and call it before binding msg. Check the returned type. A function that mutates in place may return None.",
          "41": "Call history.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Evaluate the arguments to msg.get and call it before binding calls. Check the returned type. A function that mutates in place may return None.",
          "43": "Return msg.get('content', '') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "44": "Stop the normal path with ValueError('one lookup per turn'). Follow the nearest matching handler and check what state has already been written.",
          "45": "Evaluate calls[0]['function'] before assigning fn. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "46": "Evaluate fn['arguments'] before assigning args. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "47": "Enter this branch only if fn['name'] != 'lookup' or type(args) != dict or set(args) != {'… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "49": "Evaluate args['question'] before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "50": "Stop the normal path with ValueError('invalid question'). Follow the nearest matching handler and check what state has already been written.",
          "51": "Evaluate the arguments to answer and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "52": "Call history.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "57": "Evaluate (limit, cooldown) before assigning (self.limit, self.cooldown). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "58": "Evaluate (0, 0) before assigning (self.failures, self.retry_after). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "60": "Stop the normal path with RuntimeError('open circuit'). Follow the nearest matching handler and check what state has already been written.",
          "66": "Evaluate 0 before assigning self.failures. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "67": "Return result to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "78": "Call p.error and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "79": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "81": "Evaluate [{'role': 'user', 'content': 'Use only this source: Returns wit… before assigning prompt. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "82": "Bind part to each item of chat(a.model, prompt, a.backend, stream=True). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "84": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate the arguments to json.load and call it before binding data. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to raw.decode().strip and call it before binding line. Check the returned type. A function that mutates in place may return None.",
          "21": "Enter this branch only if not line or line.startswith(':') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "22": "Evaluate the arguments to line.removeprefix('data:').strip and call it before binding line. Check the returned type. A function that mutates in place may return None.",
          "23": "Enter this branch only if line == '[DONE]' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "24": "Evaluate the arguments to json.loads and call it before binding event. Check the returned type. A function that mutates in place may return None.",
          "25": "Stop the normal path with ValueError('provider error'). Follow the nearest matching handler and check what state has already been written.",
          "26": "Enter this branch only if backend == 'ollama' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "48": "Stop the normal path with ValueError('invalid operation'). Follow the nearest matching handler and check what state has already been written.",
          "61": "Evaluate the arguments to fn and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "83": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Enter this branch only if event.get('done') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "29": "Enter this branch only if event.get('choices') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "63": "Update self.failures using 1. Compare before and after. Mutable objects may also change through another reference.",
          "64": "Compute clock() and self.cooldown before applying Add. Track units or tensor dimensions, then write the result beside self.retry_after."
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
          "code": "\"\"\"A local request budget. Meter both provisional charges and actual work.\"\"\"\nfrom dataclasses import dataclass\n@dataclass\nclass Budget:\n    left:int\n    def run(self,first,second,q):\n        if self.left<1:return \"queue\"\n        self.left-=1\n        value=first(q)\n        if value is not None:return value\n        if self.left<5:return \"review\"\n        self.left-=5\n        return second(q)\ndef cache_key(owner,principal,rev,model,question):\n    return owner,principal,rev,model,question\nif __name__==\"__main__\":\n    b=Budget(7)\n    for q in [\"easy\",\"hard\",\"hard\"]:\n        print(b.run(lambda x:\"cheap\" if x==\"easy\" else None,lambda x:\"large\",q),b.left)",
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
        "line": 6,
        "guide": {
          "15": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Return (owner, principal, rev, model, question) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Evaluate the arguments to Budget and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "17": "Bind q to each item of ['easy', 'hard', 'hard']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "6": "Return 'queue' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Update self.left using 1. Compare before and after. Mutable objects may also change through another reference.",
          "8": "Evaluate the arguments to first and call it before binding value. Check the returned type. A function that mutates in place may return None.",
          "9": "Return value to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Return 'review' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Update self.left using 5. Compare before and after. Mutable objects may also change through another reference.",
          "12": "Return second(q) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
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
          "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    \"password\": \"password credentials login reset\",\n}\nALIASES = {\n    \"send my order back\": \"return order\", \"send my item back\": \"return item\",\n    \"send the order back\": \"return order\", \"send my purchase back\": \"return purchase\",\n    \"sending my order back\": \"return order\", \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"sending it back\": \"return\", \"send back\": \"return\", \"sending back\": \"return\", \"ship time\": \"delivery\",\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Only three fields are attested by the supplied corpus. Reject unknown qualifiers.\nCOMMON=set(\"a an the my our this it i we do does can could will would is are have to get how what when where please tell me about your policy for\".split())\nFIELDS={\n \"returns\": set(\"return returns refund refunds item product order purchase window period long many days before wait deadline last\".split()),\n \"delivery\":set(\"delivery shipping arrives arrive delivered shipment parcel package time take takes many days working soon long\".split()),\n \"password\":set(\"password credentials login reset change forgot recover update\".split())\n}\ndef supported_field(q):\n    if re.search(r\"[^a-zA-Z ?!.,\\t]\",q):return None\n    raw=set(words(q))\n    # \"When will I get my refund?\" asks about settlement, not eligibility.\n    money=raw.intersection({\"refund\",\"refunds\",\"reimbursement\"}) or {\"money\",\"back\"}<=raw\n    if money and raw.intersection({\"when\",\"long\",\"soon\",\"days\",\"time\",\"period\",\"arrive\",\"receive\",\"will\",\"wait\",\"where\"}):\n        return None\n    if \"login\" in raw and not raw.intersection({\"password\",\"credentials\"}):\n        return None\n    if \"where\" in raw and not raw.intersection({\"password\",\"credentials\",\"reset\"}):\n        return None\n    if re.search(r\"\\bhow (do|can|to|should)\\b\",q.lower()) and \"return\" in expand(q):\n        return None\n    meaning=set(expand(q))-COMMON\n    for topic,allowed in FIELDS.items():\n        if not meaning or not meaning<=allowed:continue\n        if topic==\"password\":\n            if meaning & {\"password\",\"credentials\",\"login\",\"reset\"} and meaning & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n                return topic\n        elif meaning & set(TERMS[topic].split()):return topic\n    return None\n\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\ndef expand(q):\n    text = \" \".join(words(q))\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    if not records:\n        return []\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    for key,v in vectors.items():\n        total = 0.\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    topic=supported_field(q)\n    if not topic:return []\n    intents={topic}\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    return [(key,by_id[key]) for key in order if key in by_id]\n\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    return key\n\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        correct += got==gold\n        missed += got is None and gold is not None\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v5\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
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
        "line": 16,
        "guide": {
          "10": "Evaluate [('north', 'N1', 'returns', 'Returns are accepted for 30 days.'… before assigning DOCS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate {'returns': 'returns return refund refunds exchange', 'delivery… before assigning TERMS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Evaluate {'send my order back': 'return order', 'send my item back': 're… before assigning ALIASES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "29": "Evaluate the arguments to set and call it before binding COMMON. Check the returned type. A function that mutates in place may return None.",
          "30": "Evaluate {'returns': set('return returns refund refunds item product ord… before assigning FIELDS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "133": "Evaluate [('north', 'refund', 'N1'), ('south', 'returns', 'S1'), ('south… before assigning CASES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "152": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "36": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Evaluate the arguments to set and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate raw.intersection({'refund', 'refunds', 'reimbursement'}) or {'m… before assigning money. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "40": "Enter this branch only if money and raw.intersection({'when', 'long', 'soon', 'days', 'ti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "42": "Enter this branch only if 'login' in raw and (not raw.intersection({'password', 'credenti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "44": "Enter this branch only if 'where' in raw and (not raw.intersection({'password', 'credenti… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "46": "Enter this branch only if re.search('\\\\bhow (do|can|to|should)\\\\b', q.lower()) and 'retur… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "48": "Compute set(expand(q)) and COMMON before applying Sub. Track units or tensor dimensions, then write the result beside meaning.",
          "49": "Bind (topic, allowed) to each item of FIELDS.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "55": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "58": "Return re.findall('[a-z]+', q.lower()) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "61": "Evaluate the arguments to ' '.join and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "62": "Bind (phrase, replacement) to each item of ALIASES.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "64": "Return words(text) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "68": "Enter this branch only if not records is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "70": "Build vectors by iterating over records. Follow one retained item through each filter and into the output.",
          "72": "Compute sum(map(sum, (v.values() for v in vectors.values()))) and len(vectors) before applying Div. Track units or tensor dimensions, then write the result beside avg.",
          "73": "Evaluate {} before assigning scores. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "74": "Bind (key, v) to each item of vectors.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "83": "Return sorted(scores, key=lambda key: (-scores[key], key)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "86": "Build rows by iterating over docs. Follow one retained item through each filter and into the output.",
          "87": "Evaluate the arguments to expand and call it before binding query. Check the returned type. A function that mutates in place may return None.",
          "88": "Evaluate the arguments to supported_field and call it before binding topic. Check the returned type. A function that mutates in place may return None.",
          "89": "Return [] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "90": "Evaluate {topic} before assigning intents. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "91": "Evaluate the arguments to bm25 and call it before binding order. Check the returned type. A function that mutates in place may return None.",
          "92": "Build by_id by iterating over rows. Follow one retained item through each filter and into the output.",
          "93": "Return [(key, by_id[key]) for key in order if key in by_id] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "96": "Evaluate {'model': model, 'stream': False, 'format': 'json', 'options': … before assigning payload. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "100": "Evaluate the arguments to Request and call it before binding req. Check the returned type. A function that mutates in place may return None.",
          "104": "Enter this branch only if type(obj) is not dict or set(obj) != {'id'} is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "106": "Evaluate obj['id'] before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "107": "Enter this branch only if key is not None and (type(key) is not str or key not in allowed) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "109": "Return key to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "112": "Evaluate the arguments to dict and call it before binding candidates. Check the returned type. A function that mutates in place may return None.",
          "113": "Enter this branch only if len(candidates) != 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "115": "Evaluate choose(model, q, candidates) if model else next(iter(candidates… before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "117": "Bind (owner, doc, _, text) to each item of docs. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "120": "Return (None, 'No verified evidence.') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "123": "Evaluate {'returns': 'refund returns', 'delivery': 'delivery shipping', … before assigning tags. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "124": "Evaluate the arguments to set and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "125": "Enter this branch only if 'send it back' in q.lower() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "127": "Evaluate the arguments to sorted and call it before binding hits. Check the returned type. A function that mutates in place may return None.",
          "129": "Enter this branch only if not hits or hits[0][0] == 0 or (len(hits) > 1 and hits[0][0] ==… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "131": "Return hits[0][1] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "144": "Evaluate 0 before assigning correct. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "145": "Bind (owner, q, gold) to each item of cases. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "151": "Return (correct, missed, unsafe) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "153": "Evaluate the arguments to argparse.ArgumentParser and call it before binding parser. Check the returned type. A function that mutates in place may return None.",
          "154": "Call parser.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "155": "Call parser.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "156": "Evaluate the arguments to parser.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "157": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "158": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "159": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "160": "Enter this branch only if a.model is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "41": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "43": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "45": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "47": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "50": "Enter this branch only if not meaning or not meaning <= allowed is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "51": "Enter this branch only if topic == 'password' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "63": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "69": "Return [] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "75": "Evaluate 0.0 before assigning total. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "76": "Bind t to each item of sorted(set(query)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "81": "Enter this branch only if total > 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "103": "Evaluate the arguments to json.loads and call it before binding obj. Check the returned type. A function that mutates in place may return None.",
          "105": "Stop the normal path with ValueError('bad schema'). Follow the nearest matching handler and check what state has already been written.",
          "108": "Stop the normal path with ValueError('invalid source'). Follow the nearest matching handler and check what state has already been written.",
          "114": "Return (None, 'No single supported answer. Ask a narrower question.') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "118": "Enter this branch only if owner == tenant and key == doc and (candidates.get(doc) == text) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "126": "Call raw.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "130": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "146": "Evaluate the arguments to fn and call it before binding got. Check the returned type. A function that mutates in place may return None.",
          "147": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "148": "Update correct using got == gold. Compare before and after. Mutable objects may also change through another reference.",
          "149": "Update missed using got is None and gold is not None. Compare before and after. Mutable objects may also change through another reference.",
          "150": "Update unsafe using got is not None and got != gold. Compare before and after. Mutable objects may also change through another reference.",
          "52": "Enter this branch only if meaning & {'password', 'credentials', 'login', 'reset'} and mea… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "54": "Return topic to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "77": "Evaluate the arguments to sum and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "78": "Evaluate the arguments to log and call it before binding idf. Check the returned type. A function that mutates in place may return None.",
          "79": "Compute 1.2 and 0.25 + 0.75 * sum(v.values()) / avg before applying Mult. Track units or tensor dimensions, then write the result beside norm.",
          "80": "Update total using idf * v[t] * 2.2 / (v[t] + norm). Compare before and after. Mutable objects may also change through another reference.",
          "82": "Bind scores[key] to the same object as total. Rebinding one name and changing a shared object have different effects.",
          "119": "Return (doc, text) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "162": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "53": "Return topic to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "164": "Stop the normal path with SystemExit('Check installed model and local chat service: ' + t…. Follow the nearest matching handler and check what state has already been written."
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
          "code": "import codecs\nwire = 'fee ₹5'.encode()\nfor i in range(len(wire)+1):\n    decoder = codecs.getincrementaldecoder('utf-8')()\n    text = decoder.decode(wire[:i]) + decoder.decode(wire[i:], final=True)\n    assert text == 'fee ₹5'\nprint('all splits passed')",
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
        "line": 1,
        "guide": {
          "1": "Evaluate the arguments to 'fee ₹5'.encode and call it before binding wire. Check the returned type. A function that mutates in place may return None.",
          "2": "Bind i to each item of range(len(wire) + 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Evaluate the arguments to codecs.getincrementaldecoder('utf-8') and call it before binding decoder. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute decoder.decode(wire[:i]) and decoder.decode(wire[i:], final=True) before applying Add. Track units or tensor dimensions, then write the result beside text.",
          "5": "The invariant is text == 'fee ₹5'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
