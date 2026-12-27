registerChapter({
  "id": "llmapis",
  "icon": "🔌",
  "level": "L5",
  "name": "LLM APIs, Caching & Parsing",
  "desc": "Master provider SDKs, structured outputs, prompt caching, 429 retries, Docling parsing, ColBERT/ColPali and guardrails.",
  "intro": [
    "Calling an LLM in production is mostly systems engineering: keep prompts prefix-stable for caching, enforce strict output schemas, handle 429 rate limits with jittered backoff, and parse complex PDFs without losing table structure.",
    "Inspect one prompt that puts a timestamp at line 1 and measure why cache hits drop to zero. Move dynamic context to the end.",
    "static prefix -> cache hit -> strict schema -> jittered retry -> provenance"
  ],
  "synopsis": "Design provider-agnostic LLM calls with prompt caching, rate-limit resilience, Docling parsing and ColBERT/ColPali.",
  "lessons": [
    {
      "title": "Provider SDKs & Unified Structured Outputs",
      "definition": "Structured outputs constrain model decoding to a JSON Schema while a thin provider adapter isolates SDK-specific message formats.",
      "mins": 20,
      "tags": [
        "OpenAI",
        "Anthropic",
        "Gemini",
        "structured output"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "One business contract across OpenAI, Anthropic and Gemini"
        },
        {
          "p": "OpenAI, Anthropic, and Google Gemini each expose slightly different message schemas (e.g. system prompt as a message vs top-level <code>system</code> / <code>system_instruction</code> parameter, and structured outputs via <code>response_format</code> / <code>text.format</code>, tool-use schemas, or <code>response_schema</code>). Never scatter vendor SDK imports across business logic. Wrap each provider behind one small typed adapter returning a normalized <code>ModelReply(parsed, input_tokens, output_tokens, cached_tokens)</code>."
        },
        {
          "table": {
            "head": [
              "Capability",
              "OpenAI",
              "Anthropic",
              "Gemini"
            ],
            "rows": [
              [
                "System instructions",
                "<code>instructions</code> / system role",
                "Top-level <code>system</code> field",
                "<code>system_instruction</code> config"
              ],
              [
                "Strict JSON Schema",
                "<code>strict: true</code> structured outputs",
                "Strict tool-use / JSON output schema",
                "<code>response_mime_type</code> + <code>response_schema</code>"
              ],
              [
                "Prompt caching",
                "Automatic prefix cache (≥1,024 tok)",
                "Explicit <code>cache_control: ephemeral</code>",
                "Implicit & explicit context caching"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Provider-agnostic adapter with strict Pydantic validation"
        },
        {
          "code": "# Define strict Pydantic schema and response wrapper for provider output\nfrom dataclasses import dataclass\nfrom pydantic import BaseModel, ConfigDict, Field\n\n# Disallow unknown fields and implicit type coercion on triage output\nclass Triage(BaseModel):\n    model_config = ConfigDict(extra=\"forbid\", strict=True)\n    category: str = Field(pattern=\"^(billing|shipping|account|unknown)$\")\n    # Require boolean escalation flag alongside constrained category enum\n    needs_human: bool\n\n@dataclass\n# Bundle validated payload with input and prompt-cache token counts\nclass Reply:\n    data: Triage\n    in_tokens: int\n    # Track cached token count separately for cost/cache-hit monitoring\n    cached_tokens: int\n\n# Parse raw JSON string directly into validated Reply dataclass\ndef parse_provider_json(raw_text: str, in_tok: int, cached_tok: int) -> Reply:\n    return Reply(data=Triage.model_validate_json(raw_text), in_tokens=in_tok, cached_tokens=cached_tok)\n\n# Verify JSON parsing and compute cached-to-input token ratio\nr = parse_provider_json('{\"category\":\"shipping\",\"needs_human\":false}', 1400, 1024)\nprint(r.data.category, \"cache_ratio:\", round(r.cached_tokens / r.in_tokens, 2))",
          "lang": "python",
          "label": "normalizing structured provider output behind Pydantic",
          "out": "shipping cache_ratio: 0.73",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why structured outputs still fail on refusals and edge cases"
        },
        {
          "p": "Even with grammar-constrained decoding, two edge cases occur: (1) <b>Refusals / max-tokens truncation</b> — if <code>max_tokens</code> is too low, JSON cuts off mid-string and <code>model_validate_json</code> still fails! Always check <code>finish_reason == \"stop\"</code> (or <code>end_turn</code>) before parsing. (2) <b>Schema vs semantic validity</b> — constrained decoding forces valid field types, not factual accuracy. Add an <code>\"unknown\"</code> category so uncertain cases do not get forced into wrong labels."
        },
        {
          "iq": [
            {
              "q": "Why wrap OpenAI, Anthropic, and Gemini SDKs behind a thin adapter instead of calling them directly in handlers?",
              "a": "An adapter isolates message-shape differences, normalizes token/cache accounting, makes provider failover or model upgrades a one-file change, and allows deterministic fake stubs in unit tests."
            },
            {
              "q": "Why check finish_reason before validating a structured JSON response?",
              "a": "If generation hits max_tokens or triggers a safety refusal, the output string may be truncated JSON or a refusal object rather than a complete answer."
            },
            {
              "q": "What is the trade-off between tool-calling for extraction vs native JSON Schema response_format?",
              "a": "Native response_format guarantees the final assistant message conforms to a schema in one pass; tool calling shines when the model may also choose between multiple functions or abstain by replying with text."
            }
          ]
        },
        {
          "hw": [
            "Implement a Protocol-based LLMClient with two implementations: a deterministic test stub and a real HTTP/SDK adapter returning normalized token and cache counts."
          ]
        }
      ],
      "check": [
        "What should you inspect before running model_validate_json() on an LLM response?",
        "That finish_reason indicates normal completion rather than truncation",
        "That the response temperature was set above 1.0",
        "If output hit max_tokens, JSON will be truncated mid-object regardless of schema enforcement.",
        0
      ],
      "quiz": [
        "Provider SDKs & Unified Structured Outputs",
        [
          "Structured outputs constrain model decoding to a JSON Schema while a thin provider adapter isolates SDK-specific message formats.",
          "Calling vendor SDKs directly inside every business function makes provider switching effortless.",
          "Constrained JSON decoding guarantees factual accuracy without any validation."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 21,
        "guide": {
          "6": "Forbid extra keys and enforce strict types on extracted model outputs.",
          "21": "Validate raw JSON in one Rust pass and wrap token/cache accounting in a normalized Reply."
        }
      }
    },
    {
      "title": "Prompt Caching & Batch APIs",
      "definition": "Prompt caching reuses precomputed attention key-value states for identical prompt prefixes across requests, cutting input token cost and time-to-first-token.",
      "mins": 20,
      "tags": [
        "prompt caching",
        "Batch API",
        "cost",
        "latency"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "How prefix caching works — and the 1-line mistake that breaks it"
        },
        {
          "p": "During prefill, a transformer computes Key and Value tensors for every token from position 0 onward. Because causal attention only looks backward, if Request B shares the exact same first 2,000 tokens as Request A (system instructions + tool schemas + large reference doc), the provider can reuse the cached KV prefix instead of recomputing it — often cutting cached input token prices by <b>50% to 90%</b> and speeding up time-to-first-token."
        },
        {
          "p": "<b>The #1 bug:</b> putting <code>Today is 2026-12-24 15:38:02</code>, a <code>request_id</code>, or user profile at the <i>top</i> of the system prompt! Even one changed token at position 5 invalidates the entire prefix cache for the remaining 4,000 tokens. Always order prompts strictly: <b>Static System Prompt → Tool Definitions → Static Reference Corpus → Dynamic Per-User Query at the very end</b>."
        },
        {
          "sim": "promptcacheAI"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Prefix ordering and Batch API economics"
        },
        {
          "code": "# Order system instructions and tools before dynamic per-request fields\ndef build_messages(system_rules, tools_doc, user_query, request_ts):\n    # GOOD: static prefix stays byte-identical across all users and requests\n    static_prefix = f\"{system_rules}\\n\\n{tools_doc}\"\n    # Dynamic fields (timestamp, query, user context) go AFTER the static prefix\n    # Dynamic fields (timestamp, query, user context) go AFTER the static prefix\n    dynamic_tail = f\"timestamp={request_ts}\\nquestion={user_query}\"\n    # Return chat messages preserving static prefix for provider KV caching\n    return [\n        {\"role\": \"system\", \"content\": static_prefix},\n        {\"role\": \"user\", \"content\": dynamic_tail},\n    # Close message list after appending dynamic user turn\n    ]\n\n# Build sample request and inspect static prefix vs dynamic tail lengths\nmsgs = build_messages(\"Follow policy strictly.\", \"TOOLS: lookup_v2\", \"return window?\", \"2026-12-24T10:00Z\")\nprint(\"prefix len:\", len(msgs[0][\"content\"]), \"dynamic len:\", len(msgs[1][\"content\"]))",
          "lang": "python",
          "label": "cache-friendly prompt layout (static prefix, dynamic tail)",
          "out": "prefix len: 41 dynamic len: 51",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When to use Batch APIs (50% off, async SLA)"
        },
        {
          "p": "For offline workloads that do not have a user waiting on a spinner — nightly document classification, embedding backfills, synthetic data generation, or running a 5,000-case eval suite — use provider <b>Batch APIs</b>. You submit a JSONL file of requests and collect results within up to 24 hours at roughly <b>50% lower token cost</b> and higher effective throughput limits separate from live traffic."
        },
        {
          "iq": [
            {
              "q": "Why does placing a dynamic timestamp or user_id at the top of a system prompt ruin prompt caching?",
              "a": "KV-cache prefix matching requires exact token equality from index 0. Changing one early token invalidates all subsequent tokens in the prefix, dropping cache hit rate to 0%."
            },
            {
              "q": "Why can small-prompt apps see zero benefit from prompt caching?",
              "a": "Providers enforce minimum cacheable prefix lengths (typically 1,024+ tokens) and short cache TTLs (e.g. 5–60 minutes); low traffic or tiny prompts never hit the cache threshold."
            },
            {
              "q": "When is the Batch API a better choice than real-time concurrent calls?",
              "a": "For offline evaluations, document enrichment, and bulk labeling where 24-hour asynchronous turnaround is acceptable in exchange for ~50% lower token cost and avoiding live RPM/TPM contention."
            }
          ]
        },
        {
          "hw": [
            "Audit an existing multi-turn agent prompt and reorder system rules, tool schemas, retrieved documents, and user metadata to maximize prefix cache hit rate."
          ]
        }
      ],
      "check": [
        "Where should per-request metadata like current time or user ID be placed to preserve prompt caching?",
        "After the shared static system prompt and tool schemas",
        "At line 1 of the system prompt",
        "Any dynamic token early in the prompt breaks prefix matching for every token that follows it.",
        0
      ],
      "quiz": [
        "Two requests share policy text but contain different timestamps. Where should the timestamp go?",
        [
          "After the reusable prefix.",
          "At the beginning of the shared prefix.",
          "Inside each static tool definition."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "3": "Keep system rules and tool schemas together in a byte-identical static prefix.",
          "6": "Append timestamps and user queries only in the trailing dynamic section."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Rate Limits, 429s & Resilient Retries",
      "definition": "LLM providers enforce RPM and TPM quotas; resilient clients combine Retry-After parsing, exponential backoff with jitter, bounded concurrency and fallback routing.",
      "mins": 20,
      "tags": [
        "rate limit",
        "429",
        "retries",
        "asyncio"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "RPM vs TPM — why you hit 429 even with few requests"
        },
        {
          "p": "LLM gateways enforce multiple simultaneous limits: <b>RPM</b> (requests/min), <b>TPM</b> (input + output tokens/min — often estimated from <code>max_tokens</code> before generation!), and concurrent connections. Sending 10 requests with 20,000-token RAG prompts consumes 200,000 TPM instantly and triggers <b>HTTP 429</b>. Worse, if 50 workers retry simultaneously after exactly 2 seconds, they create a <b>thundering herd</b> that keeps tripping the limiter."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Full jitter backoff, Retry-After and asyncio.Semaphore"
        },
        {
          "code": "# Compute retry sleep duration using Retry-After or exponential full jitter\nimport random\n\ndef retry_delay(attempt: int, retry_after: float | None = None, base: float = 0.5, cap: float = 16.0) -> float:\n    if retry_after is not None and retry_after > 0:\n        # Respect server-provided Retry-After plus tiny jitter\n        return retry_after + random.uniform(0.0, 0.25)\n    # Full jitter spreads synchronized callers across [0, min(cap, base * 2**attempt)]\n    ceiling = min(cap, base * (2 ** attempt))\n    return random.uniform(0.0, ceiling)\n\n# Seed PRNG and inspect backoff samples across attempts and Retry-After\nrandom.seed(7)\nprint(\"delays:\", [round(retry_delay(a), 2) for a in range(5)])\nprint(\"with Retry-After=3:\", round(retry_delay(0, retry_after=3.0), 2))",
          "lang": "python",
          "label": "full-jitter exponential backoff respecting Retry-After",
          "out": "delays: [0.16, 0.15, 1.3, 0.29, 4.29]\nwith Retry-After=3: 3.09",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Which errors to retry — and when to fail fast or fall back"
        },
        {
          "p": "Only retry transient failures: <code>429</code>, <code>500/502/503/504</code>, and read timeouts on <b>idempotent</b> operations. Never retry <code>400</code> (bad request), <code>401/403</code> (bad key), or <code>422</code> (schema error) — retrying wastes quota and money. Always bound total wall-clock deadline (not just retry count), cap in-flight async calls with <code>asyncio.Semaphore</code>, and remember that a retry after a write/tool side effect requires an idempotency key."
        },
        {
          "iq": [
            {
              "q": "Why does full jitter outperform fixed exponential backoff (1s, 2s, 4s) during a 429 burst?",
              "a": "Fixed delays keep colliding clients synchronized into periodic spikes (thundering herd). Full jitter randomizes delays over [0, ceiling], spreading retries smoothly over time."
            },
            {
              "q": "Why can setting max_tokens=16384 unnecessarily cause 429 rate-limit errors?",
              "a": "Many providers reserve tokens against TPM/OTPM using prompt_tokens + max_tokens at admission time; setting realistic max_tokens increases usable concurrency."
            },
            {
              "q": "Which HTTP status codes should NEVER be retried automatically?",
              "a": "Client errors like 400 (malformed payload), 401/403 (auth failure), 404, and 422 (validation error) — they are deterministic and will fail identically on every retry."
            }
          ]
        },
        {
          "hw": [
            "Write an async worker using asyncio.Semaphore(5) and full-jitter retry that processes 50 items against a flaky mock endpoint returning occasional 429s with Retry-After."
          ]
        }
      ],
      "check": [
        "Why add random jitter to exponential backoff delays?",
        "To prevent synchronized retries from causing a thundering herd",
        "To force every worker to retry at the exact same millisecond",
        "Jitter spreads waiting clients out so they do not repeatedly collide at the next rate-limit boundary.",
        0
      ],
      "quiz": [
        "Rate Limits, 429s & Resilient Retries",
        [
          "LLM providers enforce RPM and TPM quotas; resilient clients combine Retry-After parsing, exponential backoff with jitter, bounded concurrency and fallback routing.",
          "Retrying HTTP 401 and 400 errors five times resolves invalid API keys.",
          "Setting max_tokens to the maximum context window reduces TPM reservation."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 8,
        "guide": {
          "4": "Prefer the server's Retry-After header when present instead of guessing a smaller wait.",
          "8": "Cap exponential growth at a maximum delay before sampling uniform jitter.",
          "9": "Sample uniformly in [0, ceiling] to decorrelate concurrent workers."
        }
      }
    },
    {
      "title": "Layout-Aware Document Parsing (Docling & OCR)",
      "definition": "Layout-aware parsers reconstruct reading order, headings and table structure from PDFs and DOCX files while recording page and bounding-box provenance.",
      "mins": 22,
      "tags": [
        "Docling",
        "PyMuPDF",
        "OCR",
        "chunking",
        "RAG"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why naive pypdf.extract_text() ruins enterprise RAG"
        },
        {
          "p": "Real company PDFs have two-column layouts, repeated page headers/footers, merged financial tables, and scanned images. Naive text extractors read left-to-right across column gaps (mixing column A line 3 with column B line 3!), flatten tables into unreadable numbers, and silently return empty strings on scanned pages. Modern AI ingestion uses layout-aware tools like <b>Docling</b>, <b>Unstructured</b>, or <b>PyMuPDF</b> + table/OCR routing to emit structured Markdown/JSON with section hierarchy and page numbers."
        },
        {
          "sim": "chunkAI"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Table-preserving chunking and scanned-page detection"
        },
        {
          "code": "# Route PDF pages between OCR and native text extraction by character count\ndef inspect_pages(pages):\n    manifest = []\n    for page_no, text in enumerate(pages, 1):\n        # Strip whitespace before checking whether a page contains usable text\n        cleaned = text.strip()\n        # Flag sparse or blank scanned pages (<20 chars) for OCR processing\n        if len(cleaned) < 20:\n            manifest.append({\"page\": page_no, \"route\": \"ocr\", \"chars\": len(cleaned)})\n        else:\n            # Keep dense machine-readable pages on the faster native text path\n            manifest.append({\"page\": page_no, \"route\": \"native\", \"chars\": len(cleaned)})\n    return manifest\n\n# Classify sample native, blank, and markdown table pages\npages = [\"Section 1: Refund policy allows 30 days.\", \"   \", \"| Tier | Days |\\n|---|---|\\n| Pro | 30 |\"]\nprint(inspect_pages(pages))",
          "lang": "python",
          "label": "detecting scanned/empty pages before chunking",
          "out": "[{'page': 1, 'route': 'native', 'chars': 40}, {'page': 2, 'route': 'ocr', 'chars': 0}, {'page': 3, 'route': 'native', 'chars': 38}]",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Parent-child chunking and Contextual Retrieval"
        },
        {
          "p": "Two production upgrades over fixed 500-token sliding windows: (1) <b>Parent-child (small-to-big) retrieval</b> — index small, focused 150–250 token child chunks (or table rows with repeated column headers) for crisp vector matching, then pass the full parent section (~800 tokens) to the LLM so context is never chopped mid-clause. (2) <b>Contextual Retrieval</b> — prepend a short document/section summary header (<code>Doc: Q3 Policy · Section: Refunds</code>) to every chunk before computing BM25 and embeddings, preventing orphan chunks like <i>\"Yes, within 14 days\"</i> from losing what they refer to."
        },
        {
          "iq": [
            {
              "q": "Why does fixed-character chunking break PDF tables even when overlap is large?",
              "a": "Splitting mid-table separates row values from the table header on row 1, making numeric cells meaningless unless table structure is converted to Markdown/HTML with headers preserved per chunk."
            },
            {
              "q": "How do tools like Docling improve over basic PDF text extraction?",
              "a": "Docling runs layout analysis to distinguish headings, reading columns, lists, and table grids, outputting clean hierarchical Markdown/JSON while keeping page and bounding-box metadata."
            },
            {
              "q": "Explain parent-child chunking and why it improves both retrieval and generation.",
              "a": "Small child chunks carry concentrated semantic signal (less topic dilution during embedding search), while expanding to the parent section at prompt-packing time gives the LLM complete surrounding rules and exceptions."
            }
          ]
        },
        {
          "hw": [
            "Write a Markdown table splitter that splits a 100-row table into 20-row chunks while repeating the Markdown header row at the top of every chunk."
          ]
        }
      ],
      "check": [
        "Why prepend document title and section headers to chunks before embedding and BM25 indexing?",
        "So isolated chunks retain what entity or rule they refer to",
        "To prevent PostgreSQL from indexing JSON metadata",
        "Contextual headers resolve pronouns and missing subjects inside split paragraphs.",
        0
      ],
      "quiz": [
        "Layout-Aware Document Parsing (Docling & OCR)",
        [
          "Layout-aware parsers reconstruct reading order, headings and table structure from PDFs and DOCX files while recording page and bounding-box provenance.",
          "Naive left-to-right PDF text extraction automatically preserves multi-column reading order.",
          "Scanned image-only PDFs always yield full text without OCR."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 7,
        "guide": {
          "7": "Route pages with nearly zero extracted text to OCR instead of silently indexing empty chunks.",
          "11": "Record page number and routing decision in an explicit ingestion manifest."
        }
      }
    },
    {
      "title": "Late Interaction (ColBERT) & Visual RAG (ColPali)",
      "definition": "ColBERT compares token-level query and document vectors via MaxSim late interaction; ColPali embeds raw document page images directly via vision-language models.",
      "mins": 20,
      "tags": [
        "ColBERT",
        "ColPali",
        "VLM",
        "hybrid search",
        "RAG"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Breaking the single-vector bottleneck"
        },
        {
          "p": "Standard bi-encoders compress an entire 300-token chunk into <b>one</b> vector — forcing fine-grained names, numbers, and multi-aspect rules into a single average point. Cross-encoders compare every query-document pair jointly at query time (accurate, but way too slow across 100k docs). <b>ColBERT</b> sits in the middle: it precomputes <i>one vector per token</i> in each document offline, then at query time computes fast <b>MaxSim</b> (for each query token, find its max similarity across document tokens, then sum)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Computing ColBERT MaxSim in Python"
        },
        {
          "code": "# Compute ColBERT late-interaction MaxSim score across token embeddings\nimport numpy as np\n\ndef maxsim(query_toks: np.ndarray, doc_toks: np.ndarray) -> float:\n    # query_toks: (Q, D), doc_toks: (N, D), L2-normalized\n    sim_matrix = query_toks @ doc_toks.T          # (Q, N)\n    return float(sim_matrix.max(axis=1).sum())    # best doc token per query token\n\n# Construct normalized toy query and document token matrices\nq = np.array([[1.0, 0.0], [0.0, 1.0]])\ndoc_match = np.array([[1.0, 0.0], [0.0, 1.0], [0.5, 0.5]])\ndoc_partial = np.array([[1.0, 0.0], [1.0, 0.0]])\n# Compare MaxSim scores between full-coverage and partial-match documents\nprint(\"exact match MaxSim:\", maxsim(q, doc_match), \"partial:\", maxsim(q, doc_partial))",
          "lang": "python",
          "label": "ColBERT MaxSim late-interaction scoring",
          "out": "exact match MaxSim: 2.0 partial: 1.0",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "ColPali: skipping brittle OCR on charts, forms & complex PDFs"
        },
        {
          "p": "What if a corpus is 50% bar charts, circuit diagrams, and multi-column financial tables where even good OCR loses layout? <b>ColPali</b> renders each PDF page as an image, passes it through a Vision-Language Model (VLM) to produce multi-vector image-patch embeddings offline, and scores text queries against page patches using the exact same <b>MaxSim</b> operation! At inference time, retrieved top-k page images go straight into a multimodal LLM — eliminating OCR failure modes entirely. The trade-off: multi-vector indexes store many vectors per page (typically compressed with 1-bit/2-bit quantization or used as a second-stage reranker)."
        },
        {
          "iq": [
            {
              "q": "How does ColBERT differ from a standard single-vector bi-encoder and from a cross-encoder?",
              "a": "Bi-encoders store 1 vector per chunk (fast, lossy compression). Cross-encoders run full attention over (query, doc) jointly at query time (slow, high accuracy). ColBERT precomputes token vectors per doc offline and scores via fast MaxSim at query time."
            },
            {
              "q": "What is the main storage drawback of ColBERT and ColPali, and how do teams mitigate it?",
              "a": "Storing one vector per token or image patch multiplies memory/index size by 50–300x compared to single-vector embeddings. Teams use residual/binary quantization, Matryoshka dimension reduction, or run MaxSim as a Stage-2 reranker over top-200 candidates."
            },
            {
              "q": "When would you choose ColPali over a text-only Docling + BM25 pipeline?",
              "a": "When key facts live inside charts, diagrams, scanned forms, or visually dense slides where text extraction loses spatial relationships—while remembering text BM25 still excels for exact SKU/error-code lookup."
            }
          ]
        },
        {
          "hw": [
            "Compare single-vector cosine mean pooling vs MaxSim on a toy corpus containing multi-topic documents where a query asks about two distinct terms."
          ]
        }
      ],
      "check": [
        "In ColBERT MaxSim, how is each query token scored against a document?",
        "Take its maximum similarity across all tokens in the document, then sum over query tokens",
        "Average all document token vectors into one vector before taking the dot product",
        "Taking the per-query-token max preserves fine-grained token matches instead of washing them out by averaging.",
        0
      ],
      "quiz": [
        "Late Interaction (ColBERT) & Visual RAG (ColPali)",
        [
          "ColBERT compares token-level query and document vectors via MaxSim late interaction; ColPali embeds raw page images directly via vision-language models.",
          "ColPali runs OCR first and discards all page images before indexing.",
          "MaxSim requires re-encoding every document with the query at search time."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "5": "Compute pairwise similarities between every query token and every document token.",
          "6": "Take the max over document tokens (axis=1) for each query token and sum."
        }
      }
    },
    {
      "title": "Lab · Guardrails, PII & Cache-Safe Extraction",
      "definition": "Combine input/output guardrails, PII redaction, cache-safe prompt ordering and strict schema validation in one local pipeline.",
      "mins": 24,
      "tags": [
        "guardrails",
        "PII",
        "prompt caching",
        "lab"
      ],
      "blocks": [
        {
          "p": "Production LLM pipelines sanitize PII before external API calls, wrap untrusted retrieved chunks in fences, order static instructions first for prompt caching, and enforce strict schema + business checks on the output."
        },
        {
          "flow": [
            [
              "Input guard",
              "Redact PII"
            ],
            [
              "Prompt",
              "Static prefix first"
            ],
            [
              "Retry",
              "Jitter on 429"
            ],
            [
              "Output guard",
              "Schema + bounds"
            ]
          ]
        },
        {
          "setup": "llmapis"
        },
        {
          "code": "# Precompile email regex for reversible PII redaction before LLM calls\nimport json, re\n\nEMAIL_RE = re.compile(r\"[\\w.+-]+@[\\w-]+\\.[\\w.]+\")\n\n# Replace detected emails with numbered placeholders and store vault mapping\ndef redact_pii(text: str):\n    mapping = {}\n    def repl(m):\n        # Mint deterministic placeholder tokens to allow post-response rehydration\n        tok = f\"<EMAIL_{len(mapping) + 1}>\"\n        mapping[tok] = m.group(0)\n        return tok\n    # Substitute all matched emails and return sanitized text plus vault\n    return EMAIL_RE.sub(repl, text), mapping\n\n# Enforce exact JSON keys and discount cap policy on model output\ndef verify_output(raw: str, max_discount: int = 20):\n    obj = json.loads(raw)\n    if set(obj) != {\"action\", \"discount_pct\"}: raise ValueError(\"schema\")\n    # Reject non-integer or out-of-range discounts before downstream execution\n    if type(obj[\"discount_pct\"]) is not int or not 0 <= obj[\"discount_pct\"] <= max_discount:\n        raise ValueError(\"policy violation\")\n    return obj\n\n# Redact sample input and validate a policy-compliant JSON response\nclean, vault = redact_pii(\"Refund alice@example.com immediately\")\nprint(\"redacted:\", clean, \"vault keys:\", list(vault))\nprint(\"verified:\", verify_output('{\"action\":\"propose_refund\",\"discount_pct\":15}'))",
          "lang": "python",
          "label": "Reference lab · PII redaction + policy-bounded output guardrail",
          "out": "redacted: Refund <EMAIL_1> immediately vault keys: ['<EMAIL_1>']\nverified: {'action': 'propose_refund', 'discount_pct': 15}",
          "verify": "run"
        },
        {
          "task": "Why must verify_output check discount_pct <= max_discount in host code even if the JSON Schema already sets type: integer?",
          "solution": "A JSON Schema without business bounds allows discount_pct: 100. Host-side policy enforcement blocks unauthorized financial effects."
        },
        {
          "iq": [
            {
              "q": "How do programmable guardrail layers like NeMo Guardrails or LlamaGuard complement Pydantic checks?",
              "a": "Pydantic enforces structural types and numeric bounds; guardrail classifiers and topical rails screen for jailbreaks, off-topic requests, toxicity, and PII before and after generation."
            }
          ]
        }
      ],
      "check": [
        "Why replace emails with reversible tokens like <EMAIL_1> before calling a third-party LLM?",
        "To keep raw PII out of external model logs while allowing local re-hydration",
        "So the LLM can guess the user's real email address",
        "Placeholder tokens preserve sentence structure for reasoning without transmitting sensitive identifiers upstream.",
        0
      ],
      "quiz": [
        "Lab · Guardrails, PII & Cache-Safe Extraction",
        [
          "Combine input/output guardrails, PII redaction, cache-safe prompt ordering and strict schema validation in one local pipeline.",
          "Send raw PII to external providers and rely on system prompt wording to hide it.",
          "Skip host-side business checks whenever JSON parses successfully."
        ],
        0
      ],
      "transfer": [
        "A prompt has 2,000 shared prefix tokens and 500 dynamic tokens. Cached tokens cost 10% of normal input price. How many effective uncached-equivalent input tokens does one cache-hit call cost?",
        "Compute 2000 * 0.1 + 500.",
        700,
        "2000 * 0.1 + 500 = 700 uncached-equivalent tokens (a 72% input cost reduction vs 2,500)."
      ],
      "workshop": {
        "block": 3,
        "line": 19,
        "guide": {
          "7": "Store a temporary placeholder-to-secret map locally so PII stays off the LLM wire.",
          "18": "Validate exact output keys before checking policy limits.",
          "19": "Enforce strict integer type and business discount cap in host code."
        }
      }
    }
  ]
});
