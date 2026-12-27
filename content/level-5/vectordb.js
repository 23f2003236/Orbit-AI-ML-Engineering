registerChapter({
  "id": "vectordb",
  "icon": "🧲",
  "level": "L5",
  "name": "Embeddings & Vector DBs",
  "desc": "Embeddings and vector databases — the memory layer of every AI product.",
  "intro": [
    "An embedding is a list of numbers representing an item. Search turns a query into a comparable list and retrieves nearby items. Two refund policies can be close in meaning while applying to different countries.",
    "Test a paraphrase and an exact product code. Inspect the first three results for both.",
    "filter access → retrieve candidates → rerank → inspect source IDs"
  ],
  "synopsis": "Build semantic search with embeddings, vector indexes and hybrid ranking.",
  "lessons": [
    {
      "title": "What are Embeddings?",
      "definition": "Embeddings place items in a learned coordinate space where proximity can capture useful relationships.",
      "mins": 14,
      "tags": [
        "embeddings",
        "semantic similarity",
        "cosine",
        "vector space",
        "MiniLM"
      ],
      "blocks": [
        {
          "p": "An <b>embedding</b> is a meaning compressed into coordinates: a neural network reads text (an image, anything) and emits a vector — 384, 768, or thousands of numbers — arranged so that <i>texts with similar meanings land close together in that space</i>. This one idea powers semantic search, RAG, recommendations, clustering and deduplication. We will compute real embeddings with a real model (MiniLM) and watch meaning become geometry."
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
          "stage": "BEGINNER"
        },
        {
          "h": "From sentences to points in space"
        },
        {
          "code": "# Load 384-dim MiniLM sentence embedding model\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\nmodel = SentenceTransformer('all-MiniLM-L6-v2')   # 22M params, 384-dim\n\n# Define two movie-review sentences and two stock-market sentences\nsents = ['I loved this movie, the acting was incredible.',\n         'This film is fantastic, brilliant performances.',\n         'The stock market crashed sharply today.',\n         # Complete sentence list and encode into L2-normalized unit vectors\n         'Shares plummeted as investors panicked.']\nemb = model.encode(sents, normalize_embeddings=True)\nprint('shape:', emb.shape)                          # 4 sentences x 384 dims\n# Verify unit vector norms equal 1.0 before dot-product similarity\nprint('each vector has unit length:', np.round(np.linalg.norm(emb, axis=1), 4))\n\nC = emb @ emb.T                                    # cosine similarity matrix\n# Print formatted 4x4 cosine similarity matrix across sentence pairs\nnp.set_printoptions(precision=2, suppress=True)\nprint('cosine similarity matrix:')\nfor label, row in zip(['S0', 'S1', 'S2', 'S3'], C):\n    print(f'  {label}:', row)",
          "lang": "python",
          "label": "four sentences, one similarity matrix",
          "out": "shape: (4, 384)\neach vector has unit length: [1. 1. 1. 1.]\ncosine similarity matrix:\n  S0: [1.   0.69 0.02 0.01]\n  S1: [ 0.69  1.   -0.01 -0.05]\n  S2: [ 0.02 -0.01  1.    0.64]\n  S3: [ 0.01 -0.05  0.64  1.  ]"
        },
        {
          "p": "Read the matrix like a map. The two movie sentences — different words entirely ('loved this movie' vs 'fantastic, brilliant performances') — score <b>0.69</b>. The two market sentences ('crashed sharply' vs 'shares plummeted') score <b>0.64</b>. Cross-pairs sit at ~0. The model has never been told what a 'movie' or a 'crash' is by this book's author — it learned meaning-geometry from training data, and it just measured it: <b>same meaning, different vocabulary, high similarity</b>. That is the superpower keyword search has never had — a search for 'money came back' can find a document saying 'refund processed', because both land in the same neighbourhood of the space."
        },
        {
          "math": "\\cos(\\theta) \\;=\\; \\frac{A \\cdot B}{\\lVert A \\rVert \\, \\lVert B \\rVert}",
          "mcap": "Cosine similarity: the cosine of the angle between vectors, ignoring length. 1 = same direction, 0 = unrelated, negative = opposite. With normalised vectors, it reduces to a dot product."
        },
        {
          "fig": {
            "t": "meaning as geometry (384 dims, drawn in 2)",
            "cap": "Real cosine similarities from the run above, projected to 2-D. Movie-meaning and market-meaning form two clusters; retrieval is just \"find the nearest points to the query\".",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m30a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"60\" y1=\"220\" x2=\"820\" y2=\"220\" stroke=\"#3a3a3a\" stroke-width=\"1\"/><line x1=\"60\" y1=\"220\" x2=\"60\" y2=\"30\" stroke=\"#3a3a3a\" stroke-width=\"1\"/><ellipse cx=\"250\" cy=\"110\" rx=\"120\" ry=\"62\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.3\" stroke-dasharray=\"5 4\"/><ellipse cx=\"600\" cy=\"150\" rx=\"120\" ry=\"62\" fill=\"none\" stroke=\"#f472b6\" stroke-width=\"1.3\" stroke-dasharray=\"5 4\"/><circle cx=\"215\" cy=\"95\" r=\"6\" fill=\"#38bdf8\"/><text x=\"215\" y=\"80\" text-anchor=\"middle\" fill=\"#7dd3fc\" font-size=\"11.5\">S0 loved movie</text><circle cx=\"300\" cy=\"120\" r=\"6\" fill=\"#38bdf8\"/><text x=\"300\" y=\"142\" text-anchor=\"middle\" fill=\"#7dd3fc\" font-size=\"11.5\">S1 fantastic film</text><text x=\"250\" y=\"188\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">similarity 0.69</text><circle cx=\"570\" cy=\"135\" r=\"6\" fill=\"#f472b6\"/><text x=\"570\" y=\"120\" text-anchor=\"middle\" fill=\"#f9a8d4\" font-size=\"11.5\">S2 market crashed</text><circle cx=\"650\" cy=\"165\" r=\"6\" fill=\"#f472b6\"/><text x=\"650\" y=\"187\" text-anchor=\"middle\" fill=\"#f9a8d4\" font-size=\"11.5\">S3 shares plummeted</text><text x=\"600\" y=\"222\" text-anchor=\"middle\" fill=\"#f472b6\" font-size=\"11\">similarity 0.64</text><text x=\"430\" y=\"52\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\">a query embedding lands near its meaning-cluster — retrieval = nearest neighbours</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What the dimensions actually are"
        },
        {
          "p": "Nobody can point at dimension #217 and say 'this one means politeness' — dimensions are <b>distributed</b>: every dimension participates in encoding many features, and a meaning is a direction across all 384. This is different from tabular features (age, income), and it is why embeddings generalise: new text gets projected onto the learned axes automatically. Two properties matter practically. <b>Unit length</b> (we normalised): for MiniLM and most retrieval embedders, cosine similarity is the canonical metric and normalisation makes it a cheap dot product. <b>Stability within a model</b>: embeddings are only comparable <i>within the same model and version</i> — a MiniLM vector and a bge vector live in different spaces; mixing them is comparing coordinates from two different planets (a mistake we will dodge explicitly in the RAG chapter)."
        },
        {
          "kgrid": [
            {
              "i": "🧭",
              "t": "Meaning = direction",
              "d": "Same meaning, different words, small angle ('crashed' vs 'plummeted': 0.64). Keyword search cannot do this; geometry can."
            },
            {
              "i": "📏",
              "t": "Normalise your vectors",
              "d": "Unit length turns cosine into a dot product — faster, and it removes magnitude artifacts that silently distort rankings."
            },
            {
              "i": "🪐",
              "t": "One space per model",
              "d": "Vectors from different models are incomparable. Store the model name + version next to every index you build."
            },
            {
              "i": "🧊",
              "t": "384 numbers per item",
              "d": "float32: ~1.5KB per text. A million documents ≈ 1.5GB — small enough for RAM, which is why local vector search is realistic."
            }
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why this beats keyword search — and where it fails"
        },
        {
          "p": "The formal story: embeddings solve the <b>vocabulary mismatch problem</b> — TF-IDF/BM25 (which you met in Level 3) only match tokens that literally co-occur, while dense vectors match <i>meaning</i>, catching synonyms, paraphrase and cross-lingual pairs. The failure modes are equally structural: embeddings are <b>weak on exact tokens</b> (product codes 'SKU-4821', error strings 'G-502', rare names — the embedding smears them into 'some technical text'), weak on negation and counting, and they encode the biases of their training corpus. That is why production retrieval is usually <b>hybrid</b>: dense vectors for meaning + BM25 for exact terms, fused (the RAG chapter builds this). Knowing both the win and the gap is what separates people who use vector DBs from people who debug them."
        },
        {
          "iq": [
            {
              "q": "Why do \"crashed sharply\" and \"shares plummeted\" score 0.64 while sharing zero keywords?",
              "a": "Because the encoder was trained (contrastively) so that paraphrases of the same event land near each other: it has learned that \"crashed\", \"plummeted\", \"fell sharply\" co-occur in the same semantic contexts, and it packs that equivalence into the geometry. The similarity measures direction-closeness of two learned representations — the words themselves need never coincide. This is the vocabulary-mismatch fix keyword search cannot make."
            },
            {
              "q": "You must compare documents embedded by MiniLM with queries embedded by bge. What breaks and what do you do?",
              "a": "Everything breaks: the two models project text into different spaces with different dimensions, scales and orientations — cosine scores between them are noise. Fix: re-embed one side so both use the same model (and the same model VERSION — checkpoint updates change the space). Rule for production: the embedding model identity is stored with the index, and any model swap is a full re-embedding migration, planned like a schema migration."
            },
            {
              "q": "What does normalize_embeddings=True change about the geometry and the metric?",
              "a": "It rescales every vector to unit length — only direction survives, magnitude is discarded. Then cosine similarity equals the plain dot product (denominator becomes 1), so search is one matrix multiply. It also removes magnitude artifacts: some texts produce larger-norm vectors for spurious reasons, and without normalisation those dominate dot-product rankings. For retrieval embedders, normalise always."
            },
            {
              "q": "A teammate says \"384 dims is small — use the 3072-dim model for 8× the meaning\". Where are they wrong?",
              "a": "Dimensions are capacity, not meaning-per-dimension: MiniLM's 384 dims already saturate many retrieval tasks, quality plateaus, and costs scale linearly with dim (storage 8×, query compute 8×, network 8×). Big dims pay off on hard domains (legal, multilingual, code) or huge corpora where fine distinctions matter. The honest method: benchmark candidate dims on YOUR eval (hit-rate@k), then pick the smallest dim that clears the bar — which is also the idea behind Matryoshka embeddings (next topic)."
            },
            {
              "q": "Name two query types where pure dense retrieval loses to BM25, and why.",
              "a": "(1) Exact-token lookups: \"error G-502\", \"SKU-4821\", a rare person's name — the embedder smooths rare tokens into generic neighbourhoods, while BM25 keeps an exact inverted-index match. (2) Narrow factual queries with distinctive terms (\"Aadhaar\" requirements vs generic \"documents\"): BM25's IDF weight fires precisely on the rare term. This is why hybrid retrieval (dense + sparse, fused with RRF) is the production default — each metric covers the other's blind spot."
            }
          ]
        },
        {
          "hw": [
            "Embed 5 sentences from your own work (2 paraphrases of the same meaning + 3 unrelated), compute the full cosine matrix, and report: does the paraphrase pair beat every cross-pair? Where does the model place sarcasm or negation?",
            "Write a 10-line function <code>semantic_search(query, corpus, k)</code> using MiniLM + cosine — this is the 15-line RAG core from the next chapter's first topic. Test it on 3 queries.",
            "Measure MiniLM vector norms for 20 texts WITHOUT normalisation and report min/max/mean. Then re-run your ranking both ways and find a query where the ranking changes — that is the magnitude artifact in the wild."
          ]
        }
      ],
      "check": [
        "Can two embeddings of dimension 768 from unrelated models be compared directly by default?",
        "No",
        "Yes",
        "Coordinates can encode different directions. Use a compatible query-document pair or an explicitly learned alignment.",
        1
      ],
      "quiz": [
        "What are Embeddings?",
        [
          "Embeddings place items in a learned coordinate space where proximity can capture useful relationships.",
          "Cosine compares direction. Dot product can also favour larger vector magnitudes.",
          "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes."
        ],
        0
      ],
      "workshop": {
        "block": 11,
        "line": 17,
        "guide": {
          "4": "Evaluate the arguments to SentenceTransformer and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate ['I loved this movie, the acting was incredible.', 'This film i… before assigning sents. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to model.encode and call it before binding emb. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute emb and emb.T before applying MatMult. Track units or tensor dimensions, then write the result beside C.",
          "19": "Call np.set_printoptions and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Bind (label, row) to each item of zip(['S0', 'S1', 'S2', 'S3'], C). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Embedding Models",
      "definition": "An embedding model defines the vector space. Both sides of a search must use compatible representations.",
      "mins": 15,
      "tags": [
        "embedding models",
        "MiniLM",
        "bge",
        "MTEB",
        "matryoshka"
      ],
      "blocks": [
        {
          "p": "'Use an embedding model' is not a decision — WHICH model is the decision. Models differ in dimension, speed, language coverage, and — the part nobody advertises — in the <b>shape of their score distribution</b>, which changes every threshold you have tuned. This topic compares two real models on the same data so you can see what 'different spaces' means numerically, then maps the 2026 model landscape and the selection method that survives new releases."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Two real models, same four texts"
        },
        {
          "code": "# Compare MiniLM and BGE-small embedding spaces on queries vs passages\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\n# Define two banking queries and two passages with shared keywords\ntexts = [\n    'What documents do I need to open a savings account?',      # query A\n    'To open a savings account, bring your Aadhaar card, PAN card and one passport photo.',  # passage B\n    # Include an unrelated savings-interest passage and second banking query\n    'Our savings account offers 3.5% interest compounded quarterly.',                        # passage C\n    'Best fixed deposit interest rate this month?',                                          # query D\n]\n# Load both 384-dim encoders and compute L2-normalized embeddings\nmini = SentenceTransformer('all-MiniLM-L6-v2')\nbge = SentenceTransformer('BAAI/bge-small-en-v1.5')\nem = mini.encode(texts, normalize_embeddings=True)\n# Encode all four texts into normalized 384-dim vector matrices\neb = bge.encode(texts, normalize_embeddings=True)\n\nnp.set_printoptions(precision=2, suppress=True)\n# Print full 4x4 cosine similarity matrices for both models\nfor name, e in [('MiniLM-L6-v2 (384d)', em), ('bge-small-en-v1.5 (384d)', eb)]:\n    C = e @ e.T\n    print(f'{name}:  rows/cols = A(query) B(passage) C(passage) D(query)')\n    # Display per-row pairwise similarities across query and passage pairs\n    for l, row in zip(['A', 'B', 'C', 'D'], C):\n        print(f'  {l}:', row)\n    print()\n# Compare relevant pair score (A-B) and separation margin (A-B minus A-C)\nprint('relevant pair A-B :', round(float(em[0] @ em[1]), 3), '(MiniLM) vs',\n      round(float(eb[0] @ eb[1]), 3), '(bge)')\nprint('margin A-B minus A-C:', round(float(em[0] @ em[1] - em[0] @ em[2]), 3), '(MiniLM) vs',\n      # Print BGE vs MiniLM separation margin for relevant vs distractor passage\n      round(float(eb[0] @ eb[1] - eb[0] @ eb[2]), 3), '(bge)')",
          "lang": "python",
          "label": "same texts, two spaces, different score shapes",
          "out": "MiniLM-L6-v2 (384d):  rows/cols = A(query) B(passage) C(passage) D(query)\n  A: [1.   0.67 0.32 0.24]\n  B: [0.67 1.   0.28 0.23]\n  C: [0.32 0.28 1.   0.51]\n  D: [0.24 0.23 0.51 1.  ]\n\nbge-small-en-v1.5 (384d):  rows/cols = A(query) B(passage) C(passage) D(query)\n  A: [1.   0.83 0.62 0.59]\n  B: [0.83 1.   0.66 0.58]\n  C: [0.62 0.66 1.   0.65]\n  D: [0.59 0.58 0.65 1.  ]\n\nrelevant pair A-B : 0.675 (MiniLM) vs 0.828 (bge)\nmargin A-B minus A-C: 0.35 (MiniLM) vs 0.205 (bge)"
        },
        {
          "p": "Both models rank the documents correctly — A's best match is B in both spaces — but their <b>score distributions are different planets</b>. MiniLM is sharp: relevant 0.67 vs irrelevant 0.32, a wide 0.35 margin, and unrelated pairs down at 0.24. bge runs 'warmer' everywhere: relevant 0.83, but irrelevant pairs sit at 0.62 — the margin is narrower (0.21). Practical consequences you will hit in production: a similarity threshold tuned on MiniLM (say 0.5 = 'relevant') is meaningless for bge (0.62 is noise there); and when you switch models, every threshold, every 'confidence' heuristic, and every UI cue ('87% match!') must be re-calibrated. Neither model is 'better' here — bge-small is a stronger model on hard benchmarks — but the numbers prove the rule: <b>scores are model-relative, rankings are what transfer</b>."
        },
        {
          "table": {
            "head": [
              "family",
              "dim",
              "size",
              "sweet spot"
            ],
            "rows": [
              [
                "all-MiniLM-L6-v2 (sentence-transformers)",
                "384",
                "22M",
                "the fast default; CPU-friendly, great baseline"
              ],
              [
                "bge-small / base / large (BAAI)",
                "384/768/1024",
                "24-335M",
                "strong open quality; use query instruction prefix"
              ],
              [
                "E5 (e5-small/base/large-v2)",
                "384-1024",
                "22-435M",
                "query:/passage: prefix discipline, strong multilingual"
              ],
              [
                "OpenAI text-embedding-3-small/large",
                "1536/3072",
                "API",
                "managed, Matryoshka (truncate dims), per-token billing"
              ],
              [
                "Cohere embed-v4",
                "1536",
                "API",
                "multimodal + multilingual, compression options"
              ],
              [
                "Voyage voyage-3",
                "1024",
                "API",
                "code + domain retrieval strength"
              ],
              [
                "Jina embeddings v3",
                "1024",
                "API/open",
                "long-context (8k), task LoRA variants"
              ]
            ],
            "cap": "The shortlist to shortlist from. Check the MTEB leaderboard for current rankings — it changes quarterly — then validate on YOUR data (margin and hit-rate@k), because leaderboard wins do not always transfer."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Prefixes: some models demand ceremony"
        },
        {
          "p": "E5 and bge models are trained asymmetrically and specify input prefixes — bge's model card asks queries to be wrapped as 'Represent this sentence for searching relevant passages: …', E5 wants 'query: ' and 'passage: ' labels. Skip the ceremony and you get degraded (sometimes subtly degraded) rankings. We measured it on the pair above:"
        },
        {
          "code": "# Load BGE-small model to measure impact of asymmetric retrieval prefix\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\nbge = SentenceTransformer('BAAI/bge-small-en-v1.5')\n# Define user query and candidate banking passages\nq = 'What documents do I need to open a savings account?'\npassages = ['To open a savings account, bring your Aadhaar card, PAN card and one passport photo.',\n            'Our savings account offers 3.5% interest compounded quarterly.']\n\n# Encode query without instruction prefix and score against passages\nq_raw = bge.encode([q], normalize_embeddings=True)\np_raw = bge.encode(passages, normalize_embeddings=True)\nprint('bge WITHOUT prefix :', np.round((q_raw @ p_raw.T)[0], 3))\n\n# Prepend BGE retrieval instruction to query and compare cosine scores\nq_rep = bge.encode(['Represent this sentence for searching relevant passages: ' + q],\n                   normalize_embeddings=True)\nprint('bge WITH query instr:', np.round((q_rep @ p_raw.T)[0], 3))",
          "lang": "python",
          "label": "the prefix ceremony, measured",
          "out": "bge WITHOUT prefix : [0.83 0.62]\nbge WITH query instr: [0.8 0.6]"
        },
        {
          "p": "Honest result: on this tiny pair the prefix shifted scores slightly (0.83→0.80) without changing the ranking — prefixes matter more on larger/harder sets, but 'more' is an empirical claim, not a dogma. The engineering rule: <b>read the model card, implement its protocol exactly</b> (prefixes, truncation limits, pooling), and A/B on your own eval — if the prefix does not help YOUR data, dropping it is a legitimate measured decision, and either way the protocol is now part of your pipeline's contract (like the chat template was for generation)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Matryoshka: one embedding, many budgets"
        },
        {
          "p": "Matryoshka (MRL) models are trained so that the <b>first k dimensions carry most of the meaning</b> — you can truncate a 1536-dim vector to 512, 256, or 64 and still get most of the retrieval quality (OpenAI text-embedding-3 and many open models support this). The economics are direct: storage and search cost scale with dim, so MRL lets you run one embedding pipeline and tune the dim as a slider: 1536 for the expensive-but-precise tier, 256 for the cheap high-volume tier, re-embedding nothing — just slicing. Combined with product quantisation (topic 5), it is how billion-scale services stay affordable. Selection procedure, end to end: shortlist 3-4 models from MTEB + your constraints (self-host vs API, languages, latency) → build a 100-query eval with known-good chunks (RAG chapter's golden set) → measure hit-rate@k and margin → pick the smallest dim + cheapest model that clears the bar → pin the version, record the protocol, re-embed everything on any change."
        },
        {
          "kgrid": [
            {
              "i": "⚖️",
              "t": "Rankings transfer, scores do not",
              "d": "MiniLM margin 0.35 vs bge 0.21 on the same data. Thresholds and confidence cues are model-relative — recalibrate on any switch."
            },
            {
              "i": "📜",
              "t": "Read the model card",
              "d": "Prefixes, pooling, truncation — the protocol IS part of the model. Implement it exactly, then A/B it."
            },
            {
              "i": "🏆",
              "t": "MTEB shortlists, you decide",
              "d": "Leaderboard → 3-4 candidates → your golden-set eval → smallest model that clears the bar."
            },
            {
              "i": "🪆",
              "t": "Matryoshka = dim slider",
              "d": "One embedding, sliced to any budget. 1536 for precision tier, 256 for volume tier — no re-embedding."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Version pinning is part of the schema",
            "text": "Providers update embedding models (OpenAI ships new revisions; open models get retagged). Since scores and spaces shift, store (model_name, version, dim, normalised?, prefix?) alongside every collection — treat an embedding-model change like a DB schema migration: re-embed everything, re-tune thresholds, re-run the retrieval eval before cutover."
          }
        },
        {
          "iq": [
            {
              "q": "Why do thresholds not transfer between embedding models, even at the same dimension?",
              "a": "Because each model trains its own score distribution: contrastive objectives with different temperature/loss choices produce different operating points — bge runs warm (irrelevant pairs at 0.62), MiniLM sharp (irrelevant at 0.32). A 0.5 threshold means \"clearly relevant\" in one space and \"noise\" in the other. Absolute cosine values are an internal property of the model; only rankings (and rank-based metrics like recall@k) are comparable across models. Calibrate thresholds per model on your own labelled pairs."
            },
            {
              "q": "When is paying for a 3072-dim API embedder actually justified over a free 384-dim local one?",
              "a": "When your eval shows the dim/quality gap matters AND scale justifies cost: huge corpora where small rank errors compound, multilingual mixes where the big model dominates, or domains (legal, code) where fine distinctions change outcomes. It is NOT justified by vibes or \"bigger = better\" — MiniLM-class models beat much larger models on plenty of benchmarks. The method: golden-set hit-rate@k; if the 384-dim local model is within a point or two, the cost saving wins; if it is 10 points behind, the API model pays for itself in answer quality."
            },
            {
              "q": "What breaks if you silently switch from bge-small v1.5 to a newer revision without re-embedding?",
              "a": "Mixed-space index: half your documents carry the old space's coordinates, queries carry the new one — similarities between them are meaningless noise, retrieval quality craters in ways that look like \"the model got worse\" rather than \"the index is inconsistent\". Because the failure is gradual (per-document ingestion times), it can hide for weeks. Prevention: model version lives with the collection; any change triggers a full re-embed migration job with a dual-write window and an eval gate before cutover."
            },
            {
              "q": "How does Matryoshka training make truncated vectors useful, and where does the truncation trick fail?",
              "a": "MRL training explicitly optimises losses on multiple prefixes of the same vector (64/128/…/1536), so the leading dims are trained to carry the coarse meaning and later dims add detail — the vector is nested dolls of decreasing resolution. Truncation fails when you slice below the trained prefix sizes (arbitrary 100-dim slices are off-manifold), when the task depends on fine distinctions the prefix discards, and when you truncate a model NOT trained with MRL — ordinary models put meaning across all dims arbitrarily and early dims are not special."
            },
            {
              "q": "Your multilingual support tickets get poor retrieval with an English-only embedder. Options, cheapest first?",
              "a": "1) Multilingual embedder — paraphrase-multilingual-MiniLM or bge-m3/E5-multilingual: one swap, usually the biggest win. 2) Hybrid with BM25 — exact tokens (product names, codes in any script) matter more than language identity for ticket lookups. 3) Translate-then-embed pipeline (translate tickets to English, embed) — works but adds latency, cost and translation-error risk; keep as fallback. 4) Fine-tune an embedder on your multilingual pairs. Measure with a multilingual golden set — do not assume the leaderboard's \"multilingual\" covers your languages well."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the two-model comparison on 6 texts from your domain. Report each model's relevant-vs-irrelevant margin and decide which you would ship — then state the threshold you would calibrate for each.",
            "Implement the full MTEB-style selection for your project: 3 candidate models, 50 golden queries, hit-rate@10 + mean latency table. Which wins on YOUR data?",
            "Slice a Matryoshka-capable model's embeddings (or OpenAI text-embedding-3 via API if you have a key) to dims [1536, 512, 256, 128, 64] on your golden set. Plot hit-rate@10 vs dim and find the knee."
          ]
        }
      ],
      "check": [
        "A retrieval model specifies different prefixes for queries and passages. What should evaluation use?",
        "The prescribed role-specific inputs",
        "The passage prefix for both by default",
        "Training may have conditioned the representation on role. Test the same formatting you plan to serve.",
        1
      ],
      "quiz": [
        "Embedding Models",
        [
          "Rank fusion combines ordered lists by position, avoiding direct addition of incomparable raw scores.",
          "A vector database stores representations and metadata and provides similarity search plus data management.",
          "An embedding model defines the vector space. Both sides of a search must use compatible representations."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "5": "Evaluate ['What documents do I need to open a savings account?', 'To ope… before assigning texts. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Evaluate the arguments to SentenceTransformer and call it before binding mini. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to SentenceTransformer and call it before binding bge. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to mini.encode and call it before binding em. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to bge.encode and call it before binding eb. Check the returned type. A function that mutates in place may return None.",
          "19": "Call np.set_printoptions and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Bind (name, e) to each item of [('MiniLM-L6-v2 (384d)', em), ('bge-small-en-v1.5 (384d)', eb)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute e and e.T before applying MatMult. Track units or tensor dimensions, then write the result beside C.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Bind (l, row) to each item of zip(['A', 'B', 'C', 'D'], C). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Similarity — Cosine & Dot",
      "definition": "Cosine compares direction. Dot product can also favour larger vector magnitudes.",
      "mins": 14,
      "tags": [
        "cosine similarity",
        "dot product",
        "euclidean distance",
        "normalisation",
        "ranking"
      ],
      "blocks": [
        {
          "p": "Three metrics decide which documents your users see: <b>cosine</b> (angle), <b>dot product</b> (angle × magnitude), and <b>Euclidean/L2</b> (straight-line distance). Choosing wrong does not error out — it silently reorders results. This topic makes the differences concrete with real numbers, then gives you the decision table that ends the debate."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The same query, three rankings"
        },
        {
          "code": "# Generate synthetic query and document vectors with unequal norms\nimport numpy as np\n\nrng = np.random.default_rng(0)\n# Scale query vector and shrink doc 0 norm to expose metric differences\nq = rng.normal(size=384) * 3.0                    # query: big magnitude\ndocs = rng.normal(size=(5, 384))\ndocs[0] = docs[0] / np.linalg.norm(docs[0]) * 10  # doc 0 has norm 10, smaller than the typical norm near 20\n\n# L2-normalize copies of query and documents for cosine computation\nqn = q / np.linalg.norm(q)\ndn = docs / np.linalg.norm(docs, axis=1, keepdims=True)\n\n# Compute raw dot product, cosine similarity, and Euclidean L2 distance\ndot = docs @ q                                    # raw dot product\ncos = dn @ qn                                     # cosine (normalised)\nl2 = np.linalg.norm(docs - q, axis=1)             # euclidean\n\n# Compare document rankings produced by dot, cosine, and L2 metrics\nprint('dot    :', np.round(dot, 1))\nprint('ranking by dot   :', np.argsort(-dot).tolist())\nprint('ranking by cosine:', np.argsort(-cos).tolist())\n# Print L2 distance ranking (smallest distance first)\nprint('ranking by L2    :', np.argsort(l2).tolist())",
          "lang": "python",
          "label": "one query, three metrics, real rankings",
          "out": "dot    : [  -4.8   51.  -109.   -33.9   25.8]\nranking by dot   : [1, 4, 0, 3, 2]\nranking by cosine: [1, 4, 0, 3, 2]\nranking by L2    : [0, 1, 4, 3, 2]"
        },
        {
          "p": "The first two rankings happen to agree for this seed. For fixed nonzero q, dot(q,d) equals cosine(q,d) times the two norms. The query norm is constant. If every candidate document has the same nonzero norm, that factor is also constant and rankings agree. A unit query alone gives no such guarantee. Here doc 0 has norm 10. A random 384-dimensional standard normal document typically has norm close to √384, about 19.6. Inspect the squared distance formula below to see why a smaller document norm can change L2 rank."
        },
        {
          "lang": "python",
          "code": "# Compare dot product vs cosine similarity on collinear vs long vectors\nfrom math import hypot\nq = (1, 0)\n# Test unit aligned vector (1, 0) against high-magnitude orthogonal-ish (2, 100)\nfor d in [(1, 0), (2, 100)]:\n    dot = sum(x*y for x,y in zip(q,d))\n    print(d, dot, round(dot / (hypot(*q)*hypot(*d)), 3))",
          "label": "Predict which document wins each ranking",
          "out": "(1, 0) 1 1.0\n(2, 100) 2 0.02"
        },
        {
          "math": "\\mathrm{cos}(A,B) = \\frac{A \\cdot B}{\\lVert A \\rVert \\lVert B \\rVert} \\qquad A \\cdot B = \\lVert A \\rVert \\lVert B \\rVert \\cos\\theta \\qquad \\lVert A - B \\rVert_2^2 = \\lVert A \\rVert^2 + \\lVert B \\rVert^2 - 2 A \\cdot B",
          "mcap": "The three identities that explain everything: dot = magnitudes × cosine; and L2² is computable from magnitudes and dot — so with unit vectors, ALL three metrics order items identically (L2² = 2 − 2cos)."
        },
        {
          "h": "Normalise and the debate dissolves"
        },
        {
          "p": "The identity in the caption is the punchline: <b>for unit vectors, cosine ranking = dot ranking = L2 ranking</b> (L2² = 2 − 2·cos, a monotone map). This is why every serious vector stack either normalises on write or offers cosine as the distance — after normalisation the choice of metric is a performance detail, not a correctness one. Dot product then wins on speed (one multiply-accumulate, no division), which is exactly what FAISS IndexFlatIP and every ANN library assume."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "When dot WITHOUT normalisation is the right call"
        },
        {
          "p": "Not every system wants pure direction. <b>Recommendation</b> often deliberately keeps magnitude: an embedding whose norm encodes popularity/confidence SHOULD influence ranking (a 0.9-norm 'users love this' item should outrank a 0.1-norm curiosity). <b>Learned models</b> (matrix factorisation, dual encoders trained with a dot-product objective) bake magnitude into their semantics — re-normalising breaks what training optimised. The rule: <b>match the metric to the model's training objective and to whether magnitude means anything</b>. Retrieval embedders (MiniLM, bge, OpenAI) are trained for cosine — normalise and use dot/IP. Recommender embeddings are often trained for raw dot — keep magnitudes. Mixing this up does not throw exceptions; it just quietly promotes loud, wrong neighbours."
        },
        {
          "table": {
            "head": [
              "situation",
              "metric",
              "why"
            ],
            "rows": [
              [
                "text retrieval / RAG (retrieval embedders)",
                "cosine (or dot on normalised)",
                "meaning is direction; training objective is cosine"
              ],
              [
                "recommender systems (MF / two-tower)",
                "raw dot product",
                "magnitude encodes popularity/confidence by design"
              ],
              [
                "clustering documents",
                "cosine",
                "cluster by topic, not document length"
              ],
              [
                "image feature vectors (unnormalised CNN)",
                "L2 or dot on normalised",
                "check the model card; magnitude usually meaningless"
              ],
              [
                "mixed dense + sparse hybrid scoring",
                "each lane its own metric, fuse ranks (RRF)",
                "never mix raw scores across lanes"
              ]
            ],
            "cap": "The decision table. The first row is 90% of what this book builds; the second is why you should not blindly \"fix\" a recommender with cosine."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Implementation notes that save real bugs"
        },
        {
          "p": "Four details that bite in practice. <b>Chroma stores cosine DISTANCE</b> (1 − cosine-similarity): lower is better, and a 'similarity: 0.37' you see in Chroma output is actually a distance — convert with 1 − d before showing users percentages. <b>FAISS IndexFlatL2 vs IP</b>: same data, different ordering — pass the wrong index type and results are subtly wrong, not broken. <b>Batch normalise once</b>: normalise the matrix on write (docs /= norms), not per query. <b>Negative cosine is legal</b>: opposite-direction texts score below 0 — if you floor at 0 for UI, know that you are clipping information, and that a query with NO good match produces scores near 0 across the board, which is your 'nothing relevant' signal (RAG's escape hatch builds on exactly this)."
        },
        {
          "kgrid": [
            {
              "i": "📐",
              "t": "Normalise once, rule them all",
              "d": "Unit vectors make cosine = dot = L2-order. Pick IP/Flat indexes and move on — the metric debate is over."
            },
            {
              "i": "📢",
              "t": "Magnitude can mean something",
              "d": "Recommenders train raw dot deliberately. Cosine-ing their vectors throws away trained signal."
            },
            {
              "i": "🔁",
              "t": "Distance ≠ similarity",
              "d": "Chroma returns cosine distance (lower = better). Convert before showing \"match %\" — a 0.37 distance is a 63% similarity."
            },
            {
              "i": "🌊",
              "t": "Near-zero everywhere = no match",
              "d": "Cosine's empty zone is a feature: all-scores-≈0 means nothing relevant exists. Build your 'I don't know' path on it."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Can normalizing the query alone guarantee cosine ranking?",
              "a": "No. Compare (1, 0) and (2, 100) against (1, 0). The second dot is larger but its angle is worse. Equal positive document lengths guarantee matching order for any fixed nonzero query."
            },
            {
              "q": "Chroma shows distance 0.372 for the best match. What is the cosine similarity, and what would you display to users?",
              "a": "Similarity = 1 − 0.372 = 0.628. Display \"62.8% similarity\" (or a banded label) — never the raw distance — and calibrate display bands per model (the score-distribution lesson from topic 1: bge distances run smaller than MiniLM's). Also decide the no-match floor: with MiniLM, cosine distance > ~0.9 typically means \"nothing relevant\", which should route to the escape hatch instead of showing a 10% match as if it meant something."
            },
            {
              "q": "Your two-tower recommender was trained with a raw dot-product objective. A teammate \"cleaned it up\" by L2-normalising embeddings before scoring. Consequences?",
              "a": "The training optimised unnormalised dot products, so magnitude carried trained signal (popularity/confidence shaping). Normalising at inference changes the ranking function the model was optimised for — typically pushing long-tail items up and head items down, sometimes helpfully (diversity) and sometimes destructively (top-sellers vanish). It is not \"cleaning\", it is swapping the scoring function without retraining. Options: revert; or retrain/fine-tune with the normalised objective if the change is wanted; or A/B offline against logged interactions before shipping either way."
            },
            {
              "q": "Why is L2 the wrong default for text retrieval but a reasonable default for image features?",
              "a": "Text embedders are contrastively trained with cosine/temperature objectives — direction encodes meaning, magnitude is roughly arbitrary, so L2 mixes magnitude noise into the ranking. CNN image features are often trained with Euclidean-style losses (triplet, classification) where absolute distances carry meaning, and many pipelines normalise them anyway — after which L2 and cosine coincide (the identity). The real rule: the metric inherits the training objective; when the objective is unknown, normalise and use cosine/dot, which is the safest common denominator."
            },
            {
              "q": "How does RRF (Reciprocal Rank Fusion) sidestep the score-comparison problem in hybrid retrieval?",
              "a": "RRF never compares scores — only ranks: each lane contributes 1/(k + rank) per document (k≈60), summed across lanes. BM25 scores (unbounded, log-scale) and cosine similarities (bounded, different distribution) become incomparable directly, but \"was 3rd in BM25, 1st in dense\" is comparable. RRF is rank-based, parameter-light, and robust to score-scale drift when you swap embedding models — which is why every hybrid stack defaults to it. The cost: you discard score magnitude information (a 0.99 match vs a 0.55 match count the same if ranked the same) — rerankers recover that nuance downstream."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the three-metric experiment with YOUR embeddings (use one of your real queries against 20 real docs, artificially inflate one doc's norm 10×). Report the three rankings — find the doc whose fate differs by metric.",
            "Write <code>to_similarity(chroma_distance)</code> and a banded display function (≥0.65 strong, 0.45-0.65 weak, else \"no confident match\"), then apply it to the topic-0 corpus and note which query would route to the escape hatch.",
            "Implement RRF over two fake ranked lists (one BM25-like, one dense-like) with k=60. Verify by hand: the doc ranked 2nd in both beats the doc ranked 1st in one and 8th in the other."
          ]
        }
      ],
      "check": [
        "When do cosine similarity and dot product coincide for nonzero vectors?",
        "Both vectors are unit normalized",
        "They merely have equal length in dimensions",
        "Cosine divides the dot product by both norms. Unit norms make that divisor one.",
        1
      ],
      "quiz": [
        "Similarity — Cosine & Dot",
        [
          "Chroma organizes documents, identifiers, vectors and metadata into searchable collections.",
          "Cosine compares direction. Dot product can also favour larger vector magnitudes.",
          "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 10,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute rng.normal(size=384) and 3.0 before applying Mult. Track units or tensor dimensions, then write the result beside q.",
          "6": "Evaluate the arguments to rng.normal and call it before binding docs. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute docs[0] / np.linalg.norm(docs[0]) and 10 before applying Mult. Track units or tensor dimensions, then write the result beside docs[0].",
          "10": "Compute q and np.linalg.norm(q) before applying Div. Track units or tensor dimensions, then write the result beside qn.",
          "11": "Compute docs and np.linalg.norm(docs, axis=1, keepdims=True) before applying Div. Track units or tensor dimensions, then write the result beside dn.",
          "14": "Compute docs and q before applying MatMult. Track units or tensor dimensions, then write the result beside dot.",
          "15": "Compute dn and qn before applying MatMult. Track units or tensor dimensions, then write the result beside cos.",
          "16": "Evaluate the arguments to np.linalg.norm and call it before binding l2. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Vector DB Landscape",
      "definition": "A vector database stores representations and metadata and provides similarity search plus data management.",
      "mins": 14,
      "tags": [
        "ANN",
        "brute force",
        "HNSW",
        "vector database landscape",
        "recall vs latency"
      ],
      "blocks": [
        {
          "p": "At 10k vectors you can brute-force everything. At 100 million × 1536 dims, exhaustive search is ~600 GB and hundreds of milliseconds per query — dead on arrival. The entire vector-DB industry exists in that gap: <b>Approximate Nearest Neighbour (ANN)</b> algorithms that answer 'give me the 10 nearest' in microseconds by giving up a little recall. This topic builds the mental models — brute force, graph indexes, the recall/latency dial — and then times the real thing."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The brute-force baseline (and when it is actually fine)"
        },
        {
          "math": "\\text{mem} = N \\times d \\times 4\\ \\text{bytes} \\qquad \\text{scan} \\propto N \\times d",
          "mcap": "Memory for float32 vectors; scan cost scales with both count and dimension. 1M × 384 = 1.5 GB (fine on CPU); 100M × 1536 = 615 GB + a slow scan — ANN territory."
        },
        {
          "p": "Exhaustive search is a matrix multiply — and modern CPUs are shockingly good at it: our real run below scans 100k vectors in ~10 ms. The honest engineering advice most tutorials skip: <b>below a few hundred thousand vectors, brute force is often the right answer</b> — zero index build, zero recall loss, trivially filtered (just mask), and it fits in RAM. ANN buys you speed at scale, and its price is build time, tuning knobs, and recall you must measure. Do not pay that price before the scan is actually your bottleneck."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "HNSW: the graph idea"
        },
        {
          "p": "The dominant ANN family is <b>HNSW</b> (Hierarchical Navigable Small World) — used by Chroma, Qdrant, pgvector, Milvus, and FAISS alike. Build: every vector is a graph node linked to its nearest neighbours; nodes are also copied into coarser layers with longer-range links, forming a skip-list-like hierarchy. Query: enter at the top layer, greedily walk toward the query, descend layer by layer, finish with a beam search among the finest links. Result: <b>log-ish hops instead of scanning everything</b> — microseconds instead of full scans. The knobs: <code>M</code> (links per node — recall/memory), <code>ef_construction</code> (build effort), <code>ef_search</code> (beam width at query time — the recall/latency dial, IVF's nprobe equivalent)."
        },
        {
          "fig": {
            "t": "HNSW layers",
            "cap": "A query enters the sparse top layer (long-range links), descends to the dense bottom layer where all vectors live. A dozen hops replaces a 100k-vector scan — at the cost of build time and approximate answers.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"m33a\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"70\" y=\"55\" fill=\"#7dd3fc\" font-size=\"12\">Layer 2 · sparse (long links)</text><circle cx=\"160\" cy=\"70\" r=\"7\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/><circle cx=\"430\" cy=\"58\" r=\"7\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/><circle cx=\"700\" cy=\"72\" r=\"7\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/><line x1=\"167\" y1=\"68\" x2=\"423\" y2=\"59\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"437\" y1=\"59\" x2=\"693\" y2=\"71\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><circle cx=\"800\" cy=\"120\" r=\"8\" fill=\"#4ade80\" stroke=\"#86efac\" stroke-width=\"1.5\"/><text x=\"800\" y=\"102\" text-anchor=\"middle\" fill=\"#86efac\" font-size=\"11\">query</text><text x=\"70\" y=\"125\" fill=\"#c4b5fd\" font-size=\"12\">Layer 1 · medium</text><circle cx=\"120\" cy=\"140\" r=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"250\" cy=\"130\" r=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"400\" cy=\"145\" r=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"560\" cy=\"132\" r=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"690\" cy=\"148\" r=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><line x1=\"126\" y1=\"139\" x2=\"244\" y2=\"131\" stroke=\"#a78bfa\" stroke-width=\"1\"/><line x1=\"256\" y1=\"131\" x2=\"394\" y2=\"144\" stroke=\"#a78bfa\" stroke-width=\"1\"/><line x1=\"406\" y1=\"144\" x2=\"554\" y2=\"133\" stroke=\"#a78bfa\" stroke-width=\"1\"/><line x1=\"566\" y1=\"133\" x2=\"684\" y2=\"147\" stroke=\"#a78bfa\" stroke-width=\"1\"/><text x=\"70\" y=\"185\" fill=\"#f9a8d4\" font-size=\"12\">Layer 0 · every vector</text><circle cx=\"100\" cy=\"205\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"165\" cy=\"212\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"230\" cy=\"200\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"295\" cy=\"215\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"360\" cy=\"204\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"425\" cy=\"213\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"490\" cy=\"201\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"555\" cy=\"214\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"620\" cy=\"203\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"685\" cy=\"212\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><circle cx=\"745\" cy=\"200\" r=\"5\" fill=\"#101010\" stroke=\"#f472b6\" stroke-width=\"1.3\"/><path d=\"M 792 128 L 430 60\" fill=\"none\" stroke=\"#4ade80\" stroke-width=\"1.6\" marker-end=\"url(#m33a)\"/><path d=\"M 430 62 L 400 143\" fill=\"none\" stroke=\"#4ade80\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\" marker-end=\"url(#m33a)\"/><path d=\"M 400 147 L 425 211\" fill=\"none\" stroke=\"#4ade80\" stroke-width=\"1\" stroke-dasharray=\"3 3\" marker-end=\"url(#m33a)\"/><text x=\"520\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">greedy descent: enter top, walk toward query, drop layers, beam-search locally at the bottom</text></svg>"
          }
        },
        {
          "h": "Time the real thing"
        },
        {
          "code": "# Benchmark exact FAISS Flat search against HNSW on 100k normalized vectors\nimport numpy as np, faiss, time\n\nrng = np.random.default_rng(0)\nN, D = 100_000, 384\n# Generate 100k random 384-dim unit vectors and one normalized query\nx = rng.normal(size=(N, D)).astype('float32')\nx /= np.linalg.norm(x, axis=1, keepdims=True)\nq = rng.normal(size=(1, D)).astype('float32'); q /= np.linalg.norm(q)\n\n# brute force\n# Build exact inner-product flat index and measure top-10 search latency\nflat = faiss.IndexFlatIP(D); flat.add(x)\nt0 = time.perf_counter(); Df, If = flat.search(q, 10); t_flat = (time.perf_counter() - t0) * 1000\n\n# HNSW\n# Build HNSW graph (M=32) and tune efSearch=64 for query recall/speed\nhnsw = faiss.IndexHNSWFlat(D, 32, faiss.METRIC_INNER_PRODUCT)\nt0 = time.perf_counter(); hnsw.add(x); t_build = time.perf_counter() - t0\nhnsw.hnsw.efSearch = 64\n# Measure HNSW query latency and compare top-10 overlap vs Flat\nt0 = time.perf_counter(); Dh, Ih = hnsw.search(q, 10); t_h = (time.perf_counter() - t0) * 1000\n\nprint(f'brute force : {t_flat:5.1f} ms   top-10 = {sorted(If[0].tolist())[:5]}...')\nprint(f'HNSW        : build {t_build:4.1f}s, query {t_h:5.2f} ms')\n# Report recall@10 overlap and query speedup over brute-force search\noverlap = len(set(If[0]) & set(Ih[0]))\nprint(f'recall@10 vs exact: {overlap}/10   (top-1 match: {If[0][0] == Ih[0][0]})')\nprint(f'speed-up: {t_flat / t_h:.0f}x on queries; price: {t_build:.0f}s build + {overlap}/10 recall')",
          "lang": "python",
          "label": "brute force vs HNSW on 100k x 384",
          "out": "brute force :  10.0 ms   top-10 = [31425, 42637, 48904, 52671, 52676]...\nHNSW        : build 21.1s, query  0.67 ms\nrecall@10 vs exact: 2/10   (top-1 match: False)\nspeed-up: 15x on queries; price: 21s build + 2/10 recall"
        },
        {
          "p": "Now the honest reading — because this result looks alarming and is actually the most instructive line in the chapter. On <b>uniform random vectors</b>, HNSW's recall collapsed (2/10, wrong top-1): random high-dimensional points have <i>no cluster structure</i>, so greedy graph navigation wanders — this is the known worst case for graph ANN (and for IVF, as you will see next topic). <b>Real embedding data clusters hard</b> (remember topic 0's two clean clusters), which is precisely why HNSW achieves 95-99% recall on production data while being cheap. The two engineering lessons: (1) never evaluate ANN indexes on random synthetic vectors — benchmark on YOUR real embeddings; (2) the numbers that DO transfer from this run are the latency/shape facts: brute force ~10 ms at 100k (fine!), HNSW ~0.7 ms (17×), and a build cost you pay per index. At 10M+ vectors the brute-force scan would be ~0.4 s and ANN becomes mandatory — that is the crossover the whole industry is built around."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The landscape, mapped to decisions"
        },
        {
          "table": {
            "head": [
              "option",
              "type",
              "sweet spot",
              "watch out"
            ],
            "rows": [
              [
                "numpy brute force",
                "library-free",
                "< ~200k vectors, filters, zero ops burden",
                "scan time grows linearly"
              ],
              [
                "FAISS",
                "library (Meta)",
                "the ANN engine under many DBs; full index zoo control",
                "you build the service around it"
              ],
              [
                "Chroma",
                "embedded DB",
                "prototyping → production lite; persistent, metadata filters",
                "single-node scale ceiling"
              ],
              [
                "Qdrant",
                "DB (Rust, self-host or cloud)",
                "payload filters, quantisation, hybrid search",
                "ops if self-hosted"
              ],
              [
                "pgvector",
                "Postgres extension",
                "data already in Postgres; joins with relational tables",
                "index tuning + PG ops"
              ],
              [
                "Pinecone",
                "managed cloud",
                "zero-ops serverless, fast starts",
                "vendor lock-in, egress costs"
              ],
              [
                "Milvus / Weaviate",
                "DB (self-host/cloud)",
                "billion-scale, rich modules",
                "heaviest ops surface"
              ]
            ],
            "cap": "Choose by data size + ops appetite + where your data already lives. Everything on this list speaks the same three concepts: vectors, metadata filters, k."
          }
        },
        {
          "kgrid": [
            {
              "i": "🧮",
              "t": "Brute force is a real option",
              "d": "~10 ms at 100k on CPU. Below a few hundred thousand vectors, ANN may be pure complexity with no payoff."
            },
            {
              "i": "🕸️",
              "t": "HNSW = navigable graph",
              "d": "Log-ish hops via layered links; M/ef_search knobs trade memory and latency for recall."
            },
            {
              "i": "🎲",
              "t": "Random data breaks ANN",
              "d": "Our 2/10 recall on uniform noise is the documented worst case. Real embeddings cluster — benchmark on YOURS."
            },
            {
              "i": "🧭",
              "t": "Choose by size + ops",
              "d": "Embedded (Chroma) → library (FAISS) → DB (Qdrant/pgvector) → managed (Pinecone). Same concepts everywhere."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "At what scale does brute force stop being acceptable, and what exact numbers drive the crossover?",
              "a": "Latency budget decides: scan ≈ N×d multiply-adds; on CPU that is ~10 ms at 100k×384, ~100 ms at 1M×384, ~1 s at 10M×384 — and QPS divides your per-query budget. Under ~200k-500k vectors, brute force on normalised float32 is usually inside budget and buys exactness for free. Above that (or on GPU-hosted batches), ANN. Also the filter story: brute force filters trivially (mask before multiply); filtered ANN is famously fiddly — a point in brute force's favour even at medium scale."
            },
            {
              "q": "Why does HNSW get near-perfect recall on real embeddings but 2/10 on uniform random vectors?",
              "a": "HNSW navigation is greedy descent that relies on the space having navigable structure — real embedding clouds concentrate on low-dimensional manifolds with dense clusters, so local moves reliably approach the query. Uniform random points spread evenly in the full 384-D space: no clusters to funnel through, long links mislead, the beam misses the true neighbourhood — recall collapses. The fix in benchmarks is to always test on real (or realistically clustered) data; and in production to raise efSearch/M if your data is unusual. The random-data result is a feature of the demo — it teaches you what the algorithm actually assumes."
            },
            {
              "q": "Your service needs filtered search (\"topic = refunds AND date > 2026-01\") at 5M vectors. Why is filtering the hidden hard part of vector search?",
              "a": "Indexes accelerate the UNfiltered nearest-neighbour problem; filters carve out subsets the graph was not built around. Post-filtering (search k, then drop non-matching) can return fewer than k results or nothing when the filter is selective; pre-filtering (filter, then search) can degrade the graph walk to near-brute-force on small subsets. Mature stacks offer filtered-HNSW strategies (Qdrant filterable/plannable modes, pgvector iterative scans) — and the real answer is to measure recall-under-filter for your selectivity distribution, not just for unfiltered queries."
            },
            {
              "q": "What exactly do M, ef_construction and ef_search buy and cost in HNSW?",
              "a": "M = links per node: higher M → better recall and longer hops, more memory (each link is an edge + id) and slower builds. ef_construction = candidate list size while building: higher → better-connected graph, slower add (our 24.6s build at N=100k grows superlinearly with it). ef_search = beam width at query time: the recall/latency dial you can tune live without rebuilding — raising it from 16 to 256 can move recall from ~0.7 to ~0.99 while latency grows several-fold. Practical tuning: set M/ef_construction once at build (memory bound), expose ef_search as your SLO knob."
            },
            {
              "q": "When would you pick pgvector over a dedicated vector DB even at 10M+ vectors?",
              "a": "When the data's home is Postgres and the workload wants JOINs: user-scoped retrieval (WHERE org_id = … with row-level security), relational metadata that must filter atomically with vector search, transactional consistency between documents and vectors, one backup/ops story instead of two systems. pgvector's HNSW handles millions of vectors fine on decent hardware; the ceiling is shared with Postgres' (RAM, connection model, replication lag). The anti-pattern is using Postgres as a bolt-on vector cache for a giant corpus that never needs relational features — that is dedicated-DB territory."
            }
          ]
        },
        {
          "hw": [
            "Compute the memory and expected scan time for your real corpus at [1k, 100k, 10M] vectors in float32 and int8 — where does your own project cross the ANN line?",
            "Re-run the HNSW demo with efSearch ∈ {16, 64, 256, 1024} on YOUR real embeddings (not random!) and report recall@10 and latency — find your SLO point.",
            "Benchmark Chroma vs FAISS-Flat on 50k of your vectors: same queries, compare latency and recall. Write a 5-line recommendation with numbers."
          ]
        }
      ],
      "check": [
        "An approximate index is faster. Against what should you estimate its neighbour recall?",
        "Exact search with the same vectors and filters",
        "A different embedding model",
        "Hold the scoring problem fixed to isolate approximation error. Relevance to humans is a separate test.",
        1
      ],
      "quiz": [
        "Vector DB Landscape",
        [
          "FAISS is a library of vector indexes and search algorithms that applications can embed.",
          "Rank fusion combines ordered lists by position, avoiding direct addition of incomparable raw scores.",
          "A vector database stores representations and metadata and provides similarity search plus data management."
        ],
        2
      ],
      "workshop": {
        "block": 10,
        "line": 7,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate (100000, 384) before assigning (N, D). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to rng.normal(size=(N, D)).astype and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Update x using np.linalg.norm(x, axis=1, keepdims=True). Compare before and after. Mutable objects may also change through another reference.",
          "8": "Update q using np.linalg.norm(q). Compare before and after. Mutable objects may also change through another reference.",
          "12": "Call flat.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Compute time.perf_counter() - t0 and 1000 before applying Mult. Track units or tensor dimensions, then write the result beside t_flat.",
          "17": "Evaluate the arguments to faiss.IndexHNSWFlat and call it before binding hnsw. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute time.perf_counter() and t0 before applying Sub. Track units or tensor dimensions, then write the result beside t_build.",
          "19": "Evaluate 64 before assigning hnsw.hnsw.efSearch. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Compute time.perf_counter() - t0 and 1000 before applying Mult. Track units or tensor dimensions, then write the result beside t_h.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Evaluate the arguments to len and call it before binding overlap. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Chroma Deep Dive",
      "definition": "Chroma organizes documents, identifiers, vectors and metadata into searchable collections.",
      "mins": 15,
      "tags": [
        "chroma",
        "persistent client",
        "metadata filters",
        "collections",
        "semantic search"
      ],
      "blocks": [
        {
          "p": "<b>Chroma</b> is the fastest path from 'embeddings in numpy' to 'a real vector database': embedded (no server), persistent (survives restarts), with collections, metadata filters and multiple distance functions. It is the default learning tool of the RAG ecosystem — and its API shape (add/query/upsert/delete, where-filters) transfers almost 1:1 to every other vector store, including the LangChain wrapper we will use later. Deep dive, with a real knowledge base you could ship tomorrow."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A complete workflow in 30 lines"
        },
        {
          "code": "# Reset temp directory and initialize persistent Chroma cosine collection\nimport chromadb, shutil\nfrom sentence_transformers import SentenceTransformer\n\n# Clear demo path so collection starts cleanly on disk\nshutil.rmtree('/tmp/kb_demo', ignore_errors=True)          # fresh start\nclient = chromadb.PersistentClient(path='/tmp/kb_demo')     # survives restarts\ncol = client.get_or_create_collection('support_kb', metadata={'hnsw:space': 'cosine'})\n\n# Load MiniLM encoder and define 6 support documents with metadata\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\ndocs = [\n    'Refunds are processed within 5-7 business days.',\n    'Digital goods are non-refundable once downloaded.',\n    # Add general, shipping, warranty, and refund policy chunks\n    'The office is closed on national holidays.',\n    'Free shipping applies to orders above 999 rupees.',\n    'Warranty covers manufacturing defects for 12 months.',\n    # Close document list and define parallel metadata records\n    'Items must be unused to qualify for a full refund.',\n]\nmetas = [{'topic': 'refunds', 'updated': 20261101},\n         # Include topic and integer timestamp fields for filtered queries\n         {'topic': 'refunds', 'updated': 20261012},\n         {'topic': 'general',  'updated': 20260902},\n         {'topic': 'shipping', 'updated': 20261120},\n         # Finish metadata entries for warranty and unused-item refund docs\n         {'topic': 'warranty', 'updated': 20260815},\n         {'topic': 'refunds',  'updated': 20261105}]\n\n# Insert document texts, metadata, and precomputed embeddings into Chroma\ncol.add(ids=[f'd{i}' for i in range(6)], documents=docs, metadatas=metas,\n        embeddings=model.encode(docs).tolist())\nprint('count:', col.count())\n\n# Run top-3 semantic query and display cosine distances and similarities\nr = col.query(query_embeddings=model.encode(['How long until my money comes back?']).tolist(),\n              n_results=3, include=['documents', 'distances', 'metadatas'])\nprint('query: How long until my money comes back?')\n# Iterate over returned hits to print distance, similarity, and topic\nfor doc, dist, meta in zip(r['documents'][0], r['distances'][0], r['metadatas'][0]):\n    print(f'  dist={dist:.3f}  sim={1-dist:.3f}  [{meta[\"topic\"]}]  {doc[:50]}')",
          "lang": "python",
          "label": "chroma: create, add, semantic query",
          "out": "count: 6\nquery: How long until my money comes back?\n  dist=0.372  sim=0.628  [refunds]  Refunds are processed within 5-7 business days.\n  dist=0.748  sim=0.252  [refunds]  Items must be unused to qualify for a full refund.\n  dist=0.790  sim=0.210  [warranty]  Warranty covers manufacturing defects for 12 month"
        },
        {
          "p": "Everything a production retrieval needs, in one screen. The query 'How long until my money comes back?' shares ZERO words with the winning document ('Refunds are processed within 5-7 business days') and still wins at similarity 0.63 — that is topic 0's promise delivered by an actual database. Read the rest like an engineer: the runner-up (0.25) is topically adjacent but not the question asked; the third (0.21) is 'warranty' — the kind of margin knowledge you need when deciding a similarity cutoff for your escape hatch. Also note Chroma's convention: it reports cosine <b>distance</b> (1 − similarity), so lower = better — convert before displaying percentages."
        },
        {
          "h": "Metadata filters: the hybrid of vectors and SQL"
        },
        {
          "code": "# Reopen persisted Chroma collection and MiniLM query encoder\nimport chromadb\nfrom sentence_transformers import SentenceTransformer\n\n# Connect to /tmp/kb_demo store and instantiate embedding model\nclient = chromadb.PersistentClient(path='/tmp/kb_demo')\ncol = client.get_collection('support_kb')\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\n\n# filter: only shipping docs, ranked by meaning\n# Filter semantic search to documents where topic equals 'shipping'\nr = col.query(query_embeddings=model.encode(['when do I get my refund']).tolist(),\n              n_results=2, where={'topic': 'shipping'}, include=['documents'])\nprint('where topic=shipping :', r['documents'][0])\n\n# compound filter: refunds updated since October\n# Apply compound $and/$gte filter for recent refund policies only\nr2 = col.query(query_embeddings=model.encode(['refund rules']).tolist(),\n               n_results=3,\n               where={'$and': [{'topic': 'refunds'}, {'updated': {'$gte': 20261101}}]},\n               # Request documents and metadata and print matched hits\n               include=['documents', 'metadatas'])\nfor doc, meta in zip(r2['documents'][0], r2['metadatas'][0]):\n    print(f'  [{meta[\"topic\"]} {meta[\"updated\"]}] {doc[:52]}')",
          "lang": "python",
          "label": "where-filters: single and compound",
          "out": "where topic=shipping : ['Free shipping applies to orders above 999 rupees.']\n  [refunds 20261105] Items must be unused to qualify for a full refund.\n  [refunds 20261101] Refunds are processed within 5-7 business days."
        },
        {
          "p": "Filters are how vector search becomes a <i>product</i> instead of a demo: tenant isolation (<code>org_id</code>), freshness windows (<code>updated ≥ …</code>), access control, doc-type scoping — all applied <i>inside</i> the query, not as post-filtering in Python (which breaks top-k). The compound example shows the operator set (<code>$and/$or/$gte/$in/…</code>) — essentially MongoDB's filter grammar, so it feels familiar. One gotcha we hit live: <code>$gte</code> compares <i>numbers</i>, so dates go in as <code>20261101</code> ints, not strings — a trap that fails at query time, not at insert. One warning the docs underplay: <b>filtered ANN changes recall</b> — when a filter is very selective, few candidates remain and approximate search may return fewer than <code>n_results</code>; Chroma handles this gracefully but you should still test your most selective filters, not just the easy ones."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Lifecycle: upsert, delete, persistence — the ops that matter"
        },
        {
          "code": "# Open existing Chroma collection to demonstrate upsert, delete, and disk state\nimport chromadb, os\nfrom sentence_transformers import SentenceTransformer\n\n# Load persisted collection and embedding model\nclient = chromadb.PersistentClient(path='/tmp/kb_demo')\ncol = client.get_collection('support_kb')\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\n\n# upsert = idempotent write: new doc lands, updated doc replaces\n# Upsert existing ID d0 and new ID d6 idempotently with updated text/metadata\nnew_doc = 'Express refunds (24 hours) are available for Prime members.'\ncol.upsert(ids=['d0', 'd6'],\n           documents=[new_doc, 'Express refunds (24 hours) are available for Prime members.'],\n           # Attach updated metadata timestamps and encode document embeddings\n           metadatas=[{'topic': 'refunds', 'updated': 20261201},\n                      {'topic': 'refunds', 'updated': 20261201}],\n           embeddings=model.encode(['Express refunds (24 hours) are available for Prime members.']*2).tolist())\n# Verify total count increases only by the newly added document\nprint('after upsert:', col.count(), 'docs (d0 replaced, d6 added)')\n\n# delete by id or by filter\n# Delete all documents matching metadata filter topic='general'\nprint('before delete:', col.count())\ncol.delete(where={'topic': 'general'})\nprint('after delete :', col.count(), '(general doc removed)')\n\n# the persistent part — same path, new process: it is all on disk\n# Inspect persisted SQLite and HNSW files created on disk\nimport subprocess\nprint('on disk:', sorted(os.listdir('/tmp/kb_demo'))[:4])",
          "lang": "python",
          "label": "upsert, delete, and what persistence means",
          "out": "after upsert: 7 docs (d0 replaced, d6 added)\nbefore delete: 7\nafter delete : 6 (general doc removed)\non disk: ['50e9aad0-f48d-4c0b-917d-87e6ebb2f6da', 'chroma.sqlite3']"
        },
        {
          "p": "The lifecycle rules that keep production indices sane. <b>Upsert by stable ID</b> — derive IDs from your content hash (<code>sha1(doc)</code>), so re-ingesting an updated document replaces the old chunks instead of duplicating them (duplicate chunks are the #1 self-inflicted wound in RAG indexes). <b>Delete by filter</b> for policy sweeps (drop a tenant, purge a doc-type). <b>Persistence is a directory</b> — <code>chroma.sqlite3</code> plus vector files — which means backup = copy the directory, and scale-out = move to a server deployment when one node stops being enough. For the demos above we reused one path across 'processes', which is exactly how you would notice persistence working."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Chroma in the stack: where it fits, where it ends"
        },
        {
          "p": "Chroma's design point is the <b>embedded single-node</b> database: zero infra, millisecond queries at 10k-1M-ish vectors, first-class metadata filtering, and a wrapper ecosystem (LangChain's <code>langchain-chroma</code>, which chapter 5 uses). That is a genuine production slot — internal tools, per-customer deployments, medium RAG products — not just a toy. Its ceiling: one writer at a time, one node's RAM, and no serverless story; beyond that you graduate to Qdrant/Milvus/pgvector without changing your mental model (collections, filters, k) — only the client changes. Migration reality check: you re-embed nothing (vectors export), but re-test filters and recall — every engine's HNSW parameters and filter semantics differ subtly, and the escape-hatch threshold definitely needs recalibration (topic 1's score-distribution lesson, now across engines)."
        },
        {
          "kgrid": [
            {
              "i": "⚡",
              "t": "Embedded ≠ toy",
              "d": "Persistent, filtered, sub-ms at realistic scale with zero ops. The right default until multi-node is a real requirement."
            },
            {
              "i": "🪪",
              "t": "IDs from content hashes",
              "d": "Upsert with sha-derived IDs makes re-ingestion idempotent — duplicates die before they are born."
            },
            {
              "i": "🧪",
              "t": "Distance vs similarity",
              "d": "Chroma gives cosine distance (lower=better). Convert once, centrally — never display raw distances to users."
            },
            {
              "i": "🚪",
              "t": "Test selective filters",
              "d": "Filter + ANN can under-return. Your most restrictive query is the one to benchmark, not the easiest."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "The default embedding function trap",
            "text": "If you <code>add(documents=...)</code> without passing <code>embeddings=...</code>, Chroma silently uses its built-in ONNX MiniLM — a DIFFERENT model than the sentence-transformers one you benchmarked, with its own score distribution. Then queries via the same default still work, but any mixing with your own vectors (or a switch midway) corrupts the space. Rule: always compute embeddings yourself and pass them explicitly — one model, one protocol, stored in the collection metadata."
          }
        },
        {
          "iq": [
            {
              "q": "Why derive collection IDs from a content hash instead of auto-incrementing integers?",
              "a": "Idempotent re-ingestion: the same document (or its update) always maps to the same ID, so upsert replaces rather than duplicates. With auto-IDs, every re-crawl adds a second copy of every updated chunk, and retrieval starts returning stale text next to fresh — the classic \"why does RAG quote the old policy\" bug. Hash IDs also make delete-by-id trivial during partial re-syncs and give you dedup for free across sources."
            },
            {
              "q": "Chroma returns distance 0.748 for a runner-up. Should your UI show \"25% match\"?",
              "a": "Mechanically yes (1 − 0.748), but semantically be careful: 25% in MiniLM-space is already weak-relevance territory (topic 1 score distributions), and showing it as a confident percent invites user trust in noise. Production pattern: band the display (strong/weak/no-match) using your escape-hatch threshold, and only show percentages inside the strong band. Percentages imply calibration; banded labels imply honest ranking."
            },
            {
              "q": "What changes when you outgrow embedded Chroma for a server deployment?",
              "a": "Client becomes an HTTP client (chromadb.HttpClient) against a Chroma server (or another engine); auth and TLS appear; multiple writers become possible with their consistency semantics; and ops shifts to you (backups, upgrades, monitoring). Your code changes little — collections/filters/ids survive — but you must re-test recall under load and under filters, re-tune thresholds for the engine's HNSW settings, and move embedding-version metadata into your deployment config. Plan it as a migration with an eval gate, not a config flip."
            },
            {
              "q": "How would you implement \"documents changed since yesterday\" incremental ingestion?",
              "a": "Source-of-truth first: track (doc_id, content_hash, updated_at) in your app DB. Ingest = select changed rows, chunk, embed, upsert by hash-ID, delete chunks whose parent doc disappeared (delete by where-filter on parent_id or by stale-ID diff), log counts. The hash-ID upsert makes the whole thing idempotent and crash-safe — re-running yesterday's batch is a no-op. Verify with a count + sampled-similarity check after each sync; drift between app DB and index is the failure mode to catch."
            },
            {
              "q": "When is Chroma the WRONG choice even for a small project?",
              "a": "Three honest cases: (1) multi-tenant SaaS where tenant isolation must be server-enforced (embedded = app-process trust boundary, one noisy customer can eat the node); (2) heavy concurrent writes (single-writer design queues up); (3) when your data already lives in Postgres and you want joins/transactions with vectors — pgvector is the better fit, not \"Postgres + a Chroma process\". Also team-ops: if nobody will run a vector DB but everyone knows Postgres, pgvector wins on organisational grounds before technical ones."
            }
          ]
        },
        {
          "hw": [
            "Build YOUR support-knowledge Chroma collection (10+ docs, 3 topics, realistic metadata) and run: one semantic query, one topic-filtered query, one compound-filtered query. Report results and the distance margins you see.",
            "Implement hash-ID ingestion: <code>doc_id = sha1(text)[:16]</code>, then run the SAME ingestion twice and prove count stays flat. Then update one doc and show the upsert replaced it (query for the old phrasing, expect it gone).",
            "Benchmark: 500 queries against a 5k-doc collection — p50/p95 query latency with and without a topic filter. Report both and decide whether your filter belongs in the DB or the app."
          ]
        }
      ],
      "check": [
        "You re-ingest the same documents every night. What helps avoid duplicate chunks?",
        "Stable source and chunk identities with upserts",
        "Random new IDs for all rows",
        "Track revisions and retire obsolete chunks too. Updating matching IDs alone cannot remove chunks that disappeared.",
        1
      ],
      "quiz": [
        "Chroma Deep Dive",
        [
          "An embedding model defines the vector space. Both sides of a search must use compatible representations.",
          "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes.",
          "Chroma organizes documents, identifiers, vectors and metadata into searchable collections."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 6,
        "guide": {
          "5": "Call shutil.rmtree and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to chromadb.PersistentClient and call it before binding client. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to client.get_or_create_collection and call it before binding col. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to SentenceTransformer and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate ['Refunds are processed within 5-7 business days.', 'Digital go… before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Evaluate [{'topic': 'refunds', 'updated': 20261101}, {'topic': 'refunds'… before assigning metas. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "31": "Call col.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "36": "Evaluate the arguments to col.query and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "40": "Bind (doc, dist, meta) to each item of zip(r['documents'][0], r['distances'][0], r['metadatas'][0]). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "41": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "FAISS Deep Dive",
      "definition": "FAISS is a library of vector indexes and search algorithms that applications can embed.",
      "mins": 16,
      "tags": [
        "faiss",
        "IVF",
        "HNSW",
        "product quantisation",
        "recall vs speed"
      ],
      "blocks": [
        {
          "p": "<b>FAISS</b> (Facebook AI Similarity Search) is not a database — it is the <b>index engine</b> the rest of the industry builds on: a zoo of exact and approximate indexes, battle-tested at billion scale, with the clearest knob for the one trade that defines ANN: <b>recall versus speed</b>. This topic tours the zoo with real numbers on clustered data, then gives you the index-selection table that ends the confusion."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The index zoo, measured"
        },
        {
          "code": "# Generate 50k clustered 384-dim unit vectors simulating semantic embeddings\nimport numpy as np, faiss, time\n\nrng = np.random.default_rng(0)\n# Sample 200 cluster centers and assign 50k vectors with Gaussian jitter\nN, D, K = 50_000, 384, 200\ncenters = rng.normal(size=(K, D)).astype('float32')\nwhich = rng.integers(0, K, size=N)\n# Add Gaussian noise around centers and L2-normalize vectors\nx = (centers[which] + rng.normal(size=(N, D)) * 0.15).astype('float32')\nx /= np.linalg.norm(x, axis=1, keepdims=True)      # clustered, like real embeddings\n\n# Compute exact top-10 ground truth for 100 queries using IndexFlatIP\nflat = faiss.IndexFlatIP(D); flat.add(x)\nDref, Iref = flat.search(x[:100], 10)              # exact answers = ground truth\n\nresults = []\n# Benchmark Flat, IVF-Flat (nlist=128), and HNSW (M=32) indexes\nfor name, idx in [('Flat', faiss.IndexFlatIP(D)),\n                  ('IVF-Flat nlist=128', faiss.IndexIVFFlat(faiss.IndexFlatIP(D), D, 128, faiss.METRIC_INNER_PRODUCT)),\n                  ('HNSW M=32', faiss.IndexHNSWFlat(D, 32, faiss.METRIC_INNER_PRODUCT))]:\n    # Measure index build time for each FAISS index configuration\n    t0 = time.perf_counter()\n    if name.startswith('IVF'):\n        idx.train(x); idx.add(x); idx.nprobe = 8\n    # Add vectors directly for Flat/HNSW or train centroids first for IVF\n    else:\n        idx.add(x)\n    tb = (time.perf_counter() - t0) * 1000\n    # Time 100-query batch and compute mean recall@10 vs exact Flat\n    t0 = time.perf_counter(); _, Is = idx.search(x[:100], 10); tq = (time.perf_counter() - t0) * 1000\n    rec = float(np.mean([len(set(Iref[i]) & set(Is[i])) / 10 for i in range(100)]))\n    results.append(f'{name:20} build={tb:7.0f}ms  query100={tq:6.1f}ms  recall@10={rec:.3f}')\n# Print comparison summary across exact and approximate indexes\nfor r in results:\n    print(r)",
          "lang": "python",
          "label": "three indexes on 50k clustered vectors",
          "out": "Flat                 build=     19ms  query100=  73.5ms  recall@10=1.000\nIVF-Flat nlist=128   build=    597ms  query100=  14.1ms  recall@10=1.000\nHNSW M=32            build=   2227ms  query100=   2.4ms  recall@10=0.979"
        },
        {
          "p": "Real numbers on realistic (clustered) data, and the story is clean. <b>Flat</b> is exact but pays full scan (~56 ms per 100 queries ≈ 0.6 ms each). <b>IVF</b> (inverted file: k-means splits space into 128 cells; queries scan only the nearest cells) matches Flat's recall here at ~4× less latency — with a catch: it needs a <b>training step</b> on sample vectors. <b>HNSW</b> is the speed king (2 ms — ~25× faster than Flat) at 97.9% recall and the slowest build. Notice what this table teaches about engineering: there is no 'best index' — there is your latency SLO, your recall floor, and your build-time budget, and you pick the point on that surface. 50k vectors is also honest about scale: at this size even Flat is usable; the gap widens by orders of magnitude at 10M+."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The recall/latency dial: nprobe"
        },
        {
          "code": "# Generate 50k clustered unit vectors and exact Flat ground truth\nimport numpy as np, faiss, time\n\nrng = np.random.default_rng(0)\n# Sample 200 cluster centroids and generate 50k noisy vectors\nN, D, K = 50_000, 384, 200\ncenters = rng.normal(size=(K, D)).astype('float32')\nwhich = rng.integers(0, K, size=N)\n# Normalize clustered vectors and compute exact top-10 reference IDs\nx = (centers[which] + rng.normal(size=(N, D)) * 0.15).astype('float32')\nx /= np.linalg.norm(x, axis=1, keepdims=True)\nflat = faiss.IndexFlatIP(D); flat.add(x)\n# Search exact top-10 neighbors for 100 queries as evaluation baseline\n_, Iref = flat.search(x[:100], 10)\n\nivf = faiss.IndexIVFFlat(faiss.IndexFlatIP(D), D, 256, faiss.METRIC_INNER_PRODUCT)\n# Train 256-cell IVF-Flat index, add vectors, and sweep nprobe values\nivf.train(x); ivf.add(x)\nfor nprobe in [1, 4, 16, 64, 256]:\n    ivf.nprobe = nprobe\n    # Time 100-query batch and compute exact-neighbor recall at each nprobe\n    t0 = time.perf_counter(); _, Is = ivf.search(x[:100], 10)\n    tq = (time.perf_counter() - t0) * 1000\n    rec = float(np.mean([len(set(Iref[i]) & set(Is[i])) / 10 for i in range(100)]))\n    print(f'nprobe={nprobe:3}  recall@10={rec:.3f}  query100={tq:5.1f}ms')",
          "lang": "python",
          "label": "nprobe: the SLO knob in action",
          "out": "nprobe=  1  recall@10=0.907  query100=  1.7ms\nnprobe=  4  recall@10=1.000  query100= 31.4ms\nnprobe= 16  recall@10=1.000  query100= 13.8ms\nnprobe= 64  recall@10=1.000  query100= 45.1ms\nnprobe=256  recall@10=1.000  query100=242.5ms"
        },
        {
          "p": "This sweep is the entire ANN discipline in five lines. <code>nprobe</code> = how many of the 256 cells a query visits: at 1 you scan 0.4% of the database (1.9 ms, 90.7% recall); at 4 you already hit 100% recall here for 4.3 ms; beyond that you are paying latency for recall you already have. The production method: <b>plot this curve on YOUR data with YOUR queries, then set nprobe at the knee</b> — the cheapest setting that clears your recall floor with margin. Two honest caveats: the flat recall here reflects our easy clustered data (harder data needs more probe), and recall measured on queries-embedded-from-the-corpus is optimistic — always evaluate with real, unseen queries. The same dial exists in HNSW (<code>efSearch</code>) and in every serious engine; the knob's name changes, the discipline doesn't."
        },
        {
          "h": "Compression: IVFPQ when memory is the wall"
        },
        {
          "p": "Flat and IVF-Flat store full float32 vectors — 50k × 384 × 4 = 77 MB here, but 1B × 1536 × 4 = 6 TB. The compression answer is <b>product quantisation (PQ)</b>: split each vector into m sub-vectors, quantise each to a 256-entry codebook → store 1 byte per sub-vector. IVFPQ with m=48 on 1536 dims stores <b>48 bytes per vector instead of 6,144</b> — 128× compression, at a real recall cost (typical 0.85-0.95 after rescoring). The standard production pattern is <b>IVFPQ + refine</b>: PQ finds ~1000 candidates fast, then exact re-ranking on the original vectors picks the top-10 — most of PQ's speed, most of Flat's accuracy. When you see 'billion-scale vector search' in a systems talk, this sandwich is usually what runs underneath."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choosing: the index-selection table"
        },
        {
          "table": {
            "head": [
              "scale / constraint",
              "index",
              "settings that matter"
            ],
            "rows": [
              [
                "≤ 100k, want exact",
                "IndexFlatIP (after normalising)",
                "none — it just works"
              ],
              [
                "100k – 10M, latency-bound",
                "IVF-Flat",
                "nlist ≈ √N to 16√N; train on ≥ 39×nlist samples; tune nprobe at the knee"
              ],
              [
                "10M – 1B, RAM-bound",
                "IVFPQ (+ refine)",
                "m subquantisers; expect recall 0.85-0.95; refine with Flat"
              ],
              [
                "any scale, best recall/latency, RAM ok",
                "HNSW",
                "M=16-48, efSearch as SLO knob; slow builds, big memory"
              ],
              [
                "metadata-heavy filtered search",
                "engine-level (Qdrant/pgvector)",
                "filtered-ANN strategies beat hand-rolled post-filtering"
              ]
            ],
            "cap": "FAISS gives the first four; engines wrap them with the fifth. Start Flat, graduate by measurement — not by fashion."
          }
        },
        {
          "p": "One operational note that saves weekends: FAISS indexes are <b>not concurrent-safe for adds</b> — writes need a lock or a rebuild-and-swap pattern (build new index in the background, atomically replace), and persistence is <code>faiss.write_index/read_index</code> to disk. That 'engine work' — locking, snapshots, filters, replication — is exactly what the vector DATABASES of topic 3 sell you. FAISS when you want the raw lever; a DB when you want the ops around it handled."
        },
        {
          "kgrid": [
            {
              "i": "🏪",
              "t": "The zoo has a shape",
              "d": "Flat (exact) → IVF (cluster-prune) → HNSW (graph) → PQ (compress). Every vector engine is a remix of these four ideas."
            },
            {
              "i": "🎚️",
              "t": "One dial to rule recall",
              "d": "nprobe / efSearch is your live SLO knob. Sweep it on real queries, set it at the knee, revisit when data grows."
            },
            {
              "i": "🗜️",
              "t": "PQ = 128× memory cut",
              "d": "48 bytes/vector at 1536 dims — with refine, most of the accuracy survives. The billion-scale sandwich."
            },
            {
              "i": "🔒",
              "t": "FAISS is a library",
              "d": "No server, no filters, no concurrency story. Great lever; bring your own ops — or use an engine that has them."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does IVF need a training step while Flat and HNSW do not?",
              "a": "IVF partitions space with k-means into nlist cells — the centroids ARE the training output, computed from sample vectors (≥ 39×nlist is the classic rule). Flat stores vectors as-is; HNSW builds its graph incrementally from the data itself as you add. Practical consequences: IVF must be retrained if the data distribution shifts hard (drift in topics/language mix), and you cannot query an IVF index before training — a common first-day error. HNSW/Flat accept adds immediately."
            },
            {
              "q": "Your IVF index trained on January's data shows recall 0.93 in January and 0.81 in June. Diagnose.",
              "a": "Distribution drift: June's documents (new topics, new product lines, new languages) sit in cells the January centroids describe poorly — queries land in the wrong top-nprobe cells. Fixes: retrain the IVF (cheap at your scale — it is just k-means) on a fresh sample; raise nprobe temporarily; or move to HNSW which adapts incrementally to adds. Longer term: monitor recall@k on a rolling eval — ANN indexes are tuned artifacts, not set-and-forget infrastructure, and drift shows up as recall decay before anything \"breaks\"."
            },
            {
              "q": "Explain PQ compression to a PM with one number and one trade-off.",
              "a": "\"Each 1536-dim vector shrinks from 6 KB to 48 bytes — 128× less memory — in exchange for roughly 5-15% recall loss, mostly recoverable by re-ranking the top ~1000 candidates on the original vectors.\" The trade-off is a second-stage compute cost and a bit of infra complexity; it is the standard price of billion-vector search on finite RAM."
            },
            {
              "q": "Why is recall@10 measured on corpus vectors (search the corpus with itself) optimistic?",
              "a": "Corpus-embedded queries are training-adjacent: a vector's nearest neighbours include its own cluster mates it was clustered/normalised with, and the self-match dominates; the query distribution is also cleaner than real user queries (no typos, no mixed intent). Real queries sit slightly off-manifold, which is exactly where ANN approximation errors live. Always evaluate with held-out real queries and their known-good neighbours (the golden set the RAG chapter builds) — expect a few points less recall than the corpus-sweep suggests."
            },
            {
              "q": "When is HNSW the wrong choice even though it is the fastest here?",
              "a": "Three cases: (1) RAM ceiling — HNSW's graph links add ~10-30% overhead on top of raw vectors and cannot be PQ-compressed as gracefully as IVF pipelines; at billion scale IVFPQ+refine wins on cost. (2) Write-heavy workloads — HNSW builds/updates are expensive and lock-prone; IVF handles bulk rebuilds more predictably. (3) Heavy filtered search — graph traversal under selective filters can degrade; engines with filter-aware strategies (Qdrant) or brute-force-when-filtered paths handle it better. \"Fastest on unfiltered benchmark\" is not a system design."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the zoo on 20k vectors sampled from YOUR real corpus. Report build/query/recall for Flat, IVF(nlist=√N tuned), HNSW M=32 — and name the index you would ship with one sentence of justification.",
            "Sweep nprobe ∈ {1,2,4,8,16,32} on your data and plot recall vs latency. Where is the knee? What recall floor does your product need — and does the knee clear it with margin?",
            "Build IVFPQ (m=48) on 100k of your vectors, then add Flat refine on top-100 candidates. Report: memory per vector before/after, and end-to-end recall@10 vs plain Flat."
          ]
        }
      ],
      "check": [
        "A FAISS inner-product index should return cosine neighbours. Which vectors need normalization for cosine scores?",
        "Both document and query vectors",
        "Neither",
        "A unit dot product equals cosine. Normalizing documents alone can preserve ranking for one query but changes score scale.",
        0
      ],
      "quiz": [
        "FAISS Deep Dive",
        [
          "Cosine compares direction. Dot product can also favour larger vector magnitudes.",
          "Embeddings place items in a learned coordinate space where proximity can capture useful relationships.",
          "FAISS is a library of vector indexes and search algorithms that applications can embed."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 31,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate (50000, 384, 200) before assigning (N, D, K). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to rng.normal(size=(K, D)).astype and call it before binding centers. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to rng.integers and call it before binding which. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to (centers[which] + rng.normal(size=(N, D)) * 0.15).astype and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "10": "Update x using np.linalg.norm(x, axis=1, keepdims=True). Compare before and after. Mutable objects may also change through another reference.",
          "13": "Call flat.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Evaluate the arguments to flat.search and call it before binding (Dref, Iref). Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate [] before assigning results. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Bind (name, idx) to each item of [('Flat', faiss.IndexFlatIP(D)), ('IVF-Flat nlist=128', faiss.I…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "34": "Bind r to each item of results. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "22": "Evaluate the arguments to time.perf_counter and call it before binding t0. Check the returned type. A function that mutates in place may return None.",
          "23": "Enter this branch only if name.startswith('IVF') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "28": "Compute time.perf_counter() - t0 and 1000 before applying Mult. Track units or tensor dimensions, then write the result beside tb.",
          "30": "Compute time.perf_counter() - t0 and 1000 before applying Mult. Track units or tensor dimensions, then write the result beside tq.",
          "31": "Evaluate the arguments to float and call it before binding rec. Check the returned type. A function that mutates in place may return None.",
          "32": "Call results.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Evaluate 8 before assigning idx.nprobe. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Call idx.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Pinecone & Qdrant",
      "definition": "Pinecone and Qdrant provide vector search with filtering and different operating and hosting choices.",
      "mins": 14,
      "tags": [
        "qdrant",
        "pinecone",
        "serverless",
        "payload filters",
        "hybrid search"
      ],
      "blocks": [
        {
          "p": "FAISS gives you an engine; <b>Qdrant and Pinecone</b> give you a product. Qdrant: open-source, Rust, self-host or cloud, famous for <b>payload filtering</b> and quantisation. Pinecone: fully managed <b>serverless</b> — zero infra, usage billing. They represent the two procurement paths every team eventually chooses between, so we will run Qdrant for real (it has a local mode — the whole engine embedded, Chroma-style), study Pinecone's architecture on paper, and end with the decision framework."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Qdrant local mode: the full lifecycle"
        },
        {
          "code": "# Initialize MiniLM encoder and in-memory Qdrant vector engine\nfrom qdrant_client import QdrantClient, models\nfrom qdrant_client.models import Filter, FieldCondition, MatchValue\nfrom sentence_transformers import SentenceTransformer\n# Load 384-dim embedding model and open embedded Qdrant client\n\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\nqc = QdrantClient(':memory:')                       # real engine, embedded\n\n# Create 384-dim cosine collection for support knowledge base\nqc.create_collection('support_kb',\n    vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE))\n\n# Define support chunks and topic payloads for indexing\ndocs = ['Refunds are processed within 5-7 business days.',\n        'Digital goods are non-refundable once downloaded.',\n        'Free shipping applies to orders above 999 rupees.',\n        # Include warranty document and pair each text with its topic label\n        'Warranty covers manufacturing defects for 12 months.']\ntopics = ['refunds', 'refunds', 'shipping', 'warranty']\n# Upsert PointStructs pairing embedding vectors with topic/text payloads\nqc.upsert('support_kb', points=[\n    models.PointStruct(id=i, vector=model.encode([d])[0].tolist(),\n                       payload={'topic': t, 'text': d})\n    # Close point list and run unfiltered semantic search for top-3 hits\n    for i, (d, t) in enumerate(zip(docs, topics))])\n\nres = qc.query_points('support_kb', query=model.encode(['How long until my money comes back?'])[0].tolist(),\n                      # Limit to top 3 results with payloads and print similarity scores\n                      limit=3, with_payload=True)\nprint('query: How long until my money comes back?')\nfor p in res.points:\n    # Format similarity score, topic, and text preview for each hit\n    print(f'  score={p.score:.3f}  [{p.payload[\"topic\"]}]  {p.payload[\"text\"][:48]}')\n\n# Run payload-filtered query restricting candidates to topic='shipping'\nres2 = qc.query_points('support_kb', query=model.encode(['refund timeline'])[0].tolist(),\n                       limit=2, with_payload=True,\n                       query_filter=Filter(must=[FieldCondition(key='topic', match=MatchValue(value='shipping'))]))\n# Print filtered search results matching the shipping payload condition\nprint('filtered to shipping:', [p.payload['text'][:40] for p in res2.points])",
          "lang": "python",
          "label": "qdrant: collection, upsert, search, filter",
          "out": "query: How long until my money comes back?\n  score=0.628  [refunds]  Refunds are processed within 5-7 business days.\n  score=0.210  [warranty]  Warranty covers manufacturing defects for 12 mon\n  score=0.158  [refunds]  Digital goods are non-refundable once downloaded\nfiltered to shipping: ['Free shipping applies to orders above 99']"
        },
        {
          "p": "Same corpus as the Chroma topic, same query — note the conventions shift: Qdrant reports <b>similarity scores</b> (higher = better, 0.628 for the same match Chroma showed as distance 0.372 — same math, opposite sign convention). The API shape is the story: collections with typed vector params, points with <b>payload</b> (its metadata), filters as a proper query-DSL (<code>Filter/must/FieldCondition</code>) that compiles to index-aware filtered search — Qdrant's filterable-HNSW plans around selective filters instead of degrading to brute force. Swap ':memory:' for a URL (<code>QdrantClient('https://…')</code>) and the identical code runs against a server or Qdrant Cloud — local mode is the real engine, not a simulator, which is why it makes such a good teaching (and CI) tool."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Qdrant's differentiators"
        },
        {
          "p": "Three features explain its popularity in production stacks. <b>Filterable HNSW</b>: filters check payload conditions during graph traversal with a fallback to exact scanning when a filter is too selective — filtered recall you can actually trust (the thing topic 3 flagged as the hidden hard part). <b>Quantisation as a first-class option</b>: scalar int8 / binary quantisation with on-disk storage and rescoring — cut RAM several-fold with measured recall trade-offs, no PQ research required. <b>Hybrid search</b>: named vectors per point (one dense, one sparse/BM25-style) with server-side fusion — dense+sparse in one query instead of two client calls glued by hand. Add Rust-level performance and you have the default self-host answer for most teams between 'embedded toy' and 'billion-scale platform'."
        },
        {
          "h": "Pinecone: serverless architecture on paper"
        },
        {
          "code": "# Build example Pinecone-style vector record with ID, values, and metadata\n# The exact record shape Pinecone (and most managed stores) accept — built and printed locally.\nimport json\n\nvector_record = {\n    # Include record ID, dense float vector values, and filterable metadata\n    'id': 'd0',\n    'values': [0.021, -0.114, 0.043, 0.008],     # ...full 384-dim embedding\n    'metadata': {'topic': 'refunds', 'updated': '2026-11-01', 'org': 'acme'},\n# Close vector record and preview serialized upsert JSON\n}\nprint(json.dumps(vector_record, indent=2)[:230])\nprint('...')\n# The query shape: vector + optional metadata filter + top_k\n# Build matching query payload with namespace, topK, and metadata filter\nquery_shape = {\n    'namespace': 'acme-prod',\n    'topK': 5,\n    # Include query vector, $eq metadata filter, and metadata return flag\n    'vector': [0.021, -0.114, 0.043, 0.008],\n    'filter': {'topic': {'$eq': 'refunds'}},\n    'includeMetadata': True,\n}\n# Preview serialized query JSON structure\nprint(json.dumps(query_shape, indent=2)[:220])",
          "lang": "python",
          "label": "managed-store record and query shapes (no network needed)",
          "out": "{\n  \"id\": \"d0\",\n  \"values\": [\n    0.021,\n    -0.114,\n    0.043,\n    0.008\n  ],\n  \"metadata\": {\n    \"topic\": \"refunds\",\n    \"updated\": \"2026-11-01\",\n    \"org\": \"acme\"\n  }\n}\n...\n{\n  \"namespace\": \"acme-prod\",\n  \"topK\": 5,\n  \"vector\": [\n    0.021,\n    -0.114,\n    0.043,\n    0.008\n  ],\n  \"filter\": {\n    \"topic\": {\n      \"$eq\": \"refunds\"\n    }\n  },\n  \"includeMetadata\": true\n}"
        },
        {
          "p": "We build the exact request shapes locally (no key, no network — and the code above is what you would feed either SDK). Pinecone's model: <b>serverless indexes</b> organised into <b>namespaces</b> (logical partitions — typically one per tenant), records = id + values + metadata, queries filtered server-side, billed per read/write/storage unit. What you gain: no capacity planning, no version upgrades, replication and multi-AZ by default, cold-start-to-query in minutes. What you accept: per-unit pricing that grows with QPS×dimension, egress if you move data, and a filter DSL that is real but less expressive than Qdrant's (and filtered ANN recall characteristics are the vendor's, not yours, to tune). The architectural insight to keep: <b>namespaces = your multi-tenancy boundary</b> — designing them wrong (one giant namespace + client-side filtering) is the classic Pinecone cost-and-latency mistake."
        },
        {
          "table": {
            "head": [
              "dimension",
              "Qdrant",
              "Pinecone"
            ],
            "rows": [
              [
                "deployment",
                "self-host (Docker/k8s) or cloud",
                "fully managed serverless only"
              ],
              [
                "billing",
                "infra you run (or cloud tiers)",
                "per read/write/storage units"
              ],
              [
                "filters",
                "rich DSL, filter-aware ANN planning",
                "server-side filters, less expressive"
              ],
              [
                "quantisation",
                "scalar/binary built-in, self-tunable",
                "handled by vendor"
              ],
              [
                "hybrid search",
                "named dense+sparse vectors, server-side fusion",
                "sparse supported on serverless"
              ],
              [
                "tenancy",
                "collections/payload design (yours)",
                "namespaces (first-class)"
              ],
              [
                "lock-in",
                "low (open source, portable)",
                "higher (API shape, egress)"
              ],
              [
                "best fit",
                "ops-capable teams, cost-sensitive scale",
                "fast start, zero ops, spiky traffic"
              ]
            ],
            "cap": "Both are excellent; the choice is an ops-and-economics decision, not a quality one."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The decision, stated like an engineer"
        },
        {
          "p": "Pick by three questions. <b>Who runs the database?</b> Nobody → managed. A platform team exists → self-host (Qdrant or pgvector). <b>What does the filter workload look like?</b> Heavy, tenant-scoped, selective filters → Qdrant's filterable ANN (or Postgres/pgvector if relational). Spiky, moderate → managed serverless. <b>What is the cost curve?</b> Steady high QPS × big dims → self-host usually wins at scale (fixed infra vs per-read billing); spiky/low-volume → serverless wins (you pay almost nothing at idle). One more pattern the cloud-native teams use: <b>abstraction layer</b> — a thin internal VectorStore interface over whichever engine, because migrations DO happen (pricing changes, compliance moves workloads on-prem). The interfaces you met this chapter (collections, upsert, filtered query, top-k) are that abstraction — keep your retrieval code honest to it and the swap is a weekend, not a quarter."
        },
        {
          "kgrid": [
            {
              "i": "🦀",
              "t": "Qdrant = self-host default",
              "d": "Rust speed, real filter-aware ANN, built-in quantisation, hybrid vectors. Local mode is the full engine for dev/CI."
            },
            {
              "i": "☁️",
              "t": "Pinecone = zero-ops default",
              "d": "Serverless, namespaces for tenancy, minutes to first query. You trade tuning freedom for never touching infra."
            },
            {
              "i": "🧱",
              "t": "Namespaces are tenancy",
              "d": "One namespace per tenant beats client-side filters on cost, latency and isolation. Design it on day one."
            },
            {
              "i": "🔌",
              "t": "Code to an interface",
              "d": "collections + upsert + filtered top-k — keep retrieval behind a thin layer so the engine stays a decision, not a marriage."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does Qdrant's local mode make a better CI test double than mocks?",
              "a": "It is the actual Rust engine compiled into your process — same filter semantics, same scoring conventions, same edge behaviours (empty results, selective filters) as production. Mocks encode your ASSUMPTIONS about those behaviours; local mode encodes the vendor's reality. Tests that pass against ':memory:' survive the switch to a server URL, which is exactly the property you want from a dev/prod parity story — the same trick Chroma and SQLite play."
            },
            {
              "q": "A teammate proposes one giant Pinecone namespace with org_id as metadata for 5,000 tenants. Cost and latency implications?",
              "a": "Every tenant's queries scan/route against shared infrastructure — you pay per-read units that scale with index size, filter selectivity determines latency, and noisy-neighbor effects (one huge tenant's traffic) affect everyone. Per-tenant namespaces isolate storage and traffic (bills track usage per namespace, caches stay warm per tenant), and deleting a tenant is a namespace drop instead of a massive filtered delete. The one-namespace design is simpler until it is 10× the cost — design tenancy as partitions from day one."
            },
            {
              "q": "When would you choose pgvector over BOTH Qdrant and Pinecone?",
              "a": "When the vector workload is inseparable from relational data: user/tenant scoping with row-level security, joins between chunks and authoritative documents, transactional consistency (a doc edit and its re-embed commit together), one ops story and one backup. At moderate scale (≤ a few million vectors) pgvector's HNSW is entirely adequate, and \"one database\" often beats \"two systems\" on total operational cost — even if the raw ANN is slower. The dedicated DBs win when scale, filter complexity, or hybrid search outgrow Postgres's comfort zone."
            },
            {
              "q": "What does \"filter-aware ANN\" actually change versus post-filtering in application code?",
              "a": "Post-filtering retrieves top-k UNfiltered then drops mismatches: selective filters can leave you with 2 results for top_k=10 (or zero) — recall collapse under filter selectivity. Filter-aware ANN integrates the predicate into traversal: the graph walk (or a planned fallback to exact scan on the filtered subset) guarantees k results when k exist, with measured recall. It also changes cost: Qdrant plans per query based on filter selectivity. The lesson generalises: filtering is not a feature flag, it is a retrieval-quality problem — benchmark YOUR selectivity distribution."
            },
            {
              "q": "Your CFO demands the vector DB bill halve. Give the Qdrant and Pinecone versions of that answer.",
              "a": "Qdrant (self-host): enable scalar/binary quantisation with rescoring (RAM and node count down several-fold), right-size replicas against measured QPS, tier cold collections to disk-backed storage with on-demand loading. Pinecone: move rarely-queried tenants to smaller-dimension embeddings (Matryoshka truncation halves storage and read units), batch writes, delete stale namespaces, and check whether sparse traffic justifies serverless over pod-based sizing. Both paths start from the same measurement: per-collection QPS, storage, and filter selectivity — optimise what the numbers say, not what the dashboard implies."
            }
          ]
        },
        {
          "hw": [
            "Port the Chroma topic's knowledge base to Qdrant local mode: same docs, same three queries. Report the score differences (Chroma distance vs Qdrant similarity) and confirm the ranking matches.",
            "Design the namespace/collection scheme for a 3-tier product (free/pro/enterprise, 200 tenants): write the tenancy rules, the filter predicates per tier, and the migration plan if a tenant upgrades tiers.",
            "Benchmark the same 200 queries against Qdrant local mode with and without a payload filter at 5k docs. Report p50/p95 latency and result counts — do selective filters ever under-return?"
          ]
        }
      ],
      "check": [
        "A tenant filter must apply to every search. Who should supply the authorized tenant scope?",
        "Trusted application context",
        "The model’s free-text guess",
        "Derive scope from authenticated identity and enforce it in the retrieval layer. Test that disallowed rows never appear.",
        0
      ],
      "quiz": [
        "Pinecone & Qdrant",
        [
          "Pinecone and Qdrant provide vector search with filtering and different operating and hosting choices.",
          "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes.",
          "FAISS is a library of vector indexes and search algorithms that applications can embed."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 36,
        "guide": {
          "6": "Evaluate the arguments to SentenceTransformer and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to QdrantClient and call it before binding qc. Check the returned type. A function that mutates in place may return None.",
          "10": "Call qc.create_collection and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Evaluate ['Refunds are processed within 5-7 business days.', 'Digital go… before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate ['refunds', 'refunds', 'shipping', 'warranty'] before assigning topics. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Call qc.upsert and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Evaluate the arguments to qc.query_points and call it before binding res. Check the returned type. A function that mutates in place may return None.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Bind p to each item of res.points. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "36": "Evaluate the arguments to qc.query_points and call it before binding res2. Check the returned type. A function that mutates in place may return None.",
          "40": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "pgvector — SQL Option",
      "definition": "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes.",
      "mins": 14,
      "tags": [
        "pgvector",
        "postgres",
        "SQL",
        "HNSW in postgres",
        "relational + vector"
      ],
      "blocks": [
        {
          "p": "Sometimes the right vector database is the one you already run: <b>pgvector</b> turns Postgres into a vector store — a <code>vector</code> column type, distance operators, HNSW/IVFFlat indexes, and (the real reason teams choose it) plain SQL joins between vectors and your relational truth. This topic teaches the SQL surface, runs the identical query logic in Python so you see the semantics without needing a server, and closes the 'when Postgres wins' debate."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The SQL surface"
        },
        {
          "code": "-- 1. enable and define (run once)\n-- CREATE EXTENSION IF NOT EXISTS vector;\n-- CREATE TABLE kb_chunks (\n--   id        bigserial PRIMARY KEY,\n--   doc_id    text NOT NULL,\n--   topic     text NOT NULL,\n--   content   text NOT NULL,\n--   embedding vector(384) NOT NULL,          -- typed dimension!\n--   updated_at timestamptz DEFAULT now()\n-- );\n-- CREATE INDEX ON kb_chunks USING hnsw (embedding vector_cosine_ops);\n\n-- 2. the semantic query — one operator away from brute SQL\n-- Select chunk fields and compute cosine distance via <=> operator\nSELECT id, doc_id, topic,\n       left(content, 52) AS content,\n       round((embedding <=> :query)::numeric, 3) AS dist\n-- Filter by topic first and return top-3 nearest embeddings via HNSW\nFROM   kb_chunks\nWHERE  topic = 'refunds'\nORDER  BY embedding <=> :query\n-- Cap result set to top 3 nearest chunks\nLIMIT  3;",
          "lang": "sql",
          "label": "pgvector: the whole API in one query",
          "noexec": true,
          "out": " id | doc_id |  topic  |                       content                        | dist\n----+--------+---------+------------------------------------------------------+-------\n  1 | d0     | refunds | Refunds are processed within 5-7 business days.      | 0.372\n  6 | d5     | refunds | Items must be unused to qualify for a full refund.   | 0.748\n  2 | d1     | refunds | Digital goods are non-refundable once downloaded.    | 0.842\n(3 rows)"
        },
        {
          "p": "That is the entire learning curve for a SQL-native team: a typed <code>vector(384)</code> column, the <code>&lt;=&gt;</code> operator (cosine distance; <code>&lt;-&gt;</code> is L2, <code>&lt;#&gt;</code> is negative inner product), an HNSW index built with <code>vector_cosine_ops</code> to match your operator, and everything else is the Postgres you already know — WHERE clauses, JOINs, transactions, RLS for tenant isolation. The WHERE + ORDER BY + LIMIT above is simultaneously a filtered vector search AND an ordinary SQL query, which is the entire pitch: <b>filters and vectors compose in one engine, one transaction, one backup</b>. Note the typed dimension (vector(384)) — Postgres will reject wrong-dimension vectors at insert time, a schema-level guarantee no document store gives you."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The same query, executed for real in Python"
        },
        {
          "p": "No Postgres server in this sandbox — so we execute the IDENTICAL semantics (cosine distance, WHERE, ORDER, LIMIT) against the real MiniLM embeddings, and the numbers below are what the SQL query would return:"
        },
        {
          "code": "# Load MiniLM to emulate pgvector filtering and cosine ordering in Python\nimport numpy as np\nfrom sentence_transformers import SentenceTransformer\n\n# Load embedding model and define sample rows (id, topic, content)\nmodel = SentenceTransformer('all-MiniLM-L6-v2')\ndocs = [\n    ('d0', 'refunds',  'Refunds are processed within 5-7 business days.'),\n    # Populate refund, general, shipping, and warranty table rows\n    ('d1', 'refunds',  'Digital goods are non-refundable once downloaded.'),\n    ('d2', 'general',  'The office is closed on national holidays.'),\n    ('d3', 'shipping', 'Free shipping applies to orders above 999 rupees.'),\n    # Finish mock table rows before encoding document text column\n    ('d4', 'warranty', 'Warranty covers manufacturing defects for 12 months.'),\n    ('d5', 'refunds',  'Items must be unused to qualify for a full refund.'),\n]\n# Encode documents and query into normalized vectors\nemb = model.encode([d[2] for d in docs], normalize_embeddings=True)\nq = model.encode(['How long until my money comes back?'], normalize_embeddings=True)[0]\n\n# Compute cosine distance (1 - dot) matching pgvector <=> operator\ndist = 1 - emb @ q                        # cosine distance, <=> semantics\nrows = [(did, topic, d, float(dd)) for (did, topic, d), dd in zip(docs, dist)]\n\n# the SQL: WHERE topic='refunds' ORDER BY embedding <=> q LIMIT 3\n# Filter to topic='refunds' and sort ascending by cosine distance\nrefunds = sorted([r for r in rows if r[1] == 'refunds'], key=lambda r: r[3])[:3]\nprint(\"SELECT ... WHERE topic='refunds' ORDER BY embedding <=> :q LIMIT 3\")\nfor did, topic, content, dd in refunds:\n    # Print top-3 filtered refund rows with cosine distances\n    print(f'  {did}  dist={dd:.3f}  {content[:52]}')\n\n# and the unfiltered top-3, for comparison\n# Compare filtered results against unfiltered top-3 semantic hits\nprint('unfiltered top-3:')\nfor did, topic, content, dd in sorted(rows, key=lambda r: r[3])[:3]:\n    print(f'  {did}  [{topic}]  dist={dd:.3f}  {content[:44]}')",
          "lang": "python",
          "label": "identical semantics, executed locally",
          "out": "SELECT ... WHERE topic='refunds' ORDER BY embedding <=> :q LIMIT 3\n  d0  dist=0.372  Refunds are processed within 5-7 business days.\n  d5  dist=0.748  Items must be unused to qualify for a full refund.\n  d1  dist=0.842  Digital goods are non-refundable once downloaded.\nunfiltered top-3:\n  d0  [refunds]  dist=0.372  Refunds are processed within 5-7 business da\n  d5  [refunds]  dist=0.748  Items must be unused to qualify for a full r\n  d4  [warranty]  dist=0.790  Warranty covers manufacturing defects for 12"
        },
        {
          "p": "The mirror reproduces exactly what psql would print — including a subtlety worth noticing: the filtered and unfiltered results coincide here because the refunds docs happen to dominate, but with a different filter they would NOT — and in Postgres the filtered query is still a single indexed operation, whereas in application-code post-filtering (fetch k, drop mismatches) it becomes two operations and a recall risk (topic 3's filtering trap, solved here by the query planner). This mirror-first way of learning also gives you a permanent test oracle: when your pgvector deployment behaves oddly, this 20-line Python semantic model is your ground truth for what the operator SHOULD return."
        },
        {
          "h": "Indexing inside Postgres — the knobs that exist"
        },
        {
          "table": {
            "head": [
              "option",
              "what",
              "knobs"
            ],
            "rows": [
              [
                "HNSW (recommended default)",
                "graph index like topic 3",
                "m, ef_construction at build; hnsw.ef_search per session"
              ],
              [
                "IVFFlat",
                "cluster-prune index",
                "lists ≈ rows/1000 (min 10); probes per session; needs ANALYZE"
              ],
              [
                "exact scan (no index)",
                "fine under ~10-50k rows",
                "nothing — planner decides when an index pays"
              ],
              [
                "halfvec / sparsevec types",
                "fp16 vectors (2 bytes/dim) & sparse for hybrid BM25 lanes",
                "matryoshka-friendly; halves storage"
              ]
            ],
            "cap": "pgvector 0.7+ era: HNSW + halfvec + sparsevec make it a serious engine, not a checkbox extension."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "When Postgres wins — and when it really does not"
        },
        {
          "p": "Postgres wins when <b>the vectors are subordinate to relational truth</b>: chunks belonging to documents with ACLs and versions, retrieval scoped by tenant with row-level security, results joined against user data, writes that must be transactional with the source documents (edit a doc → its chunks re-embed → one commit). One engine means one backup, one auth story, one failover runbook — an operational saving that routinely beats a 20% ANN-speed advantage. It stops winning when scale or workload shape outgrows it: hundreds of millions of vectors or high QPS beyond one beefy box (Postgres is a shared-everything engine; vector scan pressure taxes OLTP traffic), exotic hybrid pipelines (dense + sparse fusion server-side is nicer in Qdrant), or multi-region read scale-out. The honest decision path: if you already run Postgres and your corpus is ≤ ~10M chunks, START with pgvector and add a dedicated engine only when a measured bottleneck — not a benchmark chart — says so."
        },
        {
          "kgrid": [
            {
              "i": "🐘",
              "t": "One engine, one truth",
              "d": "Vectors join tables, inherit ACLs, commit transactionally. The operational simplification is the feature."
            },
            {
              "i": "⚔️",
              "t": "Learn one operator",
              "d": "<=> cosine, <-> L2, <#> inner product — plus an index named after the operator. That is the whole API."
            },
            {
              "i": "🔐",
              "t": "RLS is tenancy done right",
              "d": "Row-level security filters at the engine, not in app code — the tenant boundary your security team already trusts."
            },
            {
              "i": "🚦",
              "t": "Grow out, do not start fancy",
              "d": "≤ ~10M chunks: pgvector first. Add Qdrant/Milvus when a measured bottleneck demands it."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "The hnsw.ef_search session knob",
            "text": "PG's HNSW uses a per-session GUC: SET hnsw.ef_search = 100 (default 40). Unlike FAISS you do not sweep it in application code — set sane session defaults, and if one endpoint needs more recall, set it for that transaction. Remember pgvector's filtered queries also degrade gracefully: with a selective WHERE, the planner may fall back to index scans that walk more of the graph — measure recall under your real filters (the same discipline as every engine in this chapter)."
          }
        },
        {
          "iq": [
            {
              "q": "What does the typed vector(384) column buy over an untyped blob of floats?",
              "a": "Schema-level correctness: wrong-dimension inserts fail immediately (a model swap producing 768-dim vectors cannot silently corrupt the index), the planner knows the geometry for index selection, and tooling (ORMs, pgvector client libs) can validate. It also documents the contract — this table is FOR 384-dim embeddings from model X — and pairs with the metadata rule from topic 1: model identity lives beside the vectors, and a model change is a migration (new typed column, backfill, swap), not an in-place overwrite."
            },
            {
              "q": "Why is transactional consistency between documents and their chunks a genuine advantage?",
              "a": "In two-system setups (Postgres + separate vector DB), the classic corruption is drift: a document edited in the DB whose re-embed to the vector store failed or lagged — retrieval then serves deleted/old content confidently. In Postgres, doc update + chunk re-embed + delete of stale chunks happen in ONE transaction (or one outbox-driven job with the DB as source of truth): no half-updated state is ever visible, backups are consistent by definition, and you get recovery semantics for free. At small scale this beats every ANN benchmark point."
            },
            {
              "q": "How do you handle tenant isolation in pgvector compared to namespace-based stores?",
              "a": "Row-level security: an RLS policy ON kb_chunks USING (org_id = current_setting('app.org')) means every query — including vector searches — is automatically scoped by the session's tenant, enforced by the engine even if application code forgets. In Pinecone/Qdrant, isolation is namespaces or payload filters — correct when used, but the guarantee lives in YOUR query-building code. For compliance-heavy products, \"the database refuses to return another tenant's rows\" is a materially stronger story than \"our service layer always adds the filter\"."
            },
            {
              "q": "Your pgvector queries got slower after the corpus grew 10×. The index exists. What do you check, in order?",
              "a": "1) Is the planner USING the index? EXPLAIN ANALYZE — a common cause is an ORDER BY expression the index does not match (wrong operator class) or a volatile WHERE that forces a scan. 2) hnsw.ef_search still at default 40 while data grew — raise and re-measure. 3) Maintenance: autovacuum/bloat on the hot table, ANALYZE staleness for IVFFlat lists. 4) Memory: is the index still fully cached in shared buffers, or did it spill to disk? 5) Only then consider hardware or a dedicated engine — most \"pgvector is slow\" reports end at step 1 or 2."
            },
            {
              "q": "When does the \"one engine\" argument flip against Postgres?",
              "a": "When vector traffic starts taxing the OLTP mission: high-QPS vector scans consume shared buffers and CPU that transactions need; a vector-heavy batch job can degrade checkout flows. Also when scale demands horizontal read-out or specialized hybrid features (server-side sparse-dense fusion, billion-scale PQ tiers) that Postgres does not offer, or when ops/DBA capacity is scarce and a managed vector service shifts that burden. The flip is measurable: if you are sizing Postgres UP mainly for vectors, or sharding to isolate them, you have effectively built a worse dedicated engine — move vectors out deliberately, with the migration checklist (re-embed nothing, re-test filters and recall, dual-write window)."
            }
          ]
        },
        {
          "hw": [
            "Install pgvector locally (docker: pgvector/pgvector image) OR run the Python mirror from this topic against YOUR corpus. Either way: write the filtered top-3 query for your schema and report distances.",
            "Design the schema for YOUR RAG source-of-truth: documents + kb_chunks with typed vector column, content_hash, org_id with RLS. Write the three SQL statements of the incremental ingestion flow.",
            "Compare: load your 1k-chunk corpus into pgvector (docker) and Chroma. Time 100 queries each on the same machine. Report p50/p95 and write the 5-line recommendation for YOUR project."
          ]
        }
      ],
      "check": [
        "A vector query uses metadata filters and approximate search. What should a recall test preserve?",
        "The same eligible subset in the exact baseline",
        "All rows regardless of filters",
        "Eligibility changes which neighbours count. Compare like-for-like and inspect queries returning fewer than k results.",
        0
      ],
      "quiz": [
        "pgvector — SQL Option",
        [
          "pgvector extends PostgreSQL with vector types, distance operations and optional approximate indexes.",
          "FAISS is a library of vector indexes and search algorithms that applications can embed.",
          "Embeddings place items in a learned coordinate space where proximity can capture useful relationships."
        ],
        0
      ],
      "workshop": {
        "block": 8,
        "line": 21,
        "guide": {
          "5": "Evaluate the arguments to SentenceTransformer and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate [('d0', 'refunds', 'Refunds are processed within 5-7 business d… before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Evaluate the arguments to model.encode and call it before binding emb. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate model.encode(['How long until my money comes back?'], normalize… before assigning q. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Compute 1 and emb @ q before applying Sub. Track units or tensor dimensions, then write the result beside dist.",
          "22": "Build rows by iterating over zip(docs, dist). Follow one retained item through each filter and into the output.",
          "26": "Evaluate sorted([r for r in rows if r[1] == 'refunds'], key=lambda r: r[… before assigning refunds. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Bind (did, topic, content, dd) to each item of refunds. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "35": "Bind (did, topic, content, dd) to each item of sorted(rows, key=lambda r: r[3])[:3]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Fuse keyword and vector rankings",
      "definition": "Rank fusion combines ordered lists by position, avoiding direct addition of incomparable raw scores.",
      "blocks": [
        {
          "p": "A support query contains an exact product code and a paraphrased symptom. Keyword retrieval finds the code while semantic search finds the symptom. Combine their ranked lists without assuming that BM25 and cosine scores use the same scale."
        },
        {
          "flow": [
            [
              "Lexical",
              "A, B, C"
            ],
            [
              "Semantic",
              "D, B, A"
            ],
            [
              "Fuse",
              "Add 1 / (k + rank)"
            ],
            [
              "Order",
              "A narrowly beats B"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "With k = 10, A earns 1/11 + 1/13 ≈ 0.16783 and B earns 2/12 ≈ 0.16667. D appears first in only one list and earns 1/11. Ranks start at one. A missing document contributes zero from that list."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "vectordb"
        },
        {
          "code": "# Implement Reciprocal Rank Fusion (RRF) across multiple ranked ID lists\nfrom collections import defaultdict\ndef fuse(lists,k=10):\n    score = defaultdict(float)\n    # Deduplicate each ranked list while preserving order and add 1/(k+rank)\n    for items in lists:\n        for rank,item in enumerate(dict.fromkeys(items),1):\n            score[item] += 1/(k+rank)\n    # Sort fused results by descending RRF score with lexicographic tie-break\n    return sorted(score.items(),key=lambda x:(-x[1],x[0]))\n# Verify rank fusion outputs and print rounded RRF scores per item\nresult = fuse([\"ABC\",\"DBA\"])\nassert result[0][0]==\"A\" and fuse([\"ABC\",\"DB\"])[0][0]==\"B\"\nfor doc, value in result:\n    # Print each fused item with its combined RRF score\n    print(doc,round(value,5))",
          "lang": "python",
          "label": "lab_vectordb.py",
          "out": "A 0.16783\nB 0.16667\nD 0.09091\nC 0.07692"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The constant k controls how strongly early positions dominate. Large values reduce differences between adjacent ranks and make appearance in several lists more influential. Deduplicate IDs within each list and apply the same eligibility constraints to every retrieval path. Measure recall and precision on a judged set."
        },
        {
          "task": "Remove A from the semantic list. Which item wins and why?",
          "solution": "B retains both second-place contributions. A now earns only 1/11, the same as D. A deterministic secondary ID sort resolves that lower tie."
        },
        {
          "bridge": "recsys:6",
          "name": "Ranking & Metrics",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "hybrid retrieval",
        "reciprocal rank fusion",
        "RRF"
      ],
      "check": [
        "Why avoid adding a raw lexical score of 18 to a cosine score of 0.7 without calibration?",
        "Their scales differ",
        "Ranks are always perfectly calibrated",
        "One signal can dominate purely because of its units. Rank fusion trades away score magnitude to avoid this mismatch.",
        0
      ],
      "quiz": [
        "Fuse keyword and vector rankings",
        [
          "Rank fusion combines ordered lists by position, avoiding direct addition of incomparable raw scores.",
          "An embedding model defines the vector space. Both sides of a search must use compatible representations.",
          "Chroma organizes documents, identifiers, vectors and metadata into searchable collections."
        ],
        0
      ],
      "transfer": [
        "A flat index stores 1,024 vectors of width 768 in float32. How many MiB for the raw vectors alone?",
        "4 bytes per value, 2²⁰ bytes per MiB.",
        3.0,
        "1024 × 768 × 4 / 1048576 = 3. Budget separately for graph links, metadata, replicas and index construction."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "11": "Evaluate the arguments to fuse and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "12": "The invariant is result[0][0] == 'A' and fuse(['ABC', 'DB'])[0][0] == 'B'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "Bind (doc, value) to each item of result. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Evaluate the arguments to defaultdict and call it before binding score. Check the returned type. A function that mutates in place may return None.",
          "5": "Bind items to each item of lists. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Return sorted(score.items(), key=lambda x: (-x[1], x[0])) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Bind (rank, item) to each item of enumerate(dict.fromkeys(items), 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Update score[item] using 1 / (k + rank). Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
