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
      "mins": 26,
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
          "code": "\"\"\"Memory arithmetic first. Add --run for an optional local PyTorch experiment.\"\"\"\nimport sys\ndef bytes_needed(weights,bits,layers,kv_heads,width,context,users):\n    raw=(weights*bits+7)//8\n    kv=2*layers*kv_heads*width*2*context*users\n    return round(raw/2**30,2),round(kv/2**30,2)\nif __name__==\"__main__\":\n    for n in [1,4,16]:print(n,bytes_needed(8_000_000_000,4,32,8,128,4096,n))\n    if \"--run\" in sys.argv:\n        import torch,time\n        device=\"cuda\" if torch.cuda.is_available() else \"cpu\"\n        torch.manual_seed(7)\n        x=torch.randn(512,512,device=device)\n        scale=x.abs().max()/127\n        codes=(x/scale).round().clamp(-127,127).to(torch.int8)\n        y=codes.float()*scale\n        print(\"device\",device,\"max weight error\",(x-y).abs().max().item())\n        for m in (x,y):\n            for _ in range(3):m@m\n            if device==\"cuda\":torch.cuda.synchronize()\n            start=time.perf_counter()\n            for _ in range(20):m@m\n            if device==\"cuda\":torch.cuda.synchronize()\n            print(\"float matmul ms\",1000*(time.perf_counter()-start)/20)",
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
      ]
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
          "code": "from collections import Counter\nfrom math import ceil\ndef stats(ms):\n    if not ms:raise ValueError(\"missing requests\")\n    safe=sorted(t if t is not None else float(\"inf\") for t in ms)\n    return {\"n\":len(ms),\"p95\":safe[ceil(.95*len(ms))-1],\n            \"breaches\":sum(t>1000 for t in safe)}\ndef tv(left,right):\n    a,b=Counter(left),Counter(right)\n    if not a or not b:raise ValueError(\"empty slice\")\n    return .5*sum(abs(a[k]/len(left)-b[k]/len(right)) for k in a.keys()|b.keys())\nif __name__==\"__main__\":\n    print(stats([110]*96+[1300]*3+[None]))\n    print(\"traffic mix shift\",round(tv([\"en\"]*8+[\"hi\"]*2,[\"en\"]*5+[\"hi\"]*5),3))",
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
      ]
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
          "code": "\"\"\"Predeclared offline promotion criteria.\"\"\"\nfrom .shift import stats\ndef decide(reference,candidate,violations):\n    if violations:return \"stop: policy\"\n    base,new=stats(reference),stats(candidate)\n    if min(base[\"n\"],new[\"n\"])<100:return \"collect more\"\n    if new[\"breaches\"]*100>new[\"n\"]:return \"stop: SLO\"\n    if new[\"p95\"]>base[\"p95\"]*1.1:return \"stop: tail\"\n    return \"review quality\"\nif __name__==\"__main__\":\n    control=[100]*100\n    for candidate in [[110]*100,[130]*100,[100]*98+[None]*2]:\n        print(decide(control,candidate,0))",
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
      ]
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
          "code": "from math import ceil\ndef provision(rps, rate, target):\n    if rps < 0 or rate <= 0 or not 0 < target <= 1: raise ValueError\n    return max(1,ceil(rps/(rate*target))) + 1\nn = provision(48,10,0.7)\nprint(n, 'including one spare')\nassert (n-1)*10*0.7 >= 48",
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
      ]
    }
  ]
});
