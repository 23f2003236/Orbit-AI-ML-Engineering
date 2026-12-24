registerChapter({
  "id": "inference",
  "name": "LLM inference and context engineering",
  "desc": "Follow a request from token selection through decoding, validation, cost accounting and adaptation.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Follow a request from token selection through decoding, validation, cost accounting and adaptation. The first document gives a rule and its exception. Additional passages may fit after a large candidate is skipped. Preserve priority order and report exclusions for diagnosis. Counts here are fixture values from a hypothetical tokenizer.",
    "Change the ranking so the exception lives in a separate document. Require linked clauses to enter as a group. Measure lost relevant sources as well as token use.",
    "Select evidence → Budget tokens → Decode response → Validate result",
    "llm:0",
    "transformers:1"
  ],
  "lessons": [
    {
      "title": "Pack evidence into a finite window",
      "definition": "A tokenizer maps input into model-specific IDs. Character counts are only estimates. Transformer blocks combine attention with token-wise transformations.",
      "mins": 18,
      "tags": [
        "Tokenization",
        "Transformers",
        "Self-attention",
        "Context window"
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
                "Tokenization",
                "A tokenizer maps input into model-specific IDs. Character counts are only estimates."
              ],
              [
                "Transformers",
                "Transformer blocks combine attention with token-wise transformations."
              ],
              [
                "Self-attention",
                "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions."
              ],
              [
                "Context window",
                "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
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
          "p": "A shared window allows 4096 tokens. Reserve 800 for output, 360 for instructions and 136 for the user and message wrapper. The remaining 2800 tokens fit four 700-token passages. If tools consume 350 tokens, only three complete passages fit. Rank first and avoid cutting a clause away from its exception."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "4096 total"
            ],
            [
              "Process",
              "1296 reserved"
            ],
            [
              "Check",
              "350 for tools"
            ],
            [
              "Result",
              "3 whole passages"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "for tools in [0, 350]:\n    space = 4096 - 800 - 360 - 136 - tools\n    print(space, space // 700)",
          "out": "2800 4\n2450 3"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Token boundaries can change when strings are concatenated. A final count should run over the complete formatted request with the deployed tokenizer. Store separate counters for evidence, tools and output so shrinking the wrong component does not mask a retrieval problem."
        },
        {
          "sim": "packingAI"
        },
        {
          "task": "If instructions grow by 400 tokens with tools enabled, how many complete passages remain?",
          "solution": "2450 minus 400 leaves 2050 tokens. Two passages occupy 1400. A third would need 2100, exceeding the budget by 50."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What competes for context space?",
              "a": "Instructions, history, tool schemas, evidence, the request and output reserves. Count with the deployed tokenizer and log what was dropped."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run the arithmetic first. Inspect the optional tensor experiment with --run. A round trip from float to integer and back introduces representation error. A float multiply after reconstruction measures float compute. Benchmark the actual serving kernel separately with equal context lengths and concurrency, warm-up and synchronization."
        },
        {
          "field": "gpu",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.gpu"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Memory arithmetic first. Add --run for an optional local PyTorch experiment.\"\"\"\nimport sys\ndef bytes_needed(weights,bits,layers,kv_heads,width,context,users):\n    raw=(weights*bits+7)//8\n    kv=2*layers*kv_heads*width*2*context*users\n    return round(raw/2**30,2),round(kv/2**30,2)\nif __name__==\"__main__\":\n    for n in [1,4,16]:print(n,bytes_needed(8_000_000_000,4,32,8,128,4096,n))\n    if \"--run\" in sys.argv:\n        import torch,time\n        device=\"cuda\" if torch.cuda.is_available() else \"cpu\"\n        torch.manual_seed(7)\n        x=torch.randn(512,512,device=device)\n        scale=x.abs().max()/127\n        codes=(x/scale).round().clamp(-127,127).to(torch.int8)\n        y=codes.float()*scale\n        print(\"device\",device,\"max weight error\",(x-y).abs().max().item())\n        for m in (x,y):\n            for _ in range(3):m@m\n            if device==\"cuda\":torch.cuda.synchronize()\n            start=time.perf_counter()\n            for _ in range(20):m@m\n            if device==\"cuda\":torch.cuda.synchronize()\n            print(\"float matmul ms\",1000*(time.perf_counter()-start)/20)",
          "lang": "python",
          "label": "orbitdesk/gpu.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Why can four-bit weights still run out of memory?",
          "solution": "A longer context grows the cache and attention workspace. Measure peak allocated and reserved memory at the target concurrency. Reduce admitted tokens or sequence count before changing model quality."
        },
        {
          "bridge": "delivery:0",
          "name": "Budget device memory and test quantization"
        }
      ],
      "check": [
        "Which should change first if the fourth document contains the answer?",
        "Improve evidence ranking",
        "Remove the answer reserve",
        "Ranking controls what survives packing. Log excluded source IDs and test whether the answer-bearing span entered the final request.",
        1
      ],
      "quiz": [
        "Self-attention",
        [
          "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions.",
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates.",
          "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
        ],
        0
      ],
      "extra": [
        "Self-attention",
        "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions.",
        [
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates.",
          "Transformer blocks combine attention with token-wise transformations.",
          "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
        ]
      ]
    },
    {
      "title": "Separate generation controls from speedups",
      "definition": "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths. Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
      "mins": 18,
      "tags": [
        "KV cache",
        "Temperature & top-p",
        "Reasoning models",
        "Prompt caching"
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
                "KV cache",
                "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths."
              ],
              [
                "Temperature &amp; top-p",
                "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling."
              ],
              [
                "Reasoning models",
                "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency."
              ],
              [
                "Prompt caching",
                "Prompt caching can reuse compatible computation for an identical prefix across requests."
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
          "p": "A stable policy precedes a changing question. Prefix reuse may save prefill computation, but the response still has to be generated. For probabilities .60, .25 and .15, a threshold of .80 includes two options. Renormalizing changes the first probability to about .706. This affects variation, not evidence quality."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Sorted probabilities"
            ],
            [
              "Process",
              "Keep .60"
            ],
            [
              "Check",
              "Include .25"
            ],
            [
              "Result",
              "Divide by .85"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "p = [.60, .25, .15]\nkept = []\nfor v in p:\n    kept.append(v)\n    if sum(kept) >= .8: break\nprint([round(x/sum(kept),3) for x in kept])",
          "out": "[0.706, 0.294]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "How much memory can reuse consume? A simple cache estimate is 2 × layers × KV heads × head dimension × bytes × tokens per sequence. The factor two counts keys and values. Multiply by active sequences before adding allocator overhead."
        },
        {
          "task": "Use 2 layers, 4 KV heads, 8 values per head, 2 bytes each and 100 tokens. What is the raw estimate?",
          "solution": "2 × 2 × 4 × 8 × 2 × 100 = 25600 bytes. Query heads can outnumber KV heads, so inspect the actual architecture."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What does caching keys and values save?",
              "a": "The decoder reuses earlier projections. It still attends over earlier positions, and active requests consume cache memory."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Read tool_loop from the top. A model proposes a function and arguments. The host allows one read per step, validates the shape and length and supplies its own owner. It appends a tool observation for the next turn. The loop stops after three calls. A final free-form reply is still unverified. Use the stricter source selector in policy.py when the user needs an authoritative quote."
        },
        {
          "field": "gateway",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.gateway NAME --tools"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Standard-library local HTTP clients. Keep tool authorization on the host.\"\"\"\nimport json, time, os\nfrom urllib.request import Request,urlopen\nfrom .policy import answer\n\ndef request(path,body,timeout):\n    return urlopen(Request(path,data=json.dumps(body).encode(),\n                 headers={\"Content-Type\":\"application/json\"}),timeout=timeout)\n\ndef chat(model,messages,backend=\"ollama\",stream=False,tools=None,timeout=30):\n    endpoints={\"ollama\":\"http://127.0.0.1:11434/api/chat\",\n               \"vllm\":\"http://127.0.0.1:8001/v1/chat/completions\"}\n    body=dict(model=model,messages=messages,stream=stream)\n    if tools: body[\"tools\"]=tools\n    with request(endpoints[backend],body,timeout) as response:\n        if not stream:\n            data=json.load(response)\n            yield data[\"message\"] if backend==\"ollama\" else data[\"choices\"][0][\"message\"]\n            return\n        for raw in response:\n            line=raw.decode().strip()\n            if not line or line.startswith(\":\"): continue\n            line=line.removeprefix(\"data:\").strip()\n            if line==\"[DONE]\": return\n            event=json.loads(line)\n            if \"error\" in event: raise ValueError(\"provider error\")\n            if backend==\"ollama\":\n                yield event.get(\"message\",{})\n                if event.get(\"done\"): return\n            elif event.get(\"choices\"):\n                yield event[\"choices\"][0][\"delta\"]\n    raise EOFError(\"incomplete stream\")\n\nTOOL={\"type\":\"function\",\"function\":{\"name\":\"lookup\",\n    \"description\":\"Read the current shop's public return, shipping or password policy\",\n    \"parameters\":{\"type\":\"object\",\"properties\":{\"question\":{\"type\":\"string\"}},\n                  \"required\":[\"question\"],\"additionalProperties\":False}}}\ndef tool_loop(model,question,owner,invoke=chat):\n    history=[{\"role\":\"user\",\"content\":question}]\n    for _ in range(3):\n        msg=next(invoke(model,history,tools=[TOOL]))\n        history.append(msg)\n        calls=msg.get(\"tool_calls\",[])\n        if not calls: return msg.get(\"content\",\"\")\n        if len(calls)!=1: raise ValueError(\"one lookup per turn\")\n        fn=calls[0][\"function\"]\n        args=fn[\"arguments\"]\n        if fn[\"name\"]!=\"lookup\" or type(args)!=dict or set(args)!={\"question\"}:\n            raise ValueError(\"invalid operation\")\n        q=args[\"question\"]\n        if type(q)!=str or not 1<=len(q)<=500: raise ValueError(\"invalid question\")\n        result=answer(owner,q)\n        history.append({\"role\":\"tool\",\"tool_name\":\"lookup\",\"content\":json.dumps(result)})\n    raise RuntimeError(\"step limit\")\n\nclass Circuit:\n    def __init__(self,limit=2,cooldown=10):\n        self.limit,self.cooldown=limit,cooldown\n        self.failures,self.retry_after=0,0\n    def call(self,fn,clock=time.monotonic):\n        if clock()<self.retry_after: raise RuntimeError(\"open circuit\")\n        try: result=fn()\n        except (TimeoutError,OSError):\n            self.failures+=1\n            if self.failures>=self.limit: self.retry_after=clock()+self.cooldown\n            raise\n        self.failures=0\n        return result\n\nif __name__==\"__main__\":\n    import argparse\n    p=argparse.ArgumentParser()\n    p.add_argument(\"model\")\n    p.add_argument(\"--backend\",choices=[\"ollama\",\"vllm\"],default=\"ollama\")\n    p.add_argument(\"--tools\",action=\"store_true\")\n    a=p.parse_args()\n    question=\"What is the return window? Use lookup if available.\"\n    if a.tools:\n        if a.backend!=\"ollama\":p.error(\"this tool loop teaches the Ollama schema\")\n        print(tool_loop(a.model,question,\"north\"))\n    else:\n        prompt=[{\"role\":\"user\",\"content\":\"Use only this source: Returns within 30 days. \"+question}]\n        for part in chat(a.model,prompt,a.backend,stream=True):\n            print(part.get(\"content\") or \"\",end=\"\",flush=True)\n        print()",
          "lang": "python",
          "label": "orbitdesk/gateway.py"
        },
        {
          "endfold": true
        },
        {
          "task": "What happens if the model sends two simultaneous writes instead of a lookup?",
          "solution": "The host rejects an unexpected number or operation. Keep the raw result out of the execution path and record a sanitized failure. Treat this as a contract violation, not a retryable timeout."
        },
        {
          "bridge": "modelops:0",
          "name": "Build a provider adapter and real tool loop"
        }
      ],
      "check": [
        "Does lowering temperature repair a stale fact?",
        "Refresh and verify the evidence",
        "A deterministic answer must be current",
        "A high-probability error can repeat consistently. Compare exact answers against current references.",
        0
      ],
      "quiz": [
        "Reasoning models",
        [
          "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency.",
          "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
          "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths."
        ],
        0
      ],
      "extra": [
        "Reasoning models",
        "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency.",
        [
          "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths.",
          "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
          "Prompt caching can reuse compatible computation for an identical prefix across requests."
        ]
      ]
    },
    {
      "title": "Design an extraction contract",
      "definition": "System instructions describe the application’s intended task and constraints. Few-shot examples demonstrate edge cases with representative inputs and outputs.",
      "mins": 18,
      "tags": [
        "System prompts",
        "Few-shot prompting",
        "Structured outputs",
        "Function calling"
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
                "System prompts",
                "System instructions describe the application’s intended task and constraints."
              ],
              [
                "Few-shot prompting",
                "Few-shot examples demonstrate edge cases with representative inputs and outputs."
              ],
              [
                "Structured outputs",
                "Structured output restricts shape and types. Business rules check meaning."
              ],
              [
                "Function calling",
                "Function calling proposes an operation and arguments for application code to validate."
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
          "p": "Extract a refund amount in cents. Show one valid receipt and one missing amount labelled unknown. A response of 700 has the right type but exceeds the 500 cents paid. Validate amount, ownership and refund state against server records. Extraction must never issue payment by itself."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Receipt"
            ],
            [
              "Process",
              "Validate type"
            ],
            [
              "Check",
              "Check paid amount"
            ],
            [
              "Result",
              "Require authorization"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "def admissible(x, paid):\n    return type(x) is int and 0 < x <= paid\nprint([admissible(x, 500) for x in [300,700,True,None]])",
          "out": "[True, False, False, False]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A good extractor separates syntax, type, semantic checks and authority. Parsing can succeed for true, whose Python type behaves numerically in some comparisons. The exact type check deliberately excludes it. An external write also needs an independently verified actor and remaining balance."
        },
        {
          "task": "The customer already received 350 of the original 500. Should a request for 300 pass?",
          "solution": "Only 150 remains. Compare against the verified remaining balance in an atomic operation. The demonstration checks only the original amount and should be extended."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What guarantees usable JSON?",
              "a": "Use supported schema constraints, parse strictly, validate types and business invariants, then handle refusals and truncated responses explicitly."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Freeze input and output formats before a provider change. Keep a copy of the old configuration and test temporal phrases, ambiguous intents and unsupported details. Compare source IDs before comparing wording. Log noncompletion separately. A response with the right ID and an invented explanation would fail the direct-quote policy."
        },
        {
          "field": "policy",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.policy"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    \"password\": \"password credentials login reset\",\n}\nALIASES = {\n    \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"ship time\": \"delivery\",\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Narrow scope for the demo. A candidate can be relevant and still inadequate.\nUNSUPPORTED = set(\"price prices fee fees free cost costs charge charges length minimum maximum rule rules requirements characters symbol symbols paid tracking status international overnight damaged warranty exception exceptions late cancel payment payments method card cash dispatch processing\".split())\n\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\ndef expand(q):\n    text = \" \".join(words(q))\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    if not records:\n        return []\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    for key,v in vectors.items():\n        total = 0.\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    tokens = set(query)\n    intents = {topic for topic,tags in TERMS.items() if tokens.intersection(tags.split())}\n    if len(intents)!=1 or tokens & UNSUPPORTED:\n        return []\n    if \"password\" in intents and not tokens & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n        return []\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    return [(key,by_id[key]) for key in order if key in by_id]\n\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    return key\n\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        correct += got==gold\n        missed += got is None and gold is not None\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v3\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
          "lang": "python",
          "label": "orbitdesk/policy.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The new provider improves fluency but returns more incorrect references. What is your decision?",
          "solution": "Keep the previous release for evidence-sensitive requests until measured correctness recovers. Inspect actual disagreements, not only overall language ratings."
        },
        {
          "bridge": "modelops:2",
          "name": "Structured outputs and model migration"
        }
      ],
      "check": [
        "Which output passes the amount rule for 500 paid?",
        "300",
        "700 because it is an integer",
        "Type checks are necessary but incomplete. Test zero, negative, Boolean and values above the verified maximum.",
        0
      ],
      "quiz": [
        "Structured outputs",
        [
          "Structured output restricts shape and types. Business rules check meaning.",
          "Few-shot examples demonstrate edge cases with representative inputs and outputs.",
          "Function calling proposes an operation and arguments for application code to validate."
        ],
        0
      ],
      "extra": [
        "Structured outputs",
        "Structured output restricts shape and types. Business rules check meaning.",
        [
          "System instructions describe the application’s intended task and constraints.",
          "Few-shot examples demonstrate edge cases with representative inputs and outputs.",
          "Function calling proposes an operation and arguments for application code to validate."
        ]
      ]
    },
    {
      "title": "Price and verify a multimodal stream",
      "definition": "Pricing can differ by input, output, cached tokens, images and tools. A hallucination is an unsupported or false claim even when expressed confidently.",
      "mins": 18,
      "tags": [
        "Token pricing",
        "Hallucinations",
        "Multimodal input",
        "Streaming"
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
                "Token pricing",
                "Pricing can differ by input, output, cached tokens, images and tools."
              ],
              [
                "Hallucinations",
                "A hallucination is an unsupported or false claim even when expressed confidently."
              ],
              [
                "Multimodal input",
                "Multimodal inputs add images or other data to a request and can introduce new processing costs."
              ],
              [
                "Streaming",
                "Streaming sends partial events before a final response is available."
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
          "p": "A receipt image contains a smudged date. Display progress while reading it, then require a verified date or an explicit unknown. With fictional rates of 2 and 8 credits per million text tokens, 1000 input and 250 output cost .004 credits before image charges. Partial text can still be revised or interrupted."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Read receipt"
            ],
            [
              "Process",
              "Show progress"
            ],
            [
              "Check",
              "Validate full fields"
            ],
            [
              "Result",
              "Publish or abstain"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "text_cost = (1000*2 + 250*8)/1_000_000\nprint(text_cost, round(text_cost*5000,2))",
          "out": "0.004 20.0"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Input charges, output charges and optional image processing may have different units. Normalize each line item before adding them. Compare by verified result because a cheap extraction that forces manual correction can raise total operating cost."
        },
        {
          "task": "If image processing adds .003 credits per receipt, what do 5000 completed calls cost?",
          "solution": "Text plus image costs .007 credits per call. Multiplying by 5000 gives 35 credits before retries or review."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What does streaming improve?",
              "a": "Users can see progress earlier and cancel. Final completion can take just as long. Validate complete actions before committing."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run one mode at a time using the field guide. Compare the transcript with a hand label and then replay the corrected transcript through the same policy engine. This separates a recognition error from a retrieval error. For image search, add a near-duplicate page and record the rank of the truly relevant page. Treat model scores as rankings until calibrated."
        },
        {
          "field": "media",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.media --wav sample.wav"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Optional local speech transcription, text routing and page retrieval.\"\"\"\ndef voice(path):\n    from transformers import pipeline\n    from wave import open as wav_open\n    import numpy as np\n    with wav_open(path) as w:\n        if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,16000):\n            raise ValueError(\"need mono 16 kHz signed 16-bit PCM\")\n        waveform=np.frombuffer(w.readframes(w.getnframes()),dtype=\"<i2\").astype(\"float32\")/32768\n    transcribe=pipeline(\"automatic-speech-recognition\",model=\"openai/whisper-tiny\",device=-1)\n    return transcribe(waveform)[\"text\"]\ndef pages(query,paths):\n    from transformers import CLIPModel,AutoProcessor\n    from PIL import Image\n    import torch\n    checkpoint=\"openai/clip-vit-base-patch32\"\n    model=CLIPModel.from_pretrained(checkpoint).eval()\n    proc=AutoProcessor.from_pretrained(checkpoint)\n    files=[Image.open(p).convert(\"RGB\") for p in paths]\n    with torch.inference_mode():\n        score=model(**proc(text=[query],images=files,return_tensors=\"pt\",padding=True)).logits_per_text[0]\n    return sorted(zip(paths,score.tolist()),key=lambda x:-x[1])\nif __name__==\"__main__\":\n    import argparse\n    from .policy import answer\n    p=argparse.ArgumentParser()\n    p.add_argument(\"--wav\")\n    p.add_argument(\"--query\")\n    p.add_argument(\"--pages\",nargs=\"+\")\n    a=p.parse_args()\n    if a.wav:\n        question=voice(a.wav)\n        print(question,answer(\"north\",question))\n    elif a.pages and a.query: print(pages(a.query,a.pages))\n    else: p.error(\"provide --wav or --query and --pages\")",
          "lang": "python",
          "label": "orbitdesk/media.py"
        },
        {
          "endfold": true
        },
        {
          "task": "A date changes from fifteen to fifty in speech. What evidence locates the fault?",
          "solution": "Compare the waveform label, raw transcript, normalized slots and final lookup. Track critical-field accuracy separately from word error rate. Ask the user to confirm dates and amounts before any consequential operation."
        },
        {
          "bridge": "productstudio:1",
          "name": "Transcribe a request and retrieve a page by meaning"
        }
      ],
      "check": [
        "When should a streamed field trigger a write?",
        "After complete validation and authorization",
        "On the first plausible token",
        "A prefix such as 12 may later become 120. Assemble the final object and check the supporting region before any side effect.",
        1
      ],
      "quiz": [
        "Multimodal input",
        [
          "A hallucination is an unsupported or false claim even when expressed confidently.",
          "Streaming sends partial events before a final response is available.",
          "Multimodal inputs add images or other data to a request and can introduce new processing costs."
        ],
        2
      ],
      "extra": [
        "Multimodal input",
        "Multimodal inputs add images or other data to a request and can introduce new processing costs.",
        [
          "Pricing can differ by input, output, cached tokens, images and tools.",
          "A hallucination is an unsupported or false claim even when expressed confidently.",
          "Streaming sends partial events before a final response is available."
        ]
      ]
    },
    {
      "title": "Choose the smallest effective adaptation",
      "definition": "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training. LoRA represents a weight update as two thin matrices with a chosen rank.",
      "mins": 18,
      "tags": [
        "Fine-tune vs prompt",
        "LoRA",
        "Quantization",
        "Distillation"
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
                "Fine-tune vs prompt",
                "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training."
              ],
              [
                "LoRA",
                "LoRA represents a weight update as two thin matrices with a chosen rank."
              ],
              [
                "Quantization",
                "Quantization stores selected values at lower numerical precision and may change outputs."
              ],
              [
                "Distillation",
                "Distillation trains a student using signals from a teacher, subject to permitted data use."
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
          "p": "A 512 by 512 weight has 262144 entries. At rank eight a two-factor update needs 8192 trainable entries for that layer. The base still occupies memory. First test whether two better examples fix the format. For a cheaper student compare held-out failures as well as median speed."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "512 × 512 base"
            ],
            [
              "Process",
              "Rank 8 factors"
            ],
            [
              "Check",
              "8192 trainable"
            ],
            [
              "Result",
              "Compare held-out results"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "d,r = 512,8\nprint(d*d, 2*d*r, (2*d*r)/(d*d))",
          "out": "262144 8192 0.03125"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A rank-r update can be written B times A where B is output-width by r and A is r by input-width. The product has the base shape, but the number trained is r times the sum of the widths. More rank increases flexibility and training cost."
        },
        {
          "task": "How many parameters for input width 512, output width 256 and rank 4?",
          "solution": "4 × (512 + 256) = 3072 entries for the two factors, excluding biases and any other trainable modules."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "Which parameters change in adapter tuning?",
              "a": "Full tuning updates the base. LoRA learns low-rank deltas. QLoRA trains adapters with a quantized frozen base."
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
        "Does training 3.125% as many entries imply 3.125% total runtime memory?",
        "The base and activations remain",
        "All other storage disappears",
        "Report adapter size, resident base precision, activations and optimizer memory separately. Benchmark on the target device.",
        0
      ],
      "quiz": [
        "Quantization",
        [
          "Quantization stores selected values at lower numerical precision and may change outputs.",
          "Distillation trains a student using signals from a teacher, subject to permitted data use.",
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training."
        ],
        0
      ],
      "extra": [
        "Quantization",
        "Quantization stores selected values at lower numerical precision and may change outputs.",
        [
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training.",
          "LoRA represents a weight update as two thin matrices with a chosen rank.",
          "Distillation trains a student using signals from a teacher, subject to permitted data use."
        ]
      ]
    },
    {
      "title": "Pack a request without truncating a clause",
      "definition": "A packing policy chooses complete evidence units within a reserved input budget.",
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
          "p": "The first document gives a rule and its exception. Additional passages may fit after a large candidate is skipped. Preserve priority order and report exclusions for diagnosis. Counts here are fixture values from a hypothetical tokenizer."
        },
        {
          "flow": [
            [
              "Step 1",
              "Set window"
            ],
            [
              "Step 2",
              "Reserve output"
            ],
            [
              "Step 3",
              "Account for overhead"
            ],
            [
              "Step 4",
              "Choose complete spans"
            ],
            [
              "Step 5",
              "Report gaps"
            ]
          ]
        },
        {
          "setup": "inference"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "def pack(items, window, overhead, reserve):\n    remaining = window - overhead - reserve\n    if min(window, overhead, reserve, remaining) < 0:\n        raise ValueError(\"invalid budget\")\n    kept, skipped = [], []\n    for key, size in items:\n        if size <= 0:\n            raise ValueError(\"invalid size\")\n        if size > remaining:\n            skipped.append(key)\n        else:\n            kept.append(key)\n            remaining -= size\n    return kept, skipped, remaining\nitems = [(\"rule\",400), (\"history\",390), (\"exception\",200)]\nresult = pack(items, 1024, 200, 224)\nassert result == ([\"rule\",\"exception\"],[\"history\"],0)\nprint(result)\nassert pack([],256,200,56) == ([],[],0)",
          "out": "(['rule', 'exception'], ['history'], 0)"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "Ranking order reflects relevance rather than size. A greedy packer is simple but may miss a more valuable combination."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Change the ranking so the exception lives in a separate document. Require linked clauses to enter as a group. Measure lost relevant sources as well as token use."
        },
        {
          "bridge": "transformers:1",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What if chat history no longer fits?",
              "a": "Keep recent turns and authoritative task state, summarize older material with links and retrieve omitted details only when relevant."
            }
          ]
        }
      ],
      "check": [
        "Why skip a large passage but keep searching?",
        "A later smaller passage may fit",
        "Every remaining passage must be longer",
        "Ranking order reflects relevance rather than size. A greedy packer is simple but may miss a more valuable combination.",
        0
      ],
      "quiz": [
        "Pack a request without truncating a clause",
        [
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates. Transformer blocks combine attention with token-wise transformations.",
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training. LoRA represents a weight update as two thin matrices with a chosen rank.",
          "A packing policy chooses complete evidence units within a reserved input budget."
        ],
        2
      ]
    }
  ]
});
