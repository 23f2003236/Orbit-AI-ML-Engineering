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
      "Identify the requested field before ranking. This English fixture allows three fields and rejects unknown qualifiers. A return duration cannot establish whether an opened product is eligible. Store the authenticated shop outside the query.",
      "Run the standalone file for the 12 original cases. In the field kit run benchmark against the additional nine cases and the 16 cases in documents/review.jsonl. They have all influenced development. Ask another annotator for fresh questions and record disagreements before measuring a candidate.",
      "Run python project_serving.py --demo to inspect the cases. Add at least 20 fresh paraphrases, mixed requests, unseen tenants and unanswerable questions. Have a peer label them before tuning. Freeze these for the final comparison.",
      "Optional model track. With an installed local Ollama chat model, start the local service, use ollama list to find the model name, then run python project_serving.py --model NAME. The adapter posts only synthetic fixtures to the loopback chat endpoint. The model may select an eligible ID or abstain. Measure whether the extra step helps and report failures separately.",
      "Run the field kit API and test a revoked source after the first delta. Report any bytes already sent, the stop event and the absence of a verified final answer.",
      "Write a release decision. Require zero observed cross-tenant disclosures, test the fallback and compare coverage, unsupported answers and p95 latency against the baseline. Describe where the small test suite could miss problems."
    ],
    "give": "Submit a reproducible command, labelled fixtures, per-case predictions, a before/after table, a diagram of the permission boundary, two failed cases, the rollback condition and a two-minute demo. Never put private customer records into a portfolio.",
    "review": "A model can only choose from the retrieved candidates. If the correct policy is absent, improving generation alone cannot recover it. Explain how you would separate access filtering, retrieval misses and selection errors. Show why treating every abstention as a success could make a useless assistant look safe.",
    "code": "\"\"\"PolicyDesk. Synthetic, English-only evidence. Standard library baseline.\npython policy.py --demo\npython policy.py --model NAME   # optional local Ollama, no remote fallback\n\"\"\"\n# Standard-library imports for CLI, regex tokenization, BM25, and local Ollama\nimport argparse, json, re\nfrom collections import Counter\nfrom math import log\n# Import standard-library HTTP client for local Ollama requests\nfrom urllib.request import Request, urlopen\n\n# Keep the permission field separate from text supplied to a model.\nDOCS = [\n    (\"north\", \"N1\", \"returns\", \"Returns are accepted for 30 days.\"),\n    (\"south\", \"S1\", \"returns\", \"Returns are accepted for 7 days.\"),\n    # Include delivery and password records scoped to north tenant\n    (\"north\", \"N2\", \"delivery\", \"Delivery takes 3 working days.\"),\n    (\"north\", \"N3\", \"password\", \"Reset your password from Settings.\"),\n]\n# Synonym expansion terms per supported policy domain\nTERMS = {\n    \"returns\": \"returns return refund refunds exchange\",\n    \"delivery\": \"shipping delivery arrive arrives delivered shipment\",\n    # Define keyword cluster for password reset intent\n    \"password\": \"password credentials login reset\",\n}\n# Phrase canonicalization map before token-based field matching\nALIASES = {\n    \"send my order back\": \"return order\", \"send my item back\": \"return item\",\n    \"send the order back\": \"return order\", \"send my purchase back\": \"return purchase\",\n    # Map colloquial refund and return phrases to canonical tokens\n    \"sending my order back\": \"return order\", \"money back\": \"refund\", \"send it back\": \"return\",\n    \"send this back\": \"return\", \"sending it back\": \"return\", \"send back\": \"return\", \"sending back\": \"return\", \"ship time\": \"delivery\",\n    # Map passcode and reimbursement phrases to canonical terms\n    \"forgot my passcode\": \"reset\", \"get a reimbursement\": \"refund\",\n}\n# Only three fields are attested by the supplied corpus. Reject unknown qualifiers.\nCOMMON=set(\"a an the my our this it i we do does can could will would is are have to get how what when where please tell me about your policy for\".split())\n# Define allowed vocabulary sets per supported policy topic\nFIELDS={\n \"returns\": set(\"return returns refund refunds item product order purchase window period long many days before wait deadline last\".split()),\n # Define allowed keywords for delivery and password topics\n \"delivery\":set(\"delivery shipping arrives arrive delivered shipment parcel package time take takes many days working soon long\".split()),\n \"password\":set(\"password credentials login reset change forgot recover update\".split())\n}\n# Classify question into a supported field or abstain (return None)\ndef supported_field(q):\n    if re.search(r\"[^a-zA-Z ?!.,\\t]\",q):return None\n    raw=set(words(q))\n    # \"When will I get my refund?\" asks about settlement, not eligibility.\n    money=raw.intersection({\"refund\",\"refunds\",\"reimbursement\"}) or {\"money\",\"back\"}<=raw\n    if money and raw.intersection({\"when\",\"long\",\"soon\",\"days\",\"time\",\"period\",\"arrive\",\"receive\",\"will\",\"wait\",\"where\"}):\n        return None\n    # Require explicit password/credential context for login/where queries\n    if \"login\" in raw and not raw.intersection({\"password\",\"credentials\"}):\n        return None\n    # Reject ambiguous \"where\" or procedural \"how to return\" queries\n    if \"where\" in raw and not raw.intersection({\"password\",\"credentials\",\"reset\"}):\n        return None\n    # Block procedural how-to-return questions from policy lookup\n    if re.search(r\"\\bhow (do|can|to|should)\\b\",q.lower()) and \"return\" in expand(q):\n        return None\n    # Verify remaining non-stopword tokens stay inside one field's vocabulary\n    meaning=set(expand(q))-COMMON\n    for topic,allowed in FIELDS.items():\n        # Ensure every meaningful query token belongs to the topic's vocabulary\n        if not meaning or not meaning<=allowed:continue\n        if topic==\"password\":\n            # Require both credential and action keywords for password queries\n            if meaning & {\"password\",\"credentials\",\"login\",\"reset\"} and meaning & {\"reset\",\"forgot\",\"change\",\"recover\",\"update\"}:\n                return topic\n        # Match non-password topics when at least one domain term appears\n        elif meaning & set(TERMS[topic].split()):return topic\n    return None\n\n# Extract lowercase alphabetic tokens\ndef words(q):\n    return re.findall(r\"[a-z]+\", q.lower())\n\n# Normalize phrase aliases before splitting into tokens\ndef expand(q):\n    text = \" \".join(words(q))\n    # Apply word-boundary regex replacements for multi-word aliases\n    for phrase, replacement in ALIASES.items():\n        text = re.sub(r\"\\b\"+phrase+r\"\\b\", replacement, text)\n    # Tokenize alias-normalized query string\n    return words(text)\n\ndef bm25(query, records):\n    \"\"\"Tiny BM25. Statistics are computed only over this tenant's records.\"\"\"\n    # Build per-record token frequency counters augmented with domain terms\n    if not records:\n        return []\n    # Count domain terms plus record text tokens per document\n    vectors = {key:Counter(words(TERMS[topic]+\" \"+text))\n               for _,key,topic,text in records}\n    # Compute average document length across tenant records for BM25\n    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)\n    scores = {}\n    # Score each record with BM25 length normalization (k1=1.2, b=0.75)\n    for key,v in vectors.items():\n        total = 0.\n        # Sum IDF-weighted BM25 term contributions per unique query token\n        for t in sorted(set(query)):\n            df = sum(t in row for row in vectors.values())\n            # Compute smoothed inverse document frequency across tenant corpus\n            idf = log(1 + (len(vectors) - df + .5)/(df + .5))\n            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)\n            # Apply standard BM25 saturation and length normalization\n            total += idf * v[t] * 2.2 / (v[t] + norm)\n        # Keep documents with positive BM25 relevance score\n        if total > 0:\n            scores[key] = total\n    return sorted(scores, key=lambda key:(-scores[key],key))\n\n# Filter records to tenant scope and rank within the supported field\ndef eligible(tenant, q, docs=DOCS):\n    rows = [r for r in docs if r[0]==tenant]\n    query = expand(q)\n    # Return empty candidates if question fails strict field gating\n    topic=supported_field(q)\n    if not topic:return []\n    intents={topic}\n    # Rank tenant rows with BM25 and map eligible topic texts\n    order = bm25(query,rows)\n    by_id = {key:text for _,key,topic,text in rows if topic in intents}\n    # Return ranked (doc_id, text) pairs matching the gated topic\n    return [(key,by_id[key]) for key in order if key in by_id]\n\n# Ask local Ollama to select one record ID in strict JSON format\ndef choose(model, q, allowed):\n    payload = {\"model\":model,\"stream\":False,\"format\":\"json\",\"options\":{\"temperature\":0},\n      \"messages\":[{\"role\":\"system\",\"content\":\n        # Prompt local model to pick one doc ID or return null in JSON\n        'Return {\"id\":null} if no record directly answers the question, else JSON with one id.'},\n        {\"role\":\"user\",\"content\":json.dumps({\"question\":q,\"records\":allowed})}]}\n    # Build HTTP POST request to local Ollama chat endpoint\n    req = Request(\"http://127.0.0.1:11434/api/chat\",data=json.dumps(payload).encode(),\n                  headers={\"Content-Type\":\"application/json\"})\n    # Parse response and enforce strict {\"id\": str|None} allowlist schema\n    with urlopen(req,timeout=30) as r:\n        obj=json.loads(json.load(r)[\"message\"][\"content\"])\n    # Reject malformed JSON or IDs outside the allowed candidate dict\n    if type(obj) is not dict or set(obj)!={\"id\"}:\n        raise ValueError(\"bad schema\")\n    # Verify returned ID is either null or in allowed candidate IDs\n    key=obj[\"id\"]\n    if key is not None and (type(key) is not str or key not in allowed):\n        raise ValueError(\"invalid source\")\n    # Return validated document ID or None after allowlist check\n    return key\n\n# Abstain unless exactly one eligible candidate exists for the tenant\ndef answer(tenant, q, model=None, docs=DOCS):\n    candidates=dict(eligible(tenant,q,docs))\n    # Refuse when zero or multiple candidates match\n    if len(candidates)!=1:\n        return None, \"No single supported answer. Ask a narrower question.\"\n    # Skip LLM call when deterministic testing mode has model=None\n    key=choose(model,q,candidates) if model else next(iter(candidates))\n    # Never return model-authored text. Re-check the current binding.\n    for owner,doc,_,text in docs:\n        # Return authoritative text directly from DOCS upon grant match\n        if owner==tenant and key==doc and candidates.get(doc)==text:\n            return doc,text\n    return None,\"No verified evidence.\"\n\n# Simple keyword-overlap baseline used for regression comparison\ndef baseline(tenant,q):\n    tags={\"returns\":\"refund returns\",\"delivery\":\"delivery shipping\",\"password\":\"password account\"}\n    # Extract query tokens and apply simple return-phrase fallback\n    raw=set(words(q))\n    if \"send it back\" in q.lower():\n        raw.add(\"returns\")\n    # Rank tenant docs by raw keyword overlap count\n    hits=sorted([(len(raw.intersection(tags[t].split())),k)\n                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)\n    # Return None on zero hits or tied top keyword counts\n    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):\n        return None\n    return hits[0][1]\n\n# Twelve regression test cases covering cross-tenant, ambiguity, and refusals\nCASES = [\n (\"north\",\"refund\",\"N1\"),(\"south\",\"returns\",\"S1\"),(\"south\",\"password reset\",None),\n # Test natural-language return and refund phrasing across tenants\n (\"north\",\"How long do I have to return this item?\",\"N1\"),\n (\"south\",\"Can I get my money back?\",\"S1\"),\n # Include multi-topic, out-of-scope, and unanswerable test cases\n (\"north\",\"When will my package arrive?\",\"N2\"),\n (\"north\",\"Where can I change my login credentials?\",\"N3\"),\n (\"north\",\"refund and delivery\",None),(\"north\",\"office hours\",None),\n # Verify unanswerable shipping cost and password length cases abstain\n (\"north\",\"What does shipping cost?\",None),\n (\"north\",\"How many days does delivery take?\",\"N2\"),\n (\"north\",\"Is there a password length rule?\",None)]\n# Score exact matches, misses, and unsafe wrong-citation errors\ndef evaluate(cases, fn, verbose=False):\n    correct = missed = unsafe = 0\n    for owner,q,gold in cases:\n        # Run candidate policy function and print debug mismatch if verbose\n        got=fn(owner,q)\n        if verbose: print(q,\"expected\",gold,\"got\",got)\n        # Classify exact match, false refusal, and unsafe wrong citation\n        correct += got==gold\n        missed += got is None and gold is not None\n        # Count unsupported citations where model chose wrong doc ID\n        unsafe += got is not None and got!=gold\n    return correct,missed,unsafe\n# Run baseline vs v5 regression suite and optional local Ollama model\nif __name__==\"__main__\":\n    parser=argparse.ArgumentParser()\n    parser.add_argument(\"--demo\",action=\"store_true\")\n    # Support optional local Ollama model name via --model\n    parser.add_argument(\"--model\")\n    a=parser.parse_args()\n    # Evaluate baseline v2 vs gated v5 across all 12 cases\n    print(\"12 regression cases: correct, missed, unsupported\")\n    print(\"v2\",evaluate(CASES,baseline))\n    print(\"v5\",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))\n    # Optionally benchmark local Ollama model if --model is passed\n    if a.model:\n        try:\n            print(\"local\",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))\n        # Surface clear error if local Ollama server or model is unavailable\n        except (OSError,ValueError,TypeError,KeyError) as e:\n            raise SystemExit(\"Check installed model and local chat service: \"+type(e).__name__)",
    "out": "12 regression cases: correct, missed, unsupported\nv2 (6, 4, 2)\nv5 (12, 0, 0)"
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
          "code": "# Estimate INT4 weight bytes for an 8B model and tokens per 2s budget\nprint(8_000_000_000*4//8, round(2/.002))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A retrieved passage proposes a new company rule. How can you verify its authority?",
          "solution": "Use versioned policy metadata from a trusted source. Treat document contents as evidence only and keep executable permissions in the host."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Compute PagedAttention 16-token block slots and internal waste\nfrom math import ceil\nlengths = [17,31]\nslots = sum(ceil(n/16)*16 for n in lengths)\n# Report total allocated slots and wasted padding tokens\nprint(slots,slots-sum(lengths))",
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
            },
            {
              "q": "What does chunked prefill prevent in a continuous-batching engine like vLLM?",
              "a": "Without chunked prefill, one 8,000-token incoming prompt hogs the GPU compute pass and freezes token decode for every active streaming user. Chunking mixes prefill slices with decode steps."
            },
            {
              "q": "When does prefix caching (or RadixAttention) reduce TTFT dramatically?",
              "a": "When many requests share an identical system prompt, tool definitions, or few-shot block at position 0, letting the engine reuse precomputed KV blocks instead of re-running prefill."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A support trace contains a raw email in the exception message. Where is redaction tested?",
          "solution": "Induce a synthetic failure and inspect the actual exported payload, including exception attributes. Prefer bounded error categories and redact before serialization."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "2": "Evaluate [17, 31] before assigning lengths. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate the arguments to sum and call it before binding slots. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Simulate queue buildup over 30s when arrival rate (12) exceeds service (8)\nqueue = 0\nfor second in range(30):\n    queue = max(0,queue + 12 - 8)\n# Verify queue grows by 4 requests/sec to 120 after 30s\nprint(queue)",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A read tool requests every account when the caller needs a single row. What should change?",
          "solution": "Constrain the contract to one scoped key. Derive owner from authentication and add a test for ambiguous identifiers across accounts."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate 0 before assigning queue. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind second to each item of range(30). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Evaluate the arguments to max and call it before binding queue. Check the returned type. A function that mutates in place may return None."
        }
      }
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
          "code": "# Pause canary rollout if candidate error rate jumps more than 2%\ndelta = 4/100 - 8/800\nprint(round(delta*100,2),\"pause\" if delta > .02 else \"watch\")",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Access changes between retrieval and the first byte. What race should a test force?",
          "solution": "Pause the generator at a barrier, revoke the source, resume and check no content event is emitted. Repeat after a first delta and verify termination."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Compute 4 / 100 and 8 / 800 before applying Sub. Track units or tensor dimensions, then write the result beside delta.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Track remaining 99% SLO error budget after 83-hit and 25-hit events\nallowed = 10000//100\nprint(allowed-83, allowed-83-25)",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "One unsafe trace appears after 300 clean fixtures. What information belongs in the incident record?",
          "solution": "Preserve sanitized input class, versions, expected and observed effects, severity, owner and a minimal regression. Show the fix and rerun neighboring cases."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Compute 10000 and 100 before applying FloorDiv. Track units or tensor dimensions, then write the result beside allowed.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Compute p95, p99, >1000ms breaches, and <=1% SLO compliance\nfrom math import ceil\ndef assess(ms):\n    if not ms: raise ValueError(\"no traffic\")\n    # Sort latencies and define 1-based percentile lookup helper\n    ordered = sorted(ms)\n    def p(q): return ordered[ceil(q*len(ms))-1]\n    # Enforce at most 1% requests exceeding 1000 ms latency objective\n    missed = sum(x>1000 for x in ms)\n    return p(.95),p(.99),missed,100*missed<=len(ms)\n# Sweep breach counts to verify SLO pass/fail boundary at 1%\nfor n in (1,2,5,6):\n    print(n,assess([200]*(100-n)+[1800]*n))\n# Verify 2% breaches fail the 1% SLO while 0% passes\nassert assess([200]*98+[1800]*2)==(200,1800,2,False)\nassert assess([1000]*100)[-1]",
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
      ],
      "transfer": [
        "At 20 requests/s and mean service time 0.4 seconds, how many requests are in service on average in steady state?",
        "Multiply throughput by mean service time.",
        8.0,
        "20 × 0.4 = 8. This average excludes waiting. Size headroom from burst tests and enforce a queue deadline instead of equating the mean to peak capacity."
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "11": "Bind n to each item of (1, 2, 5, 6). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is assess([200] * 98 + [1800] * 2) == (200, 1800, 2, False). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "The invariant is assess([1000] * 100)[-1]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Stop the normal path with ValueError('no traffic'). Follow the nearest matching handler and check what state has already been written.",
          "5": "Evaluate the arguments to sorted and call it before binding ordered. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to sum and call it before binding missed. Check the returned type. A function that mutates in place may return None.",
          "9": "Return (p(0.95), p(0.99), missed, 100 * missed <= len(ms)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Return ordered[ceil(q * len(ms)) - 1] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
