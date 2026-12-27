registerChapter({
  "id": "llmoops",
  "icon": "⚡",
  "level": "L7",
  "name": "vLLM, Quantization & LLM Evals",
  "desc": "Master vLLM/SGLang serving internals, FP8/AWQ/GPTQ/GGUF quantization, LLM-as-a-Judge bias, Langfuse/Phoenix tracing, memory and voice AI.",
  "intro": [
    "Self-hosting and evaluating LLMs cleanly requires understanding memory layout (KV cache, PagedAttention, RadixAttention), quantization trade-offs, judge calibration and end-to-end tracing across RAG, agents and voice pipelines.",
    "Calculate whether a 32B model fits a 24 GB vs 80 GB GPU across precisions, then check whether a lenient LLM judge hides unsafe failures.",
    "VRAM budget -> serving engine -> calibrated judge -> GenAI trace -> durable state"
  ],
  "synopsis": "Serve models with vLLM/SGLang, quantize safely, calibrate LLM judges, trace with Langfuse/Phoenix and design memory/voice loops.",
  "lessons": [
    {
      "title": "vLLM, SGLang, TGI & Serving Internals",
      "definition": "Modern LLM serving engines combine continuous batching, block-allocated KV caches (PagedAttention/RadixAttention) and chunked prefill to maximize GPU throughput.",
      "mins": 22,
      "tags": [
        "vLLM",
        "SGLang",
        "TGI",
        "PagedAttention",
        "serving"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why naive HuggingFace model.generate() collapses under traffic"
        },
        {
          "p": "Calling <code>model.generate()</code> inside a web handler either processes one request at a time or pads static batches to the longest sequence — wasting GPU memory and stalling fast requests behind one 2,000-token essay. Dedicated serving engines (<b>vLLM</b>, <b>SGLang</b>, HuggingFace <b>TGI</b>) solve this with <b>continuous (iteration-level) batching</b>, admitting new requests and evicting finished ones after every single decode token step."
        },
        {
          "table": {
            "head": [
              "Engine",
              "Core strength",
              "Key mechanism"
            ],
            "rows": [
              [
                "<b>vLLM</b>",
                "High-throughput OpenAI-compatible serving",
                "PagedAttention (virtualized KV blocks), chunked prefill, LoRA hot-swap"
              ],
              [
                "<b>SGLang</b>",
                "Multi-turn agents, structured JSON & shared prefixes",
                "RadixAttention (radix-tree KV prefix cache across requests) + FSM constrained decoding"
              ],
              [
                "<b>TGI</b>",
                "Turnkey HuggingFace container serving",
                "Continuous batching, FlashAttention, Safetensors & Tensor Parallelism"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Chunked prefill and prefill-decode disaggregation"
        },
        {
          "code": "# Estimate continuous-batching KV block utilization vs contiguous over-allocation\nmax_ctx, actual_used, block_size = 8192, 520, 16\n# Compare worst-case contiguous allocation vs PagedAttention 16-token blocks\nstatic_blocks = max_ctx // block_size\npaged_blocks = (actual_used + block_size - 1) // block_size\nwasted_pct = 100 * (static_blocks - paged_blocks) / static_blocks\n# Print block counts and percentage of KV cache memory saved\nprint(f\"static={static_blocks} blocks | paged={paged_blocks} blocks | saved={wasted_pct:.1f}%\")",
          "lang": "python",
          "label": "memory waste eliminated by PagedAttention block allocation",
          "out": "static=512 blocks | paged=33 blocks | saved=93.6%",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why prefill interferes with decode — and how disaggregation fixes it"
        },
        {
          "p": "<b>Prefill</b> (processing a 4,000-token prompt) is <b>compute-bound</b>; <b>Decode</b> (generating one token per step across active users) is <b>memory-bandwidth-bound</b>. If a massive prompt enters prefill on the same GPU mid-decode, every streaming user sees a sudden latency hitch (inter-token spike). <b>Chunked prefill</b> splits long prompts into small chunks mixed with decode tokens, while <b>prefill-decode disaggregation</b> puts prefill GPUs and decode GPUs in separate pools connected over fast interconnects."
        },
        {
          "iq": [
            {
              "q": "How does PagedAttention solve KV-cache fragmentation in vLLM?",
              "a": "Instead of pre-allocating a contiguous max_seq_len buffer per request (wasting >60–90% of VRAM), PagedAttention splits KV caches into fixed-size non-contiguous blocks mapped by a block table, allocating blocks on demand as tokens generate."
            },
            {
              "q": "What does SGLang's RadixAttention add beyond standard PagedAttention?",
              "a": "RadixAttention stores KV blocks in a radix prefix tree with LRU eviction so multi-turn chats, few-shot prompts, and branching agent trees automatically reuse shared KV prefixes across requests."
            },
            {
              "q": "Why separate prefill and decode GPUs at high scale?",
              "a": "Prefill is compute-bound (sensitive to FLOPs) while decode is memory-bandwidth-bound (sensitive to HBM bandwidth and batch size). Disaggregating them prevents long incoming prompts from stalling active streaming users."
            }
          ]
        },
        {
          "hw": [
            "Compare vLLM throughput (tokens/sec) and p99 inter-token latency with and without --enable-chunked-prefill on mixed short/long prompt traffic."
          ]
        }
      ],
      "check": [
        "Which phase of LLM inference is primarily compute-bound versus memory-bandwidth-bound?",
        "Prefill is compute-bound; decode is memory-bandwidth-bound",
        "Prefill is memory-bandwidth-bound; decode is compute-bound",
        "Prefill multiplies the full prompt matrix at once (compute-bound); decode streams all weights per single token (bandwidth-bound).",
        0
      ],
      "quiz": [
        "vLLM, SGLang, TGI & Serving Internals",
        [
          "Modern LLM serving engines combine continuous batching, block-allocated KV caches (PagedAttention/RadixAttention) and chunked prefill to maximize GPU throughput.",
          "Static padding to max_seq_len saves more VRAM than PagedAttention.",
          "Decode latency improves when long prefill jobs monopolize the same GPU unchunked."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "3": "Compute how many KV blocks static max-context reservation would lock upfront.",
          "4": "Compute exact blocks needed on demand using ceiling division by block_size."
        }
      }
    },
    {
      "title": "Quantization Deep Dive (FP8, AWQ, GPTQ, GGUF)",
      "definition": "Quantization compresses weights (and optionally activations/KV cache) to fewer bits per value to fit larger models in VRAM and speed up bandwidth-bound decode.",
      "mins": 22,
      "tags": [
        "quantization",
        "FP8",
        "AWQ",
        "GPTQ",
        "GGUF"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why 4-bit weights speed up decode AND halve VRAM"
        },
        {
          "p": "Remember from Lesson 1: autoregressive decode is <b>memory-bandwidth-bound</b> — generating each token requires reading every weight from GPU HBM into tensor cores. Compressing a 70B model from FP16 (140 GB) to 4-bit (35 GB) cuts weight memory by <b>4x</b> and cuts HBM bytes read per token proportionally, enabling single-node serving and faster per-user token speed."
        },
        {
          "sim": "vramAI"
        },
        {
          "table": {
            "head": [
              "Format",
              "Precision",
              "Best hardware & trait"
            ],
            "rows": [
              [
                "<b>FP8 (W8A8)</b>",
                "8-bit float weights + activations",
                "H100 / Ada GPUs; near-lossless accuracy + fast FP8 tensor cores"
              ],
              [
                "<b>AWQ</b>",
                "4-bit weight-only (activation-aware)",
                "GPU serving (vLLM/SGLang); protects ~1% salient weights based on activation magnitudes"
              ],
              [
                "<b>GPTQ</b>",
                "4-bit weight-only (Hessian rounding)",
                "GPU serving; layer-wise second-order calibration, fast Marlin kernels"
              ],
              [
                "<b>GGUF</b>",
                "2–8 bit mixed block quant",
                "llama.cpp / Ollama; CPU + Apple Silicon + hybrid GPU layer offloading"
              ],
              [
                "<b>NF4 (bitsandbytes)</b>",
                "4-bit NormalFloat",
                "QLoRA training (memory-efficient frozen base + BF16 LoRA adapters)"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Symmetric/affine quantization error in Python"
        },
        {
          "code": "# Define a weight vector containing a high-magnitude 7.90 outlier\nimport numpy as np\n\nw = np.array([-0.82, 0.14, 0.45, 7.90])  # 7.90 is a salient outlier weight!\nscale = np.max(np.abs(w)) / 7.0          # 4-bit signed range [-7, 7]\n# Quantize to signed 4-bit integers, dequantize, and report max error\nq = np.round(w / scale).astype(int)\nw_hat = q * scale\nprint(\"max quantization error:\", round(float(np.max(np.abs(w - w_hat))), 4), \"dequantized:\", w_hat.round(3).tolist())",
          "lang": "python",
          "label": "how one large outlier stretches quantization step size",
          "out": "max quantization error: 0.45 dequantized: [-1.129, 0.0, 0.0, 7.9]",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Calibration sets and evaluating quantized accuracy honestly"
        },
        {
          "p": "Look at the snippet above: one <code>7.90</code> outlier stretched the scale so <code>0.14</code> and <code>0.45</code> both collapsed to <code>0.0</code>! That is why <b>group-wise quantization</b> (e.g. separate scale per 128 weights), <b>AWQ</b> (scaling salient channels before quantization), and <b>FP8 dynamic scaling</b> exist. Never deploy a quantized model on perplexity alone — check structured JSON compliance, tool calling, code/math benchmarks, and domain-specific refusals on your eval suite."
        },
        {
          "iq": [
            {
              "q": "Why can 4-bit quantization cause small weights to collapse to zero, and how do AWQ and group quantization mitigate it?",
              "a": "A few large outlier weights widen the tensor's dynamic range, making step sizes coarse. Group quantization computes separate scales per 64–128 weights, and AWQ rescales salient channels (identified from activation magnitudes) before rounding."
            },
            {
              "q": "When should you pick FP8 over 4-bit AWQ/GPTQ?",
              "a": "On H100/Ada GPUs where FP8 tensor cores accelerate compute-heavy prefill as well as decode with minimal quality loss, provided VRAM fits 1 byte/param + KV cache."
            },
            {
              "q": "Why check tool-calling and structured extraction after quantizing even if WikiText perplexity barely moves?",
              "a": "Perplexity averages over prose tokens, whereas subtle rounding errors on rare JSON syntax or instruction-following heads can spike schema failures and reasoning regressions."
            }
          ]
        },
        {
          "hw": [
            "Compare group_size=128 vs whole-tensor quantization error on a vector containing a 20x outlier."
          ]
        }
      ],
      "check": [
        "Why does 4-bit weight quantization speed up single-stream token decode?",
        "Fewer bytes per weight need to be read from GPU HBM per generated token",
        "It increases the number of transformer layers dynamically",
        "Autoregressive decode is memory-bandwidth-bound, so reading 4x fewer bytes per weight directly accelerates token generation.",
        0
      ],
      "quiz": [
        "Which original weight has the largest error after mapping −0.82, 0.14, 0.45 and 7.9 to −1.129, 0, 0 and 7.9?",
        [
          "0.45",
          "7.9",
          "−0.82"
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 4,
        "guide": {
          "4": "Compute the uniform quantization scale from the maximum magnitude.",
          "6": "Round and clip weights onto the discrete 4-bit integer grid."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "LLM-as-a-Judge & Eval Frameworks (RAGAS, DeepEval)",
      "definition": "LLM-as-a-Judge scores open-ended outputs against explicit rubrics, requiring bias controls and calibration against human adjudications.",
      "mins": 22,
      "tags": [
        "LLM-as-a-Judge",
        "RAGAS",
        "DeepEval",
        "evaluation"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four biases that break uncalibrated LLM judges"
        },
        {
          "p": "When exact string match fails on free-form answers, teams use an LLM judge (or frameworks like <b>RAGAS</b> for faithfulness/context recall and <b>DeepEval</b> for pytest-integrated CI assertions). Left uncalibrated, LLM judges suffer four known biases: (1) <b>Position bias</b> (preferring Answer A over B in pairwise comparisons), (2) <b>Verbosity bias</b> (rating padded 200-word answers higher than crisp 30-word truths), (3) <b>Self-preference bias</b> (GPT favoring GPT outputs), and (4) <b>Lenient approval</b> on imbalanced datasets."
        },
        {
          "sim": "judgeAI"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Position-swap consistency and Cohen's kappa calibration"
        },
        {
          "code": "def cohens_kappa(tp, fp, fn, tn):\n    # Compute observed (po) and chance (pe) agreement for Cohen's kappa\n    total = tp + fp + fn + tn\n    po = (tp + tn) / total\n    pe = ((tp + fp) * (tp + fn) + (fn + tn) * (fp + tn)) / (total ** 2)\n    # Normalize agreement above chance; guard against pe == 1.0\n    return (po - pe) / (1.0 - pe) if pe < 1.0 else None\n\n# Lenient judge: catches 68/70 valid, passes 15/30 bad outputs!\nprint(\"raw acc:\", (68 + 15) / 100, \"kappa:\", round(cohens_kappa(68, 15, 2, 15), 3))\n# Calibrated judge: catches 66/70 valid, blocks 28/30 bad outputs\nprint(\"calibrated acc:\", (66 + 28) / 100, \"kappa:\", round(cohens_kappa(66, 2, 4, 28), 3))",
          "lang": "python",
          "label": "Cohen's kappa exposes lenient judges disguised by high raw accuracy",
          "out": "raw acc: 0.83 kappa: 0.538\ncalibrated acc: 0.94 kappa: 0.86",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Best practices: binary rubrics, pairwise position-swapping and golden calibration"
        },
        {
          "p": "Replace vague 1–5 Likert scales (which drift arbitrarily across prompt edits) with <b>binary/ternary checklists</b> anchored by concrete criteria (e.g. <i>PASS only if every claim appears in context and required disclaimer is present</i>). For pairwise A/B judges, run each pair twice as <code>(A, B)</code> and <code>(B, A)</code> and mark inconsistent flips as ties. Re-calibrate your judge against 50–100 human-adjudicated labels every time you change the judge prompt or model."
        },
        {
          "iq": [
            {
              "q": "How do you detect and eliminate position bias in a pairwise LLM-as-a-Judge?",
              "a": "Evaluate every candidate pair in both orders—(A, B) and (B, A)—and declare a win only when the judge picks the same candidate in both positions; treat order flips as ties."
            },
            {
              "q": "Why replace 1–5 rating scales with binary criteria or pairwise comparisons?",
              "a": "1–5 scores are poorly calibrated (the boundary between 3 and 4 is subjective and unstable), whereas explicit binary pass/fail rubrics produce higher human agreement and clearer failure diagnostics."
            },
            {
              "q": "How do RAGAS and DeepEval fit into a CI/CD evaluation pipeline?",
              "a": "RAGAS decomposes RAG quality into retrieval precision/recall and generation faithfulness; DeepEval wraps LLM metrics and custom G-Eval rubrics into pytest assertions so PRs fail automatically on regression."
            }
          ]
        },
        {
          "hw": [
            "Compute Cohen's kappa between your LLM judge and 30 human-labeled answers containing 15 valid answers and 15 subtle hallucinations."
          ]
        }
      ],
      "check": [
        "How do you neutralize position bias in a pairwise LLM-as-a-Judge evaluation?",
        "Run both (A, B) and (B, A) orders and count only consistent winners",
        "Always place the baseline model in slot A",
        "Swapping candidate order detects position preference so only consistent wins count.",
        0
      ],
      "quiz": [
        "Both reviewers label every example positive. How should chance-corrected agreement be reported?",
        [
          "Undefined because expected agreement is one.",
          "Kappa is always zero.",
          "Kappa is always one."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "3": "Compute observed agreement po across all four confusion cells.",
          "4": "Compute chance agreement pe from marginal judge and human label rates."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Observability & Tracing (Langfuse, Phoenix, OTel)",
      "definition": "GenAI observability captures hierarchical request traces—retrieval spans, model calls, tool executions, tokens and costs—using OpenTelemetry or specialized tools like Langfuse and Arize Phoenix.",
      "mins": 20,
      "tags": [
        "Langfuse",
        "Arize Phoenix",
        "OpenTelemetry",
        "observability"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why standard APM metrics miss AI failures"
        },
        {
          "p": "Standard Prometheus/Grafana dashboards tell you HTTP returned <code>200 OK</code> in 1.2 s — they cannot tell you that retrieval returned 0 relevant docs, the model hallucinated an answer, and 3 retry calls burned 4x cost. AI observability tools (<b>Langfuse</b>, <b>Arize Phoenix</b>, <b>LangSmith</b>) built around <b>OpenTelemetry</b> (<code>gen_ai.*</code> semantic conventions) record a full trace tree per request: <code>request → rewrite → retrieve → rerank → llm_call → tool → guard</code>."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Hierarchical span attributes and trace-to-dataset feedback"
        },
        {
          "code": "def make_span(name: str, parent_id: str | None, attrs: dict):\n    # Standard OpenTelemetry GenAI semantic attributes (redacted, bounded)\n    safe = {k: v for k, v in attrs.items() if k not in {\"raw_pii\", \"api_key\"}}\n    return {\"span\": name, \"parent\": parent_id, \"attrs\": safe}\n\n# Emit root, retrieval, and GenAI LLM spans with version attributes\nroot = make_span(\"rag.answer\", None, {\"gen_ai.system\": \"openai\", \"prompt_ver\": \"p-12\"})\nret = make_span(\"retrieval\", \"rag.answer\", {\"top_k\": 5, \"index_rev\": \"idx-8\", \"hits\": 3})\nllm = make_span(\"gen_ai.chat\", \"rag.answer\", {\"gen_ai.usage.input_tokens\": 940, \"cached_tokens\": 600})\n# Inspect emitted OpenTelemetry span payloads\nprint(root)\nprint(ret)\nprint(llm)",
          "lang": "python",
          "label": "OpenTelemetry GenAI span structure with version tags",
          "out": "{'span': 'rag.answer', 'parent': None, 'attrs': {'gen_ai.system': 'openai', 'prompt_ver': 'p-12'}}\n{'span': 'retrieval', 'parent': 'rag.answer', 'attrs': {'top_k': 5, 'index_rev': 'idx-8', 'hits': 3}}\n{'span': 'gen_ai.chat', 'parent': 'rag.answer', 'attrs': {'gen_ai.usage.input_tokens': 940, 'cached_tokens': 600}}",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Turning production failures into regression datasets"
        },
        {
          "p": "The real payoff of Langfuse or Arize Phoenix is the <b>trace-to-eval flywheel</b>: whenever users thumbs-down a response or a guardrail flags a refusal/error, tag that trace, redact PII, inspect which span failed (retrieval vs prompt packing vs model), and export the trace directly into your golden eval dataset so the same bug never ships twice."
        },
        {
          "iq": [
            {
              "q": "Which version identifiers must every AI trace tag so regressions can be localized?",
              "a": "Model ID/snapshot, prompt template version, embedding model + index/corpus revision, and retriever/reranker configuration—otherwise a silent quality drop cannot be attributed."
            },
            {
              "q": "How do OpenTelemetry spans complement Langfuse or Arize Phoenix?",
              "a": "OpenTelemetry provides vendor-neutral instrumentation and W3C traceparent propagation across microservices, which Langfuse and Phoenix ingest natively via OTLP exporters."
            },
            {
              "q": "Why separate 'cost per request' from 'cost per verified success' on dashboards?",
              "a": "Cheaper or buggy routes can retry 3 times or fail downstream, lowering per-call cost while raising total spend per actually resolved user task."
            }
          ]
        },
        {
          "hw": [
            "Instrument a 3-step RAG function with OpenTelemetry spans capturing index_rev, prompt_ver, input/output tokens, and latency without logging raw secrets."
          ]
        }
      ],
      "check": [
        "Why propagate one trace_id across retrieval, reranking, LLM generation and tool calls?",
        "To correlate latency, cost and failure causes across every step of one user request",
        "To avoid setting any timeouts on upstream LLM APIs",
        "End-to-end trace IDs tie slow or broken steps directly to the user outcome and exact component versions.",
        0
      ],
      "quiz": [
        "Observability & Tracing (Langfuse, Phoenix, OTel)",
        [
          "GenAI observability captures hierarchical request traces—retrieval spans, model calls, tool executions, tokens and costs—using OpenTelemetry or specialized tools like Langfuse and Arize Phoenix.",
          "HTTP 200 status codes prove a RAG response was factually grounded.",
          "Trace spans should always log raw user passwords and API keys for debugging."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Strip sensitive keys like raw_pii or api_key before exporting span attributes.",
          "10": "Record token usage and cached token counts on the LLM generation span."
        }
      }
    },
    {
      "title": "Agent Memory, Durable Workflows & Voice WebRTC",
      "definition": "Production agents separate working, episodic and semantic memory; durable engines checkpoint multi-step state; voice pipelines budget VAD, ASR, LLM and TTS latency.",
      "mins": 22,
      "tags": [
        "memory",
        "Temporal",
        "Kafka",
        "WebRTC",
        "voice"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Three types of agent memory — and context compaction"
        },
        {
          "p": "Treating the entire 50-turn chat history as 'memory' blows context budgets and triggers context rot. Separate <b>Working memory</b> (active turn state + recent messages, compacted via structured summaries), <b>Episodic memory</b> (past task outcomes retrieved by similarity), and <b>Semantic memory</b> (verified user/tenant facts stored in a scoped DB — never blindly trusting unverified claims extracted from untrusted emails as facts!)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Durable execution vs plain loops, and WebRTC voice latency budgets"
        },
        {
          "code": "# Voice AI end-to-end turn budget (target <= 800 ms user-perceived pause)\nstages_ms = {\n    \"vad_endpointing\": 180,   # detect user stopped speaking\n    \"streaming_asr\":   140,   # finalize last transcript tokens\n    # Include model time-to-first-token and streaming TTS synthesis\n    \"llm_ttft\":        260,   # first sentence-ready tokens\n    \"streaming_tts\":   150,   # first audio frame synthesized\n}\n# Sum voice pipeline stages and verify compliance with <=800 ms target\ntotal_turn_pause = sum(stages_ms.values())\nprint(\"voice response delay ms:\", total_turn_pause, \"under 800ms target:\", total_turn_pause <= 800)",
          "lang": "python",
          "label": "realtime voice agent latency budget (VAD -> ASR -> LLM -> TTS)",
          "out": "voice response delay ms: 730 under 800ms target: True",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Temporal / Postgres checkpointers and WebRTC barge-in"
        },
        {
          "p": "For long-running agents (waiting hours for human approval or orchestrating 10 external APIs), an in-memory <code>while</code> loop loses state on deploy or crash. Durable engines like <b>Temporal</b>, <b>LangGraph PostgresSaver</b>, or <b>Kafka/Celery</b> event outboxes persist every step result so crashed workers replay deterministically without repeating completed side effects. For realtime <b>Voice AI</b>, use <b>WebRTC</b> (UDP, low jitter, built-in echo cancellation & instant barge-in cancellation when the user interrupts mid-sentence) instead of TCP/HTTP request-response."
        },
        {
          "iq": [
            {
              "q": "Why is WebRTC preferred over standard HTTP/REST or buffered WebSockets for realtime conversational voice AI?",
              "a": "WebRTC runs over UDP/SRTP with sub-100ms media transport, built-in echo cancellation, packet-loss concealment, and instant client-to-server barge-in signals to abort LLM/TTS streams when the user interrupts."
            },
            {
              "q": "What is memory poisoning in an agentic assistant, and how do you defend against it?",
              "a": "Untrusted text (e.g. an injected prompt inside a retrieved email) tricks the agent into writing false rules into persistent user memory. Scope memory writes behind validation, track provenance, and never let untrusted documents overwrite policy."
            },
            {
              "q": "Why use Temporal or a persistent checkpointer for human-in-the-loop agent workflows?",
              "a": "Human approvals can take minutes or days; durable checkpoints let the process sleep without holding memory or threads and resume cleanly across server restarts with idempotent step replay."
            }
          ]
        },
        {
          "hw": [
            "Design a voice pipeline state machine handling user barge-in: specify which upstream tasks (LLM stream, TTS stream, audio playback buffer) must cancel within 100 ms."
          ]
        }
      ],
      "check": [
        "Why do realtime voice agents use streaming ASR, streaming LLM output, and streaming TTS sentence-by-sentence?",
        "So audio playback starts after the first clause instead of waiting for full LLM completion",
        "Because WebRTC forbids sending JSON metadata",
        "Pipelining streaming stages overlaps ASR, LLM generation, and TTS synthesis to keep turn pauses under ~800 ms.",
        0
      ],
      "quiz": [
        "Agent Memory, Durable Workflows & Voice WebRTC",
        [
          "Production agents separate working, episodic and semantic memory; durable engines checkpoint multi-step state; voice pipelines budget VAD, ASR, LLM and TTS latency.",
          "Appending raw infinite chat history forever prevents context rot.",
          "In-memory Python while loops automatically survive container restarts."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "2": "Sum streaming stage budgets rather than full-utterance completion times.",
          "10": "Verify the end-to-end pause stays under the conversational 800 ms threshold."
        }
      }
    },
    {
      "title": "Lab · VRAM Budget, Judge Calibration & Release Gate",
      "definition": "Combine quantization VRAM sizing, judge Cohen's kappa verification and slice-based release gating into one automated check.",
      "mins": 24,
      "tags": [
        "vLLM",
        "quantization",
        "LLM-as-a-Judge",
        "lab"
      ],
      "blocks": [
        {
          "p": "Before promoting a quantized self-hosted model or an automated LLM judge in CI, run deterministic resource and calibration checks: verify model + KV memory fits target VRAM, verify judge agreement exceeds chance-adjusted thresholds, and enforce slice-level gates."
        },
        {
          "flow": [
            [
              "Size VRAM",
              "Weights + KV + buffer"
            ],
            [
              "Calibrate",
              "Judge Cohen kappa"
            ],
            [
              "Slice eval",
              "Critical slice floor"
            ],
            [
              "Gate",
              "Ship or hold"
            ]
          ]
        },
        {
          "setup": "llmoops"
        },
        {
          "code": "# Gate model release on VRAM fit, judge kappa, and slice accuracy\ndef release_gate(params_b: float, bits: int, kv_gb: float, vram_gb: float, kappa: float, slice_acc: float):\n    weights_gb = params_b * (bits / 8.0)\n    total_vram = weights_gb + kv_gb + 2.0  # +2 GB runtime/activation buffer\n    # Require hardware fit, >=0.75 judge kappa, and >=0.90 slice accuracy\n    fits = total_vram <= vram_gb\n    judge_ok = kappa >= 0.75\n    quality_ok = slice_acc >= 0.90\n    # Emit VRAM total, fit flag, and combined release decision\n    return {\"total_vram_gb\": round(total_vram, 1), \"fits\": fits, \"ship\": fits and judge_ok and quality_ok}\n\n# Compare FP16 OOM failure against AWQ4 passing on a 24 GB GPU\nprint(\"FP16 on 24GB:\", release_gate(32, 16, 6.0, 24.0, 0.84, 0.95))\nprint(\"AWQ4 on 24GB:\", release_gate(32, 4, 6.0, 24.0, 0.84, 0.95))",
          "lang": "python",
          "label": "Reference lab · VRAM fit + calibrated judge + slice gate",
          "out": "FP16 on 24GB: {'total_vram_gb': 72.0, 'fits': False, 'ship': False}\nAWQ4 on 24GB: {'total_vram_gb': 24.0, 'fits': True, 'ship': True}",
          "verify": "run"
        },
        {
          "task": "If AWQ4 fits 24 GB VRAM and judge kappa is 0.84, what else must hold before shipping?",
          "solution": "Run the actual quantized weights against your golden schema/refusal/critical-slice tests because compression can degrade structured outputs even when memory fits."
        },
        {
          "iq": [
            {
              "q": "Why include a runtime activation and CUDA-graph buffer (e.g. 2 GB+) on top of weights + KV cache when sizing GPUs?",
              "a": "PyTorch/vLLM reserve workspace memory for CUDA context, FlashAttention buffers, and CUDA graphs; filling 100% of VRAM with weights + KV triggers OOM under load."
            }
          ]
        }
      ],
      "check": [
        "Approximately how many gigabytes do 32B parameters occupy in 4-bit (0.5 bytes/param) before KV cache and buffers?",
        "16 GB",
        "64 GB",
        "32 billion * 0.5 bytes = 16 GB for weights alone (versus 64 GB in FP16).",
        0
      ],
      "quiz": [
        "Lab · VRAM Budget, Judge Calibration & Release Gate",
        [
          "Combine quantization VRAM sizing, judge Cohen's kappa verification and slice-based release gating into one automated check.",
          "Size GPU memory using model weight size alone and ignore KV cache.",
          "Ship a release whenever raw judge agreement exceeds 80% regardless of false approvals."
        ],
        0
      ],
      "transfer": [
        "A 14B model is loaded in FP8 (1 byte per parameter) with 5 GB of KV cache and 3 GB of runtime overhead. How many GB of VRAM are needed in total?",
        "Compute 14 * 1 + 5 + 3.",
        22,
        "14 GB weights + 5 GB KV cache + 3 GB overhead = 22 GB total VRAM."
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "2": "Convert parameter count and bit-width into weight footprint in gigabytes.",
          "3": "Add KV cache and runtime overhead before comparing against GPU VRAM.",
          "9": "Require hardware fit, calibrated judge, and critical-slice accuracy together."
        }
      }
    }
  ]
});
