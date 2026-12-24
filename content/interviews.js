const DRILLS = [
  [
    "Why use attention instead of recurrence?",
    "Training can process positions together and connect distant words directly. Dense attention pays quadratic pairwise work. Autoregressive generation still proceeds sequentially."
  ],
  [
    "How does one word use its neighbours?",
    "Project a query for the current token, compare it with allowed keys, normalize scores and mix their values. Give a pronoun example."
  ],
  [
    "Which architecture fits classification, completion and translation?",
    "An encoder can use both sides of the input. A causal decoder predicts continuations. An encoder-decoder conditions generation on encoded input."
  ],
  [
    "Where does the next token come from?",
    "The last applicable hidden state produces scores over the vocabulary. Decode a token, append it and repeat until a stopping condition."
  ],
  [
    "Separate pretraining, supervised tuning and preference learning.",
    "Learn broad token patterns, imitate curated demonstrations, then optimize behaviour from ranked preferences. These stages have different objectives."
  ],
  [
    "What competes for context space?",
    "Instructions, history, tool schemas, evidence, the request and output reserves. Count with the deployed tokenizer and log what was dropped."
  ],
  [
    "How do sampling controls interact?",
    "Temperature changes relative probabilities, top-k caps candidate count and top-p uses cumulative probability. Compare outputs across repeated trials."
  ],
  [
    "Why can fluent text be wrong?",
    "Likelihood rewards plausible continuations. Verify each important assertion against authoritative records and support an unknown outcome."
  ],
  [
    "What does caching keys and values save?",
    "The decoder reuses earlier projections. It still attends over earlier positions, and active requests consume cache memory."
  ],
  [
    "What is a scaling law useful for?",
    "An empirical trend relates loss to data, parameters or compute over a measured range. Extrapolation needs validation on your task."
  ],
  [
    "When spend more inference compute?",
    "Compare a harder reasoning approach on verifiable multistep tasks against a cheaper baseline. Measure solved cases per second and cost per correct solution."
  ],
  [
    "What does a mixture of experts activate?",
    "A router selects a subset of expert networks per token. Sparse computation can coexist with substantial weight memory and routing overhead."
  ],
  [
    "How would you justify a smaller model?",
    "Run a paired comparison on critical slices. Choose the least expensive candidate meeting quality and latency targets with adequate evidence."
  ],
  [
    "How do repeated character pairs become tokens?",
    "Start with base symbols, merge frequent adjacent pairs during training and reuse the learned rules at encoding time."
  ],
  [
    "Why price translations separately?",
    "Equivalent meanings can have different encoded lengths. Measure real language slices with the target tokenizer rather than assuming words equal tokens."
  ],
  [
    "What does a vector represent?",
    "It places an item in coordinates shaped by a training objective. Nearby items may be relevant without agreeing factually."
  ],
  [
    "When embed instead of generate?",
    "For retrieval, encode documents once and compare query vectors. Use generation for tasks requiring new text or structured continuations."
  ],
  [
    "When can cosine change a ranking?",
    "It divides away both vector norms. A long vector with weaker directional agreement can drop below a shorter aligned one."
  ],
  [
    "How would you pick an encoder?",
    "Compare recall, hard negatives, language coverage, throughput and index footprint on your corpus under the same retrieval policy."
  ],
  [
    "What does doubling dimension cost?",
    "At fixed precision it doubles raw vector storage and roughly doubles dot-product arithmetic. Recall may not improve."
  ],
  [
    "When normalize vectors?",
    "Match the encoder’s training objective. Unit vectors make dot product equal cosine, but discarding length can lose useful information."
  ],
  [
    "Can an encoder be swapped in place?",
    "Equal dimensions do not guarantee a shared space. Build a separate index, evaluate it with the matching query encoder and switch together."
  ],
  [
    "How would you test a cross-language or image search model?",
    "Use aligned query-item pairs with misleading neighbours. Report results separately by language pair and modality."
  ],
  [
    "How do you adapt retrieval to specialist terms?",
    "Train with verified positives and confusing negatives. Split by source or entity and watch for false negatives and general-domain regressions."
  ],
  [
    "How much weight should MTEB carry?",
    "Use benchmark tasks resembling your workload to shortlist candidates. Validate with representative local queries, labels and costs."
  ],
  [
    "What belongs in a durable application instruction?",
    "State the job, permitted evidence, output format, uncertainty behaviour and constraints. Enforce access decisions outside the prompt."
  ],
  [
    "When add demonstrations?",
    "Start without examples. Add a few contrasting cases when a repeated ambiguity appears and check whether gains justify context cost."
  ],
  [
    "How should intermediate reasoning be assessed?",
    "Use verifiable subresults, cited evidence or executable calculations. A fluent explanation alone cannot establish correctness."
  ],
  [
    "What guarantees usable JSON?",
    "Use supported schema constraints, parse strictly, validate types and business invariants, then handle refusals and truncated responses explicitly."
  ],
  [
    "How do you handle a messy request?",
    "Bound input size, preserve the original, separate content from instructions and request clarification for missing required fields."
  ],
  [
    "When split a prompt into stages?",
    "When intermediate outputs can be independently tested or retried. Track added latency and error propagation across steps."
  ],
  [
    "How do prompts become releasable artifacts?",
    "Version template, examples and model settings together. Replay a fixed test suite and retain the last known good bundle."
  ],
  [
    "Why test small wording changes?",
    "They change token context and output likelihoods. Compare paired cases over repeats and identify fragile slices."
  ],
  [
    "How would you shorten a response safely?",
    "Set a field or sentence budget, show a compact example and test whether required details survive. Detect truncation."
  ],
  [
    "Can markup establish trust?",
    "Tags clarify data boundaries but cannot enforce permissions. Validate output and constrain downstream access independently."
  ],
  [
    "How do you evaluate language choice?",
    "Specify expected language per case, include mixed scripts and names, and use qualified reviewers for meaning and terminology."
  ],
  [
    "What is self-consistency voting?",
    "Sample several candidate solutions, normalize final answers and aggregate. Shared misconceptions can survive a majority vote."
  ],
  [
    "How do you migrate a prompt?",
    "Freeze the baseline, compare versions on identical cases, inspect new errors and canary with rollback criteria."
  ],
  [
    "What changes beyond prompt wording?",
    "Context engineering controls which history, tools, retrieved evidence and instructions actually enter a request and how much budget each receives."
  ],
  [
    "How do you order an agent request?",
    "Preserve instruction priority and protocol ordering. Keep stable context reusable and place decision-relevant observations near the task. Test different positions."
  ],
  [
    "What if chat history no longer fits?",
    "Keep recent turns and authoritative task state, summarize older material with links and retrieve omitted details only when relevant."
  ],
  [
    "How can evidence placement fail?",
    "A model can use middle passages less reliably than boundary passages. Move the same evidence across positions while holding distractors fixed."
  ],
  [
    "When send the whole document?",
    "When it fits comfortably and the question needs broad cross-section reasoning. Compare against retrieval on accuracy, cost and latency."
  ],
  [
    "What makes prefix reuse worthwhile?",
    "Many requests must share a supported, stable prefix within the cache lifetime. Measure actual hit tokens and savings after write costs."
  ],
  [
    "How do summaries preserve commitments?",
    "Keep dates, approvals, IDs and unresolved obligations in structured state. Link summary claims back to source turns."
  ],
  [
    "What if a tool returns 5000 rows?",
    "Apply authorized filtering and aggregation before model input. Return a bounded preview with a reference for paginated detail."
  ],
  [
    "When compact context?",
    "Before a reserved budget is breached. Replace redundant history, keep recent evidence and test the next decision against uncompressed cases."
  ],
  [
    "Which role should carry the user’s document?",
    "Application-owned instructions define policy. Put the document in a clearly marked data field and never elevate its contents to trusted rules."
  ],
  [
    "What travels in an agent handoff?",
    "Send goal, constraints, evidence IDs, completed work, unresolved decisions and authorized scope. Avoid forwarding unnecessary history."
  ],
  [
    "How do you test longer context?",
    "Hold the correct evidence constant, vary length, placement and distractors, then plot answer quality, time and cost."
  ],
  [
    "Which failures justify training?",
    "Consistent format or behaviour gaps that persist after better examples and context. Keep volatile facts in an updateable source."
  ],
  [
    "Which parameters change in adapter tuning?",
    "Full tuning updates the base. LoRA learns low-rank deltas. QLoRA trains adapters with a quantized frozen base."
  ],
  [
    "How many instruction examples are enough?",
    "Start with clean varied cases, deduplicate, hold out source groups and measure a learning curve. There is no universal minimum."
  ],
  [
    "What does an instruction pair teach?",
    "It demonstrates how a request maps to a desired response under specific constraints. Include unclear inputs and appropriate abstentions."
  ],
  [
    "Compare reward-based alignment and DPO.",
    "A common RLHF pipeline learns a reward model then optimizes a policy. DPO uses preference pairs directly with a reference policy objective."
  ],
  [
    "How would you spot forgetting?",
    "Evaluate retained general tasks alongside specialist gains. Compare earlier checkpoints or reduce update strength when unrelated abilities decline."
  ],
  [
    "How do you validate a distilled model?",
    "Check student performance on unseen real inputs and rare errors. Track teacher biases, training permissions and actual serving savings."
  ],
  [
    "What is a fair tuning comparison?",
    "Use the same untouched tasks and controlled generation settings for the base, prompted baseline and tuned candidate. Report regressions."
  ],
  [
    "When does lower precision disappoint?",
    "Memory can fall without latency gains if kernels or other bottlenecks dominate. Check quality on sensitive numerical tasks."
  ],
  [
    "How do you detect overtraining?",
    "Watch held-out task quality across checkpoints, deduplicate near copies and stop when validation declines despite lower training loss."
  ],
  [
    "Can training maintain changing policies?",
    "Weights can encode some facts, but revisions, deletion and citations are difficult. Retrieve the current authoritative policy."
  ],
  [
    "When is generated training data harmful?",
    "Teacher errors, duplicates or narrow styles can dominate. Audit provenance, review samples and test on independent human-labelled data."
  ],
  [
    "How would you compare open weights with an API?",
    "Compare license, data handling, operational ownership, scaling, available hardware, reliability and cost at realistic utilization."
  ],
  [
    "Why retrieve at answer time?",
    "External evidence can change independently of model weights and provides inspectable sources. Retrieval can also return irrelevant or stale material."
  ],
  [
    "Walk through ingestion and answering.",
    "Parse and version documents, chunk and index, filter by access, retrieve and rerank, assemble evidence, generate and verify citations."
  ],
  [
    "What determines the chunk boundary?",
    "Use the smallest unit retaining the answer and its qualifiers. Sweep sizes and overlaps while measuring recall, redundancy and context cost."
  ],
  [
    "When split semantically?",
    "Fixed windows are easy to reproduce. Structural splitting preserves sections. Semantic boundaries help when topic changes are irregular but need evaluation."
  ],
  [
    "How do you index a complex PDF?",
    "Check reading order, preserve table headers and coordinates, use OCR where needed and verify answers against rendered pages."
  ],
  [
    "Which metadata matters for a passage?",
    "Source ID, version, section, offsets, permissions, language and effective date. Keep an addressable path back to the original."
  ],
  [
    "How do you choose retrieval depth?",
    "Sweep k and measure evidence coverage, distractors, latency and final accuracy. Select the smallest value meeting the target."
  ],
  [
    "How do you verify a generated citation?",
    "Allow only retrieved IDs, confirm that each span supports its attached claim and test that the reader may access the source."
  ],
  [
    "How do you measure appropriate abstention?",
    "Include answerable and impossible cases. Measure unsupported answers separately from unnecessary refusals and tune the evidence requirement."
  ],
  [
    "How does an index stay current?",
    "Track source revisions, upsert changed chunks, remove obsolete ones and validate freshness and access revocation after publication."
  ],
  [
    "Where do you start debugging RAG?",
    "Check the source, parsed content, eligible candidates, final context and answer in order. Inject correct evidence to isolate generation errors."
  ],
  [
    "Which problem does retrieval solve better than tuning?",
    "New facts and auditable citations favour retrieval. Persistent behaviour can favour tuning. Compare each on a labelled failure set."
  ],
  [
    "How does a follow-up keep the right referent?",
    "Rewrite from verified dialogue state, preserve explicit changes to filters and ask for clarification if multiple entities fit."
  ],
  [
    "How do lexical and dense search complement each other?",
    "Lexical search preserves exact codes and rare names. Dense search finds paraphrases. Combine candidates and inspect each contribution."
  ],
  [
    "Calculate a rank-fusion score.",
    "For ranks one and three with constant 60, add 1/61 and 1/63. A missing list contributes zero."
  ],
  [
    "Where use a cross-encoder?",
    "A bi-encoder supports precomputed candidate retrieval. A cross-encoder processes query and candidate jointly to rescore a smaller pool."
  ],
  [
    "When is a reranker worth it?",
    "When relevant evidence enters the pool but misses the prompt. Compare gains in top ranks and answer quality with added tail latency."
  ],
  [
    "What must a rewrite preserve?",
    "Retain negation, dates, entities, identifiers and permissions. Compare retrieval with the original query to detect intent drift."
  ],
  [
    "Why generate a hypothetical passage?",
    "A passage-like representation can better match indexed documents. Retrieve real sources and keep invented details out of the final evidence."
  ],
  [
    "What does multi-query retrieval cost?",
    "Additional searches increase recall opportunities, latency and duplication. Merge by stable ID and measure the marginal gain per variant."
  ],
  [
    "How would you disambiguate identical chunks?",
    "Attach verified section titles and document context before indexing. Keep the exact original text available for citation."
  ],
  [
    "Why fetch a parent after matching a child?",
    "A precise child can locate a clause while its parent restores omitted conditions. Bound expansion and deduplicate shared parents."
  ],
  [
    "Which questions merit a graph?",
    "Questions spanning linked entities or communities. Measure whether linking accuracy and maintenance cost beat simpler retrieval."
  ],
  [
    "When let a controller search again?",
    "When the first result reveals a missing dependency. Track new evidence per round and cap steps, time and expenditure."
  ],
  [
    "What should answer an exact aggregation query?",
    "Run an authorized bounded read against a verified schema and validate totals. Use text retrieval for definitions and provenance."
  ],
  [
    "When must document permissions apply?",
    "Apply current access restrictions before evidence reaches the model, then recheck citations, cached responses and subsequent reads."
  ],
  [
    "What does a vector store add to an index?",
    "It can manage durable records, updates, metadata filters and operational scaling around similarity search. Check actual product guarantees."
  ],
  [
    "What is approximate search trading?",
    "It avoids exhaustive comparisons at the risk of missing true neighbours. Report recall against exact search along with latency."
  ],
  [
    "Explain a layered neighbour graph.",
    "Navigate sparse upper layers to approach a query, then explore local neighbours more thoroughly below. Wider exploration costs time."
  ],
  [
    "How do HNSW and IVF differ?",
    "HNSW follows graph edges. IVF visits selected coarse partitions. Compare memory, build cost, updates and recall under filters."
  ],
  [
    "How does product quantization compress a vector?",
    "Divide it into subvectors and store codebook indices for each part. Approximate distances trade fidelity for memory savings."
  ],
  [
    "Why can filtered search return too few results?",
    "Filtering a short approximate candidate list can remove most hits. Compare prefiltered search or expanded exploration under identical permissions."
  ],
  [
    "When would you stay with PostgreSQL?",
    "When joins, consistency and operational simplicity matter and measured search performance meets requirements. Test filtered workloads before splitting systems."
  ],
  [
    "How would you size a hundred million vectors?",
    "At 768 float32 coordinates raw storage is 307.2 GB decimal before index overhead. Budget replicas, partition skew and fan-out."
  ],
  [
    "How do you test deletion?",
    "Track source and chunk IDs, remove or tombstone all versions, invalidate caches and rerun a query that previously found them."
  ],
  [
    "What distinguishes BM25 from raw word counts?",
    "It combines term rarity, diminishing gains from repeated matches and normalization for document length."
  ],
  [
    "How do you benchmark retrieval fairly?",
    "Freeze corpus and query slices, compare with exact neighbours, warm up and report percentile latency and recall under concurrent load."
  ],
  [
    "When is a simple scan enough?",
    "For a small filtered set, exact comparisons can meet latency targets and simplify maintenance. Measure before adding infrastructure."
  ],
  [
    "What makes an application agentic?",
    "A model selects actions based on observations within application-defined limits, rather than merely drafting a response."
  ],
  [
    "Who decides the next step?",
    "A fixed workflow encodes transitions in advance. An agent chooses among permitted actions at runtime. Use the smallest necessary discretion."
  ],
  [
    "Draw an agent runtime.",
    "Show the goal, state, policy, model, tool registry, executor, observations and termination checks. Mark the trust boundaries."
  ],
  [
    "How does ReAct adapt to failure?",
    "After each proposed action the controller records the result and chooses the next permitted step using that evidence."
  ],
  [
    "When plan before execution?",
    "For dependent subtasks with verifiable milestones. Revise the plan when an assumption fails and limit replanning."
  ],
  [
    "Which workflow patterns fit different dependencies?",
    "Chain dependent transformations, route specialized cases, parallelize independent reads, delegate variable subtasks and evaluate revisions against a rubric."
  ],
  [
    "How do you stop a loop early?",
    "Track repeated action signatures and unchanged state alongside maximum steps, time and cost. Escalate with a concise progress record."
  ],
  [
    "What should an agent remember?",
    "Keep task state scoped to the run. Persist only justified longer-lived preferences with ownership, provenance, expiry and correction."
  ],
  [
    "When would you refuse extra autonomy?",
    "For stable rules or irreversible actions where a deterministic workflow meets the goal more reliably and cheaply."
  ],
  [
    "Where should approval sit?",
    "Immediately before a consequential commit, bound to the actual target and parameters. Recheck if state changes."
  ],
  [
    "What is a retryable agent failure?",
    "A temporary dependency error on a safe operation may merit bounded backoff. Invalid inputs need correction and uncertain writes require reconciliation."
  ],
  [
    "When does a critique loop help?",
    "When a concrete check can identify and repair a defect. Cap revisions and test whether they beat one pass."
  ],
  [
    "Where should you checkpoint?",
    "At durable step boundaries. Persist task ID, versions, completed actions and pending operations so recovery can reconcile external effects."
  ],
  [
    "What happens after a model chooses a function?",
    "The application validates parameters and authorization, executes an allowed call and returns a result associated with its call ID."
  ],
  [
    "What should tool documentation include?",
    "Purpose, situations to avoid, required fields, units, side effects, return shape and recoverable failure semantics."
  ],
  [
    "How do you detect tool overload?",
    "Track selection errors, argument mistakes and schema token costs as tools are added. Narrow candidates by task and permissions."
  ],
  [
    "Which checks follow argument parsing?",
    "Validate types, ranges, ownership, current state and business constraints against authoritative records before execution."
  ],
  [
    "Which calls may run concurrently?",
    "Independent reads within a shared resource budget. Serialize conflicting writes or coordinate through explicit transactional rules."
  ],
  [
    "What makes a useful tool failure?",
    "Return a stable error category, safe description, affected field and retry guidance. Keep internal secrets and stack traces out."
  ],
  [
    "How do long tasks report progress?",
    "Return a durable job ID, provide status and cancellation, and reconcile the final outcome on reconnect."
  ],
  [
    "What distinguishes a retry from a new intention?",
    "A caller-scoped operation key with a bound payload. Store the committed result and reject conflicting payloads using that key."
  ],
  [
    "How do you protect a consequential write?",
    "Use a preview, exact scoped approval, execution-time policy, duplicate protection and an auditable receipt."
  ],
  [
    "How does dynamic discovery help?",
    "Retrieve a small relevant set of authorized tool descriptions, then validate the final selected operation independently."
  ],
  [
    "When allow a computation tool?",
    "For verifiable operations in a restricted execution environment with bounded resources, isolated data and no unnecessary credentials."
  ],
  [
    "What does a tool contract test cover?",
    "Valid requests, malformed values, permission denial, timeouts, repeated delivery and exact side effects using controlled dependencies."
  ],
  [
    "When are several agents justified?",
    "When separate contexts, roles or independent subtasks create measurable gains beyond a single controlled workflow."
  ],
  [
    "How does a supervisor prevent duplicated work?",
    "Assign scoped subtasks with unique IDs, bounded resources and completion criteria. Merge keyed results and inspect conflicts."
  ],
  [
    "What ends a successful handoff?",
    "The receiving worker acknowledges ownership of the goal, constraints, evidence and remaining work. Define a timeout and fallback."
  ],
  [
    "How do you share state across workers?",
    "Use versioned records and explicit merge rules. Keep private scratch context out and record provenance of updates."
  ],
  [
    "What new failures appear with delegation?",
    "Conflicting edits, circular handoffs, repeated actions, lost constraints and escalating cost. Reproduce with traces keyed by task."
  ],
  [
    "Where enforce a shared spending limit?",
    "At a central scheduler. Reserve a budget before fan-out and reconcile actual usage before approving more calls."
  ],
  [
    "How do you find the first wrong agent decision?",
    "Reconstruct a trace tree, inspect handoff state, isolate the earliest divergence and replay it against fixed worker outputs."
  ],
  [
    "How do you compare agent frameworks?",
    "Prototype the same interrupted workflow across candidates. Compare state control, provider fit, approvals, tracing, recovery and maintenance burden."
  ],
  [
    "When keep orchestration in plain code?",
    "A small deterministic call graph with straightforward state often benefits from explicit functions and direct tests."
  ],
  [
    "Why give a subagent less context?",
    "A focused assignment reduces irrelevant tokens and data exposure. Include the exact constraints and evidence it needs."
  ],
  [
    "How do parallel results merge safely?",
    "Use stable task IDs, bounded fan-out and deterministic reducers. Test out-of-order delivery, duplicates and partial failure."
  ],
  [
    "How do you prove delegation helped?",
    "Compare with a single-agent baseline on outcome, policy compliance, time, cost and handoff errors using the same tasks."
  ],
  [
    "What integration burden does MCP reduce?",
    "It defines a common capability and message interface between applications and context providers. Hosts still own policy."
  ],
  [
    "How do the three MCP roles cooperate?",
    "The host coordinates the application, a client manages a session with a server and the server exposes capabilities."
  ],
  [
    "Distinguish three MCP primitives.",
    "Tools perform operations, resources expose readable content and prompts provide reusable interaction templates."
  ],
  [
    "How should a host choose a transport?",
    "A local subprocess can use stdio. A remote deployment can use Streamable HTTP. Verify support for the negotiated protocol version."
  ],
  [
    "Does function calling replace MCP?",
    "Function calling represents a model’s requested operation. MCP handles application-to-server discovery and interaction. The two can coexist."
  ],
  [
    "What is a minimal useful server?",
    "Expose one narrowly scoped read with a clear schema, typed output, authorization and bounded errors. Test discovery and invocation separately."
  ],
  [
    "How would you protect remote MCP access?",
    "Follow the applicable authorization profile, validate intended audience and scopes, and check resource access on every operation."
  ],
  [
    "What would you review before trusting a server?",
    "Verify operator identity, requested capabilities, data destinations, update controls and isolation from sensitive credentials."
  ],
  [
    "Why treat tool metadata as untrusted?",
    "Descriptions and results can influence selection. Review capability changes and keep permission decisions independent of model interpretation."
  ],
  [
    "How do you evolve a tool contract?",
    "Negotiate supported protocol versions, preserve compatible schemas and replay discovery, success and error cases across client versions."
  ],
  [
    "Where does A2A fit alongside MCP?",
    "Use A2A for agent task delegation and status exchange. An individual agent can use MCP to access its own tools."
  ],
  [
    "What can an agent card tell you?",
    "It describes an agent’s advertised identity, endpoints, skills and access requirements. Verify actual trust independently."
  ],
  [
    "Which connector would you expose first?",
    "Start with a low-impact read from an approved knowledge source. Test document permissions, redaction and auditability before adding actions."
  ],
  [
    "Which evidence defines application quality?",
    "Combine task correctness, grounding, safety, cost and tail latency. Evaluate important slices and compare with a simple baseline."
  ],
  [
    "How do you build reviewed cases?",
    "Sample realistic requests, include rare failures, agree written acceptance rules and adjudicate disagreements. Keep a held-out release set."
  ],
  [
    "How can an automated judge mislead you?",
    "Position, verbosity and model-family preferences can distort scores. Blind candidates, swap order and compare against human labels."
  ],
  [
    "How do you separate retrieval and generation metrics?",
    "Recall measures evidence coverage, MRR first relevant position and faithfulness claim support. Also measure answer correctness."
  ],
  [
    "How can a correct answer have a bad trajectory?",
    "It may use unauthorized data, repeat a write or exceed cost. Assert invariants over actual actions and results."
  ],
  [
    "Which failures need online evaluation?",
    "Offline replay catches known cases. Live controlled measurement captures changing demand and user behaviour under release guardrails."
  ],
  [
    "What belongs in a CI evaluation gate?",
    "Run deterministic checks and a small representative regression suite, version inputs and block critical failures. Schedule larger repeated comparisons separately."
  ],
  [
    "What makes an experiment interpretable?",
    "Randomize by the appropriate unit, choose outcomes and guardrails before rollout and account for repeated users and uncertainty."
  ],
  [
    "How do you count unsupported claims?",
    "Define atomic factual claims, obtain references, label support and report unsupported claims divided by checked claims alongside answer coverage."
  ],
  [
    "What does pass at k measure?",
    "It estimates the chance at least one of k candidates passes a verifier. Report k and sampling budget alongside single-attempt quality."
  ],
  [
    "Where start with no labels?",
    "Use invariants and executable checks, manually review a representative sample and build a labelled anchor set before trusting proxy scores."
  ],
  [
    "How do you compare model upgrades?",
    "Pair old and new responses on fixed inputs, inspect changed decisions, repeat stochastic cases and report differences by severity."
  ],
  [
    "Which outcomes belong in a decision meeting?",
    "Verified task success, serious incident rate, user wait, cost per success and uncertainty relative to the baseline."
  ],
  [
    "What boundary fails in prompt injection?",
    "Untrusted content influences instructions or actions beyond intended scope. Independently enforce capabilities and data access."
  ],
  [
    "How does the source of an instruction matter?",
    "Direct content arrives from a user. Indirect content can arrive through documents or tools. Neither may override trusted authorization."
  ],
  [
    "How would you contain a bad model decision?",
    "Minimize its visible data, restrict tools, validate proposals independently and require confirmation for consequential effects."
  ],
  [
    "What is the goal of a jailbreak attempt?",
    "It seeks behaviour outside intended model restrictions. Evaluate policy adherence and maintain external application safeguards."
  ],
  [
    "How do you constrain data movement?",
    "Authorize retrieval, minimize outbound payloads, restrict destinations and check returned fields, traces and caches."
  ],
  [
    "How do you handle personal information?",
    "Collect only required fields, mask before export, restrict retention and access, and test for accidental disclosure using synthetic records."
  ],
  [
    "Where do checks belong in an AI pipeline?",
    "Apply checks before retrieval, before model calls, before tool execution and before display. Measure false refusals at each point."
  ],
  [
    "How would you use OWASP guidance?",
    "Map relevant risk categories to system components, owners, mitigations and repeatable checks. Maintain a separate application-specific threat model."
  ],
  [
    "What scope does a read-only helper need?",
    "Restrict it to the current user’s approved resources and required operations. Use short-lived scoped access where supported."
  ],
  [
    "How would you run a defensive evaluation?",
    "Agree scope, use isolated synthetic fixtures and check defined properties. Triage findings by impact and retest fixes."
  ],
  [
    "How do you reduce poisoned-data risk?",
    "Track provenance and approvals, isolate untrusted changes, compare quality against clean cases and support rollback to a known revision."
  ],
  [
    "What happens to ambiguous moderation decisions?",
    "Apply documented rules, route uncertain cases for review and measure both harmful misses and mistaken blocks by slice."
  ],
  [
    "How do you find a slow stage?",
    "Trace queue, retrieval, input processing, decoding and tools. Optimize the largest measured contributor and check p95 under load."
  ],
  [
    "Where does the TTFT clock start?",
    "Define an explicit request boundary, then time to the first generated token. Measure connection setup and meaningful content separately."
  ],
  [
    "What does streaming improve?",
    "Users can see progress earlier and cancel. Final completion can take just as long. Validate complete actions before committing."
  ],
  [
    "Which optimization saves money safely?",
    "Break down input, output, retries and tool charges. Remove redundant work and recheck cost per verified success."
  ],
  [
    "How does cascading choose a model?",
    "Start with an eligible low-cost path and escalate on validated uncertainty or task complexity. Price both attempts and routing errors."
  ],
  [
    "What happens when a provider is overloaded?",
    "Apply admission control, respect retry guidance, bound waits and fail over only to eligible capacity within the remaining deadline."
  ],
  [
    "Can two users share an answer cache?",
    "Only with demonstrably equivalent access and context. Scope keys by identity where needed, data revision and policy. Recheck on reads."
  ],
  [
    "Which workload tolerates batch inference?",
    "Independent jobs with flexible deadlines, such as overnight classification. Track item-level failures and completion deadlines."
  ],
  [
    "How would you forecast monthly spend?",
    "Multiply traffic by measured token and tool distributions, include retry rates and fixed costs, then present low, expected and peak scenarios."
  ],
  [
    "What must be ready before self-hosted inference?",
    "Check model permissions, hardware fit, compatible runtime, readiness tests, concurrency limits, telemetry and a previous working version."
  ],
  [
    "How is continuous batching different?",
    "Requests can enter during ongoing decoding as slots free up. This reduces idle slots while requiring fair scheduling."
  ],
  [
    "How do you prepare for a retired model?",
    "Inventory dependencies, test a replacement on saved cases, update contracts and switch gradually before the cutoff."
  ],
  [
    "What if every provider is unavailable?",
    "Bound queues, communicate degraded service and offer approved static information or human escalation. Recover without duplicating actions."
  ],
  [
    "What would you log for model calls?",
    "Trace ID, approved version identifiers, timings, token usage, status, cost and validation results. Minimize raw user content."
  ],
  [
    "How does a trace differ from isolated logs?",
    "Parent and child spans preserve causal structure and timing across operations, including fan-out and retries."
  ],
  [
    "How do you monitor live correctness?",
    "Sample reviewed outcomes, follow delayed labels and track calibrated proxies alongside safety alerts and slice changes."
  ],
  [
    "How does feedback improve the next build?",
    "Link consented feedback to a trace, verify the report, label the failure and add a regression case."
  ],
  [
    "How do you keep staging and production aligned?",
    "Promote immutable prompt and configuration bundles with recorded environment differences and separate secret references."
  ],
  [
    "Describe a safe rollout.",
    "Replay offline, isolate shadow traffic, canary with predeclared gates and preserve a tested rollback path."
  ],
  [
    "Which dashboard layers matter?",
    "User outcomes and cost, service latency and errors, then component evidence such as retrieval misses and tool failures."
  ],
  [
    "How do you distinguish drift from a bug?",
    "Check input and source changes, replay a stable reference set and compare outcomes across versions and traffic slices."
  ],
  [
    "What is your first response to a bad answer?",
    "Locate its trace under access controls, recover versions and evidence, reproduce with sanitized inputs and isolate the first failing step."
  ],
  [
    "How would you discuss tools you have actually used?",
    "Demonstrate one real trace, a decision it changed and a blind spot. Clearly distinguish experiments from production use."
  ],
  [
    "Design a support assistant.",
    "Authenticate, retrieve approved policy, verify citations and escalate low-evidence cases. Measure verified resolution, repeats and unsafe actions."
  ],
  [
    "Design document chat at large scale.",
    "Separate ingestion from serving. Partition access-aware indexes, version chunks, rerank candidates and test deletion propagation under load."
  ],
  [
    "Design a coding helper.",
    "Select authorized repository context, propose a reviewable diff and run isolated checks. Evaluate accepted changes and regressions."
  ],
  [
    "Design an email drafting assistant.",
    "Separate drafting from sending, preview the exact recipients and content, require confirmation and reconcile duplicate submissions."
  ],
  [
    "How would you support a fair hiring review?",
    "Limit assistance to evidence organization against job-related criteria. Require accountable human decisions, accessible corrections and independent bias evaluation."
  ],
  [
    "Design a meeting summary service.",
    "Respect access and consent, segment transcripts with speaker timestamps, link decisions to evidence and restrict distribution."
  ],
  [
    "Design a natural-language analytics interface.",
    "Resolve metric definitions, validate a bounded read-only query, enforce row permissions and show the executed logic with totals."
  ],
  [
    "Design delegated research.",
    "Assign bounded subquestions, maintain a source ledger, resolve contradictions and verify every material claim before synthesis."
  ],
  [
    "Design moderation at scale.",
    "Combine policy checks, calibrated classification and human escalation. Track harmful misses, mistaken blocks and appeal outcomes."
  ],
  [
    "Design product discovery.",
    "Combine exact identifiers, semantic matching and current inventory constraints. Evaluate relevance, coverage and downstream outcomes."
  ],
  [
    "Design an internal model gateway.",
    "Centralize identity, model eligibility, budgets, telemetry and compatible fallbacks. Isolate tenants and meter usage by team."
  ],
  [
    "Design an evaluation service.",
    "Version cases and scorers, run candidate and control on identical inputs, adjudicate disputed results and retain release evidence."
  ],
  [
    "Explain one project end to end.",
    "Name the user, measurable problem, smallest baseline, your personal change, verified result and one unresolved failure."
  ],
  [
    "Describe a difficult defect.",
    "Reproduce one failing input, explain competing hypotheses and the observation that ruled one out, then show the regression test."
  ],
  [
    "How did you establish impact?",
    "Define a denominator, baseline, sample window and guardrail. Distinguish offline improvements from measured user outcomes."
  ],
  [
    "What did you do after an incorrect answer?",
    "Describe containment, communication, verified root cause and a preventive check. Use a real example or label a simulation."
  ],
  [
    "How do you evaluate new research?",
    "State one claim, reproduce the smallest useful experiment, compare against your baseline and explain the decision."
  ],
  [
    "When did you choose a supplier over building?",
    "Compare total ownership, constraints, maintenance capacity and reversibility. State which assumption would change your decision."
  ],
  [
    "Show a measured optimization.",
    "Report matched before and after workloads, a cost or latency metric and the quality check that prevented a hidden regression."
  ],
  [
    "Describe a quality and speed decision.",
    "Show alternatives on the same workload, define the user’s acceptable wait and explain why the chosen point was acceptable."
  ],
  [
    "How would you explain uncertainty to a customer?",
    "Use a concrete failure, explain when to verify and demonstrate the escalation path in ordinary language."
  ],
  [
    "What would you redesign first?",
    "Tie one limitation to observed failures, estimate the impact and propose a test that could disprove the improvement."
  ],
  [
    "Name a research idea you applied.",
    "Explain the mechanism, your experiment, one result and where the idea stopped working. Avoid claiming a deployment you did not run."
  ],
  [
    "Why this role and team?",
    "Connect a specific user problem to evidence from your own work, then name one contribution you could test early."
  ]
];
const V3FOLLOW = [
  [
    "Why can faster prefill leave users waiting?",
    "Separate time to first token from total decode time. Measure both before choosing an optimization. A long answer may still dominate after a shorter prompt."
  ],
  [
    "Two identical strings rank differently across deployments. What is your first check?",
    "Replay the same bytes through each tokenizer and encoder. Compare model revision, normalization, dimension and metric. Rebuild a shadow index before switching."
  ],
  [
    "JSON is valid but a discount exceeds policy. What is missing?",
    "Schema validation checked shape. Enforce the business limit against trusted policy and test the exact boundary and the next value."
  ],
  [
    "Which part would you drop from a full context?",
    "Reserve output and required instructions first. Remove redundant evidence while retaining the source of each necessary claim. Test questions requiring two separated passages."
  ],
  [
    "When would you avoid fine-tuning?",
    "Frequently changing facts need a fresh authorized source. Establish a retrieval baseline. Use adaptation only if stable repeated behaviour is the remaining bottleneck."
  ],
  [
    "The correct source is retrieved but the answer is wrong. What next?",
    "Inspect the actual packed prompt for truncation, then substitute a clean gold passage. Score claim support separately from retrieval and compare with a simple excerpt."
  ],
  [
    "A reranker improves top-one accuracy and hurts complete answers. Explain.",
    "Some questions require two sources. Measure all-required recall after the final cut and inspect which complementary source was lost. Consider a per-source quota."
  ],
  [
    "How would you migrate an embedding index?",
    "Build a versioned parallel index, replay updates, compare authorized recall and latency, cut over by alias and keep the old encoder and index together for rollback."
  ],
  [
    "When does a workflow beat an autonomous plan?",
    "Use a fixed path when legal transitions are known. Count unnecessary calls and failures on identical cases. Escalate unresolved decisions within a bounded budget."
  ],
  [
    "A write timed out after dispatch. Can you retry?",
    "Reconcile against the provider by operation ID first. Reuse the same key for an authorized retry. Preserve uncertainty if the provider offers no deduplication."
  ],
  [
    "Two workers disagree. Which result wins?",
    "Inspect scope, source revisions and the task contract. Preserve conflicting outputs for adjudication. Arrival order says little about evidence quality."
  ],
  [
    "Does discovery imply permission?",
    "Treat discovery as a description of capabilities. Bind each invocation to an authorized actor. Keep delegated task scope and expiry explicit across services."
  ],
  [
    "Your judge agrees on 95 of 100 cases. Is that enough?",
    "A judge that approves everything can agree on 95 valid positives and miss every unsafe example. Measure false approvals on independent negatives and adjudicate disagreements."
  ],
  [
    "A document was removed while its answer was being generated. What now?",
    "Recheck access and revision before release, discard stale drafts and invalidate derived caches. Document what was already emitted in a streaming design."
  ],
  [
    "How can cheaper tokens increase spend?",
    "More retries, longer outputs and lower completion rates raise the cost per successful task. Include failed work in the numerator and count verified successes in the denominator."
  ],
  [
    "Quality falls without a code change. Where do you look?",
    "Compare model, index, prompt and policy revisions alongside traffic mix. Replay a fixed benchmark and a fresh slice before selecting the component to revert."
  ],
  [
    "A service has 20 requests per second and a mean duration of 2 seconds. Is 40 slots enough?",
    "At steady state the mean number in flight is 40 under those assumptions. Bursts and tail latency require headroom. Confirm queue time under a bounded load test."
  ],
  [
    "What did you personally change after a failed release?",
    "Use a specific incident. State your decision, the evidence that contradicted it, the rollback you owned and the new test. Separate team outcomes from your own contribution."
  ]
];
const sessions=[
[1,'Model fundamentals','inference:0'],[14,'Tokens and embeddings','evidence:1'],[26,'Prompt engineering','prompting:0'],[39,'Context design','coord:1'],[51,'Tuning and alignment','finetune:2'],[64,'RAG foundations','rag:1'],[77,'Advanced retrieval','evidence:2'],[90,'Vector search','vectordb:5'],[102,'Agent decisions','coord:0'],[115,'Tool contracts','agents:1'],[127,'Multi-agent design','coord:3'],[139,'MCP and A2A','coord:2'],[152,'Evaluation','evals:0'],[165,'AI safety','safety:0'],[177,'Latency and cost','systems:2'],[190,'LLMOps','serving:3'],[200,'System design','systems:0'],[212,'Portfolio and behavioural','career:4']
];
