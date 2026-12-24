registerChapter({
  "id": "serving",
  "name": "Inference infrastructure and release engineering",
  "desc": "Size memory, compare serving costs and roll back a model using operational evidence.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Size memory, compare serving costs and roll back a model using operational evidence. Most calls are fast, yet a small burst misses the deadline. Compare nearest-rank p95, p99 and the actual count over the limit. Keep timeouts in the denominator under this exercise’s definition.",
    "Vary the number of slow calls from one to six. Find the first count where p95 exceeds the target, then add a timeout and count it as a failure.",
    "Estimate capacity → Replay workload → Canary release → Observe and decide",
    "systems:2",
    "deploy:2"
  ],
  "project": {
    "title": "PolicyDesk · An evidence-backed support assistant",
    "tags": "Retrieval · access policy · evaluation · optional local model",
    "brief": "Two shops share one assistant but have different return windows. A north customer asks whether they can send an item back. Answer only from their shop’s approved records, cite the document ID and ask for clarification when evidence is missing or ambiguous. Start with the offline extractive baseline. Every record here is synthetic.",
    "steps": [
      "Write the contract first. A case contains a trusted shop identity, a question and an expected document ID or an explicit abstention. In production, derive identity from the authenticated session.",
      "Restrict the corpus by account first. Expand supported phrases, reject mixed and unsupported intents, then rank within scope using BM25. Only a single eligible source may be returned. Inspect why a high retrieval score alone cannot authorize a claim.",
      "Run the project. The old comparator gets 6 of 12 regression cases, the revised rules get 12. Inspect documents/extra.jsonl in the field kit. After correcting a dispatch label and an unsupported payment response, those nine examples are regression tests too. Collect a fresh blind set before making a quality claim.",
      "Run python project_serving.py --demo to inspect the cases. Add at least 20 fresh paraphrases, mixed requests, unseen tenants and unanswerable questions. Have a peer label them before tuning. Freeze these for the final comparison.",
      "Optional model track. With an installed local Ollama chat model, start the local service, use ollama list to find the model name, then run python project_serving.py --model NAME. The adapter posts only synthetic fixtures to the loopback chat endpoint. The model may select an eligible ID or abstain. Measure whether the extra step helps and report failures separately.",
      "Run the service, telemetry and latency exercises in the field kit. Add a release criterion using a fixed timeout, correct evidence and zero observed cross-account disclosures. Record ambient load and test the rollback path.",
      "Write a release decision. Require zero observed cross-tenant disclosures, test the fallback and compare coverage, unsupported answers and p95 latency against the baseline. Describe where the small test suite could miss problems."
    ],
    "give": "Submit a reproducible command, labelled fixtures, per-case predictions, a before/after table, a diagram of the permission boundary, two failed cases, the rollback condition and a two-minute demo. Never put private customer records into a portfolio.",
    "review": "A model can only choose from the retrieved candidates. If the correct policy is absent, improving generation alone cannot recover it. Explain how you would separate access filtering, retrieval misses and selection errors. Show why treating every abstention as a success could make a useless assistant look safe.",
    "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    \"password\": \"password credentials login reset\",\n}\nALIASES = {\n    \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"ship time\": \"delivery\",\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Narrow scope for the demo. A candidate can be relevant and still inadequate.\nUNSUPPORTED = set(\"price prices fee fees free cost costs charge charges length minimum maximum rule rules requirements characters symbol symbols paid tracking status international overnight damaged warranty exception exceptions late cancel payment payments method card cash dispatch processing\".split())\n\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\ndef expand(q):\n    text = \" \".join(words(q))\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    if not records:\n        return []\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    for key,v in vectors.items():\n        total = 0.\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    tokens = set(query)\n    intents = {topic for topic,tags in TERMS.items() if tokens.intersection(tags.split())}\n    if len(intents)!=1 or tokens & UNSUPPORTED:\n        return []\n    if \"password\" in intents and not tokens & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n        return []\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    return [(key,by_id[key]) for key in order if key in by_id]\n\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    return key\n\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        correct += got==gold\n        missed += got is None and gold is not None\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v3\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
    "out": "12 regression cases: correct, missed, unsupported\nv2 (6, 4, 2)\nv3 (12, 0, 0)"
  },
  "lessons": [
    {
      "title": "Estimate local capacity before renting hardware",
      "definition": "Hosted inference outsources serving. Self-hosting makes capacity, updates and outages your responsibility. GGUF is a model file format used by compatible local inference runtimes.",
      "mins": 18,
      "tags": [
        "API vs self-hosting",
        "Local models (GGUF)",
        "GPU memory",
        "GPU vs API cost"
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
                "API vs self-hosting",
                "Hosted inference outsources serving. Self-hosting makes capacity, updates and outages your responsibility."
              ],
              [
                "Local models (GGUF)",
                "GGUF is a model file format used by compatible local inference runtimes."
              ],
              [
                "GPU memory",
                "Device memory must fit weights, active caches, temporary buffers and runtime overhead."
              ],
              [
                "GPU vs API cost",
                "GPU economics depend on useful utilization and throughput under the required service target."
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
          "p": "An eight-billion-parameter model at four bits needs roughly four billion bytes for packed weights alone. A six-billion-byte device therefore has less than two billion bytes for everything else after metadata. At two credits per hour and .002 credits per equivalent hosted request, raw break-even is 1000 requests per hour before staffing and overhead."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "8B parameters"
            ],
            [
              "Process",
              "4 bits each"
            ],
            [
              "Check",
              "4 GB raw"
            ],
            [
              "Result",
              "Check usable capacity"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "print(8_000_000_000*4//8, round(2/.002))",
          "out": "4000000000 1000"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Do not mix GB and GiB. Four billion bytes is about 3.73 GiB. Model scales and metadata add overhead, and device memory must also cover runtime allocations. Measure peaks under long requests rather than relying on the file size."
        },
        {
          "task": "At 700 successful calls an hour and two credits per hour, what is the floor per call?",
          "solution": "About .00286 credits before other costs. The hosted alternative at .002 costs less under those assumptions."
        },
        {
          "bridge": "systems:2",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "How would you compare open weights with an API?",
              "a": "Compare license, data handling, operational ownership, scaling, available hardware, reliability and cost at realistic utilization."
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
        "A benchmark sustains 700 comparable requests per hour. Can it reach that break-even on one device?",
        "No, capacity is below 1000",
        "Yes, all model weights fit",
        "Fitting weights is only one constraint. Benchmark resident memory, time to first token, tail latency and concurrency with representative lengths.",
        0
      ],
      "quiz": [
        "GPU memory",
        [
          "Device memory must fit weights, active caches, temporary buffers and runtime overhead.",
          "Hosted inference outsources serving. Self-hosting makes capacity, updates and outages your responsibility.",
          "GPU economics depend on useful utilization and throughput under the required service target."
        ],
        0
      ],
      "extra": [
        "GPU memory",
        "Device memory must fit weights, active caches, temporary buffers and runtime overhead.",
        [
          "Hosted inference outsources serving. Self-hosting makes capacity, updates and outages your responsibility.",
          "GGUF is a model file format used by compatible local inference runtimes.",
          "GPU economics depend on useful utilization and throughput under the required service target."
        ]
      ]
    },
    {
      "title": "Separate scheduling from memory layout",
      "definition": "vLLM is an inference and serving engine for supported models. Continuous batching admits new requests as active requests finish, often at iteration boundaries.",
      "mins": 18,
      "tags": [
        "vLLM",
        "Continuous batching",
        "PagedAttention",
        "INT8 / 4-bit quant"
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
                "vLLM",
                "vLLM is an inference and serving engine for supported models."
              ],
              [
                "Continuous batching",
                "Continuous batching admits new requests as active requests finish, often at iteration boundaries."
              ],
              [
                "PagedAttention",
                "PagedAttention manages key-value storage in blocks to reduce wasted allocation."
              ],
              [
                "INT8 / 4-bit quant",
                "Quantization represents selected tensors with fewer bits. Speed depends on kernels and hardware."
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
          "p": "Allocate blocks of 16 token slots for active lengths 17 and 31. Both need two blocks, reserving 64 slots for 48 used. Fixed limits of 64 per request would reserve 128. Blocks reduce waste but do not eliminate it. Scheduling determines who runs next, while the allocator determines which memory is available."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "17 and 31 tokens"
            ],
            [
              "Process",
              "Round up to blocks"
            ],
            [
              "Check",
              "64 slots reserved"
            ],
            [
              "Result",
              "16 unused"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "from math import ceil\nlengths = [17,31]\nslots = sum(ceil(n/16)*16 for n in lengths)\nprint(slots,slots-sum(lengths))",
          "out": "64 16"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Rounding each sequence separately causes internal fragmentation. Smaller blocks reduce some waste but increase management overhead. Distinguish this from continuous batching, which controls when work enters the active set."
        },
        {
          "task": "With blocks of eight, how many slots would these two sequences reserve?",
          "solution": "24 plus 32 gives 56 slots. Eight remain unused. Benchmark before treating the smaller block as a guaranteed speedup."
        },
        {
          "bridge": "systems:2",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "How is continuous batching different?",
              "a": "Requests can enter during ongoing decoding as slots free up. This reduces idle slots while requiring fair scheduling."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "gather deduplicates IDs in input order. TaskGroup owns the child tasks and waits for them to finish. The timeout wraps acquisition as well as reading, so waiting for a slot spends the same budget. A slow read returns a timeout marker. Other unexpected exceptions cancel sibling work and surface to the caller. This is deliberate structured concurrency."
        },
        {
          "field": "workers",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.workers"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Concurrent, bounded reads. Measure queueing separately from active I/O.\"\"\"\nimport asyncio\nasync def gather(ids,read,limit=2,timeout=.05):\n    if limit<1: raise ValueError(\"positive concurrency required\")\n    slots=asyncio.Semaphore(limit)\n    async def one(key):\n        try:\n            async with asyncio.timeout(timeout):\n                async with slots:\n                    return await read(key)\n        except TimeoutError:\n            return \"timeout\"\n    async with asyncio.TaskGroup() as group:\n        pending={k:group.create_task(one(k)) for k in dict.fromkeys(ids)}\n    return {k:t.result() for k,t in pending.items()}\n\nasync def read(k):\n    await asyncio.sleep(.2 if k==\"slow\" else .001)\n    return k.upper()\n\nif __name__==\"__main__\": print(asyncio.run(gather([\"a\",\"slow\",\"b\",\"a\"],read)))",
          "lang": "python",
          "label": "orbitdesk/workers.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Move the timeout inside the semaphore. Which callers now get more time?",
          "solution": "Queued requests start their timeout after admission. They may spend more than the advertised total deadline. Measure queue and service time separately."
        },
        {
          "bridge": "engineering:1",
          "name": "Bound concurrency and cancel unfinished work"
        }
      ],
      "check": [
        "Will four-bit weights imply four-bit KV storage?",
        "Cache precision is a separate setting",
        "All tensors always use the weight precision",
        "Inspect the runtime and measured memory. Lower weight precision can leave a long-context cache as the limiting factor.",
        1
      ],
      "quiz": [
        "PagedAttention",
        [
          "Quantization represents selected tensors with fewer bits. Speed depends on kernels and hardware.",
          "vLLM is an inference and serving engine for supported models.",
          "PagedAttention manages key-value storage in blocks to reduce wasted allocation."
        ],
        2
      ],
      "extra": [
        "PagedAttention",
        "PagedAttention manages key-value storage in blocks to reduce wasted allocation.",
        [
          "vLLM is an inference and serving engine for supported models.",
          "Continuous batching admits new requests as active requests finish, often at iteration boundaries.",
          "Quantization represents selected tensors with fewer bits. Speed depends on kernels and hardware."
        ]
      ]
    },
    {
      "title": "Scale for bursts and slow starts",
      "definition": "Autoscaling adjusts replicas in response to demand and policy. A cold start includes provisioning, loading and warming a previously unavailable worker.",
      "mins": 18,
      "tags": [
        "Autoscaling",
        "Cold starts",
        "Serverless inference",
        "Speculative decoding"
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
                "Autoscaling",
                "Autoscaling adjusts replicas in response to demand and policy."
              ],
              [
                "Cold starts",
                "A cold start includes provisioning, loading and warming a previously unavailable worker."
              ],
              [
                "Serverless inference",
                "Serverless inference delegates lifecycle management but can still have startup delays."
              ],
              [
                "Speculative decoding",
                "Speculative decoding lets a draft propose tokens that a target model verifies."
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
          "p": "A burst adds 12 requests per second for 30 seconds. Existing workers can handle eight per second. New workers need the entire burst to warm, leaving 120 extra requests waiting. Pre-warm when predictable or set a bounded admission policy. Draft verification helps only when acceptance saves more work than proposal and verification cost."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "12 arrive per second"
            ],
            [
              "Process",
              "8 served"
            ],
            [
              "Check",
              "4 accumulate"
            ],
            [
              "Result",
              "120 waiting"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "queue = 0\nfor second in range(30):\n    queue = max(0,queue + 12 - 8)\nprint(queue)",
          "out": "120"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Queue depth alone misses work size. A handful of very long prompts can consume much more compute than many short requests. Track oldest wait and estimated token backlog alongside ready capacity. Replica startup time determines whether a reactive policy can respond soon enough."
        },
        {
          "sim": "waitAI"
        },
        {
          "task": "After warmup capacity rises to 20 per second and arrivals stay at 12. How long to drain?",
          "solution": "Net drain is eight per second. A backlog of 120 clears in 15 seconds in this simplified constant-rate model."
        },
        {
          "bridge": "systems:2",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you find a slow stage?",
              "a": "Trace queue, retrieval, input processing, decoding and tools. Optimize the largest measured contributor and check p95 under load."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Time starts before acquiring a slot, so this includes queueing at the client. Add a second clock after admission to isolate network and service time. Fixed concurrency slows arrivals when the service slows. Compare with a capped fixed-rate arrival test before extrapolating to a busy service."
        },
        {
          "field": "latency",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.latency"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Measure the running local service. No third-party load targets.\"\"\"\nimport asyncio,math,os,statistics,time\nimport httpx\nasync def run(size):\n    if not os.getenv(\"DEMO_NORTH\"): raise SystemExit(\"set DEMO_NORTH for the local demo\")\n    times=[]; passed=0\n    limit=asyncio.Semaphore(size)\n    async with httpx.AsyncClient(base_url=\"http://127.0.0.1:8000\",timeout=3,trust_env=False) as c:\n        async def once():\n            nonlocal passed\n            start=time.perf_counter()\n            async with limit:\n                try:\n                    r=await c.post(\"/ask\",json={\"question\":\"refund\"},headers={\"x-demo-key\":os.environ[\"DEMO_NORTH\"]})\n                    passed+=int(r.status_code==200 and r.json()[\"source\"]==\"N1\")\n                except (httpx.HTTPError,KeyError,ValueError): pass\n                finally: times.append(1000*(time.perf_counter()-start))\n        await asyncio.gather(*(once() for _ in range(40)))\n    print(size,passed,\"of 40\",\"median ms\",round(statistics.median(times),2),\n          \"p95 ms\",round(sorted(times)[math.ceil(.95*len(times))-1],2))\nif __name__==\"__main__\":\n    for size in (1,4,8):asyncio.run(run(size))",
          "lang": "python",
          "label": "orbitdesk/latency.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Why could the faster configuration actually be worse?",
          "solution": "Fast errors can dominate a duration sample. Inspect the success count and separate failure latency. Compare with equal payloads, warmed connections and a record of hardware and timeouts."
        },
        {
          "bridge": "opsstudio:3",
          "name": "Test throughput with bounded clients"
        }
      ],
      "check": [
        "Does adding cold capacity at second zero eliminate this queue?",
        "No, the ready time misses the burst",
        "Yes, requested capacity is already serving",
        "Measure ready capacity rather than requested replicas. Forecast demand with start time and queued work included.",
        0
      ],
      "quiz": [
        "Serverless inference",
        [
          "Speculative decoding lets a draft propose tokens that a target model verifies.",
          "A cold start includes provisioning, loading and warming a previously unavailable worker.",
          "Serverless inference delegates lifecycle management but can still have startup delays."
        ],
        2
      ],
      "extra": [
        "Serverless inference",
        "Serverless inference delegates lifecycle management but can still have startup delays.",
        [
          "Autoscaling adjusts replicas in response to demand and policy.",
          "A cold start includes provisioning, loading and warming a previously unavailable worker.",
          "Speculative decoding lets a draft propose tokens that a target model verifies."
        ]
      ]
    },
    {
      "title": "Shadow first and canary with a rollback rule",
      "definition": "A release version identifies weights, tokenizer, prompt and serving configuration together. A canary serves a restricted share of real traffic with a candidate version.",
      "mins": 18,
      "tags": [
        "Model versioning",
        "Canary releases",
        "Shadow traffic",
        "Drift monitoring"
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
                "Model versioning",
                "A release version identifies weights, tokenizer, prompt and serving configuration together."
              ],
              [
                "Canary releases",
                "A canary serves a restricted share of real traffic with a candidate version."
              ],
              [
                "Shadow traffic",
                "Shadowing runs an isolated copy and discards its user-facing output and side effects."
              ],
              [
                "Drift monitoring",
                "Drift monitoring detects changes in traffic, features, predictions or measured outcomes."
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
          "p": "A candidate produces four failures in 100 canary calls while the control has eight in 800. Compare rates of 4% and 1%. If a predeclared safety rule pauses above a two-percentage-point increase, pause and inspect matched slices. The small sample does not establish causation. Preserve the full previous release bundle."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "4 out of 100"
            ],
            [
              "Process",
              "8 out of 800"
            ],
            [
              "Check",
              "3 point increase"
            ],
            [
              "Result",
              "Pause rollout"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "delta = 4/100 - 8/800\nprint(round(delta*100,2),\"pause\" if delta > .02 else \"watch\")",
          "out": "3.0 pause"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Label release and control with comparable request classes. If the canary receives all long requests, a raw error difference can reflect workload selection. Keep rollback routing, prior prompt and prior compatible index available as one tested bundle."
        },
        {
          "task": "What if the new model requires a new embedding index too?",
          "solution": "Switch the compatible versions together and preserve a route to the old pair. Test rollback on representative queries before increasing exposure."
        },
        {
          "bridge": "systems:2",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "Describe a safe rollout.",
              "a": "Replay offline, isolate shadow traffic, canary with predeclared gates and preserve a tested rollback path."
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
        "Which stage exposes actual users to the candidate answer?",
        "Canary",
        "Isolated shadow",
        "Shadow runs still require authorized data processing and blocked writes. Canaries require tested rollback, monitoring and constrained exposure.",
        1
      ],
      "quiz": [
        "Shadow traffic",
        [
          "A release version identifies weights, tokenizer, prompt and serving configuration together.",
          "Shadowing runs an isolated copy and discards its user-facing output and side effects.",
          "A canary serves a restricted share of real traffic with a candidate version."
        ],
        1
      ],
      "extra": [
        "Shadow traffic",
        "Shadowing runs an isolated copy and discards its user-facing output and side effects.",
        [
          "A release version identifies weights, tokenizer, prompt and serving configuration together.",
          "A canary serves a restricted share of real traffic with a candidate version.",
          "Drift monitoring detects changes in traffic, features, predictions or measured outcomes."
        ]
      ]
    },
    {
      "title": "Plan failure across regions and providers",
      "definition": "A service level objective sets a measurable target over a defined window. Multi-region serving routes work between approved locations with suitable data and capacity.",
      "mins": 18,
      "tags": [
        "Latency SLOs",
        "Multi-region",
        "Fallback providers",
        "Cost dashboards"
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
                "Latency SLOs",
                "A service level objective sets a measurable target over a defined window."
              ],
              [
                "Multi-region",
                "Multi-region serving routes work between approved locations with suitable data and capacity."
              ],
              [
                "Fallback providers",
                "A fallback provider must meet data, interface and quality requirements independently."
              ],
              [
                "Cost dashboards",
                "Cost dashboards attribute spend to versions, features, retries and useful outcomes."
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
          "p": "A monthly objective requires at least 99% of 10000 eligible requests to complete within two seconds. At most 100 may miss it. With 83 already late, 17 remain in that fixed window. A regional incident adds 25 late calls. Pause optional traffic and assess whether the fallback is both approved and capable."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "100 misses allowed"
            ],
            [
              "Process",
              "83 consumed"
            ],
            [
              "Check",
              "25 additional"
            ],
            [
              "Result",
              "8 over budget"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "allowed = 10000//100\nprint(allowed-83, allowed-83-25)",
          "out": "17 -8"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A service objective needs a denominator, an eligibility rule and a time window. Include errors consistently. A rolling window can regain budget when older events expire. A fixed-window calculation cannot predict that recovery without timestamps."
        },
        {
          "task": "Why track an approved fallback separately?",
          "solution": "Fallback can keep requests available while reducing quality or increasing spend. Record which path served each outcome and validate regional constraints."
        },
        {
          "bridge": "systems:2",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "What if every provider is unavailable?",
              "a": "Bound queues, communicate degraded service and offer approved static information or human escalation. Recover without duplicating actions."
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
        "How far beyond the budget are we after the incident?",
        "Eight requests",
        "Twenty-five requests",
        "The first 17 fit the remaining budget. Count failures according to a predetermined definition and include fallback spend in the incident review.",
        1
      ],
      "quiz": [
        "Fallback providers",
        [
          "Multi-region serving routes work between approved locations with suitable data and capacity.",
          "A fallback provider must meet data, interface and quality requirements independently.",
          "A service level objective sets a measurable target over a defined window."
        ],
        1
      ],
      "extra": [
        "Fallback providers",
        "A fallback provider must meet data, interface and quality requirements independently.",
        [
          "A service level objective sets a measurable target over a defined window.",
          "Multi-region serving routes work between approved locations with suitable data and capacity.",
          "Cost dashboards attribute spend to versions, features, retries and useful outcomes."
        ]
      ]
    },
    {
      "title": "Test a latency objective under bursts",
      "definition": "A service objective turns user expectations into a measurable fraction of eligible requests over a defined window.",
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
          "p": "Most calls are fast, yet a small burst misses the deadline. Compare nearest-rank p95, p99 and the actual count over the limit. Keep timeouts in the denominator under this exercise’s definition."
        },
        {
          "flow": [
            [
              "Step 1",
              "Collect timings"
            ],
            [
              "Step 2",
              "Sort"
            ],
            [
              "Step 3",
              "Count misses"
            ],
            [
              "Step 4",
              "Check budget"
            ],
            [
              "Step 5",
              "Decide rollout"
            ]
          ]
        },
        {
          "setup": "serving"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "from math import ceil\ndef assess(ms):\n    if not ms: raise ValueError(\"no traffic\")\n    ordered = sorted(ms)\n    def p(q): return ordered[ceil(q*len(ms))-1]\n    missed = sum(x>1000 for x in ms)\n    return p(.95),p(.99),missed,100*missed<=len(ms)\nfor n in (1,2,5,6):\n    print(n,assess([200]*(100-n)+[1800]*n))\nassert assess([200]*98+[1800]*2)==(200,1800,2,False)\nassert assess([1000]*100)[-1]",
          "out": "1 (200, 200, 1, True)\n2 (200, 1800, 2, False)\n5 (200, 1800, 5, False)\n6 (1800, 1800, 6, False)"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "A percentile can hide rarer failures. Count actual breaches for an explicit 99% under-limit objective."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Vary the number of slow calls from one to six. Find the first count where p95 exceeds the target, then add a timeout and count it as a failure."
        },
        {
          "bridge": "deploy:2",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://docs.vllm.ai/en/latest/"
          ]
        },
        {
          "iq": [
            {
              "q": "Which outcomes belong in a decision meeting?",
              "a": "Verified task success, serious incident rate, user wait, cost per success and uncertainty relative to the baseline."
            }
          ]
        }
      ],
      "check": [
        "With 98 fast and two late calls, can p95 look healthy?",
        "Yes, rank 95 is still fast",
        "No, p95 must equal the maximum",
        "A percentile can hide rarer failures. Count actual breaches for an explicit 99% under-limit objective.",
        0
      ],
      "quiz": [
        "Test a latency objective under bursts",
        [
          "A service objective turns user expectations into a measurable fraction of eligible requests over a defined window.",
          "A service level objective sets a measurable target over a defined window. Multi-region serving routes work between approved locations with suitable data and capacity.",
          "A release version identifies weights, tokenizer, prompt and serving configuration together. A canary serves a restricted share of real traffic with a candidate version."
        ],
        0
      ]
    }
  ]
});
