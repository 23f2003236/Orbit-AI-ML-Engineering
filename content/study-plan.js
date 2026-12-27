// Eight applied AI engineering areas (160 roadmap concepts) linked to Level 7 lessons.
const ROAD = [
  [
    [
      1,
      "HTTP & REST",
      "HTTP carries methods, headers and representations. REST organizes interactions around resources.",
      "backend:0"
    ],
    [
      2,
      "API design",
      "An API contract defines valid fields, version, errors and how clients follow a job.",
      "backend:0"
    ],
    [
      3,
      "JWT and OAuth",
      "OAuth delegates access. JWT is one possible token format. Verify credentials and check the caller’s permission for this resource.",
      "backend:0"
    ],
    [
      4,
      "Postgres",
      "PostgreSQL enforces relationships and uniqueness in tables.",
      "backend:1"
    ],
    [
      5,
      "Indexes",
      "An index locates matching rows without necessarily scanning the whole table. Writes must maintain it.",
      "backend:1"
    ],
    [
      6,
      "Transactions",
      "A transaction groups writes that commit or roll back together. Choose isolation for concurrent readers and writers.",
      "backend:1"
    ],
    [
      7,
      "Redis caching",
      "Redis can hold short-lived copies keyed by tenant, resource and version. Expiry limits how long stale values survive.",
      "backend:1"
    ],
    [
      8,
      "Rate limiting",
      "A token bucket permits a burst up to capacity, then admits requests at its refill rate.",
      "backend:0"
    ],
    [
      9,
      "Message queues",
      "A queue holds pending deliveries until workers acknowledge them.",
      "backend:2"
    ],
    [
      10,
      "Background jobs",
      "A background job runs independently from the original web request.",
      "backend:2"
    ],
    [
      11,
      "Webhooks",
      "A webhook reports an event through an outbound HTTP request to a configured receiver.",
      "backend:2"
    ],
    [
      12,
      "Idempotency",
      "Idempotency means repeating the same logical operation has the same intended effect.",
      "backend:2"
    ],
    [
      13,
      "Retries & backoff",
      "A retry repeats eligible work after a delay. Exponential backoff increases waits and jitter spreads clients out.",
      "backend:3"
    ],
    [
      14,
      "Timeouts",
      "A timeout bounds one wait. An overall deadline bounds the whole request.",
      "backend:3"
    ],
    [
      15,
      "WebSockets / SSE",
      "Server-sent events carry a one-way stream to a client. WebSockets allow two-way messages.",
      "backend:3"
    ],
    [
      16,
      "Docker",
      "Docker images package code and dependencies as a versioned unit.",
      "backend:4"
    ],
    [
      17,
      "CI / CD",
      "CI verifies changes. Delivery automation moves tested artifacts toward release.",
      "backend:4"
    ],
    [
      18,
      "Logging",
      "A structured log records one event with fields such as trace ID and model version.",
      "backend:4"
    ],
    [
      19,
      "Metrics & alerts",
      "Metrics aggregate many events. Alerts fire when a defined condition warrants intervention.",
      "backend:4"
    ],
    [
      20,
      "Load balancing",
      "A load balancer distributes incoming work across healthy replicas.",
      "backend:3"
    ]
  ],
  [
    [
      1,
      "Tokenization",
      "A tokenizer maps input into model-specific IDs. Character counts are only estimates.",
      "inference:0"
    ],
    [
      2,
      "Transformers",
      "Transformer blocks combine attention with token-wise transformations.",
      "inference:0"
    ],
    [
      3,
      "Self-attention",
      "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions.",
      "inference:0"
    ],
    [
      4,
      "Context window",
      "The context window bounds the sequence the model can use. Account for format overhead and output reserves.",
      "inference:0"
    ],
    [
      5,
      "KV cache",
      "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths.",
      "inference:1"
    ],
    [
      6,
      "Temperature & top-p",
      "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
      "inference:1"
    ],
    [
      7,
      "System prompts",
      "System instructions describe the application’s intended task and constraints.",
      "inference:2"
    ],
    [
      8,
      "Few-shot prompting",
      "Few-shot examples demonstrate edge cases with representative inputs and outputs.",
      "inference:2"
    ],
    [
      9,
      "Structured outputs",
      "Structured output restricts shape and types. Business rules check meaning.",
      "inference:2"
    ],
    [
      10,
      "Function calling",
      "Function calling proposes an operation and arguments for application code to validate.",
      "inference:2"
    ],
    [
      11,
      "Reasoning models",
      "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency.",
      "inference:1"
    ],
    [
      12,
      "Prompt caching",
      "Prompt caching can reuse compatible computation for an identical prefix across requests.",
      "inference:1"
    ],
    [
      13,
      "Token pricing",
      "Pricing can differ by input, output, cached tokens, images and tools.",
      "inference:3"
    ],
    [
      14,
      "Hallucinations",
      "A hallucination is an unsupported or false claim even when expressed confidently.",
      "inference:3"
    ],
    [
      15,
      "Multimodal input",
      "Multimodal inputs add images or other data to a request and can introduce new processing costs.",
      "inference:3"
    ],
    [
      16,
      "Streaming",
      "Streaming sends partial events before a final response is available.",
      "inference:3"
    ],
    [
      17,
      "Fine-tune vs prompt",
      "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training.",
      "inference:4"
    ],
    [
      18,
      "LoRA",
      "LoRA represents a weight update as two thin matrices with a chosen rank.",
      "inference:4"
    ],
    [
      19,
      "Quantization",
      "Quantization stores selected values at lower numerical precision and may change outputs.",
      "inference:4"
    ],
    [
      20,
      "Distillation",
      "Distillation trains a student using signals from a teacher, subject to permitted data use.",
      "inference:4"
    ]
  ],
  [
    [
      1,
      "Embeddings",
      "An embedding maps an item to coordinates learned for a retrieval objective.",
      "evidence:1"
    ],
    [
      2,
      "Cosine similarity",
      "Cosine divides the dot product by both lengths and requires nonzero vectors.",
      "evidence:1"
    ],
    [
      3,
      "Chunking",
      "Chunking divides material into units small enough to retrieve and reason over.",
      "evidence:0"
    ],
    [
      4,
      "Vector databases",
      "A vector store associates embeddings with stable IDs, content and metadata.",
      "evidence:1"
    ],
    [
      5,
      "pgvector",
      "pgvector offers vector distance operators within PostgreSQL alongside relational filters.",
      "evidence:1"
    ],
    [
      6,
      "HNSW index",
      "HNSW navigates layered neighbour graphs to trade search work against approximate recall.",
      "evidence:2"
    ],
    [
      7,
      "Metadata filters",
      "Metadata filters constrain candidates by fields such as access, language and revision.",
      "evidence:2"
    ],
    [
      8,
      "BM25",
      "BM25 rewards matching query terms with rarity weighting, saturation and length normalization.",
      "evidence:2"
    ],
    [
      9,
      "Hybrid search",
      "Hybrid retrieval combines lexical and vector evidence, often by fusing ranks.",
      "evidence:2"
    ],
    [
      10,
      "Reranking",
      "A reranker evaluates a short candidate list against the original question in more detail.",
      "evidence:3"
    ],
    [
      11,
      "Query rewriting",
      "Query rewriting resolves ambiguity or adds search terms while preserving constraints.",
      "evidence:3"
    ],
    [
      12,
      "HyDE",
      "HyDE embeds a hypothetical answer to retrieve real documents. The generated text is only a search aid.",
      "evidence:3"
    ],
    [
      13,
      "Contextual retrieval",
      "Contextual retrieval adds disambiguating information such as a section heading before indexing.",
      "evidence:0"
    ],
    [
      14,
      "Parent-child chunks",
      "Parent-child retrieval matches a small passage but returns a larger surrounding section.",
      "evidence:0"
    ],
    [
      15,
      "Document parsing",
      "Parsing recovers text, reading order and structural elements from source files.",
      "evidence:0"
    ],
    [
      16,
      "Citations",
      "A citation points to the actual source span supporting a specific claim.",
      "evidence:3"
    ],
    [
      17,
      "GraphRAG",
      "GraphRAG uses linked entities or graph summaries to find relationships across sources.",
      "evidence:4"
    ],
    [
      18,
      "Agentic RAG",
      "Agentic retrieval lets a controller decide when to search again, subject to limits.",
      "evidence:4"
    ],
    [
      19,
      "Recall@k",
      "Recall at k divides retrieved relevant items by all judged relevant items.",
      "evidence:4"
    ],
    [
      20,
      "MRR & nDCG",
      "Reciprocal rank uses the first relevant position. nDCG compares discounted graded gain with ideal ordering.",
      "evidence:4"
    ]
  ],
  [
    [
      1,
      "Tool calling",
      "A tool call names an operation and proposes structured arguments.",
      "coord:0"
    ],
    [
      2,
      "Agent loop",
      "An agent loop repeatedly chooses an action from current state and inspects the observation.",
      "coord:0"
    ],
    [
      3,
      "ReAct",
      "ReAct interleaves decisions with observations so new evidence can alter the next step.",
      "coord:0"
    ],
    [
      4,
      "Planning",
      "A plan names dependencies and exit criteria before execution.",
      "coord:0"
    ],
    [
      5,
      "Reflection",
      "Reflection reviews a proposed result against a checkable criterion.",
      "coord:1"
    ],
    [
      6,
      "Short-term memory",
      "Short-term state holds information for the current task.",
      "coord:1"
    ],
    [
      7,
      "Long-term memory",
      "Long-term memory stores selected facts beyond the session with ownership, retention and correction rules.",
      "coord:1"
    ],
    [
      8,
      "MCP servers",
      "An MCP server exposes agreed capabilities such as tools or resources.",
      "coord:2"
    ],
    [
      9,
      "MCP clients",
      "An MCP client negotiates capabilities and sends protocol requests on behalf of a host.",
      "coord:2"
    ],
    [
      10,
      "Context engineering",
      "Context engineering selects and orders instructions, state, evidence and tools for a call.",
      "coord:1"
    ],
    [
      11,
      "Context compaction",
      "Compaction replaces older context with selected summaries and references.",
      "coord:3"
    ],
    [
      12,
      "Multi-agent handoffs",
      "A handoff transfers responsibility plus the minimum required state.",
      "coord:3"
    ],
    [
      13,
      "Orchestrator-worker",
      "An orchestrator assigns limited tasks to workers and combines their results.",
      "coord:3"
    ],
    [
      14,
      "State & checkpoints",
      "A checkpoint records a consistent workflow state for later resumption.",
      "coord:3"
    ],
    [
      15,
      "Human in the loop",
      "Human review binds a decision to a proposed action and its exact parameters.",
      "coord:4"
    ],
    [
      16,
      "Stop conditions",
      "A stop rule limits time, steps, spend or repeated nonprogress.",
      "coord:4"
    ],
    [
      17,
      "Error recovery",
      "Recovery reconciles the last known outcome before attempting additional work.",
      "coord:4"
    ],
    [
      18,
      "Agent frameworks",
      "An orchestration framework can track workflow state, retries and callbacks.",
      "coord:2"
    ],
    [
      19,
      "A2A protocol",
      "A2A is a protocol for communication and task exchange between agent systems.",
      "coord:2"
    ],
    [
      20,
      "Computer use",
      "Computer-use agents operate through a user interface whose visible state may change between steps.",
      "coord:4"
    ]
  ],
  [
    [
      1,
      "Golden datasets",
      "A golden set contains reviewed inputs and acceptance criteria, including valid abstentions.",
      "evals:0"
    ],
    [
      2,
      "Error analysis",
      "Error analysis groups failures by cause, severity and affected users.",
      "evals:0"
    ],
    [
      3,
      "LLM as a judge",
      "A model judge scores responses using a task description, evidence and rubric.",
      "evals:1"
    ],
    [
      4,
      "Pairwise comparison",
      "Pairwise evaluation compares two candidates under the same conditions.",
      "evals:1"
    ],
    [
      5,
      "Rubric scoring",
      "A rubric defines observable anchors for each score.",
      "evals:1"
    ],
    [
      6,
      "Faithfulness",
      "Faithfulness measures whether claims are supported by the supplied evidence.",
      "evals:1"
    ],
    [
      7,
      "Answer relevance",
      "Answer relevance measures how directly a response addresses the request.",
      "evals:2"
    ],
    [
      8,
      "Context precision",
      "Context precision evaluates how much retrieved material is useful, sometimes with ranking weights.",
      "evals:2"
    ],
    [
      9,
      "Context recall",
      "Context recall asks how much required evidence the retrieved material covers.",
      "evals:2"
    ],
    [
      10,
      "Tool-call accuracy",
      "Tool accuracy tests the chosen operation, arguments and authorized outcome.",
      "evals:2"
    ],
    [
      11,
      "Trajectory evals",
      "Trajectory evaluation inspects intermediate actions and constraints.",
      "evals:3"
    ],
    [
      12,
      "Regression suites",
      "A regression suite replays known behaviours after changes.",
      "evals:0"
    ],
    [
      13,
      "Evals in CI",
      "An evaluation gate in CI compares measured results to release requirements.",
      "evals:3"
    ],
    [
      14,
      "Online evals",
      "Online evaluation measures outcomes of live interactions under appropriate controls.",
      "evals:4"
    ],
    [
      15,
      "A/B tests",
      "An A/B test assigns eligible users consistently to alternative experiences.",
      "evals:4"
    ],
    [
      16,
      "User feedback",
      "Explicit feedback is a selected sample shaped by who responds.",
      "evals:4"
    ],
    [
      17,
      "Tracing",
      "A trace connects spans across retrieval, model calls and tools.",
      "evals:3"
    ],
    [
      18,
      "Prompt versioning",
      "Prompt versioning identifies the exact template and context policy behind a result.",
      "evals:0"
    ],
    [
      19,
      "Cost & latency evals",
      "Cost and latency metrics quantify the price and time of a useful outcome.",
      "evals:4"
    ],
    [
      20,
      "Red-team evals",
      "Adversarial evaluation uses controlled edge cases to verify specified boundaries.",
      "evals:3"
    ]
  ],
  [
    [
      1,
      "Model routing",
      "A router chooses an eligible model for each request type.",
      "systems:0"
    ],
    [
      2,
      "Fallbacks",
      "A fallback is an alternative path used under specified failure conditions.",
      "systems:0"
    ],
    [
      3,
      "Semantic caching",
      "A semantic cache reuses past answers for sufficiently equivalent requests.",
      "systems:1"
    ],
    [
      4,
      "Prefix caching",
      "A prefix cache reuses computation for compatible token prefixes but still generates a fresh continuation.",
      "systems:1"
    ],
    [
      5,
      "Token budgets",
      "Token budgets allocate room to instructions, context and generation.",
      "systems:2"
    ],
    [
      6,
      "Streaming responses",
      "Streaming exposes partial output as it becomes available.",
      "systems:2"
    ],
    [
      7,
      "Time to first token",
      "Time to first token measures delay from a defined start to the first generated token.",
      "systems:2"
    ],
    [
      8,
      "Throughput vs latency",
      "Throughput measures work per time across requests while latency measures a single request’s wait.",
      "systems:2"
    ],
    [
      9,
      "LLM gateway",
      "A gateway applies shared request policy, accounting and provider adapters.",
      "systems:0"
    ],
    [
      10,
      "Provider rate limits",
      "Rate limits constrain requests, tokens or concurrent activity over a period.",
      "systems:0"
    ],
    [
      11,
      "Batch inference",
      "Batch inference groups requests to reuse compute.",
      "systems:3"
    ],
    [
      12,
      "Async pipelines",
      "Async processing separates acceptance from later completion.",
      "systems:3"
    ],
    [
      13,
      "Multi-tenancy",
      "Multi-tenancy shares infrastructure while preserving customer boundaries.",
      "systems:1"
    ],
    [
      14,
      "RAG vs fine-tuning",
      "Retrieval supplies external facts. Training can adapt repeated behaviours.",
      "systems:4"
    ],
    [
      15,
      "Context management",
      "Context management decides which instructions, documents and history enter each request.",
      "systems:1"
    ],
    [
      16,
      "Queue-based agents",
      "A queue-based agent records work for a worker and reports progress through durable state.",
      "systems:3"
    ],
    [
      17,
      "Idempotent tools",
      "An idempotent tool prevents redelivery from duplicating a committed effect.",
      "systems:3"
    ],
    [
      18,
      "Observability",
      "Observability connects outcomes to events, traces, resource use and versions.",
      "systems:4"
    ],
    [
      19,
      "Cost per request",
      "Request cost includes model, retrieval, tools, infrastructure and retries.",
      "systems:4"
    ],
    [
      20,
      "Cost optimization",
      "Optimization looks for the lowest sustainable cost satisfying required quality and latency.",
      "systems:4"
    ]
  ],
  [
    [
      1,
      "Prompt injection",
      "Prompt injection occurs when untrusted instructions influence behaviour beyond the intended task.",
      "safety:0"
    ],
    [
      2,
      "Indirect injection",
      "Indirect injection arrives through external content such as a document or tool result.",
      "safety:0"
    ],
    [
      3,
      "Jailbreaks",
      "Jailbreaking describes attempts to bypass behavioural restrictions.",
      "safety:0"
    ],
    [
      4,
      "OWASP LLM Top 10",
      "The OWASP list organizes major generative AI application risks for design review.",
      "safety:0"
    ],
    [
      5,
      "Input guardrails",
      "Input guardrails check type, size and allowed scope before processing.",
      "safety:1"
    ],
    [
      6,
      "Output validation",
      "Output validation inspects schema, meaning and destination before use.",
      "safety:1"
    ],
    [
      7,
      "PII redaction",
      "PII redaction removes or masks personally identifying information from a particular representation.",
      "safety:1"
    ],
    [
      8,
      "Data leakage",
      "Leakage is disclosure to a party or system outside the permitted boundary.",
      "safety:1"
    ],
    [
      9,
      "Least-privilege tools",
      "Least privilege grants only capabilities needed for the specific job.",
      "safety:2"
    ],
    [
      10,
      "Tool sandboxing",
      "Sandboxing confines execution and limits resources and external access.",
      "safety:2"
    ],
    [
      11,
      "Secrets management",
      "A secrets manager supplies credentials to approved services without placing them in prompts.",
      "safety:2"
    ],
    [
      12,
      "Agent authorization",
      "Agent authorization checks the user, requested action, resource and delegated scope at execution.",
      "safety:2"
    ],
    [
      13,
      "Human approval",
      "Human approval records who accepted a specific action, target and scope.",
      "safety:3"
    ],
    [
      14,
      "RAG access control",
      "Retrieval access control restricts which documents can reach the requesting context.",
      "safety:3"
    ],
    [
      15,
      "MCP server trust",
      "MCP trust depends on verified server identity, approved capabilities and the host’s policy.",
      "safety:3"
    ],
    [
      16,
      "Data poisoning",
      "Poisoning occurs when corrupted data changes learned behaviour or available evidence.",
      "safety:3"
    ],
    [
      17,
      "Content moderation",
      "Moderation classifies content against policy and routes uncertain cases to review.",
      "safety:4"
    ],
    [
      18,
      "Audit logs",
      "An audit log records accountable events with minimized sensitive data.",
      "safety:4"
    ],
    [
      19,
      "Abuse rate limits",
      "Abuse controls bound resource consumption and expensive operations.",
      "safety:4"
    ],
    [
      20,
      "Red teaming",
      "A defensive review tests expected safety properties under authorized, isolated conditions.",
      "safety:4"
    ]
  ],
  [
    [
      1,
      "API vs self-hosting",
      "Hosted inference outsources serving. Self-hosting makes capacity, updates and outages your responsibility.",
      "serving:0"
    ],
    [
      2,
      "vLLM",
      "vLLM is an inference and serving engine for supported models.",
      "serving:1"
    ],
    [
      3,
      "Continuous batching",
      "Continuous batching admits new requests as active requests finish, often at iteration boundaries.",
      "serving:1"
    ],
    [
      4,
      "PagedAttention",
      "PagedAttention manages key-value storage in blocks to reduce wasted allocation.",
      "serving:1"
    ],
    [
      5,
      "INT8 / 4-bit quant",
      "Quantization represents selected tensors with fewer bits. Speed depends on kernels and hardware.",
      "serving:1"
    ],
    [
      6,
      "Local models (GGUF)",
      "GGUF is a model file format used by compatible local inference runtimes.",
      "serving:0"
    ],
    [
      7,
      "GPU memory",
      "Device memory must fit weights, active caches, temporary buffers and runtime overhead.",
      "serving:0"
    ],
    [
      8,
      "GPU vs API cost",
      "GPU economics depend on useful utilization and throughput under the required service target.",
      "serving:0"
    ],
    [
      9,
      "Autoscaling",
      "Autoscaling adjusts replicas in response to demand and policy.",
      "serving:2"
    ],
    [
      10,
      "Cold starts",
      "A cold start includes provisioning, loading and warming a previously unavailable worker.",
      "serving:2"
    ],
    [
      11,
      "Serverless inference",
      "Serverless inference delegates lifecycle management but can still have startup delays.",
      "serving:2"
    ],
    [
      12,
      "Speculative decoding",
      "Speculative decoding lets a draft propose tokens that a target model verifies.",
      "serving:2"
    ],
    [
      13,
      "Model versioning",
      "A release version identifies weights, tokenizer, prompt and serving configuration together.",
      "serving:3"
    ],
    [
      14,
      "Canary releases",
      "A canary serves a restricted share of real traffic with a candidate version.",
      "serving:3"
    ],
    [
      15,
      "Shadow traffic",
      "Shadowing runs an isolated copy and discards its user-facing output and side effects.",
      "serving:3"
    ],
    [
      16,
      "Drift monitoring",
      "Drift monitoring detects changes in traffic, features, predictions or measured outcomes.",
      "serving:3"
    ],
    [
      17,
      "Latency SLOs",
      "A service level objective sets a measurable target over a defined window.",
      "serving:4"
    ],
    [
      18,
      "Multi-region",
      "Multi-region serving routes work between approved locations with suitable data and capacity.",
      "serving:4"
    ],
    [
      19,
      "Fallback providers",
      "A fallback provider must meet data, interface and quality requirements independently.",
      "serving:4"
    ],
    [
      20,
      "Cost dashboards",
      "Cost dashboards attribute spend to versions, features, retries and useful outcomes.",
      "serving:4"
    ]
  ]
];
const V3TRACKS = [
  [
    "Tenant-aware support API",
    "services:0",
    "A returning customer wants the policy for their own shop. Start with one anonymous route on synthetic data and replace it with a scoped read. Draw the trust boundary and document the HTTP contract.",
    "Replay a request with no key, an extra tenant field, a conflicting key and a valid south account. Include error responses, stream termination and a request after cancellation.",
    "Require 401 for absent credentials, 422 for extra fields and zero cross-shop evidence. Report latency on 120 attempts and explain what changes across processes."
  ],
  [
    "Document intelligence",
    "retrievalstudio:0",
    "Index a Markdown policy and a multi-page document with a table. Save the source version, page, row and quoted offsets. Write a manifest of failed or scanned pages.",
    "Change a value on page two. Reindex only the affected source. Prove the stale quote is gone. Route scans for OCR and manually compare totals against five sampled pages.",
    "Show a before/after manifest, at least ten verified facts, two parse failures and exact source links. Describe merged cells, repeated headers and extraction limits."
  ],
  [
    "Research assistant",
    "agentsstudio:1",
    "Decompose a question into three bounded reads. Store each excerpt and an unresolved list. Fuse BM25 and dense results, then compare a reranked run on the same questions.",
    "Suppress one needed fact, add a contradictory revision and simulate a timeout. Distinguish evidence that was never retrieved from evidence the answer ignored.",
    "Report all-required-source recall, citation precision and latency for each configuration. Include two complete traces and an abstention."
  ],
  [
    "Analytics assistant",
    "productstudio:0",
    "Interview a mock analyst about what counts as open. Record the agreed metric, grain and timezone. Implement fixed intents and a clarifying question for ambiguous dates.",
    "Add two event rows for one case and a second tenant with an identical local ID. Show a failed join and its repair. Compare every answer with hand-authored SQL.",
    "Pass exact-result checks for totals, empty scopes, duplicates and missing values. Show the maximum work per query and how access is enforced."
  ],
  [
    "Voice support",
    "productstudio:1",
    "Use approved local speech samples and hand transcripts. Run recognition, confirm high-impact fields and route the resulting question. Start with text fixtures if a model is unavailable.",
    "Compare digits, mixed-language phrases and short silences. Replay the same transcript through the text baseline to isolate recognition errors.",
    "Present word error rate, critical-field accuracy and median latency. Require confirmation before an action. Distinguish transcript-only checks from audio runs."
  ],
  [
    "Multimodal page search",
    "productstudio:1",
    "Label five queries against ten approved pages. Compare an extracted-text search with a visual ranking. Preserve page IDs when combining results.",
    "Insert a near-duplicate with the wrong amount and a chart without a text layer. Inspect the failure by query type and add a verification stage.",
    "Report recall at three by query type. Include a correctly refused number, the retrieved page and its visual or textual evidence."
  ],
  [
    "Approval workflow",
    "agentsstudio:2",
    "Propose a change, persist a task and request a reviewer decision. Use a file-backed store and versioned artifacts. Keep all actions inside a sandbox ledger.",
    "Change the amount after approval, replay a message, expire an approval and restart after a pending action. Log one state transition per step.",
    "Demonstrate a single committed effect and no unapproved effect. Supply the state diagram and a recovery procedure for an uncertain remote result."
  ],
  [
    "Evaluation service",
    "opsstudio:0",
    "Write a labelling guide. Have two people independently label a sample and record disagreements. Split by source document. Compare two releases on the same input IDs.",
    "Make one release always refuse. Demonstrate where aggregate accuracy is misleading. Vary the cost of wrong answers and missed answers.",
    "Publish the case manifest, paired differences, slice results, coverage floor and an automated stop rule. Save a new blind set after tuning."
  ],
  [
    "Model gateway",
    "modelops:0",
    "Implement one streaming client with a request deadline and per-call budget. Compare a deterministic fixture with an installed model using the same contract.",
    "Inject an incomplete frame, a timeout before data, a timeout after data and a tool argument outside the schema. Track the last safely emitted byte.",
    "Report first-token latency separately from full duration and explain fallback after partial output. Supply cost per successful task, counting retries."
  ],
  [
    "SaaS release rehearsal",
    "delivery:2",
    "Join the scoped API, database, background delivery and metrics in one local stack. Document the readiness check, versions and canary route. Define one service objective and one safety invariant.",
    "Introduce a slower dependency and a revoked grant. Capture the trace and route traffic back. Test that queued work still understands the old schema.",
    "Deliver a reproducible launch command, a dashboard query, an incident timeline, a rollback rehearsal and a short cost estimate for ten times the traffic."
  ]
];
const tracks=[
 ['00','Start from zero','Follow one question through an application, then read and test a short program.','start:0 start:1 start:2 start:3 machine:0 machine:1 machine:2 machine:3 machine:4 firstai:0 firstai:1 firstai:2 firstai:3','Explain one classification mistake and demonstrate how to locate the file you ran.'],
 ['01','From a blank file to a tested program','Run Python, isolate dependencies and commit a tested change. If the shell feels unfamiliar, start with the walkthrough below.','python:0 python:1 python:2 python:3 python:4 python:5 python:6 python:7 python:8 python:11 jsonschemas:0 jsonschemas:2 jsonschemas:4 vscode:2 git:0 linux:0 craft:0 craft:1 craft:2 craft:3','Show a failing input and a passing test. Explain the expected type of each field.'],
 ['02','Use the ML essentials','Learn to read data, reason about vectors and distinguish model errors. Save the rest of classical ML for tasks that need it.','sql:0 sql:2 numpy:0 pandas:0 pandas:5 stats:0 probability:1 linalg:3 linalg:8 ml:3 sklearn:0 sklearn:2 sklearn:3 evaluation:1 evaluation:8','Explain a missed positive, a false alert and how you kept test data separate.'],
 ['03','Understand a language model','Connect the forward pass to tokens, attention and model behaviour. Skip training infrastructure until you have a baseline.','nn:2 transformers:6 transformers:1 llm:0 llm:1 llm:3 llm:4 llm:6 prompting:0 prompting:4 llmapis:0 llmapis:1 llmapis:2 inference:0 inference:2 inference:3','Show a structured answer that passes syntax checks but fails a business rule.'],
 ['04','Build a service','Give your application an explicit contract and distinguish safe retries from duplicate writes.','rest:0 rest:1 fastapi:0 fastapi:2 fastapi:3 fastapi:9 apps:0 apps:1 apps:4 backend:0 backend:2 backend:5','Demonstrate one valid request, one invalid request and one replay with no duplicate effect.'],
 ['05','Make claims traceable','Retrieve real passages, preserve permissions and measure the quality of the evidence separately from the answer.','vectordb:0 vectordb:2 rag:1 rag:2 rag:3 rag:5 llmapis:3 llmapis:4 evidence:0 evidence:2 evidence:3 evidence:4 evidence:5','Show the source span, one failed query and one correct abstention.'],
 ['06','Control actions and permissions','Use an explicit workflow first. Add a model decision only where testing demonstrates a benefit.','agents:0 agents:1 langgraph:2 coord:0 coord:2 coord:4 coord:5 safety:0 safety:2 safety:3 safety:5 llmapis:5','Replay a paused action and demonstrate that revoked permissions are respected.'],
 ['07','Evaluate, release and defend','Compare a baseline with one change, inspect failures and build a portfolio report.','evals:0 evals:1 evals:2 evals:3 evals:5 llmoops:0 llmoops:1 llmoops:2 llmoops:3 llmoops:4 systems:0 systems:2 systems:5 docker:0 serving:0 serving:3 serving:5 projects:7 career:4','Submit PolicyDesk with fresh held-out cases, observed costs or assumptions and a rollback rule.'],
 ['08','Ship a measured release','Set up the field kit. Build a tested vertical slice before adding optional services.','engineering:0 engineering:1 engineering:2 engineering:3 engineering:4 services:0 services:1 services:2 services:3 services:4 modelops:0 modelops:1 modelops:2 modelops:3 retrievalstudio:0 retrievalstudio:1 retrievalstudio:2 retrievalstudio:3 retrievalstudio:4 agentsstudio:0 agentsstudio:1 agentsstudio:2 agentsstudio:3 agentsstudio:4 agentsstudio:5 opsstudio:0 opsstudio:1 opsstudio:2 opsstudio:3 opsstudio:4 delivery:0 delivery:1 delivery:2 delivery:3 productstudio:0 productstudio:1 productstudio:2 desk:0 desk:1 desk:2 operator:0 operator:1 operator:2 relay:0 relay:1 relay:2 ship:0 ship:1 ship:2','Bring a failing case, benchmark and rollback report to the project review.']
];
const gates=[
 ['Problem and ownership','State who uses the result, one thing you built yourself and the failure that matters most.','projects:0'],
 ['Reproducibility','Start from a clean folder. Show a single working command, dependency versions and a known output.','mlops:7'],
 ['Data and boundaries','Demonstrate rejection of a cross-tenant query and a revoked source. Inspect the returned evidence IDs.','safety:5'],
 ['Baseline and held-out cases','Show the same untouched cases scored on a baseline and a candidate. Keep development cases separate.','evals:0'],
 ['Error analysis','Explain a wrong answer and an unnecessary refusal. Trace each back to a component and preserve a regression test.','rag:8'],
 ['Safe tools','Show that a duplicate operation and changed approval cannot produce an unauthorized second effect.','coord:5'],
 ['Performance','Measure median and p95 latency under a named load. State what you included in the timer.','systems:2'],
 ['Economics','Report spend per verified success, including failed calls. Label local cost estimates and all assumptions.','systems:5'],
 ['Release decision','Name a threshold that would block rollout and demonstrate a repeatable rollback.','serving:3'],
 ['Communication','Give a two-minute demo with one failure. Connect each claim to a test, source or output.','projects:8']
];
