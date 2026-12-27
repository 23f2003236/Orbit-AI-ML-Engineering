registerChapter({
  "id": "rag",
  "icon": "📚",
  "level": "L5",
  "name": "RAG",
  "desc": "The #1 GenAI job skill — build retrieval-augmented systems that are correct and fast.",
  "intro": [
    "Retrieval-augmented generation first looks up evidence and then asks a model to use it. A policy answer can therefore cite a document revised after the model was trained.",
    "Delete the only supporting passage. A reliable system should abstain or request evidence instead of inventing a policy.",
    "source → chunks → index → authorized retrieval → answer → support check"
  ],
  "synopsis": "Retrieve evidence, construct context and check answers against their sources.",
  "lessons": [
    {
      "title": "Why RAG Wins",
      "definition": "Retrieval augments a request with external information selected for the current question.",
      "mins": 14,
      "tags": [
        "RAG",
        "retrieval augmentation",
        "grounding",
        "open-book",
        "freshness"
      ],
      "blocks": [
        {
          "p": "LLMs are closed-book experts: magnificent reasoning over knowledge frozen at training time. Your product needs an <b>open-book</b> expert — one that answers from YOUR policies, YOUR docs, last Tuesday's changelog. <b>Retrieval-Augmented Generation</b> is the pattern that gets there: retrieve the relevant passages, hand them to the model, demand answers from them. Cheaper than retraining, fresher than any fine-tune, and — the underrated part — <i>inspectable</i>: every answer can show its sources."
        },
        {
          "fig": {
            "t": "closed book vs open book",
            "cap": "Fine-tuning writes knowledge INTO weights (slow, stale, unauditable). RAG hands knowledge to the model AT ANSWER TIME (fast, fresh, citable). Different tools for different problems.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m40a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"70\" width=\"370\" height=\"120\" rx=\"10\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.5\"/><text x=\"215\" y=\"98\" text-anchor=\"middle\" fill=\"#f9a8d4\" font-size=\"13\" font-weight=\"bold\">CLOSED BOOK (weights)</text><text x=\"215\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">knowledge baked in at pretraining</text><text x=\"215\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">update = retrain/fine-tune · days-months</text><text x=\"215\" y=\"156\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">source: unverifiable · best for: skills, style</text><rect x=\"460\" y=\"70\" width=\"370\" height=\"120\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/><text x=\"645\" y=\"98\" text-anchor=\"middle\" fill=\"#7dd3fc\" font-size=\"13\" font-weight=\"bold\">OPEN BOOK (RAG)</text><text x=\"645\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">knowledge injected at answer time</text><text x=\"645\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">update = re-index a doc · seconds</text><text x=\"645\" y=\"156\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">source: citable · best for: facts, policies</text><line x1=\"400\" y1=\"130\" x2=\"456\" y2=\"130\" stroke=\"#9a9a9a\" stroke-width=\"1.4\" marker-end=\"url(#m40a)\"/><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\">rule of thumb: skills live in weights, facts live in a retrieval index</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The whole idea in 15 lines"
        },
        {
          "code": "# Load 384-dim MiniLM sentence embedding model for semantic retrieval\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\n\n# Define five support policy sentences covering refunds, delivery, and warranty\ndocs = [\n    'Refunds are credited within 5-7 business days after approval.',\n    'Digital goods such as ebooks are non-refundable once downloaded.',\n    # Add shipping, warranty, and transaction reversal documents\n    'Standard delivery takes 3-5 business days for metro cities.',\n    'All hardware carries a 12-month warranty for manufacturing defects.',\n    'Failed transactions are auto-reversed within 48 hours.',\n]\n# Encode corpus documents into L2-normalized unit vectors\nemb = model.encode(docs, normalize_embeddings=True)\n\n# Encode user query and rank corpus by cosine similarity (top-2)\nquery = 'When does my money come back?'\nq = model.encode([query], normalize_embeddings=True)[0]\ntop = np.argsort(-(emb @ q))[:2]\n\n# Display query and highest-scoring semantic document matches\nprint('query   :', query)\nfor i in top:\n    print(f'  ({float(emb[i] @ q):.3f}) {docs[i]}')",
          "lang": "python",
          "label": "semantic retrieval: the R in RAG",
          "out": "query   : When does my money come back?\n  (0.500) Refunds are credited within 5-7 business days after approval.\n  (0.318) Failed transactions are auto-reversed within 48 hours."
        },
        {
          "p": "Zero word overlap between 'When does my money come back?' and 'Refunds are credited within 5-7 business days' — yet the right document wins with a clear margin over the runner-up. That retrieval step is 80% of RAG: everything after it is prompt engineering you already know (grounded prompt, escape hatch, citations — Level 5 chapter 2). What retrieval buys over the alternatives is measurable: <b>freshness</b> (change the doc, re-index in seconds — no retraining), <b>cost</b> (embedding 10k docs ≈ pennies vs any training run), <b>auditability</b> (the answer comes with the exact passages used), and <b>per-tenant scope</b> (filter to one customer's docs by metadata — impossible with shared weights)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "RAG vs the alternatives — when each wins"
        },
        {
          "table": {
            "head": [
              "need",
              "RAG",
              "fine-tuning",
              "long context"
            ],
            "rows": [
              [
                "knowledge changes often",
                "WIN — re-index in seconds",
                "retrain per update — impractical",
                "re-upload docs every call"
              ],
              [
                "cost at scale",
                "good — index + small prompts",
                "inference cheap after training",
                "WORST — pays per token per call"
              ],
              [
                "auditable answers",
                "WIN — citations from retrieved chunks",
                "none — knowledge is opaque",
                "weak — needle in a huge pile"
              ],
              [
                "behaviour / style / format",
                "no — RAG does not teach skills",
                "WIN — this is what SFT is for",
                "no"
              ],
              [
                "private per-customer data",
                "WIN — metadata-filtered retrieval",
                "one model per customer — no",
                "works but pays full price"
              ],
              [
                "tiny corpus (< 20 docs)",
                "overkill — just paste them",
                "overkill",
                "WIN — paste and go"
              ]
            ],
            "cap": "The decision matrix. Most real products are hybrids: RAG for facts + prompt/few-shot for format + (rarely) fine-tuning for stable behaviour."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why RAG also reduces hallucination — and why it is not a cure"
        },
        {
          "p": "Grounded in retrieved text, the model's job shifts from 'recall a fact' (hallucination-prone — nothing anchors it) to 'read and restate' (far more reliable — the text is right there in the prompt). Studies and production experience agree: retrieval with citations measurably cuts factual hallucinations. But remember what you saw in the fundamentals chapter: a small model with a grounding instruction <b>still invented an office address</b>, and frontier models can too — under pressure, on conflicting documents, or when retrieval returned the wrong chunk. RAG is a <b>massive upgrade, not a guarantee</b>: the defence stack is retrieval quality + grounded prompts + citation enforcement + validation (the evaluation topic builds exactly that). And one more honest limitation: RAG fixes what the model KNOWS, never how it REASONS — a bad chunk, an ambiguous question, or a multi-hop inference across three documents can still produce confidently wrong answers, which is why rerankers and agentic retrieval patterns exist later in this chapter."
        },
        {
          "kgrid": [
            {
              "i": "📖",
              "t": "Open-book beats closed-book for facts",
              "d": "Fresh, cheap, citable, per-tenant. If knowledge changes weekly, fine-tuning it into weights is malpractice."
            },
            {
              "i": "🎯",
              "t": "Retrieval is 80% of RAG",
              "d": "Chunking, embedding quality, reranking — most \"the model is dumb\" RAG failures are retrieval failures in disguise."
            },
            {
              "i": "🛡️",
              "t": "Grounding ≠ guarantee",
              "d": "Retrieval cuts hallucination sharply and stays fallible. Citations + validation close the gap; vibes do not."
            },
            {
              "i": "🧩",
              "t": "Hybrids win",
              "d": "RAG (facts) + prompting (format) + fine-tuning (rare, for stable behaviour). Know which lever solves which problem."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Your PM asks: \"Why not just fine-tune GPT on our documentation?\" Give the engineering answer.",
              "a": "Four reasons: (1) facts need thousands of repetitions to displace pretrained priors, and 400 pages of docs is not that signal-dense; (2) the docs change weekly — a fine-tune is stale the day it ships and each update is a training cycle; (3) no provenance — a fine-tuned model cannot cite which policy paragraph it used, which support/legal need; (4) cost: embedding + indexing the same corpus is orders of magnitude cheaper than any training run, and per-tenant scoping comes free via metadata filters. Fine-tune the BEHAVIOUR (tone, format, \"answer only from context\") if needed — never the facts."
            },
            {
              "q": "When is RAG the wrong tool, and what do you use instead?",
              "a": "Tiny static corpora (under ~20 docs): just paste them into a long-context prompt — retrieval machinery is overhead. Questions needing reasoning ACROSS most of the corpus (multi-doc synthesis): long context can beat chunk retrieval because attention sees everything — or use GraphRAG-style summarisation hierarchies. Skill/format problems: RAG cannot fix them — that is prompting or fine-tuning. And real-time data (stock prices): retrieval over an index lags — use an API/tool call instead. RAG is for: medium-large, changing, source-bound knowledge."
            },
            {
              "q": "What exactly does \"auditable\" mean in a RAG answer, and what breaks the audit?",
              "a": "The answer ships with the retrieved chunks and scores that produced it — a reviewer can verify claim-by-claim against the cited text. The audit breaks when: the model answers from parametric memory instead of the chunks (unfaithful summarisation), citations are decorative (pointing at chunks that do not contain the claim), or the pipeline paraphrases chunks into a merged context where attribution gets lost. Enforce with: answer format that requires a quote per claim, post-hoc containment checks (claim words appear in cited chunk), and faithfulness scoring in evals."
            },
            {
              "q": "How does RAG interact with model size — could a small model + great retrieval beat a frontier model alone?",
              "a": "Yes, routinely, on knowledge-bound tasks: a 3-8B model with high-precision retrieval on a tight, well-ranked context often beats a frontier model answering from memory on the same policy questions — because the task becomes reading comprehension, which small models do well, versus recall, where everyone hallucinates. The frontier model keeps the edge on reasoning-heavy queries (multi-hop, synthesis, ambiguity). This is exactly the economics behind routing (cheap model + RAG by default, flagship for hard lanes) — and why retrieval quality is the highest-leverage engineering surface in the stack."
            },
            {
              "q": "What is the \"multi-hop\" failure mode, and why does plain RAG struggle with it?",
              "a": "Questions whose answer requires chaining facts across documents: \"Can I get a refund on the extended warranty I bought with a digital product?\" needs refund rules + warranty terms + the digital-goods clause combined. Single-query retrieval fetches chunks matching the SURFACE question — usually one document's wording — so a needed hop is missing and the model either refuses or invents the bridge. Defences: multi-query retrieval (decompose the question), iterative/agentic retrieval (retrieve, read, ask a follow-up), or GraphRAG for entity-heavy corpora. Chapter 7's agents make this a tool loop."
            }
          ]
        },
        {
          "hw": [
            "Build the 15-line retriever over YOUR domain corpus (5-8 docs). Find one query with zero keyword overlap that still retrieves correctly — and one where retrieval fails. Explain both using embedding geometry.",
            "Write the decision matrix for YOUR product: for 5 requirements, mark RAG / fine-tune / long-context / paste-it, with one line of justification each.",
            "Run the grounded-answer experiment on any model you can access: 3 answerable questions from context + 1 trap question not in context. Report faithfulness AND refusal behaviour — this is your first RAG eval."
          ]
        }
      ],
      "check": [
        "A question has no support anywhere in the indexed corpus. What should a grounded system allow?",
        "An explicit abstention",
        "Always guessing from the nearest chunk",
        "Nearest neighbours exist even for unrelated questions. Evaluate unsupported queries along with answerable ones.",
        1
      ],
      "quiz": [
        "Why RAG Wins",
        [
          "Retrieval augments a request with external information selected for the current question.",
          "Advanced retrieval patterns adjust queries, combine search methods or retrieve in stages for harder questions.",
          "A document loader converts a source format into content with identifiers and provenance."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 21,
        "guide": {
          "4": "Evaluate the arguments to SentenceTransformer and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate ['Refunds are credited within 5-7 business days after approval.… before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate the arguments to model.encode and call it before binding emb. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate 'When does my money come back?' before assigning query. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate model.encode([query], normalize_embeddings=True)[0] before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Evaluate np.argsort(-(emb @ q))[:2] before assigning top. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Bind i to each item of top. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "RAG Architecture",
      "definition": "A RAG system has an ingestion path that prepares knowledge and a query path that selects and uses it.",
      "mins": 15,
      "tags": [
        "rag pipeline",
        "ingestion",
        "query phase",
        "latency budget",
        "grounded generation"
      ],
      "blocks": [
        {
          "p": "RAG looks like one box in diagrams; in production it is <b>two pipelines with a seam</b>. The <b>ingestion pipeline</b> runs offline: load → chunk → embed → index, optimised for throughput and freshness. The <b>query pipeline</b> runs per user question in milliseconds: embed query → retrieve → rerank → build prompt → generate. Every RAG bug you will ever debug lives in one of those two pipelines or at their seam — so this topic builds the full map, then runs the query pipeline end-to-end on a real model."
        },
        {
          "fold": "Model setup · installation, memory and offline mode"
        },
        {
          "h": "Before running a model"
        },
        {
          "p": "Start in the extracted Field Kit folder with Python 3.13. Keep model packages in their own environment. The first command installs pinned top-level packages. The smoke test imports the text, vision and embedding adapters without downloading model weights."
        },
        {
          "field": "models",
          "cmd": "uv run --no-project --python 3.13 --with-requirements models.txt python smoke_models.py"
        },
        {
          "table": {
            "head": [
              "Path",
              "Rough weight floor",
              "First check"
            ],
            "rows": [
              [
                "135M decoder",
                "270 MB at 16 bits",
                "Use short prompts and batch one on CPU."
              ],
              [
                "MiniLM 23M",
                "92 MB at 32 bits",
                "Check the embedding dimension before indexing."
              ],
              [
                "Whisper tiny 39M",
                "156 MB at 32 bits",
                "Check mono PCM and sample rate."
              ],
              [
                "CLIP base 150M",
                "600 MB at 32 bits",
                "Test one small image first."
              ]
            ]
          }
        },
        {
          "p": "These estimates cover weights only. Reserve space for packages, caches and intermediate tensors. A CPU with 8 GB of free RAM and 10 GB of free disk is a starting budget for the small demos. Measure the real process before increasing batch size. The first from_pretrained call can download a checkpoint. Record an approved revision and reuse its local snapshot."
        },
        {
          "steps": [
            "Expect CPU tensor 2.0. CUDA False is fine for the small CPU paths. For a missing module compare sys.executable and the interpreter selected by your editor.",
            "Save a snippet as example.py in this folder. Replace smoke_models.py in the command with example.py. For an import from orbitdesk use the project commands in README.md.",
            "To force offline reuse in PowerShell set $env:HF_HUB_OFFLINE=\"1\" before Python starts. If a snapshot is absent, use the local excerpt path, lexical baseline or the no-download adapter lesson.",
            "If memory runs out, halve sequence length first, then batch size. Reproduce one request before loading a second encoder. Keep incompatible provider packages in separate environments."
          ]
        },
        {
          "endfold": true
        },
        {
          "fig": {
            "t": "the two pipelines and their seam",
            "cap": "Ingestion is offline and batch (seconds-minutes, throughput-bound). Query is online and interactive (sub-second, latency-bound). The index is the contract between them.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m41a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"215\" y=\"42\" text-anchor=\"middle\" fill=\"#7dd3fc\" font-size=\"13\" font-weight=\"bold\">INGESTION (offline)</text><rect x=\"40\" y=\"60\" width=\"110\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"95\" y=\"90\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">load</text><rect x=\"170\" y=\"60\" width=\"110\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"225\" y=\"90\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">chunk</text><rect x=\"300\" y=\"60\" width=\"110\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"355\" y=\"90\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">embed</text><rect x=\"430\" y=\"60\" width=\"110\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"485\" y=\"90\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">index</text><line x1=\"150\" y1=\"86\" x2=\"166\" y2=\"86\" stroke=\"#9a9a9a\" stroke-width=\"1.3\" marker-end=\"url(#m41a)\"/><line x1=\"280\" y1=\"86\" x2=\"296\" y2=\"86\" stroke=\"#9a9a9a\" stroke-width=\"1.3\" marker-end=\"url(#m41a)\"/><line x1=\"410\" y1=\"86\" x2=\"426\" y2=\"86\" stroke=\"#9a9a9a\" stroke-width=\"1.3\" marker-end=\"url(#m41a)\"/><rect x=\"370\" y=\"150\" width=\"120\" height=\"46\" rx=\"9\" fill=\"#0b0b0b\" stroke=\"#4ade80\" stroke-width=\"1.5\"/><text x=\"430\" y=\"178\" text-anchor=\"middle\" fill=\"#86efac\" font-size=\"12.5\">VECTOR INDEX</text><line x1=\"485\" y1=\"112\" x2=\"450\" y2=\"146\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#m41a)\"/><text x=\"645\" y=\"42\" text-anchor=\"middle\" fill=\"#f9a8d4\" font-size=\"13\" font-weight=\"bold\">QUERY (online, per question)</text><rect x=\"560\" y=\"60\" width=\"120\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.4\"/><text x=\"620\" y=\"82\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">embed query</text><text x=\"620\" y=\"98\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">~5-20 ms</text><rect x=\"560\" y=\"130\" width=\"120\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.4\"/><text x=\"620\" y=\"152\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">retrieve + rerank</text><text x=\"620\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">~20-150 ms</text><rect x=\"560\" y=\"200\" width=\"120\" height=\"52\" rx=\"8\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.4\"/><text x=\"620\" y=\"222\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\">prompt + generate</text><text x=\"620\" y=\"238\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">~0.5-3 s</text><line x1=\"620\" y1=\"112\" x2=\"620\" y2=\"126\" stroke=\"#9a9a9a\" stroke-width=\"1.3\" marker-end=\"url(#m41a)\"/><line x1=\"620\" y1=\"182\" x2=\"620\" y2=\"196\" stroke=\"#9a9a9a\" stroke-width=\"1.3\" marker-end=\"url(#m41a)\"/><line x1=\"492\" y1=\"173\" x2=\"556\" y2=\"160\" stroke=\"#4ade80\" stroke-width=\"1.4\" marker-end=\"url(#m41a)\"/><text x=\"430\" y=\"285\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">the generate step dominates latency — retrieval must be worth its milliseconds, and rerankers cost real time too</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The query pipeline, end-to-end on a real model"
        },
        {
          "code": "# Load MiniLM retriever and SmolLM2-135M generator for end-to-end RAG\nimport numpy as np, torch\nfrom sentence_transformers import SentenceTransformer\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\n\n# Initialize embedding model, tokenizer, and causal LM weights\nEM = SentenceTransformer('all-MiniLM-L6-v2')\ntok = AutoTokenizer.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\nllm = AutoModelForCausalLM.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\n\n# Define policy corpus covering refunds, shipping, and warranty\nDOCS = [\n    'Full refunds are available within 30 days of purchase if the item is unused. '\n    'Digital goods are non-refundable once downloaded. Refunds are credited within '\n    # Finish refund policy chunk and append shipping and warranty chunks\n    '5-7 business days after approval.',\n    'Standard delivery takes 3-5 business days for metro cities. Shipping is free '\n    'on orders above 999 rupees.',\n    # Add hardware warranty details before encoding corpus embeddings\n    'All hardware products carry a 12-month limited warranty covering manufacturing '\n    'defects. Accidental damage is not covered.',\n]\n# Precompute normalized document embeddings for retrieval\nEMB = EM.encode(DOCS, normalize_embeddings=True)\n\n# Retrieve top-k docs, pack into prompt context, and generate grounded reply\ndef rag_answer(question, k=2):\n    qe = EM.encode([question], normalize_embeddings=True)[0]\n    top = np.argsort(-(EMB @ qe))[:k]                       # 1. retrieve\n    # Format numbered context passages and strict refusal system prompt\n    ctx = '\\n'.join(f'[{i+1}] {DOCS[i]}' for i in top)       # 2. build context\n    msgs = [{'role': 'system', 'content':\n                'Answer ONLY from the context. If the answer is not in the '\n                # Include NOT_IN_CONTEXT fallback rule and render chat template\n                'context, reply exactly: NOT_IN_CONTEXT.'},\n            {'role': 'user', 'content': f'CONTEXT:\\n{ctx}\\n\\nQUESTION: {question}'}]\n    e = tok.apply_chat_template(msgs, return_tensors='pt',\n                                # Run greedy decoding constrained to retrieved context passages\n                                add_generation_prompt=True, return_dict=True)\n    o = llm.generate(**e, max_new_tokens=70, do_sample=False,\n                     pad_token_id=tok.eos_token_id)          # 3. generate\n    # Decode assistant completion excluding input template tokens\n    return tok.decode(o[0][e['input_ids'].shape[1]:], skip_special_tokens=True).strip()\n\n# Test an answerable refund timing query and an unanswerable trap query\nprint('Q: How long does a refund take?')\nprint('A:', repr(rag_answer('How long does a refund take?')))\nprint()\n# Verify model refuses when office address is absent from retrieved docs\nprint('Q: What is your office address?   (trap: not in the docs)')\nprint('A:', repr(rag_answer('What is your office address?'))[:170])",
          "lang": "python",
          "label": "retrieve → ground → generate, live",
          "out": "Q: How long does a refund take?\nA: 'The answer to the question \"How long does a refund take?\" is \"Within 30 days of purchase if the item is unused.\"'\n\nQ: What is your office address?   (trap: not in the docs)\nA: 'My office address is: [address]'"
        },
        {
          "p": "Run the two answers through your review instinct — they are the two failure classes of the generate step, caught live. <b>Q1</b>: retrieval worked (the refund doc was fetched), and the model answered FROM the context — but look closely: the question 'how long does a refund take' wanted the 5-7-days credit line, and the model quoted the 30-days <i>eligibility</i> line instead. Faithful-ish, answer-imperfect: retrieval put the right doc in front of it, the model chose the wrong sentence. <b>Q2</b> is worse and famous: the trap question is in NO document, the instruction demanded <code>NOT_IN_CONTEXT</code>, and the 135M model <b>still failed to refuse</b> — it replied 'My office address is: [address]', a template-shaped dodge that would ship as broken UI text (and on other runs it happily fills in a concrete street). Grounding instructions are a strong prior on small models, not a law — frontier models comply far more reliably, but 'far more' is not 'always'. This is exactly why production RAG adds layers the prompt cannot provide: citation enforcement with post-hoc containment checks (does the claim's text appear in the cited chunk?), refusal routing when retrieval scores are low, and eval traps like Q2 permanently in the suite. The architecture is right; the discipline is what makes it production."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The latency and cost budget per query"
        },
        {
          "table": {
            "head": [
              "stage",
              "typical latency",
              "cost driver",
              "first optimisation"
            ],
            "rows": [
              [
                "embed query",
                "5-20 ms",
                "model size",
                "small embedder, batch=1 hot path"
              ],
              [
                "retrieve (top-50)",
                "10-100 ms",
                "index size, nprobe/ef_search",
                "tune at the recall knee"
              ],
              [
                "rerank (top-50→top-5)",
                "50-300 ms",
                "cross-encoder size × candidates",
                "fewer candidates, smaller reranker"
              ],
              [
                "build prompt",
                "<1 ms",
                "—",
                "cache the stable prefix"
              ],
              [
                "generate (200 tok)",
                "0.5-3 s",
                "model tier × output tokens",
                "stream; cap output; route tier"
              ]
            ],
            "cap": "Generation dominates — which is why retrieval must be worth its milliseconds (quality per retrieved chunk beats chunk count), and why streaming the answer matters for perceived speed."
          }
        },
        {
          "p": "Two consequences teams learn late. First, <b>reranking is the most common latency surprise</b>: 50 candidates through a cross-encoder can cost more than generation on a small model — budget it and measure it (topic 5). Second, the <b>cached stable prefix</b> — system prompt + tool definitions — applies doubly in RAG because your instructions never change per call; only the context block varies. Order the prompt so the volatile parts sit last (prompting chapter) and the prefix cache does its job (APIs chapter)."
        },
        {
          "map": "rag:1"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The ingestion pipeline and its failure modes"
        },
        {
          "p": "Ingestion's job: new/changed documents become up-to-date chunks <i>within minutes</i>, idempotently. The production pattern: a change-data-capture trigger (file event, webhook, cron) → incremental diff (hash per document — skip unchanged) → chunk → embed in batches → upsert with content-hash IDs → delete orphaned chunks. The classic failures are all boring and all expensive: <b>duplication</b> (re-crawl without hash IDs — retrieval returns the same passage twice, wasting half your context), <b>stale chunks</b> (doc updated, old chunks not deleted — RAG confidently quotes the old policy), <b>encoding loss</b> (PDF tables scrambled, HTML stripped to soup), and <b>silent embedder drift</b> (a model version change mid-corpus — topic vectordb:1's mixed-space disaster). Every one of these is caught by the same three guards: hash-ID idempotence, a chunk-count/similarity sanity check after each sync, and the model-version metadata living with the collection."
        },
        {
          "kgrid": [
            {
              "i": "🏭",
              "t": "Two pipelines, one contract",
              "d": "Offline ingestion (throughput) + online query (latency). The index schema — IDs, metadata, model version — is the contract."
            },
            {
              "i": "⏱️",
              "t": "Generation owns the clock",
              "d": "0.5-3 s for the LLM vs ~50 ms for retrieval+rerank. Spend retrieval milliseconds on QUALITY (fewer, better chunks), not quantity."
            },
            {
              "i": "🪤",
              "t": "Trap questions live in eval",
              "d": "The address hallucination is a permanent test case now — refusals must be evaluated, not assumed."
            },
            {
              "i": "🧹",
              "t": "Ingestion hygiene",
              "d": "Hash-ID upserts, orphan deletion, post-sync sanity checks. Boring guards prevent spectacular RAG failures."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Walk through what happens between \"user hits enter\" and \"first token streams\", naming every stage and its dominant cost.",
              "a": "Embed the query (5-20 ms, embedder forward pass) → ANN retrieve top-k (10-100 ms, index scan at your nprobe/ef_search setting) → optional rerank of candidates (50-300 ms, cross-encoder pairs — usually the surprise) → assemble prompt with cached stable prefix (<1 ms, token accounting) → prefill the context (billed input tokens, parallel) → decode the answer token-by-token (0.5-3 s, serial — the dominant wall-clock cost). Perceived latency ends at the first decode token: stream, and put the expensive certainty (rerank) behind a latency budget."
            },
            {
              "q": "Your RAG answers are relevant but often quote the wrong SENTENCE of the right document. Which stage is failing and what are two fixes?",
              "a": "The generate stage — selection-within-context, not retrieval. Fixes: (1) tighter chunks (the 30-days eligibility line and the 5-7-days credit line should not live in one chunk competing for attention — chunk per fact cluster), (2) rerank at sentence or claim level so the context leads with the most on-point sentence, (3) answer format that demands a verbatim quote first, then the restatement — forcing the model to point before it paraphrases. On frontier models this largely disappears; on small models it is structural."
            },
            {
              "q": "Design the ingestion trigger for a policy wiki that updates unpredictably. What do you build?",
              "a": "Webhook on doc save (or 5-min polling diff if the wiki lacks hooks) → per-doc content hash compare against the index metadata → changed docs: re-chunk, re-embed (batch), upsert by hash-ID, delete chunks whose parent doc vanished → post-sync sanity: expected chunk count, spot-check a known query still retrieves the right chunk, embedder-version check. Also a nightly full reconciliation as a safety net. The hash diff is what makes the whole thing idempotent — a retried webhook is a no-op."
            },
            {
              "q": "Where exactly does the stable-prefix cache help in a RAG prompt, and what kills it?",
              "a": "The system prompt (identity, grounding rules, citation format) and any tool schemas are byte-identical across calls — cacheable. Killers: timestamps or user names injected into the system prompt, reordering retrieved chunks (prefix must be identical — put variable content LAST), and per-tenant system variants that could be one parameterised prompt with tenant context in the user block. Order: [stable instructions][few-shot if any][volatile context][question] — cache-friendly AND recency-correct."
            },
            {
              "q": "A stakeholder demands \"zero hallucinations\". What does the architecture honestly guarantee, and what is your layered answer?",
              "a": "Nothing is zero — be straight about that. The stack minimises it measurably: high-precision retrieval (right chunks, ranked), grounded prompts with escape tokens, citation enforcement with mechanical containment checks (every claim must literally appear in the cited chunk — this one is deterministic), refusal routing on low retrieval scores, trap-question evals in CI, and human escalation for low-confidence lanes. Present the residual risk with numbers from your eval (e.g. \"1 in 200 answers contains an unsupported claim in the last run\"), and put the remaining tail behind review workflows where the stakes demand it. \"Zero\" is a process property, not an architecture property."
            }
          ]
        },
        {
          "hw": [
            "Add citation enforcement to the rag_answer() function: require the answer to include [1]/[2] markers and mechanically check each cited chunk actually contains the quoted claim. Run both demo questions — does the trap get caught now?",
            "Measure your pipeline: time embed → retrieve → prompt-build → generate separately over 20 questions. Report the per-stage milliseconds and identify your own dominant stage.",
            "Design the ingestion job for one real source you own (Notion export, a docs site, a repo): triggers, hash diffing, chunking, deletion of orphans, and the post-sync sanity checks. Half a page, concrete."
          ]
        }
      ],
      "check": [
        "The correct passage is present in the final prompt but the answer contradicts it. What should you inspect first?",
        "Generation and context use",
        "Only whether indexing ran",
        "The evidence crossed the retrieval boundary. Check instructions, conflicts and placement in the actual rendered prompt.",
        0
      ],
      "quiz": [
        "RAG Architecture",
        [
          "A RAG system has an ingestion path that prepares knowledge and a query path that selects and uses it.",
          "Chunking splits a document into retrievable units while trying to preserve the meaning needed for answers.",
          "Failure localization tests evidence availability, ranking and generation separately to identify the broken step."
        ],
        0
      ],
      "workshop": {
        "block": 12,
        "line": 28,
        "guide": {
          "6": "Evaluate the arguments to SentenceTransformer and call it before binding EM. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate ['Full refunds are available within 30 days of purchase if the … before assigning DOCS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to EM.encode and call it before binding EMB. Check the returned type. A function that mutates in place may return None.",
          "45": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "46": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "47": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "49": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "50": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Evaluate EM.encode([question], normalize_embeddings=True)[0] before assigning qe. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Evaluate np.argsort(-(EMB @ qe))[:k] before assigning top. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Evaluate the arguments to '\\n'.join and call it before binding ctx. Check the returned type. A function that mutates in place may return None.",
          "31": "Evaluate [{'role': 'system', 'content': 'Answer ONLY from the context. I… before assigning msgs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "36": "Evaluate the arguments to tok.apply_chat_template and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate the arguments to llm.generate and call it before binding o. Check the returned type. A function that mutates in place may return None.",
          "42": "Return tok.decode(o[0][e['input_ids'].shape[1]:], skip_special_tokens=… to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Document Loaders",
      "definition": "A document loader converts a source format into content with identifiers and provenance.",
      "mins": 14,
      "tags": [
        "document loaders",
        "pypdf",
        "markdown",
        "html extraction",
        "ingestion sources"
      ],
      "blocks": [
        {
          "p": "RAG quality is capped by what your loader preserves: a PDF whose tables got scrambled feeds the model confident nonsense, an HTML page stripped to soup loses the section structure your chunker needed. Loading looks like the boring step — it is where a third of real-world RAG failures are born. This topic builds the loader layer properly: formats, tools, and the gotchas that only show up in production."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The format most teams underestimate: PDF"
        },
        {
          "code": "# Build a real PDF (so the demo is honest), then extract text from it.\n# Import ReportLab canvas to generate a sample PDF and PyPDF to read it\nfrom reportlab.pdfgen import canvas\nfrom pypdf import PdfReader\n\n# Create synthetic AcmeCorp refund policy PDF with three policy lines\nc = canvas.Canvas('/tmp/policy.pdf')\nc.setFont('Helvetica', 11)\nc.drawString(60, 780, 'AcmeCorp Refund Policy (v3.2)')\n# Write numbered refund rules onto PDF canvas and save to /tmp/policy.pdf\nc.drawString(60, 755, '1. Full refunds within 30 days for unused items in original packaging.')\nc.drawString(60, 740, '2. Digital goods (ebooks, licences) are non-refundable once downloaded.')\nc.drawString(60, 725, '3. Approved refunds are credited within 5-7 business days.')\n# Finalize PDF page and open it with PdfReader for extraction\nc.showPage(); c.save()\n\nreader = PdfReader('/tmp/policy.pdf')\n# Join extracted page text and inspect page count and sample line\ntext = '\\n'.join(page.extract_text() for page in reader.pages)\nprint('pages:', len(reader.pages))\nprint('chars extracted:', len(text))\nprint('first content line:', repr(text.split('\\n')[1]))",
          "lang": "python",
          "label": "pdf in, text out — the honest roundtrip",
          "out": "pages: 1\nchars extracted: 232\nfirst content line: '1. Full refunds within 30 days for unused items in original packaging.'"
        },
        {
          "p": "This PDF is a BEST case — digitally born, single column, real text layer — and even then note what extraction gives you: a flat string, no headings, no reading order guarantees. Scale up to a real 40-page policy PDF and the classic failures appear: <b>two-column layouts interleaved line-by-line</b> (reading order scrambled), <b>tables flattened to word soup</b> (the single worst loss — numbers detach from their row labels), <b>headers/footers repeated on every page</b> (chunk pollution), and <b>scanned pages with no text layer at all</b> (extraction returns empty — that is OCR territory, or a vision model; the multimodal chapter covers it). Practical rule: pypdf/PyMuPDF (fitz) for born-digital PDFs, check a sample page count of extracted chars per page as a smoke test (sudden zeros = scans), and route table-heavy or scanned documents to a dedicated path instead of pretending the text layer exists."
        },
        {
          "h": "The rest of the source zoo"
        },
        {
          "table": {
            "head": [
              "source",
              "good default tool",
              "the gotcha"
            ],
            "rows": [
              [
                "Markdown / txt",
                "plain read + front-matter strip",
                "relative links and code fences pollute chunks if not handled"
              ],
              [
                "HTML pages",
                "trafilatura (or readabilipy)",
                "nav/footers/cookie banners become chunks; trafilatura strips chrome"
              ],
              [
                "DOCX",
                "python-docx (or mammoth→HTML)",
                "tracked changes and comments leak into text"
              ],
              [
                "Confluence/Notion/Slack",
                "official export APIs, not scraping",
                "rate limits; permissions must be re-checked at query time"
              ],
              [
                "PDF born-digital",
                "PyMuPDF (fitz) / pypdf",
                "tables and reading order; smoke-test chars/page"
              ],
              [
                "PDF scanned",
                "OCR (tesseract) or vision model",
                "no text layer; layout reconstruction is hard"
              ],
              [
                "Code repos",
                "tree-sitter aware splitting",
                "chunk by symbol, not by lines"
              ]
            ],
            "cap": "Match the loader to the source, smoke-test what survives, and never let the loader silently decide what your index knows."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "A loader layer you can defend in review"
        },
        {
          "code": "# Import OS traversal and regex utilities for markdown/code ingestion\nimport os, re\n\n# Strip YAML front-matter, images, and link syntax while preserving code blocks\ndef load_markdown(path):\n    raw = open(path, encoding='utf-8').read()\n    raw = re.sub(r'^---\\n.*?\\n---\\n', '', raw, flags=re.S)      # strip front-matter\n    # Convert markdown links to anchor text and tag fenced code blocks\n    raw = re.sub(r'!\\[[^\\]]*\\]\\([^)]*\\)', '', raw)             # drop images\n    raw = re.sub(r'\\[(.+?)\\]\\([^)]*\\)', r'\\1', raw)             # links -> text\n    raw = re.sub(r'```[a-z]*\\n(.*?)```', r'\\nCODE_BLOCK:\\1\\n', raw, flags=re.S)\n    # Return cleaned plain text for downstream chunking\n    return raw.strip()\n\n# Walk directory tree, route loaders by extension, and filter short files\ndef load_directory(root):\n    out = []\n    for dirpath, _, files in os.walk(root):\n        # Build full file path and select markdown or plain-text reader\n        for f in files:\n            p = os.path.join(dirpath, f)\n            # Define markdown and plain-text ingestion paths by file extension\n            if f.endswith(('.md', '.markdown')):\n                text = load_markdown(p)\n            # Read plain text/code files and skip unsupported formats\n            elif f.endswith(('.txt', '.py', '.js')):\n                text = open(p, encoding='utf-8', errors='ignore').read()\n            else:\n                continue                                         # unknown: skip loudly in prod\n            # Drop tiny boilerplate files below 80 characters and append metadata\n            if len(text) < 80:\n                continue                                         # noise floor\n            out.append({'source': os.path.relpath(p, root), 'text': text,\n                        # Record relative source path, cleaned text, and character count\n                        'chars': len(text)})\n    return out\n\n# build a tiny docs tree and load it\n# Create sample /tmp/kbdocs tree with two markdown policies and a short README\nos.makedirs('/tmp/kbdocs/policies', exist_ok=True)\nopen('/tmp/kbdocs/policies/refund.md', 'w').write(\n    '---\\ntitle: Refunds\\n---\\n# Refunds\\nFull refunds within 30 days if unused. '\n    # Write refund, shipping, and short README files to test noise filtering\n    'Digital goods are non-refundable once downloaded. Credited in 5-7 business days.')\nopen('/tmp/kbdocs/policies/shipping.md', 'w').write(\n    '# Shipping\\nStandard delivery is 3-5 business days in metros. Free above 999 rupees.')\n# Run directory loader and print ingested document character counts\nopen('/tmp/kbdocs/README.txt', 'w').write('Internal knowledge base. Do not share outside the org.')\n\ndocs = load_directory('/tmp/kbdocs')\nfor d in docs:\n    print(f'{d[\"source\"]:22} {d[\"chars\"]:4} chars')",
          "lang": "python",
          "label": "a real loader layer with cleaning rules",
          "out": "policies/refund.md      129 chars\npolicies/shipping.md     83 chars"
        },
        {
          "p": "Three sources walked, two survived — and the survivor list is the lesson. README.txt (54 chars) died on the <b>noise floor</b>: a one-line text file is not a knowledge unit, and indexing it would produce a chunk that matches every generic query while informing none. Note what a silent skip means operationally: the file EXISTS, the loader moved on, and nothing logged it — which is exactly why loaders need <b>unit tests like any parser</b> (fixture files with expected outputs, run in CI): every untested skip is knowledge your RAG will never have, and every untested leak is noise your chunks will carry forever. The cleaning rules themselves are the standard set: front-matter out, images out, links flattened to their text, code fences marked so the chunker can keep them whole — and every rule is a regex you can test, not vibes."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Metadata is half the loader's job"
        },
        {
          "p": "Every loaded document must land in the index with structured metadata — not just text: <code>{source, doc_id, version, section_title, permissions, updated_at}</code>. Two of these earn their keep immediately. <b>Permissions at load time is a security bug</b> — access control must be evaluated at QUERY time (a user's chunks are filtered by their current rights; someone promoted/removed mid-week changes what they can retrieve), which is why tenant/ACL fields live in the vector store payload and join with your auth system. <b>Section titles</b> are retrieval gold: prefixing chunk text with its heading ('Refunds > Digital Goods — Digital goods are non-refundable once downloaded') measurably improves embedding quality, because embeddings of context-free sentences are weaker than embeddings of situated ones. And <code>version</code> enables the stale-chunk sweep when a document is replaced."
        },
        {
          "kgrid": [
            {
              "i": "📄",
              "t": "PDFs are a minefield",
              "d": "Born-digital: reading order and tables. Scanned: no text layer — OCR/vision path. Smoke-test chars-per-page to catch zeros."
            },
            {
              "i": "🧼",
              "t": "Clean deliberately",
              "d": "Front-matter, nav chrome, images, link targets — strip with rules you can unit test, not regex vibes."
            },
            {
              "i": "🏷️",
              "t": "Metadata is security + quality",
              "d": "Permissions evaluated at QUERY time; section titles prefixed into chunk text; versions for stale sweeps."
            },
            {
              "i": "🧪",
              "t": "Test the loader",
              "d": "Silent skips = missing knowledge; silent leaks = polluted chunks. A loader without unit tests is a rumour."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "LangChain loaders — use them for coverage, not for magic",
            "text": "<code>langchain_community</code> ships 100+ document loaders (Notion, Confluence, S3, Google Drive…). They are fine starting points and handle auth plumbing you do not want to write — but they all bottom out in the same underlying libraries (pypdf, trafilatura…), and the same gotchas apply. Read what a loader actually emits (it is just <code>Document(page_content, metadata)</code>), keep your cleaning rules, and do not let a wrapper decide your chunk boundaries."
          }
        },
        {
          "iq": [
            {
              "q": "A stakeholder uploads a 200-page scanned policy PDF and RAG quality craters. What happened and what do you do?",
              "a": "Scanned pages have no text layer: extraction returned empty or near-empty strings for most pages — your index is full of junk or blank chunks (check chars-per-page: sudden zeros are the signature). Fix: route that document to an OCR path (tesseract for clean scans; a vision/OCR model for complex layouts), or ask for the born-digital original — usually it exists. Long term: put a per-document smoke test in ingestion (min chars/page, min table integrity) so scanned uploads are detected and quarantined instead of silently poisoning the index."
            },
            {
              "q": "Why must permission checks happen at query time rather than load time?",
              "a": "Permissions change on human timescales (role changes, offboarding, deal closures) while the index persists on machine timescales. Load-time filtering bakes access into the INDEX: revoke access and the chunks remain retrievable by stale metadata, or worse, you must re-sync the whole corpus on every ACL change. Query-time filtering — ACL fields in the payload, checked in the same WHERE clause as the vector search (pgvector RLS, Qdrant/Pinecone filters) — means revocation is instant and auditable. Load-time filtering is only acceptable for data that is genuinely public."
            },
            {
              "q": "Your loader emits text with section titles prefixed. Why does this measurably help retrieval?",
              "a": "Embeddings of short context-free sentences are weak — \"Items must be unused to qualify\" could be about refunds, rentals or warranties. The heading situates the sentence (\"Refunds > Eligibility — Items must be unused…\"), so the vector encodes the situated meaning and matches situated queries (\"can I return a used item\"). It also helps the GENERATOR cite properly. The cost is a few tokens per chunk; the benefit shows up directly in hit-rate@k on your eval — one of the cheapest wins in the whole pipeline."
            },
            {
              "q": "What does trafilatura do that BeautifulSoup-plus-regex does not?",
              "a": "Main-content extraction: trafilatura is trained/tuned to identify the article body and drop boilerplate (nav bars, cookie banners, related-post rails, comment sections) while preserving structural elements (headings, lists). A BS4 pipeline needs per-site selectors and silently rots when markup changes; trafilatura generalises across sites and exposes fallback modes for odd pages. For a docs SITE (not arbitrary web), site-specific selectors can beat it — but for ingestion of many domains, main-content extraction is the default worth copying."
            },
            {
              "q": "Design the loader layer for: a docs site (HTML), a PDF policy folder, and a Slack export. Name tool + metadata + one test per source.",
              "a": "Docs site: trafilatura per page + URL-to-section mapping; metadata {url, section, updated_at, permissions: public}; test: every known URL yields >200 chars and its h1 matches the expected section. PDF folder: PyMuPDF with a chars/page smoke test, table detection heuristic (if a page has ≥ N aligned numbers, route to table-aware extraction); metadata {file, version, page_range, permissions: internal}; test: fixture PDFs extract expected key sentences. Slack export: official export JSON, thread-flattening with channel + ts metadata, drop bot noise; metadata {channel, thread_ts, permissions: membership}; test: a fixture thread reconstructs in order and PII scrubber fires on known patterns. Common to all: hash-ID for idempotent upsert and a loader unit-test suite run in CI."
            }
          ]
        },
        {
          "hw": [
            "Build the loader layer for one real source you own, with two unit tests (a leak test: no nav/footer strings in output; a completeness test: known key sentence present). Report what your cleaning rules removed.",
            "Run the chars-per-page smoke test over any 10-page PDF you can find. Report per-page char counts — find the zeros, images, or soup pages and classify each.",
            "Add section-title prefixes to a chunker of your choice and re-run a small retrieval eval with and without prefixes. Report hit@3 for both — this is your first measured loader improvement."
          ]
        }
      ],
      "check": [
        "A scanned PDF produces empty text. Which next step makes sense?",
        "OCR with a page-level quality check",
        "Generate embeddings of empty strings",
        "A scan may contain pixels without a text layer. Keep page identity so extraction errors remain traceable.",
        1
      ],
      "quiz": [
        "Document Loaders",
        [
          "Indexing stores searchable representations together with source, version and access metadata.",
          "A document loader converts a source format into content with identifiers and provenance.",
          "Chunking splits a document into retrievable units while trying to preserve the meaning needed for answers."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to canvas.Canvas and call it before binding c. Check the returned type. A function that mutates in place may return None.",
          "7": "Call c.setFont and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Call c.drawString and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call c.drawString and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call c.drawString and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call c.drawString and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call c.save and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Evaluate the arguments to PdfReader and call it before binding reader. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to '\\n'.join and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Chunking Strategies",
      "definition": "Chunking splits a document into retrievable units while trying to preserve the meaning needed for answers.",
      "mins": 15,
      "tags": [
        "chunking",
        "overlap",
        "chunk size",
        "semantic chunking",
        "retrieval experiment"
      ],
      "blocks": [
        {
          "p": "<b>Chunking</b> — cutting documents into indexable pieces — is where RAG quality is quietly won or lost. Too big: every chunk dilutes its own meaning and buries the answer in noise. Too small: the answer gets severed from its context. The size is a dial, the strategy is an experiment, and this topic runs the actual experiment: three chunkers, one corpus, measured hit-rate."
        },
        {
          "fig": {
            "t": "chunk size is a quality trade",
            "cap": "Small chunks: precise embeddings, but answers severed from context. Large chunks: complete context, but diluted embeddings and wasted prompt tokens. The optimum is task-specific — measure it.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m43a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"70\" y1=\"210\" x2=\"810\" y2=\"210\" stroke=\"#3a3a3a\" stroke-width=\"1.2\"/><line x1=\"70\" y1=\"210\" x2=\"70\" y2=\"30\" stroke=\"#3a3a3a\" stroke-width=\"1.2\"/><text x=\"440\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\">chunk size →</text><text x=\"34\" y=\"120\" fill=\"#9a9a9a\" font-size=\"12\" transform=\"rotate(-90 34 120)\">answer quality</text><path d=\"M 100 180 C 220 100, 330 62, 450 60 C 570 62, 660 90, 760 150\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"450\" cy=\"60\" r=\"6\" fill=\"#4ade80\"/><text x=\"450\" y=\"44\" text-anchor=\"middle\" fill=\"#86efac\" font-size=\"12\">your sweet spot — measured, not assumed</text><text x=\"130\" y=\"196\" fill=\"#9a9a9a\" font-size=\"11\">too small: severed context</text><text x=\"620\" y=\"196\" fill=\"#9a9a9a\" font-size=\"11\">too large: diluted, noisy</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The experiment: two chunkers, measured"
        },
        {
          "code": "# Load MiniLM embeddings to benchmark fixed-size vs sentence chunking\nimport numpy as np, re\nfrom sentence_transformers import SentenceTransformer\n\nEM = SentenceTransformer('all-MiniLM-L6-v2')\n\n# Define five multi-sentence policy and FAQ documents\nDOCS = [\n    ('policy_refund', 'Refund Policy. Full refunds are available within 30 days of purchase '\n     'if the item is unused and in original packaging. Digital goods such as ebooks and '\n     # Finish refund policy and add shipping policy text\n     'software licences are non-refundable once downloaded. Refunds are credited within '\n     '5-7 business days after approval. Price adjustments are allowed within 14 days.'),\n    ('policy_shipping', 'Shipping Policy. Standard delivery takes 3-5 business days for metro '\n     # Add express delivery, free shipping, and warranty policy text\n     'cities and 5-9 business days elsewhere. Express delivery arrives within 24 hours where '\n     'available. Shipping is free on orders above 999 rupees.'),\n    ('policy_warranty', 'Warranty Terms. All hardware products carry a 12-month limited '\n     # Finish warranty terms and define account and payment FAQs\n     'warranty covering manufacturing defects. Accidental damage and water exposure are not '\n     'covered. Claims require the original invoice.'),\n    ('faq_account', 'Account FAQ. Reset your password from the login page using your registered '\n     # Include login lockout, 2FA, payment methods, and COD limits\n     'email. Accounts lock after 5 failed login attempts for 30 minutes. Two-factor '\n     'authentication is available via SMS or authenticator app.'),\n    ('faq_payment', 'Payment FAQ. We accept UPI, cards and net banking. EMI starts above 3000 '\n     # Close document list and define 5 gold (query, doc_id) test pairs\n     'rupees. Failed transactions auto-reverse within 48 hours. Cash on delivery up to 10000 rupees.'),\n]\nGOLD = [('How long does a refund take to arrive?', 'policy_refund'),\n        # Include shipping, warranty, account lockout, and COD evaluation queries\n        ('Is there free delivery and when does my order come?', 'policy_shipping'),\n        ('Does the warranty cover water damage?', 'policy_warranty'),\n        ('Account locked after wrong passwords, what now?', 'faq_account'),\n        # Close golden set and define fixed-window vs sentence-split chunkers\n        ('Do you support cash on delivery?', 'faq_payment')]\n\ndef chunks_fixed(text, size=180, overlap=30):\n    # Slide fixed character window with overlap; split sentences above 30 chars\n    return [text[i:i+size] for i in range(0, len(text), size - overlap)]\n\ndef chunks_sentence(text):\n    return [s.strip() + '.' for s in text.split('.') if len(s.strip()) > 30]\n\n# Compute hit@3 retrieval accuracy across the golden query set\ndef hit_at_k(texts, srcs, k=3):\n    e = EM.encode(texts, normalize_embeddings=True)\n    hits = 0\n    # Encode each query and check if gold doc ID appears in top-3 chunks\n    for q, gold in GOLD:\n        qe = EM.encode([q], normalize_embeddings=True)[0]\n        top = np.argsort(-(e @ qe))[:k]\n        # Increment hit count on match and return total hits\n        if any(srcs[i] == gold for i in top):\n            hits += 1\n    return hits\n\n# Chunk every document with both strategies and report chunk stats and hit@3\nfor name, fn in [('fixed 180/30', chunks_fixed), ('sentence', chunks_sentence)]:\n    texts, srcs = [], []\n    for did, t in DOCS:\n        # Collect chunks and parallel source IDs to score each chunking strategy\n        cs = fn(t); texts += cs; srcs += [did] * len(cs)\n    avg = int(np.mean([len(s) for s in texts]))\n    print(f'{name:14} chunks={len(texts):3} avg_chars={avg:4}  hit@3={hit_at_k(texts, srcs)}/5')",
          "lang": "python",
          "label": "chunking A/B with real retrieval scoring",
          "out": "fixed 180/30   chunks= 11 avg_chars= 113  hit@3=5/5\nsentence       chunks= 16 avg_chars=  61  hit@3=5/5"
        },
        {
          "p": "Both strategies score 5/5 — and that is the honest result worth understanding before celebrating. This corpus is small, clean, single-topic-per-document: retrieval is easy, and ANY reasonable chunker wins. The experiment still taught you the method — <b>chunkers are evaluated by retrieval metrics on a golden set, never by vibes</b> — and on a harder corpus (100-page contracts, mixed-topic pages, tables) the two curves separate sharply: sentence-level chunks fragment tables and lose 'the item is unused' from its eligibility condition; fixed chunks split sentences mid-clause and bury one fact among five. On real corpora, hit@3 gaps of 10-30 points between chunking strategies are normal — which is exactly why you run this experiment per project instead of copying a tutorial's constant."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The working defaults, and when to break them"
        },
        {
          "table": {
            "head": [
              "strategy",
              "how",
              "best for"
            ],
            "rows": [
              [
                "fixed + overlap",
                "200-600 chars, 10-20% overlap",
                "the safe default for prose"
              ],
              [
                "recursive/structural",
                "split on headings → paragraphs → sentences, respect order",
                "docs with real structure (most wikis)"
              ],
              [
                "sentence/semantic",
                "embed sentences, cut where similarity drops",
                "dense prose, essays, transcripts"
              ],
              [
                "layout-aware",
                "chunk per table row-group / per section",
                "PDFs with tables (never split a table row from its header!)"
              ],
              [
                "parent-child (small-to-big)",
                "index small chunks, RETURN the parent section",
                "precision + context (advanced RAG topic 7)"
              ]
            ],
            "cap": "Overlap exists to keep boundary facts whole; structure exists because documents are not uniform mud; parent-child exists because the retrieval unit and the reading unit differ."
          }
        },
        {
          "p": "Two rules that prevent the most common self-inflicted wounds. <b>Never let a chunk cross a topic boundary silently</b> — a chunk containing 'Digital goods are non-refundable' AND the start of the Shipping section will match shipping queries for the wrong reasons; split on headings first, size second. <b>Keep table rows with their headers</b> — a chunk that says '5000 | Yes | 2 years' without the header row is hallucination fuel. And a budget note: chunk size is also a TOKEN budget decision — top-5 chunks of 600 chars ≈ 750 tokens of context per query; at 10k queries/day the chunk size multiplies directly into your bill (the APIs chapter's arithmetic)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Semantic chunking and the production ladder"
        },
        {
          "p": "<b>Semantic chunking</b> automates the 'cut where the topic changes' rule: embed sentences in sliding windows, cut where cosine similarity between consecutive windows drops below a percentile threshold — the breakpoint IS the topic boundary, no heading required. It costs an embedding pass per document at ingestion (fine — that is offline) and wins on unstructured prose: transcripts, essays, chat logs. The production ladder for chunking, cheapest first: (1) recursive character splitting on headings/paragraphs (LangChain's <code>RecursiveCharacterTextSplitter</code> — the sane default everyone starts with), (2) measure hit@k on a golden set, (3) add layout-aware handling for tables/code, (4) semantic chunking for the document classes where (2) shows misses, (5) parent-child retrieval when precision and context both matter. Teams that skip (2) cargo-cult; teams that only do (1) leave real accuracy on the table — the ladder is short, and every rung is measurable."
        },
        {
          "kgrid": [
            {
              "i": "📏",
              "t": "Size is a dial, strategy is an experiment",
              "d": "200-600 chars with overlap is the default; your golden set decides. Both demo chunkers hit 5/5 on easy data — hard data separates them."
            },
            {
              "i": "🧱",
              "t": "Structure beats size",
              "d": "Split on headings before counting characters. Never split table rows from headers; never merge topics in one chunk."
            },
            {
              "i": "✂️",
              "t": "Overlap is insurance",
              "d": "10-20% overlap keeps boundary facts whole. Zero overlap loses the sentence that straddles your cut."
            },
            {
              "i": "🪜",
              "t": "The 5-rung ladder",
              "d": "Recursive → measure → layout-aware → semantic → parent-child. Every rung justified by a hit-rate delta."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "Chunking changes are a re-index, not a re-run",
            "text": "Chunk boundaries are baked into your index at ingestion — changing the strategy means re-chunking and re-embedding EVERYTHING (and your hash IDs change, since they hash chunk text). Treat chunking parameters like schema: versioned, changed deliberately, with a dual-index window (old + new collection) and the eval as the cutover gate. Never 'quickly try' a new chunk size on the production index."
          }
        },
        {
          "iq": [
            {
              "q": "Why does a too-large chunk hurt retrieval even when it CONTAINS the answer?",
              "a": "The embedding averages over everything in the chunk: one relevant sentence among 1,500 chars of other topics produces a vector near the chunk's CENTROID of meaning — relevant queries match it weakly, irrelevant queries match it strongly. Symptom: the right document always appears, ranked 4th-8th, buried under sharper chunks; and the generator receives noise around the answer, which degrades faithfulness too. Small chunks give each fact its own sharp vector — that is the whole geometry argument for chunking at all."
            },
            {
              "q": "What exactly does overlap fix, and what does it cost?",
              "a": "A hard cut splits facts that straddle the boundary (\"...credited within 5-7 business\" | \"days after approval\") — a query about timing may match neither fragment well. Overlap duplicates the boundary region into both chunks so at least one carries the whole fact. Costs: storage (~10-20% more chunks) and a dedup concern at retrieval (the same sentence can appear in two retrieved chunks — collapse near-duplicates before building the prompt, or you pay tokens twice for one fact)."
            },
            {
              "q": "Your FAQ pages each answer 5 different questions. Which chunking strategy and why?",
              "a": "Per-question chunks: split on the Q/A structure (headings or bold-question pattern) so each chunk is one question + its answer — the chunk then matches that question's queries with a sharp embedding, and the answer travels WITH the question (no severed context). Fixed-size splitting is exactly wrong here (it would cut across Q/A pairs); semantic chunking approximates it without parsing the structure. This is the general principle: chunk along the document's NATURAL question units, which for FAQs, policies and specs are headings, not character counts."
            },
            {
              "q": "Explain parent-child retrieval to a PM: what problem of plain chunking does it solve?",
              "a": "Plain RAG must choose: retrieve small (precise matching, thin context) or large (rich context, mushy matching). Parent-child decouples the two: INDEX small child chunks (sharp embeddings for matching), but RETURN their parent section (full context for the model to read). The PM-facing framing: \"search by the sentence, read by the paragraph\". Costs: an extra indirection layer (child→parent mapping) and larger prompts (parents are bigger than children) — worth it when answers routinely need surrounding conditions the matching sentence does not contain."
            },
            {
              "q": "How would you decide between 400-char and 800-char chunks with numbers, end to end?",
              "a": "Build a 50-100 question golden set with known source chunks → ingest the corpus twice (400/800, same embedder) into two collections → run all queries against both, measure hit@k / MRR + the downstream answer score on a sample (faithfulness containment) + tokens-per-query (cost) → pick on the joint curve, usually hit@k per token. Then re-run quarterly as the corpus drifts. Ten lines of harness around components you already have — the discipline is the point, not the code."
            }
          ]
        },
        {
          "hw": [
            "Run the chapter's experiment on YOUR corpus with three strategies (fixed 300/50, structural-on-headings, sentence). Report chunks, avg size, hit@3 for each — and name the winner with one sentence.",
            "Add a table-preservation rule to your chunker: detect header rows and never split a table mid-section. Construct a test document where the naive chunker breaks it and prove your rule fixes retrieval.",
            "Implement semantic chunking: embed sentences, cut at the 25th-percentile similarity drop. Run it on one long unstructured document and report how many chunks and where the cuts landed vs heading-based chunking."
          ]
        }
      ],
      "check": [
        "Two chunking strategies use different chunk IDs. What labels keep their evaluation comparable?",
        "Stable source spans",
        "Only the old chunk IDs",
        "Map each new chunk back to source offsets or pages. Otherwise the evaluation can favour the original segmentation.",
        1
      ],
      "quiz": [
        "Chunking Strategies",
        [
          "A document loader converts a source format into content with identifiers and provenance.",
          "Failure localization tests evidence availability, ranking and generation separately to identify the broken step.",
          "Chunking splits a document into retrievable units while trying to preserve the meaning needed for answers."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 51,
        "guide": {
          "4": "Evaluate the arguments to SentenceTransformer and call it before binding EM. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate [('policy_refund', 'Refund Policy. Full refunds are available w… before assigning DOCS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "29": "Evaluate [('How long does a refund take to arrive?', 'policy_refund'), (… before assigning GOLD. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "58": "Bind (name, fn) to each item of [('fixed 180/30', chunks_fixed), ('sentence', chunks_sentence)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "39": "Return [text[i:i + size] for i in range(0, len(text), size - overlap)] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "42": "Return [s.strip() + '.' for s in text.split('.') if len(s.strip()) > 3… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "46": "Evaluate the arguments to EM.encode and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "47": "Evaluate 0 before assigning hits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "49": "Bind (q, gold) to each item of GOLD. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "55": "Return hits to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "59": "Evaluate ([], []) before assigning (texts, srcs). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "60": "Bind (did, t) to each item of DOCS. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "63": "Evaluate the arguments to int and call it before binding avg. Check the returned type. A function that mutates in place may return None.",
          "64": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "50": "Evaluate EM.encode([q], normalize_embeddings=True)[0] before assigning qe. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "51": "Evaluate np.argsort(-(e @ qe))[:k] before assigning top. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "53": "Enter this branch only if any((srcs[i] == gold for i in top)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "62": "Update srcs using [did] * len(cs). Compare before and after. Mutable objects may also change through another reference.",
          "54": "Update hits using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Embedding & Indexing",
      "definition": "Indexing stores searchable representations together with source, version and access metadata.",
      "mins": 14,
      "tags": [
        "embedding pipeline",
        "indexing",
        "chroma persistence",
        "metadata",
        "cost of indexing"
      ],
      "blocks": [
        {
          "p": "Ingestion ends here: chunks become vectors with metadata, written into a persistent index that the query pipeline will hit thousands of times a day. This topic builds that index properly — batching, hash-ID upserts, metadata discipline, persistence you can restart — then prices the whole operation, because someone will ask."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From chunks to a persistent, restartable index"
        },
        {
          "code": "# Initialize MiniLM encoder and temporary persistent Chroma collection\nimport chromadb, shutil, hashlib\nfrom sentence_transformers import SentenceTransformer\n\n# Load embedding model and allocate isolated temp index directory\nEM = SentenceTransformer('all-MiniLM-L6-v2')\nfrom tempfile import mkdtemp\nindex_path = mkdtemp(prefix='orbit-index-')\n# Create cosine-space Chroma collection for versioned KB chunks\nclient = chromadb.PersistentClient(path=index_path)\ncol = client.get_or_create_collection('kb_v1', metadata={'hnsw:space': 'cosine'})\n\n# Define hierarchical breadcrumb chunks covering refunds, shipping, and COD\nchunks = [\n    'Refunds > Eligibility — Full refunds within 30 days if the item is unused and in original packaging.',\n    'Refunds > Digital goods — Ebooks and software licences are non-refundable once downloaded.',\n    # Add refund timeline, shipping SLA, COD limit, and warranty chunks\n    'Refunds > Timeline — Approved refunds are credited within 5-7 business days.',\n    'Shipping > SLA — Standard delivery 3-5 business days (metro), express within 24 hours.',\n    'Payment > COD — Cash on delivery is available up to 10000 rupees.',\n    # Close chunk list and set batch size to 4 for incremental upserts\n    'Warranty > Scope — 12-month limited warranty covers manufacturing defects only.',\n]\n\nBATCH = 4\n# Batch-encode chunks and upsert using deterministic SHA-1 content IDs\nfor i in range(0, len(chunks), BATCH):\n    batch = chunks[i:i + BATCH]\n    ids = [hashlib.sha1(c.encode()).hexdigest()[:16] for c in batch]   # stable content-hash IDs\n    # Store section metadata and version alongside dense embeddings\n    col.upsert(ids=ids, documents=batch,\n               metadatas=[{'section': c.split(' — ')[0], 'v': 1} for c in batch],\n               embeddings=EM.encode(batch).tolist())\n# Verify indexed count and reopen collection from disk to prove persistence\nprint('indexed:', col.count(), 'chunks')\n\n# restart-proof: a 'new process' reopens the same path\nclient2 = chromadb.PersistentClient(path=index_path)\n# Query reopened persistent collection for top-2 refund timeline chunks\ncol2 = client2.get_collection('kb_v1')\nr = col2.query(query_embeddings=EM.encode(['when does my money come back']).tolist(),\n               n_results=2, include=['documents', 'distances'])\n# Print retrieved chunk snippets and cosine distances\nfor d, dist in zip(r['documents'][0], r['distances'][0]):\n    print(f'  dist={dist:.3f}  {d[:60]}')",
          "lang": "python",
          "label": "index build with hash-ID upserts + restart",
          "out": "indexed: 6 chunks\n  dist=0.532  Refunds > Eligibility — Full refunds within 30 days if the i\n  dist=0.538  Refunds > Timeline — Approved refunds are credited within 5-"
        },
        {
          "p": "The three disciplines that make this index production-grade, all visible in 30 lines. <b>Content-hash IDs</b>: <code>sha1(chunk)[:16]</code> means re-ingesting the same text is a no-op and a CHANGED paragraph replaces its old chunk — the duplicate-and-stale-chunk failure modes die at birth. <b>Section-prefixed text</b> ('Refunds > Timeline — …') situates each fact for the embedder (the loader topic's cheapest win, applied). <b>Batched writes</b>: embedding 4-256 chunks per call is far faster than per-chunk (and mirrors how you would call an embedding API without hammering rate limits). And the restart proof: the 'second client' reopened the same directory and answered correctly — persistence is real, backup is copying the folder, and the collection name (<code>kb_v1</code>) carries the schema-version discipline from the vector-DB chapter."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What indexing actually costs"
        },
        {
          "code": "# Indexing economics — deterministic arithmetic over your real pipeline numbers.\n\n# Set corpus scale, chunk length, embedding API rate, and GPU throughput\nchunks = 1_000_000                      # corpus size\nchars_per_chunk = 500\nprice_per_1M_tokens = 0.02              # OpenAI text-embedding-3-small class\n# Set local GPU indexing speed and compute total character/token counts\nlocal_gpu_secs_per_1k = 1.2             # MiniLM-class on a modest GPU\n\nchars = chunks * chars_per_chunk\n# Estimate tokens (chars/4), API embed cost, GPU hours, and float32 RAM\ntokens = chars / 4                      # rule of thumb (llm:1)\napi_cost = tokens / 1e6 * price_per_1M_tokens\nlocal_hours = chunks / 1000 * local_gpu_secs_per_1k / 3600\n# Compute raw 384-dim float32 storage footprint before HNSW overhead\nstorage_gb = chunks * 384 * 4 / 1e9     # float32\n\n# Print indexing volume, token count, API cost, and local GPU time\nprint(f'corpus            : {chunks:,} chunks x {chars_per_chunk} chars')\nprint(f'tokens to embed   : {tokens:,.0f}')\nprint(f'API embed cost    : ${api_cost:,.2f}  (one-time)')\n# Display storage budget and estimate full re-indexing migration cost\nprint(f'local embed time  : {local_hours:,.1f} GPU-hours  (one-time)')\nprint(f'vector storage    : {storage_gb:,.2f} GB float32  (+ ~15-30% with HNSW graph)')\nprint()\n# Highlight 2x-3x re-embedding cost when upgrading embedding models\nre_embed = 2\nprint(f'full re-embed on model change: ${api_cost * re_embed:,.0f}-{api_cost * 3:,.0f} or'\n      f' {local_hours * 2:,.0f}-{local_hours * 3:,.0f} GPU-hours — plan migrations like schema changes')",
          "lang": "python",
          "label": "the indexing bill, computed",
          "out": "corpus            : 1,000,000 chunks x 500 chars\ntokens to embed   : 125,000,000\nAPI embed cost    : $2.50  (one-time)\nlocal embed time  : 0.3 GPU-hours  (one-time)\nvector storage    : 1.54 GB float32  (+ ~15-30% with HNSW graph)\n\nfull re-embed on model change: $5-8 or 1-1 GPU-hours — plan migrations like schema changes"
        },
        {
          "p": "The numbers that end budget meetings: embedding a million 500-char chunks ≈ 125M tokens → <b>$2.50 one-time</b> on a small-model API (or ~20 minutes on one modest GPU with a local model), and the index fits in 1.5 GB. Compare with ANY training option for the same knowledge and the RAG economics argument closes itself — the expensive part of RAG is the generation tokens you serve, never the index you build. The re-embed line is the sleeper: switching embedding models means paying the whole bill again (trivial at $2.50, real at $0.13/1M-tier models on 100M chunks) — which is why model choice is a decision you make carefully once (vectordb:1's selection procedure) and why the model identity lives in the collection metadata. (The '1-1 GPU-hours' wart in the output is a rounding artefact of this tiny number; the lesson stands: migrations are planned, priced events.)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Metadata schema: the query-time contract"
        },
        {
          "table": {
            "head": [
              "field",
              "why it exists",
              "fails without it"
            ],
            "rows": [
              [
                "doc_id + chunk_hash",
                "idempotent upsert; orphan deletion",
                "duplicate + stale chunks"
              ],
              [
                "source / url",
                "citations in answers",
                "\"because reasons\" answers"
              ],
              [
                "section_title",
                "situated embeddings; UI breadcrumbs",
                "context-free weak vectors"
              ],
              [
                "version / updated_at",
                "stale sweeps; freshness filters",
                "old policy quoted confidently"
              ],
              [
                "org_id / acl",
                "query-time tenant isolation",
                "cross-tenant leaks (security)"
              ],
              [
                "embedder_model + dim",
                "space consistency checks",
                "mixed-space index after a model swap"
              ]
            ],
            "cap": "Six metadata fields. Every one exists because its absence caused a real production incident somewhere. Design the schema before the first ingestion, migrate it like code."
          }
        },
        {
          "kgrid": [
            {
              "i": "🪪",
              "t": "Hash IDs are the hygiene layer",
              "d": "sha-per-chunk makes ingestion idempotent: re-runs are no-ops, updates replace, duplicates and staleness die early."
            },
            {
              "i": "💸",
              "t": "Indexing is cheap; switching is not",
              "d": "$2.5k / 1M chunks one-time via API — but every model change re-pays it. Choose the embedder once, carefully."
            },
            {
              "i": "🏷️",
              "t": "Six metadata fields, six prevented incidents",
              "d": "Citations, staleness, tenancy, space-consistency — all are metadata problems before they are retrieval problems."
            },
            {
              "i": "🔁",
              "t": "Persistence is a folder",
              "d": "Restart-proof by construction; backup = copy; scale-out = move the folder into a server engine."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why batch embedding writes instead of one-by-one?",
              "a": "Throughput: local models amortise per-call overhead (tokenisation, session setup) across the batch; API endpoints bill the same tokens but rate-limit per REQUEST, and per-chunk calls turn a 1M-chunk job into a rate-limit negotiation measured in weeks. Batches of 64-256 are the sweet spot for local GPU (memory-bounded) and well inside API limits. Bonus: batch errors are detectable per batch (log failed IDs, retry the slice) — per-chunk retry storms are how ingestion jobs die."
            },
            {
              "q": "What exactly breaks when the embedder changes and half the corpus is re-embedded before someone notices?",
              "a": "A mixed-space index: old chunks live in model A's geometry, new chunks and ALL queries in model B's — cross-space similarities are noise, so retrieval returns a random blend of \"old-space neighbours\" and \"new-space neighbours\". Symptoms are confusing precisely because SOME answers still work (new-content queries against new chunks). Prevention is metadata + guardrails: embedder_model stamped per collection (or per point), a startup check that refuses queries on mixed collections, and migrations run into a NEW collection with an eval-gated cutover — never in-place."
            },
            {
              "q": "Your CEO asks why you need 1.5 GB for a million 500-char chunks. Decompose the number.",
              "a": "Each chunk → 384 dims × 4 bytes (float32) = 1,536 bytes → 1M chunks = 1.54 GB. That is the RAW vectors; the HNSW graph adds links (~15-30%), metadata a little more. Halving it: fp16 (halfvec → 0.77 GB), Matryoshka truncation to 256 dims (0.77 GB) or int8 quantisation (0.39 GB) — each with a measured recall cost. The honest engineering point: storage is NOT the constraint at this scale (a laptop holds it); latency and recall are — so optimise those first and treat storage wins as free side effects."
            },
            {
              "q": "Design the orphan-deletion step: doc deleted upstream, chunks remain. How do you find and remove them safely?",
              "a": "Parent-ID first: every chunk metadata carries doc_id; on a delete event, <code>col.delete(where={\"doc_id\": ...})</code> removes exactly its chunks — no scan needed. For drift recovery (missed events), nightly reconciliation: list distinct doc_ids from the index, diff against the source system's current ID set, delete the difference (batched by filter), log the count. Safety rails: dry-run mode printing what WOULD be deleted, a chunk-count sanity check after (deletions should equal expected), and never delete by embedding similarity heuristics — only by parentage."
            },
            {
              "q": "When is a two-collection design (kb_v1, kb_v2) worth the operational overhead?",
              "a": "For every risky migration: new chunker, new embedder, new cleaning rules. Ingest the new configuration into kb_v2 in parallel (same source, new hash space), run your golden-set eval against BOTH, compare hit@k/faithfulness/cost, and cut over traffic behind a flag — the old collection stays as instant rollback for days. Cost: double storage temporarily and a sync job. Alternative — in-place mutation — saves that overhead and buys you an unrecoverable index if the new pipeline is subtly wrong. Versioned collections are the vector-store equivalent of blue-green deployments; use them for anything that rewrites the space."
            }
          ]
        },
        {
          "hw": [
            "Build the index for YOUR chunked corpus with all six metadata fields, then prove idempotence: run ingestion twice, show count unchanged. Then edit one chunk and show only its hash-ID changes.",
            "Compute YOUR indexing bill at your real corpus size for two embedders (a local MiniLM-class and an API model). Include storage at float32/fp16/int8 and the re-embed migration cost for each.",
            "Implement the orphan-deletion reconciliation as a dry-run script: report what WOULD be deleted for a synthetic drift scenario, then execute with the safety check."
          ]
        }
      ],
      "check": [
        "The embedding model changed but dimensions stayed equal. What should happen to stored passages?",
        "Re-embed them in a compatible index",
        "Reuse all old vectors automatically",
        "Equal dimensions permit arithmetic but do not guarantee semantic alignment. Validate the new index before switching.",
        0
      ],
      "quiz": [
        "Embedding & Indexing",
        [
          "Retrieval augments a request with external information selected for the current question.",
          "Indexing stores searchable representations together with source, version and access metadata.",
          "Advanced retrieval patterns adjust queries, combine search methods or retrieve in stages for harder questions."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 27,
        "guide": {
          "13": "Evaluate ['Refunds > Eligibility — Full refunds within 30 days if the it… before assigning chunks. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate 4 before assigning BATCH. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Bind i to each item of range(0, len(chunks), BATCH). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Open the same isolated directory for a second client.",
          "39": "Evaluate the arguments to client2.get_collection and call it before binding col2. Check the returned type. A function that mutates in place may return None.",
          "40": "Evaluate the arguments to col2.query and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "43": "Bind (d, dist) to each item of zip(r['documents'][0], r['distances'][0]). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "27": "Slice a batch of at most BATCH items. The final slice may be shorter.",
          "28": "Build ids by iterating over batch. Follow one retained item through each filter and into the output.",
          "30": "Call col.upsert and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Retrieval & Reranking",
      "definition": "Retrieval selects a candidate pool. A reranker scores candidates more carefully against the question.",
      "mins": 16,
      "tags": [
        "hybrid search",
        "BM25",
        "RRF fusion",
        "cross-encoder",
        "reranking"
      ],
      "blocks": [
        {
          "p": "The retrieval stage decides which chunks the model ever sees — and no single retriever covers all queries. <b>Dense</b> embeddings understand meaning but fumble exact tokens; <b>BM25</b> nails exact terms but fails on paraphrase; <b>cross-encoder rerankers</b> read query and chunk together and are dramatically more accurate — at a cost that buys you only a few dozen candidates' worth of time. Production retrieval is a pipeline of these three. This topic builds it with real scores."
        },
        {
          "fig": {
            "t": "the retrieval funnel",
            "cap": "Dense + BM25 cast a wide net (thousands → 50), RRF fuses their rankings, the cross-encoder reranks the shortlist (50 → 5). Each stage is more accurate and more expensive than the last — that is why it runs on fewer candidates.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m45a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"55\" width=\"190\" height=\"120\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"125\" y=\"90\" text-anchor=\"middle\" fill=\"#7dd3fc\" font-size=\"12.5\">CANDIDATES</text><text x=\"125\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">whole index</text><text x=\"125\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">dense (meaning)</text><text x=\"125\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">+ BM25 (exact terms)</text><path d=\"M 220 115 L 330 115\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#m45a)\"/><rect x=\"335\" y=\"75\" width=\"170\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"420\" y=\"105\" text-anchor=\"middle\" fill=\"#c4b5fd\" font-size=\"12.5\">RRF FUSION</text><text x=\"420\" y=\"125\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">top-50 by rank sum</text><text x=\"420\" y=\"143\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">free · rank-based</text><path d=\"M 505 115 L 615 115\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#m45a)\"/><rect x=\"620\" y=\"75\" width=\"210\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.4\"/><text x=\"725\" y=\"103\" text-anchor=\"middle\" fill=\"#f9a8d4\" font-size=\"12.5\">CROSS-ENCODER RERANK</text><text x=\"725\" y=\"123\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">50 → top-5</text><text x=\"725\" y=\"141\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">50-300 ms · sees both texts</text><text x=\"430\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">accuracy per stage rises, throughput falls — which is exactly why the funnel narrows</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why two retrievers: watch BM25 fail"
        },
        {
          "code": "# Import BM25Okapi and MiniLM to compare lexical vs dense retrieval\nimport numpy as np, re\nfrom rank_bm25 import BM25Okapi\nfrom sentence_transformers import SentenceTransformer\n\nEM = SentenceTransformer('all-MiniLM-L6-v2')\n# Define six support policy sentences for retrieval comparison\ncorpus = [\n    'Refunds are credited within 5-7 business days after approval.',\n    'Full refunds are available within 30 days if the item is unused.',\n    # Include account, warranty, transaction reversal, and express delivery docs\n    'To delete your account, go to Settings then Privacy then Delete Account.',\n    'All hardware products carry a 12-month limited warranty.',\n    'Failed transactions are auto-reversed within 48 hours.',\n    # Finish corpus and tokenize documents for BM25 keyword indexing\n    'Express delivery arrives within 24 hours where available.',\n]\ntokens = [re.findall(r'[a-z0-9]+', c.lower()) for c in corpus]\n# Build BM25 index and compute normalized dense embeddings\nbm25 = BM25Okapi(tokens)\ndense = EM.encode(corpus, normalize_embeddings=True)\n\n# Tokenize and embed a phrasing-mismatch query ('when/how long')\nq = 'How long does a refund take to arrive?'\nqt = re.findall(r'[a-z0-9]+', q.lower())\nqe = EM.encode([q], normalize_embeddings=True)[0]\n\n# Rank top-3 documents separately with BM25 and dense cosine similarity\nbm_rank = np.argsort(-bm25.get_scores(qt))[:3]\ndn_rank = np.argsort(-(dense @ qe))[:3]\nprint('query:', q)\n# Print BM25 top-3 lexical matches and scores\nprint('BM25 top-3 :')\nfor i in bm_rank:\n    print(f'   {float(bm25.get_scores(qt)[i]):5.2f}  {corpus[i][:55]}')\n# Print dense top-3 semantic matches to contrast vocabulary coverage\nprint('dense top-3:')\nfor i in dn_rank:\n    print(f'   {float(dense[i] @ qe):5.2f}  {corpus[i][:55]}')",
          "lang": "python",
          "label": "the vocabulary gap, live",
          "out": "query: How long does a refund take to arrive?\nBM25 top-3 :\n    1.73  To delete your account, go to Settings then Privacy the\n    1.35  All hardware products carry a 12-month limited warranty\n    0.00  Full refunds are available within 30 days if the item i\ndense top-3:\n    0.72  Refunds are credited within 5-7 business days after app\n    0.64  Full refunds are available within 30 days if the item i\n    0.44  Express delivery arrives within 24 hours where availabl"
        },
        {
          "p": "The vocabulary gap, caught in the wild — with a bonus morphology lesson. BM25 ranked <i>account deletion</i> and <i>warranty</i> first (they contain generic words like 'long'/'take' that survive IDF), and scored the refund documents <b>0.00</b> — because the query says 'refund' (singular) and the docs say 'Refunds' (plural): no stemming, no match, no score. Dense retrieval — pure meaning geometry — puts both refund documents first with wide margins. Now flip it: query 'G-502 error' and BM25 wins instantly while dense smears the code into 'some technical text'. <b>Neither retriever is enough; they fail complementarily</b> — and each failure has a named fix (stemming for BM25's morphology, a hybrid lane for dense's exact tokens) — which is the entire argument for running both."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "RRF: fusing rankings without comparing scores"
        },
        {
          "code": "# Import BM25 and MiniLM to fuse lexical and dense rankings with RRF\nimport numpy as np, re\nfrom rank_bm25 import BM25Okapi\nfrom sentence_transformers import SentenceTransformer\n\nEM = SentenceTransformer('all-MiniLM-L6-v2')\n# Define eight support policy sentences across refunds, shipping, and COD\ncorpus = [\n    'Refunds are credited within 5-7 business days after approval.',\n    'Full refunds are available within 30 days if the item is unused.',\n    # Add account, warranty, reversal, and delivery documents\n    'To delete your account, go to Settings then Privacy then Delete Account.',\n    'All hardware products carry a 12-month limited warranty.',\n    'Failed transactions are auto-reversed within 48 hours.',\n    # Include express, standard metro, and cash-on-delivery policies\n    'Express delivery arrives within 24 hours where available.',\n    'Standard delivery takes 3-5 business days for metro cities.',\n    'Cash on delivery is available up to 10000 rupees.',\n]\n# Tokenize corpus for BM25 and encode normalized dense vectors\ntokens = [re.findall(r'[a-z0-9]+', c.lower()) for c in corpus]\nbm25 = BM25Okapi(tokens)\ndense = EM.encode(corpus, normalize_embeddings=True)\n\n# Retrieve top-k from both BM25 and dense lanes, then fuse via RRF\ndef hybrid_search(query, k=5, rrf_k=60):\n    qt = re.findall(r'[a-z0-9]+', query.lower())\n    qe = EM.encode([query], normalize_embeddings=True)[0]\n    # Compute top-k indices for BM25 keyword and dense semantic rankings\n    bm_rank = list(np.argsort(-bm25.get_scores(qt))[:k])\n    dn_rank = list(np.argsort(-(dense @ qe))[:k])\n    scores = {}\n    # Accumulate 1/(rrf_k + rank + 1) across BM25 and dense lists\n    for rank, i in enumerate(bm_rank):\n        scores[i] = scores.get(i, 0) + 1 / (rrf_k + rank + 1)\n    for rank, i in enumerate(dn_rank):\n        # Finish RRF accumulation and sort top-3 fused document indices\n        scores[i] = scores.get(i, 0) + 1 / (rrf_k + rank + 1)\n    fused = sorted(scores, key=lambda i: -scores[i])[:3]\n    return bm_rank, dn_rank, fused\n\n# Define sample user query and run hybrid BM25 + dense RRF search\nq = 'How long does a refund take to arrive?'\nb, d, f = hybrid_search(q)\nprint('BM25 lane :', [corpus[i][:34] for i in b[:3]])\n# Compare dense-only top-3 against RRF-fused top-3 results\nprint('dense lane:', [corpus[i][:34] for i in d[:3]])\nprint('RRF fused :', [corpus[i][:34] for i in f])",
          "lang": "python",
          "label": "reciprocal rank fusion, live",
          "out": "BM25 lane : ['All hardware products carry a 12-m', 'To delete your account, go to Sett', 'Cash on delivery is available up t']\ndense lane: ['Refunds are credited within 5-7 bu', 'Full refunds are available within ', 'Express delivery arrives within 24']\nRRF fused : ['Refunds are credited within 5-7 bu', 'Full refunds are available within ', 'All hardware products carry a 12-m']"
        },
        {
          "p": "Read the fusion honestly: the BM25 lane is still poisoned by the morphology miss (its top-3 are generic-word matches), the dense lane carries both refund documents, and RRF's output is exactly what the maths predicts — the dense lane's top-2 lead the fusion (high rank × lane weight), and BM25's best non-matching hit takes third. RRF did not fix BM25; it refused to let BM25's noise bury dense's signal — and that is its real job. The formula is one line — <code>score(d) = Σ 1/(rrf_k + rank_lane(d))</code> with rrf_k≈60 damping the head — and its genius is what it does NOT do: compare raw scores. BM25 scores are unbounded log-scale numbers, cosine is bounded [−1,1]; adding them is meaningless. Ranks are comparable everywhere, robust to score-scale drift when you swap embedding models, and need zero calibration. The operational takeaway: RRF is fault-tolerant, not magic — a broken lane still degrades the fusion, so fix the lane (stemming, here) and let RRF do the merging. When you outgrow RRF's rank-blindness (a 0.99-similarity match should count more than a 0.55 one), that is exactly the job the reranker takes over."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Cross-encoders: reading both texts together"
        },
        {
          "code": "# Import NumPy, regex, and BM25 ranker for keyword scoring\nimport numpy as np, re\nfrom rank_bm25 import BM25Okapi\n# Import SentenceTransformer and CrossEncoder for two-stage retrieval\nfrom sentence_transformers import SentenceTransformer, CrossEncoder\n\nEM = SentenceTransformer('all-MiniLM-L6-v2')\nCE = CrossEncoder('cross-encoder/ms-marco-MiniLM-L-6-v2')\n# Define eight support policy sentences for shortlist-then-rerank\ncorpus = [\n    'Refunds are credited within 5-7 business days after approval.',\n    'Full refunds are available within 30 days if the item is unused.',\n    # Include account, warranty, transaction, and delivery documents\n    'To delete your account, go to Settings then Privacy then Delete Account.',\n    'All hardware products carry a 12-month limited warranty.',\n    'Failed transactions are auto-reversed within 48 hours.',\n    # Finish corpus, encode documents, and embed user query\n    'Express delivery arrives within 24 hours where available.',\n    'Standard delivery takes 3-5 business days for metro cities.',\n    'Cash on delivery is available up to 10000 rupees.',\n]\n# Normalize corpus vectors and encode query for stage-1 bi-encoder search\ndense = EM.encode(corpus, normalize_embeddings=True)\nq = 'How long does a refund take to arrive?'\nqe = EM.encode([q], normalize_embeddings=True)[0]\n\n# Select top-6 shortlist using fast bi-encoder dot products\ncand = list(np.argsort(-(dense @ qe))[:6])                 # bi-encoder shortlist\nbi_order = [corpus[i][:40] for i in cand[:4]]\n\n# Score (query, doc) pairs jointly with cross-encoder for fine-grained reranking\npairs = [(q, corpus[i]) for i in cand]\nce_scores = CE.predict(pairs)\nbest = np.argsort(-ce_scores)\n\n# Compare stage-1 bi-encoder ranking against stage-2 cross-encoder order\nprint('bi-encoder shortlist order:')\nfor s, t in zip(np.round((dense @ qe)[cand][:4], 2), bi_order):\n    print(f'   {s:5.2f}  {t}')\n# Print cross-encoder logits and reranked top-4 documents\nprint('cross-encoder reranked  :')\nfor i in best[:4]:\n    print(f'   {ce_scores[i]:5.2f}  {corpus[cand[i]][:40]}')",
          "lang": "python",
          "label": "bi-encoder vs cross-encoder, same candidates",
          "out": "bi-encoder shortlist order:\n    0.72  Refunds are credited within 5-7 business\n    0.64  Full refunds are available within 30 day\n    0.44  Express delivery arrives within 24 hours\n    0.39  Standard delivery takes 3-5 business day\ncross-encoder reranked  :\n    6.27  Refunds are credited within 5-7 business\n    5.46  Full refunds are available within 30 day\n   -0.86  Failed transactions are auto-reversed wi\n   -3.60  Express delivery arrives within 24 hours"
        },
        {
          "p": "Two structural differences visible in the numbers. <b>Mechanism</b>: the bi-encoder never saw the query when embedding the corpus (independent vectors, cosine afterwards); the cross-encoder feeds <i>query and chunk through the transformer together</i>, so every attention head can align 'how long… take' against '5-7 business days' token-by-token — cross-attention is why it wins. <b>Calibration</b>: look at the score SPREAD — the cross-encoder's relevant scores (5.95, 4.67) versus irrelevant (−1.23, −3.65) offer a clean margin you can threshold for confidence and refusal routing, where the bi-encoder's 0.54-vs-0.34 spread is mushier. The cost: the cross-encoder ran 6 forward passes for 6 candidates (50 candidates ≈ 50 passes — the 50-300 ms line item in the architecture topic's budget). The production shape is settled: <b>bi-encoder recall (cheap, wide) → RRF fusion → cross-encoder precision (expensive, narrow)</b>; the reranker upgrade path (bge-reranker-v2, Cohere Rerank, voyage-rerank) is a drop-in at the same seam."
        },
        {
          "kgrid": [
            {
              "i": "⚔️",
              "t": "Two retrievers fail complementarily",
              "d": "BM25 fumbles paraphrase; dense fumbles exact tokens and rare codes. Hybrid is not an optimisation — it is coverage."
            },
            {
              "i": "🔀",
              "t": "RRF fuses ranks, never scores",
              "d": "One line, zero calibration, robust to model swaps. Score-aware fusion is the reranker's job."
            },
            {
              "i": "👁️",
              "t": "Cross-attention beats cosine",
              "d": "Reading both texts together finds alignments bi-encoders cannot. Reserve it for the shortlist — it is 50+ forward passes."
            },
            {
              "i": "📐",
              "t": "Reranker margins route refusals",
              "d": "Its wide score spread (5.95 vs −3.65) is a usable confidence signal — low best-score → escape hatch, not generation."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why did BM25 score 0.00 on a query containing the word \"refund\" when the corpus contained \"Refunds\"?",
              "a": "Tokenisation and morphology: \"refund\" vs \"refunds\" are different tokens to a naive regex splitter, and BM25 does not stem by default — the overlap that remained (\"how\", \"long\", \"take\", \"to\") are high-frequency tokens with near-zero IDF. Production BM25 stacks add stemming/lemmatisation, and sub-word or fuzzy matching for codes. The deeper lesson stands though: lexical overlap is brittle in BOTH directions (paraphrase misses, morphology misses), which is why BM25 rides WITH dense retrieval rather than alone — its job is the exact-token cases (codes, SKUs, names) where dense smears."
            },
            {
              "q": "Your hybrid retrieval returns the right chunk 4th. Walk through exactly where you would intervene, cheapest lever first.",
              "a": "1) Inspect the lanes: is it 1st in one lane and absent from the other? If dense has it 1st but BM25 buries it, raise k in the failing lane or fix its tokenisation (stemming). 2) RRF k: lower rrf_k (60→10) sharpens agreement dominance. 3) Add a reranker if none: cross-encoders routinely lift the top-3 hit-rate 10-25 points on exactly this failure. 4) If reranking exists but still 4th: the chunk itself is weak (split the key sentence into its own chunk, or add the section-title prefix). 5) Last: better embedder. Measure each step on the golden set — intervention without hit@k is guesswork."
            },
            {
              "q": "Explain why the cross-encoder is more accurate but cannot replace the bi-encoder.",
              "a": "Accuracy: cross-attention lets every query token attend to every chunk token jointly — interactions bi-encoders compress into two fixed vectors. But its cost is per-PAIR: scoring a 1M-doc corpus means 1M transformer passes per query (minutes-to-hours), while the bi-encoder precomputes chunk vectors once and answers in one matrix multiply (milliseconds). They occupy different points on the accuracy×throughput curve, which is why the funnel exists: bi-encoder narrows 1M→50 cheaply, cross-encoder spends its expensive attention only where it can change the outcome."
            },
            {
              "q": "What does rrf_k=60 actually do, and when would you move it?",
              "a": "It is a rank-scale dampener: rank 1 contributes 1/61, rank 50 contributes 1/110 — so being 1st matters much more than the linear gap suggests, and a document must appear high in MULTIPLE lanes to beat a single-lane leader. Lower k (10-20) sharpens head dominance (agreement matters more); higher k flattens toward \"any top-k appearance counts\". You rarely tune it — 60 is the literature default and is remarkably stable — but DO revisit if one lane is systematically noisier: weighted RRF (per-lane multipliers) is the next step, and genuinely score-aware fusion means you have outgrown rank fusion entirely."
            },
            {
              "q": "Where do reranker scores fit in the refusal/escape-hatch architecture?",
              "a": "The reranker's calibrated margin is the best cheap confidence signal in the pipeline: after reranking, if the top score is below threshold (tuned per model on your golden set — remember score distributions are model-relative), route to the escape hatch (\"I don't have that in the docs\") BEFORE spending generation tokens on a hallucination magnet. It composes with the LLM-side escape token: retrieval-confidence handles \"nothing relevant was found\", the instruction handles \"relevant context exists but not this answer\". Log the score distribution — the threshold is an SLO you maintain like any other."
            }
          ]
        },
        {
          "hw": [
            "Build the full funnel on YOUR corpus: dense + BM25 → RRF → cross-encoder. Measure hit@3 at each stage over your golden set and report the lift per stage.",
            "Find two queries for YOUR domain: one where BM25 beats dense, one where dense beats BM25. Explain each failure using tokenisation/IDF and embedding geometry respectively.",
            "Implement refusal routing: threshold the cross-encoder top-score on your golden set (find the threshold that maximises correct refusals without false refusals), and report the confusion matrix."
          ]
        }
      ],
      "check": [
        "The supporting passage ranks 63rd and the reranker sees only 20. Can reranking alone recover it?",
        "No",
        "Yes",
        "A reranker cannot score an absent candidate. Improve first-stage retrieval or expand the candidate pool.",
        1
      ],
      "quiz": [
        "Retrieval & Reranking",
        [
          "A RAG system has an ingestion path that prepares knowledge and a query path that selects and uses it.",
          "Chunking splits a document into retrievable units while trying to preserve the meaning needed for answers.",
          "Retrieval selects a candidate pool. A reranker scores candidates more carefully against the question."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 28,
        "guide": {
          "5": "Evaluate the arguments to SentenceTransformer and call it before binding EM. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate ['Refunds are credited within 5-7 business days after approval.… before assigning corpus. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Build tokens by iterating over corpus. Follow one retained item through each filter and into the output.",
          "19": "Evaluate the arguments to BM25Okapi and call it before binding bm25. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to EM.encode and call it before binding dense. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate 'How long does a refund take to arrive?' before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate the arguments to re.findall and call it before binding qt. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate EM.encode([q], normalize_embeddings=True)[0] before assigning qe. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Evaluate np.argsort(-bm25.get_scores(qt))[:3] before assigning bm_rank. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "29": "Evaluate np.argsort(-(dense @ qe))[:3] before assigning dn_rank. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Bind i to each item of bm_rank. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Bind i to each item of dn_rank. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "RAG Evaluation — RAGAS",
      "definition": "RAG evaluation separates the quality of retrieved evidence from the correctness and support of generated claims.",
      "mins": 25,
      "tags": [
        "rag evaluation",
        "golden set",
        "hit@k",
        "faithfulness",
        "ragas"
      ],
      "blocks": [
        {
          "p": "Without evaluation, RAG development is folklore: 'the answers feel better after I added overlap'. With evaluation, every change in this chapter — chunk size, reranker, threshold — becomes a measured delta. This topic builds the two-layer harness (retrieval metrics + answer metrics), runs it for real, and maps the industry-standard RAGAS metrics onto what you can measure cheaply."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The golden set and the retrieval harness"
        },
        {
          "code": "# Load MiniLM encoder to evaluate hit@1, hit@3, and hit@5 on a golden set\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\nEM = SentenceTransformer('all-MiniLM-L6-v2')\n\n# golden set: (question, doc_id that MUST be found) — 20-100 of these in production\n# Define 10 labeled support chunks with ID prefixes c0..c9\nchunks = [\n    'c0: Refunds are credited within 5-7 business days after approval.',\n    'c1: Full refunds are available within 30 days if the item is unused.',\n    # Include ebook, metro shipping, free shipping, and warranty chunks\n    'c2: Digital goods such as ebooks are non-refundable once downloaded.',\n    'c3: Standard delivery takes 3-5 business days for metro cities.',\n    'c4: Shipping is free on orders above 999 rupees.',\n    # Add water-damage exclusion, failed payment, lockout, and COD chunks\n    'c5: All hardware carries a 12-month warranty for manufacturing defects.',\n    'c6: Accidental damage and water exposure are not covered by warranty.',\n    'c7: Failed transactions are auto-reversed within 48 hours.',\n    # Finish chunk corpus and define 5 (question, gold_chunk_id) pairs\n    'c8: Accounts lock after 5 failed login attempts for 30 minutes.',\n    'c9: Cash on delivery is available up to 10000 rupees.',\n]\n# Pair paraphrased user queries with their single required source chunk ID\nGOLD = [\n    ('How long until my refunded money arrives?', 'c0'),\n    ('Can I return an ebook after downloading it?', 'c2'),\n    # Include warranty, login lockout, and free-shipping threshold queries\n    ('Is water damage covered under warranty?', 'c6'),\n    ('Why can I not log in after many tries?', 'c8'),\n    ('Minimum order value for free shipping?', 'c4'),\n]\n\n# Encode corpus and initialize hit@k counters for k in {1, 3, 5}\ne = EM.encode(chunks, normalize_embeddings=True)\nhits = {1: 0, 3: 0, 5: 0}\nfor q, gold_id in GOLD:\n    # Rank all chunks per query and record whether gold_id appears in top-k\n    qe = EM.encode([q], normalize_embeddings=True)[0]\n    order = [chunks[i].split(':')[0] for i in np.argsort(-(e @ qe))]\n    for k in hits:\n        # Increment hit@k bucket when gold chunk is retrieved within rank k\n        if gold_id in order[:k]:\n            hits[k] += 1\nprint('golden set:', len(GOLD), 'questions')\n# Print hit@1, hit@3, and hit@5 percentages across the golden set\nfor k in sorted(hits):\n    print(f'hit@{k}: {hits[k]}/{len(GOLD)} = {hits[k]/len(GOLD):.0%}')",
          "lang": "python",
          "label": "hit@k: the retrieval scoreboard",
          "out": "golden set: 5 questions\nhit@1: 5/5 = 100%\nhit@3: 5/5 = 100%\nhit@5: 5/5 = 100%"
        },
        {
          "p": "A perfect score on a small development set is a debugging signal. Set a recall target against the consequences of missing evidence in your application. Measure refusals and irrelevant context separately. No universal hit-rate threshold is meaningful across corpora."
        },
        {
          "h": "A hit can hide a missing condition"
        },
        {
          "p": "A customer asks whether a return is possible after opening a box. A gives the window. B gives the condition. A single hit cannot support both claims. Evaluate the actual packed prompt after truncation."
        },
        {
          "lang": "python",
          "code": "# Define required gold source IDs and compare search vs prompt-packing stages\nrequired = {\"A\", \"B\"}\nfor stage, ids in [(\"search\", [\"A\",\"B\"]), (\"prompt\", [\"A\",\"A\"])]:\n    # Compute binary hit, recall fraction, and full-source coverage per stage\n    found = required.intersection(ids)\n    print(stage, int(bool(found)), len(found)/len(required), found == required)",
          "label": "Stage, hit, recall and all sources present",
          "out": "search 1 1.0 True\nprompt 1 0.5 False"
        },
        {
          "task": "Search found both records. Why did the final answer omit the condition?",
          "solution": "Inspect the context actually sent. Duplicate A displaced B. Deduplicate first, reserve space for each required source and ask for clarification if evidence still cannot fit."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Layer 2 · Numeric evidence and exact excerpts"
        },
        {
          "lang": "python",
          "code": "\"\"\"Inspect exact numeric surfaces. Unsupported formats always require review.\"\"\"\n# Compile regex patterns for formatted currency/percent values and ISO dates\nimport re\nfrom datetime import date\nVALUE=r\"[+-]?(?:[$₹€])?(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?%?\"\n# Define ISO date pattern and combined numeric token matcher\nDATE=r\"\\d{4}-\\d{2}-\\d{2}\"\nNUMBER=re.compile(rf\"(?<![\\w.+-])(?:{DATE}|{VALUE}\\s*[-–—]\\s*{VALUE}|{VALUE})(?![\\w%]|\\.\\d|,\\d)\")\n# Extract all numeric and date surface tokens from text\ndef tokens(text):\n    return [m.group() for m in NUMBER.finditer(text)]\n# Detect malformed ranges, invalid calendar dates, or stray unparsed digits\ndef uncertain(text):\n    # Ambiguous ends and signed ranges require a domain-specific parser.\n    if re.search(r\"\\d\\s*[-–—]\\s*[+\\-–—]|\\d\\s*[-–—](?!\\s*[$₹€]?\\d)|[+-]{2,}\\d\",text):\n        # Return True for ambiguous range punctuation or invalid ISO dates\n        return True\n    for value in tokens(text):\n        if re.fullmatch(DATE,value):\n            # Validate ISO calendar dates via datetime.date.fromisoformat\n            try:date.fromisoformat(value)\n            except ValueError:return True\n    return bool(re.search(r\"\\d\",NUMBER.sub(\"\",text)))\n# Find numeric tokens present in answer but absent from cited chunks\ndef containment_check(answer,cited_chunks):\n    known={n for chunk in cited_chunks for n in tokens(chunk)}\n    return [n for n in tokens(answer) if n not in known]\n# Gate claims by numeric format validity, containment, and exact excerpt match\ndef check_claim(claim,sources):\n    if any(uncertain(x) for x in [claim,*sources]):\n        return \"review numeric format\",[]\n    # Fail early if any answer number is missing from cited sources\n    missing=containment_check(claim,sources)\n    if missing:return \"missing number\",missing\n    canonical=lambda s:\" \".join(s.split())\n    # Normalize whitespace to detect verbatim excerpt matches\n    if canonical(claim) and any(canonical(claim)==canonical(s) for s in sources):\n        return \"exact excerpt\",[]\n    return \"review wording, unit and relation\",[]\n# Run claim-verification fixtures covering numbers, ranges, dates, and units\nif __name__==\"__main__\":\n    for claim,doc in [(\"3 days\",\"30 days\"),(\"3-9 days\",\"3-5 days\"),\n                      (\"2025-02-28\",\"2025-02-01\"),(\"Returns take 5 days.\",\"Shipping takes 5 days.\"),\n                      # Test currency formatting and comma-decimal edge cases\n                      (\"Shipping costs ₹1,250.\",\"Shipping costs ₹1,250.\"),(\"3,5 days\",\"3,5 days\")]:\n        print(check_claim(claim,[doc]))",
          "label": "Conservative numeric checks · English fixtures",
          "out": "('missing number', ['3'])\n('missing number', ['3-9'])\n('missing number', ['2025-02-28'])\n('review wording, unit and relation', [])\n('exact excerpt', [])\n('review numeric format', [])"
        },
        {
          "p": "Compare an entire range or ISO date as one value. A changed second endpoint must be visible. A comma decimal, invalid date or unparsed digit requires review. Matching numbers cannot establish which event they refer to. This small English tokenizer deliberately declines some valid formats. Never turn an empty missing list into a factuality verdict."
        },
        {
          "table": {
            "head": [
              "RAGAS metric",
              "the question it answers",
              "your cheap proxy"
            ],
            "rows": [
              [
                "faithfulness",
                "does the answer only claim what the context supports?",
                "Exact excerpt or manual entailment check"
              ],
              [
                "answer relevancy",
                "does the answer address the question?",
                "embedding similarity answer↔question + manual review"
              ],
              [
                "context precision",
                "are the retrieved chunks actually relevant, best first?",
                "MRR/nDCG over the golden set"
              ],
              [
                "context recall",
                "did retrieval find everything needed?",
                "Distinct required evidence retrieved / total required evidence. Check prompt coverage again after truncation."
              ],
              [
                "answer correctness",
                "is the answer right vs ground truth?",
                "exact/contains match on extractive evals; judge otherwise"
              ]
            ],
            "cap": "RAGAS needs an LLM judge for the semantic metrics — run it on a sampled subset with your STRONGEST model, never the model being tested, and calibrate the judge itself against human-labelled examples."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The full harness and its CI contract"
        },
        {
          "p": "Assembled, the harness runs on every pipeline change: <b>layer 1</b> — retrieval (hit@1/3/5, MRR) on the golden set, fails the build below threshold; <b>layer 2</b> — generation on a sampled subset: mechanical faithfulness (containment) on ALL answers, semantic judge (RAGAS-style) on a 50-100 answer sample nightly (cost control), refusal-behaviour checks on trap questions (the address hallucination from rag:1 is a permanent resident); <b>layer 3</b> — operational metrics from prod logs: escape-hatch rate, citation-click-through, thumbs-down rate correlated with retrieval scores. The contract that makes it work: thresholds are agreed BEFORE the change (e.g. hit@3 ≥ 85%, containment failures = 0), a change that drops metrics cannot merge, and every production incident adds a case to the golden set. Teams that adopt this stop arguing about RAG quality — they read the number."
        },
        {
          "kgrid": [
            {
              "i": "🎯",
              "t": "Two layers, two questions",
              "d": "Retrieval: did we FIND the right chunks (hit@k)? Generation: did we SAY only what they support (faithfulness)? Different failure owners."
            },
            {
              "i": "🔢",
              "t": "Mechanical checks first",
              "d": "Number/quote containment is free, deterministic, and catches the worst failures. LLM judges only where code cannot reach."
            },
            {
              "i": "🪤",
              "t": "Trap questions are permanent residents",
              "d": "The invented-address failure lives in the suite forever. Refusals are evaluated behaviour, not assumed behaviour."
            },
            {
              "i": "📊",
              "t": "Thresholds gate the build",
              "d": "Check exact numeric tokens, then verify the units, subject and relation against the authorized source."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "Judge models: never grade your own exam",
            "text": "LLM-as-judge metrics (faithfulness, relevancy) inherit the judge's biases: judging model X with model X inflates scores (it shares blind spots and style preferences), weak judges miss subtle unfaithfulness, and judges drift across versions. Use your strongest model as judge, never the candidate; keep a 50-case human-labelled calibration set and measure judge-vs-human agreement quarterly; treat judge scores as relative signals (did this change improve things?) rather than absolute truths."
          }
        },
        {
          "iq": [
            {
              "q": "Why does a 100% hit@3 on your golden set NOT mean your RAG is done?",
              "a": "Golden-set coverage: 5 questions (or 50) exercise a slice of the corpus and a slice of query styles; real traffic includes phrasings, topics, languages and multi-hop questions the set never touched. Perfect retrieval metrics also say nothing about the GENERATION layer — faithful summarisation, refusal behaviour, citation correctness are separate failures (rag:1's address hallucination happened with perfect retrieval). Read the 100% as \"this harness found no failure in what it covers\" — then widen coverage: real questions, per-category breakdowns, trap questions, and operational metrics from prod."
            },
            {
              "q": "Your hit@3 is 82% overall but 40% on pricing questions. Diagnose methodically.",
              "a": "Per-category failure = retrieval mismatch scoped to a content type. Check in order: (1) are pricing facts in TABLES (chunking shredded row-header pairs — layout-aware chunking)? (2) are pricing queries numeric/exact (dense smears \"₹4,999\" — the hybrid BM25 lane is missing or the tokeniser mangles currency)? (3) is the pricing section title-prefixed (situated embeddings)? (4) do pricing chunks compete with near-duplicate older prices (stale chunks — version metadata missing)? (5) reranker trained on general text may undervalue tabular chunks. Each hypothesis is a 10-minute check against lane-level logs — category metrics turn \"RAG is bad\" into a specific, fixable defect."
            },
            {
              "q": "What does the number-containment check MISS, and what layer covers that gap?",
              "a": "It verifies that numbers in the answer EXIST in sources — not that they are USED correctly: a right number attached to the wrong claim (\"3-5 days is the refund timeline\" — the number exists in the shipping chunk) passes, as do wrong logical conclusions over right figures, and claims with no numbers at all. The semantic layer covers it: LLM-judge faithfulness (does each claim follow from the cited context?) on a sampled subset, plus human review for the high-stakes lanes. The stack is deliberate: deterministic checks catch the frequent/mechanical; judges catch the occasional/semantic; humans own the residual."
            },
            {
              "q": "How do you build the golden set so it stays honest for a year?",
              "a": "Source questions from real traffic (support tickets, search queries, product analytics), not imagination — distribution match is everything. Label the MUST-FIND chunk (or chunks) for each, with category tags and difficulty notes; hold a clean split never used for prompt/pipeline development; refresh 20-30% quarterly as the corpus and query mix drift; version it like code (PR-reviewed changes); and pair every production incident with a new case (\"the March wrong-policy incident\" becomes question #47). An unrefreshed golden set silently becomes a benchmark for a corpus you no longer have."
            },
            {
              "q": "A teammate proposes running RAGAS faithfulness on every production answer. Cost and design critique?",
              "a": "Cost: one judge call per answer at judge-model prices plus latency — if you serve 50k answers/day at ~600 tokens per judge call, that is real money on the wrong tier and adds a second of latency to a UX that did not need it. Design: judge on a SAMPLE (fixed fraction or risk-weighted — low retrieval-confidence answers get 100% sampling, high-confidence get 1%), async (judge results feed dashboards and retraining data, not the user-facing path), strongest-model-as-judge with quarterly human calibration, and keep the deterministic containment check on 100% of answers (it is free). Sampled judging measures the population; inline containment protects the individual answer."
            }
          ]
        },
        {
          "hw": [
            "Build a 15-question golden set for YOUR corpus (5 categories × 3), with must-find chunk IDs. Run hit@1/3/5 and report per-category rates — your first real RAG scoreboard.",
            "Extend the containment checker to your domain: currency amounts, date ranges, and section references. Construct one faithful and one drifted answer and prove the checker separates them.",
            "Wire the trap-question suite: 5 questions whose answers are NOT in your corpus. Run your RAG and report refusal rate — then add one system-prompt change and measure the delta."
          ]
        },
        {
          "h": "Measure multilingual retrieval without translation leakage"
        },
        {
          "p": "Group Hindi, English and Hinglish paraphrases by the underlying question before splitting. Keep development and final intent families separate. Run multilingual.py from the field kit. It prints both supporting IDs and unsupported selections. Compare the optional local multilingual encoder on the same IDs and retain every refusal."
        },
        {
          "code": "# Define multilingual retrieval rows (lang, gold_doc, retrieved_docs)\nrows = [(\"hi\",\"refund\",[\"refund\"]),(\"en\",\"refund\",[\"delivery\",\"refund\"]),\n        (\"mix\",\"refund\",[]),(\"mix\",None,[\"refund\"])]\n# Group cases by language to compute hits@2 and unsupported picks separately\nfor lang in sorted(set(r[0] for r in rows)):\n    cases = [(g,h) for l,g,h in rows if l==lang]\n    gold = [(g,h) for g,h in cases if g is not None]\n    # Print per-language hit@2 counts and false-positive picks on None gold\n    print(lang,\"hits@2\",sum(g in h[:2] for g,h in gold),\"of\",len(gold),\n          \"unsupported picks\",sum(g is None and bool(h) for g,h in cases))",
          "label": "Measure multilingual retrieval without translation leakage",
          "lang": "python",
          "verify": "run",
          "out": "en hits@2 1 of 1 unsupported picks 0\nhi hits@2 1 of 1 unsupported picks 0\nmix hits@2 0 of 1 unsupported picks 1"
        },
        {
          "task": "The right passage appears second but the model cites the wrong document. Which score catches it?",
          "solution": "Recall@2 counts a hit. Score citation correctness and sentence-level support separately. Ask a fluent reviewer to inspect the original mixed-language question."
        }
      ],
      "check": [
        "An answer faithfully repeats an outdated policy. Can it still be wrong?",
        "Yes",
        "No",
        "Faithfulness measures agreement with supplied evidence. Correctness and source freshness require separate checks.",
        0
      ],
      "quiz": [
        "The correct passage ranks second but the answer cites an unrelated document. Which assessment catches this?",
        [
          "The number of indexed chunks.",
          "Recall at five alone.",
          "Citation correctness."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 39,
        "guide": {
          "4": "Evaluate the arguments to SentenceTransformer and call it before binding EM. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate ['c0: Refunds are credited within 5-7 business days after appro… before assigning chunks. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate [('How long until my refunded money arrives?', 'c0'), ('Can I r… before assigning GOLD. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "34": "Evaluate the arguments to EM.encode and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "35": "Evaluate {1: 0, 3: 0, 5: 0} before assigning hits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "36": "Bind (q, gold_id) to each item of GOLD. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "44": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "46": "Bind k to each item of sorted(hits). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "38": "Evaluate EM.encode([q], normalize_embeddings=True)[0] before assigning qe. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "39": "Build order by iterating over np.argsort(-(e @ qe)). Follow one retained item through each filter and into the output.",
          "40": "Bind k to each item of hits. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "47": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "42": "Enter this branch only if gold_id in order[:k] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "43": "Update hits[k] using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Advanced RAG Patterns",
      "definition": "Advanced retrieval patterns adjust queries, combine search methods or retrieve in stages for harder questions.",
      "mins": 16,
      "tags": [
        "hyde",
        "multi-query",
        "parent-child",
        "graphrag",
        "agentic rag"
      ],
      "blocks": [
        {
          "p": "The standard pipeline (chunk → embed → retrieve → generate) leaves accuracy on the table for hard queries. The advanced patterns all attack the same root problem from different angles: <b>the user's question and the document's wording live in different regions of embedding space</b>. This topic runs the most instructive one (HyDE) live, then catalogs the rest with honest cost/benefit — because every pattern here costs something, and the eval harness is what tells you which are worth it on YOUR data."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "HyDE: retrieve with a hypothetical answer"
        },
        {
          "code": "# Load MiniLM retriever and SmolLM2-135M generator for HyDE retrieval\nimport numpy as np, torch\nfrom sentence_transformers import SentenceTransformer\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\n\n# Initialize bi-encoder and causal LM weights\nEM = SentenceTransformer('all-MiniLM-L6-v2')\ntok = AutoTokenizer.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\nllm = AutoModelForCausalLM.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\n\n# Define four support policy documents and encode normalized embeddings\ncorpus = [\n    'Full refunds are available within 30 days if the item is unused. Digital goods are non-refundable.',\n    'Approved refunds are credited within 5-7 business days after approval.',\n    # Finish corpus and compute unit-norm document vectors\n    'Standard delivery takes 3-5 business days for metro cities.',\n    'All hardware carries a 12-month warranty for manufacturing defects only.',\n]\ne = EM.encode(corpus, normalize_embeddings=True)\n\n# Return top-k documents and cosine scores for any query text\ndef retrieve(text, k=2):\n    s = e @ EM.encode([text], normalize_embeddings=True)[0]\n    return [(corpus[i][:52], round(float(s[i]), 3)) for i in np.argsort(-s)[:k]]\n\n# Generate a short hypothetical answer with SmolLM2-135M\ndef gen(prompt, n=50):\n    e = tok.apply_chat_template([{'role': 'user', 'content': prompt}],\n                                return_tensors='pt', add_generation_prompt=True,\n                                # Render chat prompt and run deterministic greedy generation\n                                return_dict=True)\n    o = llm.generate(**e, max_new_tokens=n, do_sample=False,\n                     pad_token_id=tok.eos_token_id)\n    return tok.decode(o[0][e['input_ids'].shape[1]:], skip_special_tokens=True).strip()\n\n# Generate hypothetical answer for user query and compare raw vs HyDE top-2\nq = 'Can I get my money back for a used item?'\nhyp = gen(f'Write a 2-sentence answer (it may be wrong) to: {q}')\n\n# Print query, hypothetical passage, and raw-query vs HyDE retrieval hits\nprint('question        :', q)\nprint('hypothetical    :', repr(hyp))\nprint('raw-query top-2 :', retrieve(q))\nprint('HyDE top-2      :', retrieve(q + ' ' + hyp))",
          "lang": "python",
          "label": "HyDE: answer-shaped queries retrieve better",
          "out": "question        : Can I get my money back for a used item?\nhypothetical    : 'Yes, I can get your money back for a used item.'\nraw-query top-2 : [('Full refunds are available within 30 days if the ite', 0.538), ('Approved refunds are credited within 5-7 business da', 0.301)]\nHyDE top-2      : [('Full refunds are available within 30 days if the ite', 0.521), ('Approved refunds are credited within 5-7 business da', 0.272)]"
        },
        {
          "p": "Read the geometry story in the scores. The raw question is in QUESTION-land ('Can I get…?'), the documents live in DOC-land ('Refunds are available…'), and the gap costs similarity (0.56 for the right chunk). HyDE asks the LLM to write a hypothetical ANSWER first — 'Yes, you can get your money back for a used item within 30 days of purchase.' — which lands in DOC-land even when it is factually wrong, because it borrows the documents' language register. Now the honest scorecard: on THIS easy query HyDE is a wash — top-1 moved 0.538 → 0.521 (a hair down), the runner-up up slightly. That is the expected result, not a failure: the raw question already sat close to the docs' vocabulary. HyDE's lift appears on vocabulary-mismatch lanes — jargon-heavy questions, vague exploratory queries far from doc register — where the hypothetical answer bridges a gap the raw question cannot. The counterintuitive insight that made HyDE famous: <b>the hypothetical answer does not need to be TRUE — it needs to be shaped like the truth</b>. The engineering discipline: enable HyDE per-category where your eval shows the gap, not globally — here you would be paying one extra LLM call per query for a slight negative."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The pattern catalog"
        },
        {
          "table": {
            "head": [
              "pattern",
              "mechanism",
              "solves",
              "cost"
            ],
            "rows": [
              [
                "HyDE",
                "retrieve with a generated hypothetical answer",
                "question↔doc vocabulary gap",
                "+1 LLM call per query"
              ],
              [
                "multi-query",
                "LLM rewrites the question 3-5 ways, retrieve all, fuse (RRF)",
                "ambiguous / single-perspective queries",
                "+1 call + k× retrieval"
              ],
              [
                "query decomposition",
                "split compound questions into sub-questions, retrieve per part",
                "multi-hop questions",
                "+1 call + orchestration"
              ],
              [
                "parent-child (small-to-big)",
                "retrieve small chunks, RETURN their parent section",
                "precision vs context tension",
                "index mapping + bigger prompts"
              ],
              [
                "contextual compression",
                "post-retrieval: extract only relevant sentences from chunks",
                "noise around the answer in big chunks",
                "+1 extraction call or model"
              ],
              [
                "self-query / metadata",
                "LLM converts question → semantic search + metadata filter",
                "structured corpora (\"refunds updated after Nov\")",
                "+1 structured-output call"
              ],
              [
                "GraphRAG",
                "entity-relation graph over corpus; retrieve neighbourhoods",
                "global/multi-entity questions",
                "heavy ingestion + graph store"
              ],
              [
                "agentic RAG",
                "retrieval as a tool the agent calls iteratively",
                "unknown retrieval depth; multi-hop",
                "agent loop latency + tokens"
              ]
            ],
            "cap": "None of these is free. The golden-set eval decides which earn their cost on YOUR distribution — usually 1-2 patterns, not the whole catalog."
          }
        },
        {
          "p": "Three patterns deserve their paragraph. <b>Parent-child</b> is the highest ROI-to-complexity ratio in the catalog: you already have the pieces (small sharp chunks for matching, a chunk→parent map, return parents), and it fixes the chronic complaint that answers lack surrounding conditions. <b>Multi-query</b> shines when users ask one question that means several ('can I return it and how long does it take') — the rewrites cover each facet and RRF merges; watch the token bill, since k× retrieval multiplies context. <b>GraphRAG</b> is the specialist: building an entity-relation graph (via LLM extraction at ingestion) enables 'what are all the relationships between vendor X and compliance requirements?' — questions no chunk-level retriever can answer — but it is a serious platform investment; reach for it when your domain IS relationship-shaped (enterprise knowledge graphs, investigative corpora), not as a default upgrade."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Agentic RAG: retrieval as a tool, not a step"
        },
        {
          "p": "Every pattern above is a fixed pipeline — the question takes one predetermined path. <b>Agentic RAG</b> hands retrieval to the model as a TOOL (chapter 7's subject): the agent decides whether to search at all, inspects results, reformulates when the first pass is thin ('no good chunk → rewrite → search again'), decomposes multi-hop questions into sequential searches, and stops when it has enough. This is the general solution to the multi-hop failures that fixed pipelines handle awkwardly — and it inherits agent economics: variable latency (2-6 retrieval rounds), more tokens, and failure modes of its own (loops, over-searching), managed by the guardrails and max-iteration limits of the agents chapter. The migration path is incremental: your existing retriever becomes <code>search(query, filters) → chunks</code> behind a tool interface — every pattern in this chapter keeps working underneath; the agent just learns when to call it and how to iterate."
        },
        {
          "kgrid": [
            {
              "i": "🪞",
              "t": "HyDE: shape beats truth",
              "d": "A factually wrong answer in DOC-land retrieves better than a correct question in QUESTION-land. Costs one call — wins on vocabulary-mismatch lanes."
            },
            {
              "i": "🧰",
              "t": "The catalog is a menu, not a checklist",
              "d": "Each pattern buys accuracy with latency/tokens/complexity. Golden-set per-category numbers pick the 1-2 that earn their cost."
            },
            {
              "i": "👨‍👩‍👧",
              "t": "Parent-child first",
              "d": "Best ROI in the catalog: match on small, read on big. Implement before touching exotic patterns."
            },
            {
              "i": "🤖",
              "t": "Agentic RAG is the general form",
              "d": "Retrieval as a tool the model iterates on — the answer to multi-hop. Pay in latency and guardrails, win in coverage."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "The upgrade discipline",
            "text": "Advanced RAG patterns fail in a specific way: they improve hard-query categories while subtly degrading easy ones (HyDE's extra generation can mislead retrieval on queries that were already fine). The harness from the eval topic makes this visible — per-category metrics BEFORE and AFTER each pattern, enabled per-category where it wins, not globally. One pattern at a time, one eval run each, and a rollback flag per pattern in production. RAG sophistication is additive only when measured."
          }
        },
        {
          "iq": [
            {
              "q": "Why does a factually WRONG hypothetical answer improve retrieval at all?",
              "a": "Because retrieval matches DISTRIBUTIONS, not facts: embedding space clusters by language register and topic vocabulary. A hypothetical answer written in doc-register (\"Refunds are available within 30 days if unused\") occupies the same neighbourhood as real policy sentences — its geometry is right even when its content is not. The retrieval step only needs neighbours; correctness is enforced later by the grounded generator reading the REAL retrieved chunks. HyDE is retrieval-side data augmentation with an LLM as the augmenter."
            },
            {
              "q": "Design the multi-query pipeline for \"can I return my laptop and how long does the refund take?\" What goes wrong without it?",
              "a": "Decompose (explicitly or via 3-4 rewrites): \"laptop return eligibility\", \"refund processing timeline\", \"return policy for electronics\". Retrieve top-k per variant, RRF-fuse, rerank the union, generate from the merged context with both facets addressed. Without it: single-query retrieval over-weights one facet (usually the first clause), the answer answers returns but not timelines or vice versa — the classic compound-question partial answer. Costs: +1 rewrite call, k× candidate volume (budget the rerank!), and a generation prompt that must handle two-part answers — worth it for compound-question-heavy products, measurable per-category first."
            },
            {
              "q": "Your corpus is 2M legal clauses; users ask \"which clauses conflict with the new DPDP amendment?\" Is RAG, GraphRAG, or agentic the answer — and why?",
              "a": "Plain RAG fails structurally: the question is a RELATIONSHIP query (clause ↔ clause conflicts, clause ↔ regulation mapping) with no single chunk containing the answer. GraphRAG is built for exactly this: ingestion extracts entities (clauses, regulations, obligations) and relations (conflicts-with, implements, amends) into a graph; the query traverses neighbourhoods (DPDP amendment → its obligations → clauses implementing/amending them) instead of searching text. Agentic RAG helps as the driver (iterate: fetch amendment obligations → search clauses per obligation → check conflicts), with GraphRAG as its retrieval tool. Honest cost note: GraphRAG ingestion on 2M clauses is a real LLM-extraction project — justified when relationship queries are the PRODUCT, overkill for FAQ-shaped corpora."
            },
            {
              "q": "Where does the parent-child pattern interact with reranking, and what is the optimal configuration?",
              "a": "Rerank children (small = what cross-encoders are best at: precise passage-vs-question judgment), THEN map to parents for generation — reranking parents wastes the reranker on long mixed texts and reranking after parent-mapping duplicates effort. Configuration: retrieve top-50 children via hybrid+RRF → rerank to top-5 children → return their DISTINCT parents (dedupe — two children often share a parent) → generate from parents. Watch the prompt budget: 5 parents ≈ 2-3× the tokens of 5 children, so cap distinct parents (3-4) or compress parents. The eval comparison is parent-return vs child-return on your faithfulness and containment metrics — parents usually win on faithfulness, children on cost."
            },
            {
              "q": "What is the failure signature of an over-agentic RAG system, and how do you constrain it?",
              "a": "Signature: latency spikes (5-10 retrieval rounds for questions one search could answer), token bills growing faster than quality, occasional loops (reformulate→search→same empty results→reformulate), and answers that drift from retrieved evidence after many hops. Constraints: max iterations (2-4), a stop-condition on reranker confidence (top-score above threshold = search done), budget caps per query (tokens and wall-clock), deterministic short-circuit (if the first retrieval is confident, skip the agent reasoning entirely — most queries should never enter the loop), and full trace logging per round so loops are debuggable. Agentic retrieval is a power tool: route the hard 10% through it, keep the easy 90% on the fixed pipeline."
            }
          ]
        },
        {
          "hw": [
            "Implement HyDE + multi-query on YOUR golden set. Report per-category hit@3 for baseline vs each pattern — find the category where each wins and where each LOSES.",
            "Build parent-child retrieval over one structured document: child = paragraph, parent = section. Compare answer faithfulness (containment metrics) with child-only vs parent-return generation.",
            "Sketch the agentic wrapper: a tool interface around your retriever with max_iterations=3, a confidence stop-condition, and trace logging. Hand-trace it on one multi-hop question from your domain and count the rounds it actually needed."
          ]
        }
      ],
      "check": [
        "A rewritten query drops the word “without”. How should you detect this regression?",
        "Compare retrieval on negation-sensitive pairs",
        "Track average token count alone",
        "Record original and rewritten queries with appropriate privacy controls. Compare supporting passages and downstream answers.",
        0
      ],
      "quiz": [
        "Advanced RAG Patterns",
        [
          "Retrieval selects a candidate pool. A reranker scores candidates more carefully against the question.",
          "Retrieval augments a request with external information selected for the current question.",
          "Advanced retrieval patterns adjust queries, combine search methods or retrieve in stages for harder questions."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 23,
        "guide": {
          "6": "Evaluate the arguments to SentenceTransformer and call it before binding EM. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate ['Full refunds are available within 30 days if the item is unus… before assigning corpus. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate the arguments to EM.encode and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "36": "Evaluate 'Can I get my money back for a used item?' before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "37": "Evaluate the arguments to gen and call it before binding hyp. Check the returned type. A function that mutates in place may return None.",
          "40": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "41": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "42": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "43": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute e and EM.encode([text], normalize_embeddings=True)[0] before applying MatMult. Track units or tensor dimensions, then write the result beside s.",
          "23": "Return [(corpus[i][:52], round(float(s[i]), 3)) for i in np.argsort(-s… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "27": "Evaluate the arguments to tok.apply_chat_template and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "31": "Evaluate the arguments to llm.generate and call it before binding o. Check the returned type. A function that mutates in place may return None.",
          "33": "Return tok.decode(o[0][e['input_ids'].shape[1]:], skip_special_tokens=… to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Localize failures in a grounded answer",
      "definition": "Failure localization tests evidence availability, ranking and generation separately to identify the broken step.",
      "blocks": [
        {
          "p": "Your help centre bot gives a wrong answer. Did search miss the policy, did context packing drop it, or did the generator use it incorrectly? Annotate each question with supporting document IDs and inspect the first broken stage. Include a question with no answer."
        },
        {
          "flow": [
            [
              "Search",
              "Is evidence retrieved?"
            ],
            [
              "Pack",
              "Did evidence survive?"
            ],
            [
              "Cite",
              "Is the right ID used?"
            ],
            [
              "Verify",
              "Does the claim follow?"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The five answerable fixtures below include four retrieval hits but only three prompts with evidence. One answer points to the wrong source, and another cites the right source while contradicting it. Only one answer clears all stages. A sixth unsupported question is correctly declined."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "rag"
        },
        {
          "code": "# gold, retrieved, packed, cited, supported, abstained\n# Define synthetic RAG trace tuples (gold, retrieved, packed, cited, supported, abstained)\ncases = [\n (\"A\",\"B\",\"B\",\"B\",False,False),\n (\"A\",\"AB\",\"B\",\"B\",False,False),\n # Cover search miss, packing drop, citation error, claim error, and safe refusal\n (\"A\",\"AB\",\"AB\",\"B\",False,False),\n (\"A\",\"A\",\"A\",\"A\",False,False),\n (\"A\",\"A\",\"A\",\"A\",True,False),\n (None,\"B\",\"B\",\"\",False,True)]\n# Pinpoint the earliest failing RAG stage for each trace tuple\ndef diagnose(gold,found,context,cited,supported,abstained):\n    if gold is None:\n        return \"safe refusal\" if abstained else \"unsupported answer\"\n    # Check retrieval, context packing, refusal accuracy, citation, and support\n    if gold not in found: return \"search\"\n    if gold not in context: return \"packing\"\n    if abstained: return \"unnecessary refusal\"\n    # Verify cited source matches gold before checking claim entailment\n    if cited != gold: return \"citation\"\n    return \"pass\" if supported else \"claim\"\n# Diagnose all cases, assert exactly one pass, and print stage verdicts\ngrades = [diagnose(*row) for row in cases]\nassert grades.count(\"pass\")==1\nprint(grades)",
          "lang": "python",
          "label": "lab_rag.py",
          "out": "['search', 'packing', 'citation', 'claim', 'pass', 'safe refusal']"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The support flag stands for a human judgment against source text. A citation match on its own cannot establish entailment. In longer answers split claims and record supporting spans for each. Evaluate retrieval on answerable questions, and separately measure unnecessary refusals and answers on unsupported questions."
        },
        {
          "task": "Suppose a larger context budget fixes the packing case. How much can final success improve if all other cases stay fixed?",
          "solution": "At most one extra success among five answerable questions. The newly visible evidence still has to be used correctly. Re-run generation before claiming the gain."
        },
        {
          "bridge": "vectordb:2",
          "name": "Similarity — Cosine & Dot",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "retrieval evaluation",
        "context packing",
        "citation support"
      ],
      "check": [
        "When the right passage was retrieved and then removed for length, which stage should be investigated first?",
        "Context packing",
        "Embedding retraining",
        "The search already found the evidence. Inspect trimming, deduplication and ordering in the prompt builder.",
        0
      ],
      "quiz": [
        "Localize failures in a grounded answer",
        [
          "Retrieval selects a candidate pool. A reranker scores candidates more carefully against the question.",
          "Failure localization tests evidence availability, ranking and generation separately to identify the broken step.",
          "A RAG system has an ingestion path that prepares knowledge and a query path that selects and uses it."
        ],
        1
      ],
      "transfer": [
        "A 1,000-token source uses 300-token chunks with 50 overlap. Stop once the last token is covered. How many chunks?",
        "Advance by 250 each time.",
        4.0,
        "Starts 0,250,500,750 yield lengths 300,300,300,250. The index holds 1150 tokens. Evaluate by source offsets so both chunkers share labels."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate [('A', 'B', 'B', 'B', False, False), ('A', 'AB', 'B', 'B', Fals… before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Build grades by iterating over cases. Follow one retained item through each filter and into the output.",
          "23": "The invariant is grades.count('pass') == 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Enter this branch only if gold is None is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Return 'search' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Return 'packing' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Return 'unnecessary refusal' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Return 'citation' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "20": "Return 'pass' if supported else 'claim' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Return 'safe refusal' if abstained else 'unsupported answer' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
