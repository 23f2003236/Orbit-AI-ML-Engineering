registerChapter({
  "id": "delivery",
  "level": "L8",
  "name": "Capacity, drift and release decisions",
  "icon": "",
  "desc": "Estimate memory before buying compute. Measure the difference between the estimate and a running service, then design a release that can be reversed.",
  "intro": [
    "Estimate memory before buying compute. Measure the difference between the estimate and a running service, then design a release that can be reversed.",
    "Prepare a canary report with a capacity assumption, a breach threshold and a named rollback owner.",
    "Practice · Prepare a canary report with a capacity assumption, a breach threshold and a named rollback owner.",
    "serving:0",
    "serving:3"
  ],
  "lessons": [
    {
      "title": "Budget device memory and test quantization",
      "definition": "Quantization represents a value with fewer bits and a scale. An inference server also needs temporary tensors and stored keys and values for previous tokens.",
      "mins": 31,
      "tags": [
        "Capacity, drift and release decisions",
        "Budget device memory and test quantization"
      ],
      "blocks": [
        {
          "p": "A billion weights at four bits need about half a billion bytes before scales. A typical decoder with 32 layers, eight key-value heads, head width 128 and two bytes per element needs 2 × 32 × 8 × 128 × 2 bytes per token. Four simultaneous 4096-token requests can consume two GiB of KV memory even when weights are shared."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Weights"
            ],
            [
              "Stage 2",
              "KV cache"
            ],
            [
              "Stage 3",
              "Reserve overhead"
            ],
            [
              "Stage 4",
              "Benchmark"
            ]
          ]
        },
        {
          "field": "gpu",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.gpu"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Run the arithmetic first. Inspect the optional tensor experiment with --run. A round trip from float to integer and back introduces representation error. A float multiply after reconstruction measures float compute. Benchmark the actual serving kernel separately with equal context lengths and concurrency, warm-up and synchronization."
        },
        {
          "code": "\"\"\"Memory arithmetic first. Add --run for an optional local PyTorch experiment.\"\"\"\n# Compute weight and FP16 KV-cache GiB before running GPU experiments\nimport sys\ndef bytes_needed(weights,bits,layers,kv_heads,width,context,users):\n    raw=(weights*bits+7)//8\n    # Compute FP16 KV-cache bytes across layers, heads, context, and users\n    kv=2*layers*kv_heads*width*2*context*users\n    return round(raw/2**30,2),round(kv/2**30,2)\n# Sweep concurrent user counts to observe KV-cache memory scaling\nif __name__==\"__main__\":\n    for n in [1,4,16]:print(n,bytes_needed(8_000_000_000,4,32,8,128,4096,n))\n    if \"--run\" in sys.argv:\n        # Quantize a 512x512 tensor to symmetric int8 and measure error\n        import torch,time\n        device=\"cuda\" if torch.cuda.is_available() else \"cpu\"\n        # Create random 512x512 matrix and compute symmetric int8 scale\n        torch.manual_seed(7)\n        x=torch.randn(512,512,device=device)\n        # Compute symmetric int8 scale factor and clamp quantized codes\n        scale=x.abs().max()/127\n        codes=(x/scale).round().clamp(-127,127).to(torch.int8)\n        # Dequantize int8 codes and print max reconstruction error\n        y=codes.float()*scale\n        print(\"device\",device,\"max weight error\",(x-y).abs().max().item())\n        # Warm up and benchmark FP32 matmul latency for original vs dequantized\n        for m in (x,y):\n            for _ in range(3):m@m\n            if device==\"cuda\":torch.cuda.synchronize()\n            # Time 20 matmul iterations with GPU synchronization if on CUDA\n            start=time.perf_counter()\n            for _ in range(20):m@m\n            # Synchronize GPU before reporting average matmul milliseconds\n            if device==\"cuda\":torch.cuda.synchronize()\n            print(\"float matmul ms\",1000*(time.perf_counter()-start)/20)",
          "lang": "python",
          "label": "orbitdesk/gpu.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Why can four-bit weights still run out of memory?",
          "solution": "A longer context grows the cache and attention workspace. Measure peak allocated and reserved memory at the target concurrency. Reduce admitted tokens or sequence count before changing model quality."
        },
        {
          "bridge": "serving:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://developer.hashicorp.com/terraform/language/values/outputs"
          ]
        },
        {
          "h": "Measure prefill and decoding independently"
        },
        {
          "p": "Run a local OpenAI-compatible vLLM service with one fixed model revision. Compare short prompts of 128 tokens and long prompts of 2048 with 64 generated tokens. For each length warm up, then sweep concurrency 1, 4 and 16. Record the actual prompt and output token counts reported by the runtime. Run cold and warm prefix trials separately."
        },
        {
          "p": "Timestamp submission, the first nonempty content delta and completion with a monotonic clock. For a request finishing at 2.2 s with first content at 0.4 s and 61 generated tokens, the mean time per subsequent token is 1.8/60 = 30 ms. Streaming chunks can contain several tokens. Do not count chunks as tokens."
        },
        {
          "p": "Repeat with a compatible quantized checkpoint. Hold hardware, workload, sampling and tokenizer fixed. Record model bytes, peak memory, failures, p95 first-token time and pass rate on the same evaluation IDs. A smaller checkpoint may use a slower kernel. Include allocator headroom and the KV cache."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "The system completes 12 requests of 64 tokens each in a shared 8-second window. One request has only one output token in another run. What can you report?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Aggregate throughput in the first run is 768/8 = 96 output tokens per second. The second request has no inter-token interval. Report its first-token time and leave time per subsequent token undefined."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Why can four-bit weights still run out of memory?",
              "a": "A longer context grows the cache and attention workspace. Measure peak allocated and reserved memory at the target concurrency. Reduce admitted tokens or sequence count before changing model quality."
            }
          ]
        }
      ],
      "check": [
        "Which quantity doubles with twice as many cached tokens at fixed precision?",
        "KV bytes",
        "Shared weight bytes",
        "A longer context grows the cache and attention workspace. Measure peak allocated and reserved memory at the target concurrency. Reduce admitted tokens or sequence count before changing model quality. Run the arithmetic first.",
        1
      ],
      "quiz": [
        "Budget device memory and test quantization",
        [
          "A canary sends a controlled fraction of real traffic to a candidate. A shadow copies requests without exposing its answer or allowing writes. Rollback routes traffic back to a known working version.",
          "Headroom leaves capacity unused in steady state. An extra replica can cover a single worker loss.",
          "Quantization represents a value with fewer bits and a scale. An inference server also needs temporary tensors and stored keys and values for previous tokens."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "9": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "4": "Compute weights * bits + 7 and 8 before applying FloorDiv. Track units or tensor dimensions, then write the result beside raw.",
          "6": "Compute 2 * layers * kv_heads * width * 2 * context and users before applying Mult. Track units or tensor dimensions, then write the result beside kv.",
          "7": "Return (round(raw / 2 ** 30, 2), round(kv / 2 ** 30, 2)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Enter this branch only if '--run' in sys.argv is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Evaluate 'cuda' if torch.cuda.is_available() else 'cpu' before assigning device. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute x.abs().max() and 127 before applying Div. Track units or tensor dimensions, then write the result beside scale.",
          "20": "Evaluate the arguments to (x / scale).round().clamp(-127, 127).to and call it before binding codes. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute codes.float() and scale before applying Mult. Track units or tensor dimensions, then write the result beside y.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Bind m to each item of (x, y). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "26": "Bind _ to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "27": "Call torch.cuda.synchronize and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Evaluate the arguments to time.perf_counter and call it before binding start. Check the returned type. A function that mutates in place may return None.",
          "30": "Bind _ to each item of range(20). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "32": "Call torch.cuda.synchronize and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Detect distribution shift and service breaches",
      "definition": "Total variation distance is half the sum of absolute differences in category proportions. It ranges from zero for identical distributions to one for disjoint support.",
      "mins": 26,
      "tags": [
        "Capacity, drift and release decisions",
        "Detect distribution shift and service breaches"
      ],
      "blocks": [
        {
          "p": "Suppose English traffic drops from 80 percent to 50 percent and Hindi rises from 20 to 50. Adding both absolute differences counts the same moved mass twice. Divide by two to get 0.30. This shows a changed mix. It says nothing by itself about whether the Hindi answers got worse."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Count"
            ],
            [
              "Stage 2",
              "Normalize"
            ],
            [
              "Stage 3",
              "Compare"
            ],
            [
              "Stage 4",
              "Segment"
            ],
            [
              "Stage 5",
              "Diagnose"
            ]
          ]
        },
        {
          "field": "shift",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.shift"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The latency fixture has 96 fast requests, three slow ones and one timeout. A good p95 coexists with four deadline breaches. Preserve the timeout in the denominator. Compare conditional quality by language and then reweight each release using a single fixed traffic distribution."
        },
        {
          "code": "# Compute p95 latency and SLO breaches, treating None timeouts as infinity\nfrom collections import Counter\nfrom math import ceil\n# Reject empty request lists before computing percentiles\ndef stats(ms):\n    if not ms:raise ValueError(\"missing requests\")\n    # Replace None timeouts with inf so they rank in tail and breaches\n    safe=sorted(t if t is not None else float(\"inf\") for t in ms)\n    return {\"n\":len(ms),\"p95\":safe[ceil(.95*len(ms))-1],\n            \"breaches\":sum(t>1000 for t in safe)}\n# Compute total variation distance between two categorical traffic slices\ndef tv(left,right):\n    a,b=Counter(left),Counter(right)\n    if not a or not b:raise ValueError(\"empty slice\")\n    # Sum half the L1 probability difference across union of keys\n    return .5*sum(abs(a[k]/len(left)-b[k]/len(right)) for k in a.keys()|b.keys())\n# Inspect latency tail with timeouts and language-mix drift\nif __name__==\"__main__\":\n    print(stats([110]*96+[1300]*3+[None]))\n    print(\"traffic mix shift\",round(tv([\"en\"]*8+[\"hi\"]*2,[\"en\"]*5+[\"hi\"]*5),3))",
          "lang": "python",
          "label": "orbitdesk/shift.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "What if every language has unchanged quality but overall accuracy falls?",
          "solution": "Check mixture weights. Publish per-language results and a fixed-mix estimate next to observed traffic. Add fresh labels for the growing segment before choosing an intervention."
        },
        {
          "bridge": "serving:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://developer.hashicorp.com/terraform/language/values/outputs"
          ]
        },
        {
          "iq": [
            {
              "q": "What if every language has unchanged quality but overall accuracy falls?",
              "a": "Check mixture weights. Publish per-language results and a fixed-mix estimate next to observed traffic. Add fresh labels for the growing segment before choosing an intervention."
            }
          ]
        }
      ],
      "check": [
        "Which observation alone proves a model quality regression?",
        "Neither mix shift nor p95",
        "A 0.30 mix shift",
        "Check mixture weights. Publish per-language results and a fixed-mix estimate next to observed traffic. Add fresh labels for the growing segment before choosing an intervention. The latency fixture has 96 fast requests, three slow ones and one timeout.",
        1
      ],
      "quiz": [
        "Detect distribution shift and service breaches",
        [
          "A canary sends a controlled fraction of real traffic to a candidate. A shadow copies requests without exposing its answer or allowing writes. Rollback routes traffic back to a known working version.",
          "Headroom leaves capacity unused in steady state. An extra replica can cover a single worker loss.",
          "Total variation distance is half the sum of absolute differences in category proportions. It ranges from zero for identical distributions to one for disjoint support."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "17": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "5": "Stop the normal path with ValueError('missing requests'). Follow the nearest matching handler and check what state has already been written.",
          "7": "Evaluate the arguments to sorted and call it before binding safe. Check the returned type. A function that mutates in place may return None.",
          "8": "Return {'n': len(ms), 'p95': safe[ceil(0.95 * len(ms)) - 1], 'breaches… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Evaluate (Counter(left), Counter(right)) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Stop the normal path with ValueError('empty slice'). Follow the nearest matching handler and check what state has already been written.",
          "15": "Return 0.5 * sum((abs(a[k] / len(left) - b[k] / len(right)) for k in a… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Plan a reversible cloud deployment",
      "definition": "A canary sends a controlled fraction of real traffic to a candidate. A shadow copies requests without exposing its answer or allowing writes. Rollback routes traffic back to a known working version.",
      "mins": 38,
      "tags": [
        "Capacity, drift and release decisions",
        "Plan a reversible cloud deployment"
      ],
      "blocks": [
        {
          "p": "Build an immutable image, put its digest and configuration revision in the release record and run a smoke request against staging. Use an internal network for data stores. Assign the runtime only the read permissions it needs. A load balancer should forward traffic after readiness succeeds. Keep schema changes compatible with both versions until the rollback window closes."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Pin image"
            ],
            [
              "Stage 2",
              "Stage"
            ],
            [
              "Stage 3",
              "Shadow"
            ],
            [
              "Stage 4",
              "Canary"
            ],
            [
              "Stage 5",
              "Promote or revert"
            ]
          ]
        },
        {
          "field": "rollout",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.rollout"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Read the decision order in rollout. Check access failures before latency. Compare the canary with a simultaneous control. The kit also contains infra/main.tf. Run terraform init -backend=false and terraform plan inside infra. At 48 requests per second, 10 per worker and a 70 percent target, round 48 divided by 7 up to seven workers. This plan computes capacity locally without provisioning a cloud resource."
        },
        {
          "code": "\"\"\"Predeclared offline promotion criteria.\"\"\"\n# Enforce predeclared policy, sample size, SLO, and p95 gates\nfrom .shift import stats\ndef decide(reference,candidate,violations):\n    if violations:return \"stop: policy\"\n    # Compute reference/candidate stats and require >=100 samples\n    base,new=stats(reference),stats(candidate)\n    if min(base[\"n\"],new[\"n\"])<100:return \"collect more\"\n    # Reject candidate if >1% requests breach or p95 regresses >10%\n    if new[\"breaches\"]*100>new[\"n\"]:return \"stop: SLO\"\n    if new[\"p95\"]>base[\"p95\"]*1.1:return \"stop: tail\"\n    return \"review quality\"\n# Evaluate passing, tail-slow, and timeout candidates against control\nif __name__==\"__main__\":\n    control=[100]*100\n    # Test passing, tail-slow, and timeout candidates against control\n    for candidate in [[110]*100,[130]*100,[100]*98+[None]*2]:\n        print(decide(control,candidate,0))",
          "lang": "python",
          "label": "orbitdesk/rollout.py"
        },
        {
          "lang": "text",
          "label": "infra/main.tf · local capacity plan",
          "code": "terraform {\n  required_version = \">= 1.6.0\"\n}\nvariable \"rps\" {\n  type = number\n  default = 48\n  validation {\n    condition = var.rps >= 0\n    error_message = \"Traffic cannot be negative.\"\n  }\n}\nvariable \"per_worker\" {\n  type = number\n  default = 10\n  validation {\n    condition = var.per_worker > 0\n    error_message = \"Worker throughput must be positive.\"\n  }\n}\noutput \"replicas_at_70_percent\" {\n  value = max(1, ceil(var.rps / (var.per_worker * 0.7)))\n}"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "What must be versioned along with the image?",
          "solution": "Record the prompt, model, tokenizer, policy, feature flags, index and schema. Route back to the compatible bundle, drain old jobs by version and verify with one known answer and one refusal."
        },
        {
          "bridge": "serving:0",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://developer.hashicorp.com/terraform/language/values/outputs"
          ]
        },
        {
          "h": "Optional private staging infrastructure"
        },
        {
          "p": "The second Terraform folder defines a private S3 release store with a synthetic manifest. A digest changes when the corpus or suite changes. Check the planned region, resource count, permissions and expiry owner. The plan has no inference endpoint. Run the local rehearsal first. The separate AWS exercise can incur charges if applied. Use an approved sandbox only. Read RUNBOOK.md for verification and clean-up."
        },
        {
          "label": "infra/stage/main.tf",
          "code": "# Optional disposable private staging store. Review the plan and costs first.\nterraform {\n  required_version = \">= 1.6.0\"\n  required_providers {\n    aws = {\n      source  = \"hashicorp/aws\"\n      version = \"~> 5.0\"\n    }\n  }\n}\nvariable \"region\" {\n  type = string\n}\nprovider \"aws\" {\n  region = var.region\n}\nresource \"aws_s3_bucket\" \"releases\" {\n  bucket_prefix = \"orbit-staging-\"\n  force_destroy = false\n  tags = { Purpose = \"orbit-synthetic-release-lab\" }\n}\nresource \"aws_s3_bucket_public_access_block\" \"private\" {\n  bucket = aws_s3_bucket.releases.id\n  block_public_acls = true\n  block_public_policy = true\n  ignore_public_acls = true\n  restrict_public_buckets = true\n}\nresource \"aws_s3_object\" \"manifest\" {\n  bucket = aws_s3_bucket.releases.id\n  key    = \"releases/control.json\"\n  content = jsonencode({\n    model = \"excerpt\"\n    corpus = filesha256(\"../../documents/sources.jsonl\")\n    suite = filesha256(\"../../documents/review.jsonl\")\n  })\n  depends_on = [aws_s3_bucket_public_access_block.private]\n}\noutput \"manifest_bucket\" {\n  value = aws_s3_bucket.releases.id\n}",
          "lang": "text"
        },
        {
          "task": "Why is a manifest useful after rollback?",
          "solution": "It identifies the exact corpus and tests that accompanied a release. A matching digest checks file identity. It does not validate the truth of the labels or the quality of the model."
        },
        {
          "iq": [
            {
              "q": "What must be versioned along with the image?",
              "a": "Record the prompt, model, tokenizer, policy, feature flags, index and schema. Route back to the compatible bundle, drain old jobs by version and verify with one known answer and one refusal."
            }
          ]
        }
      ],
      "check": [
        "A candidate is faster but exposes one forbidden record. Decide.",
        "Block promotion and investigate",
        "Promote on the latency win",
        "Record the prompt, model, tokenizer, policy, feature flags, index and schema. Route back to the compatible bundle, drain old jobs by version and verify with one known answer and one refusal. Read the decision order in rollout.",
        1
      ],
      "quiz": [
        "Plan a reversible cloud deployment",
        [
          "Total variation distance is half the sum of absolute differences in category proportions. It ranges from zero for identical distributions to one for disjoint support.",
          "Quantization represents a value with fewer bits and a scale. An inference server also needs temporary tensors and stored keys and values for previous tokens.",
          "A canary sends a controlled fraction of real traffic to a candidate. A shadow copies requests without exposing its answer or allowing writes. Rollback routes traffic back to a known working version."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "13": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "4": "Return 'stop: policy' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Evaluate (stats(reference), stats(candidate)) before assigning (base, new). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Return 'collect more' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Return 'stop: SLO' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Return 'stop: tail' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Return 'review quality' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Compute [100] and 100 before applying Mult. Track units or tensor dimensions, then write the result beside control.",
          "16": "Bind candidate to each item of [[110] * 100, [130] * 100, [100] * 98 + [None] * 2]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Calculate required replicas under failure",
      "definition": "Headroom leaves capacity unused in steady state. An extra replica can cover a single worker loss.",
      "mins": 22,
      "tags": [
        "Capacity, drift and release decisions",
        "Calculate required replicas under failure"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Compare this result to the Terraform output. State what each estimate excludes."
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "delivery"
        },
        {
          "code": "# Size N+1 replicas to sustain target utilization even with 1 spare down\nfrom math import ceil\ndef provision(rps, rate, target):\n    if rps < 0 or rate <= 0 or not 0 < target <= 1: raise ValueError\n    # Add 1 spare replica on top of utilization-adjusted ceiling\n    return max(1,ceil(rps/(rate*target))) + 1\n# Verify remaining N-1 replicas still meet peak RPS capacity\nn = provision(48,10,0.7)\nprint(n, 'including one spare')\nassert (n-1)*10*0.7 >= 48",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "8 including one spare"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Compare this result to the Terraform output. State what each estimate excludes.",
          "solution": "Seven workers handle the steady load, eight allow a single loss. Neither estimate covers correlated failures, cold-start queues or a saturated database. Measure the full system."
        },
        {
          "iq": [
            {
              "q": "Compare this result to the Terraform output. State what each estimate excludes.",
              "a": "Seven workers handle the steady load, eight allow a single loss. Neither estimate covers correlated failures, cold-start queues or a saturated database. Measure the full system."
            }
          ]
        }
      ],
      "check": [
        "How many replicas are needed here with one spare?",
        "Eight",
        "Seven",
        "Seven workers handle the steady load, eight allow a single loss. Neither estimate covers correlated failures, cold-start queues or a saturated database. Measure the full system.",
        1
      ],
      "quiz": [
        "Calculate required replicas under failure",
        [
          "A canary sends a controlled fraction of real traffic to a candidate. A shadow copies requests without exposing its answer or allowing writes. Rollback routes traffic back to a known working version.",
          "Quantization represents a value with fewer bits and a scale. An inference server also needs temporary tensors and stored keys and values for previous tokens.",
          "Headroom leaves capacity unused in steady state. An extra replica can cover a single worker loss."
        ],
        2
      ],
      "transfer": [
        "A service needs 90 requests/s. Each replica sustains 40 at saturation and the target utilization is 75%. How many replicas survive the load if one is down, including the spare?",
        "Divide by usable throughput, round up and add one.",
        4.0,
        "ceil(90 / 30) + 1 = 4. Drain one replica in staging, then check queue age and tail latency. Equal distribution is an assumption."
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "7": "Evaluate the arguments to provision and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "The invariant is (n - 1) * 10 * 0.7 >= 48. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Stop the normal path with ValueError. Follow the nearest matching handler and check what state has already been written.",
          "5": "Return max(1, ceil(rps / (rate * target))) + 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
