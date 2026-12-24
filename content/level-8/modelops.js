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
      "mins": 26,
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
      ]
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
      ]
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
          "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    \"password\": \"password credentials login reset\",\n}\nALIASES = {\n    \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"sending it back\": \"return\", \"send back\": \"return\", \"sending back\": \"return\", \"ship time\": \"delivery\",\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Only three fields are attested by the supplied corpus. Reject unknown qualifiers.\nCOMMON=set(\"a an the my our this it i we do does can could will would is are have to get how what when where please tell me about your policy for\".split())\nFIELDS={\n \"returns\": set(\"return returns refund refunds item product window period long many days before wait deadline last\".split()),\n \"delivery\":set(\"delivery shipping arrives arrive delivered shipment parcel package time take takes many days working soon long\".split()),\n \"password\":set(\"password credentials login reset change forgot recover update\".split())\n}\ndef supported_field(q):\n    if re.search(r\"[^a-zA-Z ?!.,\\\\t]\",q):return None\n    meaning=set(expand(q))-COMMON\n    for topic,allowed in FIELDS.items():\n        if not meaning or not meaning<=allowed:continue\n        if topic==\"password\":\n            if meaning & {\"password\",\"credentials\",\"login\",\"reset\"} and meaning & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n                return topic\n        elif meaning & set(TERMS[topic].split()):return topic\n    return None\n\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\ndef expand(q):\n    text = \" \".join(words(q))\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    if not records:\n        return []\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    for key,v in vectors.items():\n        total = 0.\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    topic=supported_field(q)\n    if not topic:return []\n    intents={topic}\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    return [(key,by_id[key]) for key in order if key in by_id]\n\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    return key\n\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        correct += got==gold\n        missed += got is None and gold is not None\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v4\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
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
      ]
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
      ]
    }
  ]
});
