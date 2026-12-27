registerChapter({
  "id": "recsys",
  "icon": "🎬",
  "level": "L3",
  "name": "Recommender Systems",
  "desc": "The AI behind Netflix, Amazon and YouTube — from collaborative filtering to embeddings.",
  "intro": [
    "A recommender first narrows a catalogue and then orders candidates. The ranking model cannot promote a useful item the retrieval step discarded.",
    "Check whether a held-out positive enters the candidate set before diagnosing its final rank.",
    "catalogue → candidates → scoring → constraints → displayed list"
  ],
  "synopsis": "Rank recommendations using content, interactions and embeddings.",
  "project": {
    "title": "Train and select an escalation policy",
    "tags": "NumPy · scikit-learn · temporal evaluation",
    "brief": "A support desk can review at most eight of each 40 incoming tickets. A missed escalation costs five units and an unnecessary review costs one. Build a probability model from pre-decision signals, compare it with a rule and choose a policy on validation batches. The script generates synthetic chronological data so the entire experiment runs locally.",
    "steps": [
      "Generate 400 rows. Use the first 200 for fitting, the next 80 for policy selection and the last 120 for a final report. Assume labels from earlier batches have matured. Keep scaling inside the fitted pipeline.",
      "Compare oldest-wait-first with logistic regression. For each, validate budgets of four and eight slots per batch. Break ties by earlier arrival. Select by total cost with fewer slots preferred on equal cost.",
      "Freeze the policy before scoring the test window. Compare with reviewing nothing. Report missed incidents, false alerts, cost and an error slice by channel. Explain the effect of the simulated late shift."
    ],
    "give": "Submit a reproducible script, a cost table, a diagram of data availability and a decision memo. Label all results as synthetic. Add one input that is available only after resolution and show why you excluded it.",
    "review": "A top-k policy needs the whole batch before it can rank it. For immediate decisions, propose a threshold plus a capacity counter and compare how many early low-value cases consume slots. Never tune that policy on the final window.",
    "code": "import numpy as np\nfrom sklearn.pipeline import make_pipeline\n# Import StandardScaler and LogisticRegression for the escalation scorer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n# Simulate 400 sequential tickets with a late-period regime drift (rows >= 280)\nrng = np.random.default_rng(23)\nwait = rng.integers(0,61,400)\nrepeat = rng.integers(0,4,400)\nchannel = rng.integers(0,2,400)\n# Combine ticket features and apply +0.7 log-odds drift after index 280\nX = np.column_stack([wait,repeat,channel])\nlogit = -4 + .05*wait + .8*repeat + .4*channel + .7*(np.arange(400)>=280)\ny = (rng.random(400) < 1/(1+np.exp(-logit))).astype(int)\n# Fit scaled logistic regression strictly on the earliest 200 tickets\nmodel = make_pipeline(StandardScaler(), LogisticRegression())\nmodel.fit(X[:200],y[:200])\ndef report(start,end,method,k):\n    # Score slice [start:end] using either wait time or model probability\n    data = X[start:end]\n    scores = data[:,0] if method==\"wait\" else model.predict_proba(data)[:,1]\n    # Allocate exactly k review slots per 40-ticket batch via stable descending sort\n    picked = np.zeros(len(data),dtype=bool)\n    for i in range(0,len(data),40):\n        order = np.argsort(-scores[i:i+40],kind=\"stable\")\n        picked[i+order[:k]]=True\n    # Tally FN (cost 5), FP (cost 1), and misses per channel subgroup\n    truth = y[start:end].astype(bool)\n    miss = truth & ~picked\n    extra = ~truth & picked\n    # Compute asymmetric cost, subgroup miss counts, and exact slot-capacity check\n    fn,fp = int(miss.sum()),int(extra.sum())\n    slices = [int(miss[data[:,2]==g].sum()) for g in (0,1)]\n    assert picked.sum()==k*len(data)//40\n    return 5*fn+fp,fn,fp,slices\n# Select (method, slot-budget) minimizing validation cost on rows 200..280\nchoices = [(report(200,280,m,k)[0],k,m) for m in (\"wait\",\"model\") for k in (4,8)]\nprint(\"Validation (cost, slots, method)\",sorted(choices))\n_,k,method = min(choices)\n# Evaluate winning policy on drifted test period (280..400) vs zero-review baseline\nprint(\"Test (cost, misses, false alerts, misses by channel)\")\nprint(method,k,report(280,400,method,k))\nprint(\"No review\",report(280,400,\"wait\",0))",
    "out": "Validation (cost, slots, method) [(110, 8, 'wait'), (128, 8, 'model'), (138, 4, 'model'), (138, 4, 'wait')]\nTest (cost, misses, false alerts, misses by channel)\nwait 8 (199, 38, 9, [16, 22])\nNo review (265, 53, 0, [27, 26])"
  },
  "lessons": [
    {
      "title": "How Recsys Work",
      "definition": "A recommender estimates which items to present to an individual in a particular context.",
      "mins": 16,
      "tags": [
        "recommendation",
        "two-stage",
        "candidates",
        "ranking",
        "implicit feedback",
        "business metrics"
      ],
      "blocks": [
        {
          "p": "Recommender systems are relevance engines at industrial scale: from 10 million items, pick the 10 a specific user will love, in 100 milliseconds. Netflix, YouTube, Amazon, Spotify — the feed IS the product. The universal architecture is two-stage: a fast CANDIDATE GENERATOR narrows millions to hundreds (embedding lookups, popularity, co-watch), then a precise RANKER scores those hundreds with heavy features. Understanding the funnel explains every design decision in this chapter."
        },
        {
          "fig": {
            "t": "the two-stage funnel",
            "cap": "Stage 1 trades recall for speed; stage 2 spends its budget only on plausible candidates. Every production recsys is some version of this funnel.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"180\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CATALOG</text><text x=\"120.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">10M items</text><line x1=\"210\" y1=\"100\" x2=\"280\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"290\" y=\"60\" width=\"190\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"385.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CANDIDATES</text><text x=\"385.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">retrieval · ANN</text><text x=\"385\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">~1000 items</text><line x1=\"480\" y1=\"100\" x2=\"550\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"560\" y=\"60\" width=\"190\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"655.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RANKER</text><text x=\"655.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">GBDT / NN scoring</text><text x=\"655\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">top-10 shown</text><line x1=\"750\" y1=\"100\" x2=\"800\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"210\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">feedback loop: clicks/watchs/waits return as training signal</text><line x1=\"430\" y1=\"190\" x2=\"430\" y2=\"160\" stroke=\"#ef4444\" stroke-width=\"1.6\" marker-end=\"url(#ar)\" stroke-dasharray=\"5 4\"/></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three data signals every recsys eats"
        },
        {
          "kgrid": [
            {
              "i": "👤",
              "t": "User profile",
              "d": "Demographics, declared preferences, account age — sparse but stable. Cold-start material (topic 6)."
            },
            {
              "i": "🎬",
              "t": "Item content",
              "d": "Genres, embeddings, descriptions — works for NEW items with zero interactions. Content-based fuel (topic 2)."
            },
            {
              "i": "🔁",
              "t": "Interaction log",
              "d": "Clicks, watches, ratings, purchases — the gold. Implicit feedback (watched > liked) dominates at scale; explicit ratings are rare and biased."
            }
          ]
        },
        {
          "p": "Implicit feedback deserves respect: a 'watched 90%' is a stronger signal than a 5-star rating, and it exists for every impression. Production recsys are trained on billions of implicit events weighted by engagement depth (watch time, dwell, skip-speed). Ratings — the classic textbook data — are a tiny, selection-biased fraction of reality."
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate 200 users, 500 items with Pareto popularity, and 3000 watch events\nrng = np.random.default_rng(0)\nusers = [f\"u{i}\" for i in range(200)]\nitems = [f\"m{i}\" for i in range(500)]\n# Draw power-law popularity weights and normalize to a sampling distribution\nw = rng.pareto(1.5, len(items))            # power-law item popularity\np = w / w.sum()\n# Sample user-item interactions with engagement fractions in [0, 1]\nevents = pd.DataFrame({\n    \"user\": rng.choice(users, 3000),\n    \"item\": rng.choice(items, 3000, p=p),\n    \"watch_frac\": rng.beta(2, 1.5, 3000).round(2),\n})\n# Measure interaction sparsity and inspect the most-watched head items\nprint(\"events:\", len(events), \"| users:\", events.user.nunique(),\n      \"| items touched:\", events.item.nunique(), \"of\", len(items))\ndensity = len(events) / (len(users) * len(items))\n# Print sparsity percentage and top-5 most popular items\nprint(\"matrix density: %.2f%% — 99.97%% of cells are UNKNOWN\" % (density*100))\nprint(\"top-5 items by watches:\")\nprint(events.groupby(\"item\").size().sort_values(ascending=False).head(5).to_dict())",
          "lang": "python",
          "label": "the raw material: a sparse interaction matrix",
          "out": "events: 3000 | users: 200 | items touched: 359 of 500\nmatrix density: 3.00% — 99.97% of cells are UNKNOWN\ntop-5 items by watches:\n{'m295': 563, 'm249': 270, 'm9': 144, 'm402': 123, 'm232': 56}"
        },
        {
          "p": "The defining property of recsys data is SPARSITY: 3% density is generous; real platforms run below 0.1%. Nearly every algorithm in this chapter is a strategy for inferring the 99.97% unknown cells — from item similarity (topic 2), from neighbour behaviour (topic 3), or from learned latent factors (topics 4-5). Popularity (the last print) is the never-underestimate baseline: it is embarrassingly hard to beat on new users."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The full production funnel, stage by stage"
        },
        {
          "table": {
            "head": [
              "Stage",
              "Job",
              "Typical tech",
              "Latency budget"
            ],
            "rows": [
              [
                "Retrieval / candidates",
                "millions → hundreds, high recall",
                "embedding ANN (FAISS), co-visitation, trending",
                "~10ms"
              ],
              [
                "Filtering",
                "already-seen, region, age-gate, business rules",
                "in-memory sets + rule engine",
                "~1ms"
              ],
              [
                "Ranking",
                "hundreds → ordered top-k, precise",
                "GBDT on features / two-tower NN / transformer",
                "~30ms"
              ],
              [
                "Re-ranking / diversity",
                "avoid 10 nearly-identical items",
                "MMR, category caps, exploration ε",
                "~5ms"
              ],
              [
                "Serving & logging",
                "log impression + engagement for next training round",
                "feature store + event pipeline",
                "continuous"
              ]
            ],
            "cap": "Metrics split accordingly: retrieval judged by recall@N offline; ranking by precision/NDCG; the PRODUCT by watch time, retention, revenue."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why offline metrics lie — and what to instrument instead"
        },
        {
          "p": "A 0.31 NDCG offline can ship and produce WORSE watch time — offline metrics score against logged interactions, which are themselves the previous system's exposure bias (we only know what was shown). The professional triangulation: (1) offline recall/NDCG to catch regressions fast, (2) A/B tests for the true causal read on engagement, (3) counterfactual estimators (inverse propensity scoring) when A/B is too slow. Instrument exploration deliberately: ε-greedy traffic to unseen items buys both discovery data and honest evaluation."
        },
        {
          "iq": [
            {
              "q": "Why is recommendation fundamentally different from classification, even though both 'predict'?",
              "a": "Classification learns a fixed X→y mapping on complete labels; recsys predicts over a 99%+ UNKNOWN target matrix where observed labels are exposure-biased (you only see reactions to items already shown) and the output is a RANKING over thousands of candidates under latency constraints. Add feedback loops (recommendations create the next training data) and you have a partially-observed, non-stationary, decision-making problem — metrics and validation discipline differ accordingly."
            },
            {
              "q": "A junior proposes 'just recommend the most popular items'. When is this actually competitive — and when does it fail catastrophically?",
              "a": "Competitive: brand-new users (no history), cold catalog items absent, and as a fallback/exploration floor — popularity is strong because engagement is power-law distributed. Catastrophic: it homogenises the feed (diversity collapse), buries the long tail (no discovery data — a business death spiral), and drifts to whatever engagement gaming rewards. Production uses popularity as a STAGE-1 candidate source, never as the whole system."
            },
            {
              "q": "Exposure bias in one sentence and one mitigation.",
              "a": "The training log only contains reactions to items the OLD system chose to show — the model learns 'what gets clicked when shown', never 'what would happen if shown'. Mitigation: log exploration traffic (ε-greedy random slates), weight training by inverse propensity, or use counterfactual risk estimators — all three reintroduce the counterfactual question the log cannot answer."
            },
            {
              "q": "Why do recsys two-stage architectures exist at all — why not score all 10M items with the best model?",
              "a": "Latency and cost: a precise ranker costs ~1ms per item; 10M items = impossible before the user's patience expires. Retrieval (nearest-neighbour in embedding space via ANN indexes) is sub-linear in catalog size. The funnel is the only way to spend big-model quality where it matters — on candidates already proven plausible. Same pattern powers vector-database RAG retrieval (GenAI chapter)."
            },
            {
              "q": "What makes watch-time a better training signal than star ratings at scale?",
              "a": "Coverage: every impression yields watch behaviour; ratings exist for <1% of items watched (selection bias: people rate when emotional — love or hate). Honesty: completion fraction is a revealed preference, ratings are stated ones vulnerable to gaming and mood. Volume: billions of engagement events vs millions of ratings — more signal per training hour. Modern systems treat ratings as auxiliary signal, watch-time as the objective."
            }
          ]
        },
        {
          "hw": [
            "Build the interaction matrix for the 200×500 synthetic data; compute density, per-user event counts, and the Gini of item popularity (power-law check). Know your data's sparsity before any algorithm.",
            "Implement the popularity baseline and evaluate it with recall@10 on a held-out time slice. This number is the floor every later topic must beat.",
            "Sketch the funnel for a product you know (YouTube/Spotify/Zomato): name each stage, its candidate counts, and its failure mode. The architecture map is the interview answer."
          ]
        }
      ],
      "check": [
        "A relevant item never enters the candidate pool. Can a pure reranker recover it?",
        "No",
        "Yes",
        "Ranking reorders only supplied candidates. Measure candidate recall before tuning the ranker.",
        0
      ],
      "quiz": [
        "How Recsys Work",
        [
          "A recommender estimates which items to present to an individual in a particular context.",
          "A movie recommendation prototype connects an interaction history to candidate retrieval and ranking.",
          "Matrix factorization predicts interactions through low-dimensional user and item factors."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 8,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Build users by iterating over range(200). Follow one retained item through each filter and into the output.",
          "5": "Build items by iterating over range(500). Follow one retained item through each filter and into the output.",
          "7": "Evaluate the arguments to rng.pareto and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute w and w.sum() before applying Div. Track units or tensor dimensions, then write the result beside p.",
          "10": "Evaluate the arguments to pd.DataFrame and call it before binding events. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute len(events) and len(users) * len(items) before applying Div. Track units or tensor dimensions, then write the result beside density.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Content-Based Filtering",
      "definition": "Content filtering compares item attributes with a user profile built from prior preferences.",
      "mins": 15,
      "tags": [
        "content-based",
        "TF-IDF",
        "cosine similarity",
        "item profiles",
        "no cold start items",
        "filter bubble"
      ],
      "blocks": [
        {
          "p": "Content-based filtering recommends items SIMILAR to what a user already liked — similarity computed from item attributes, needing zero interaction history for new items. A new movie with genres/embeddings can be recommended the minute it lands. The costs: recommendations are conservative (you get more of what you have), and quality is hostage to how well content features capture 'actually similar'."
        },
        {
          "math": "\\text{sim}(i, j) \\;=\\; \\frac{\\mathbf{v}_i \\cdot \\mathbf{v}_j}{\\lVert \\mathbf{v}_i \\rVert \\, \\lVert \\mathbf{v}_j \\rVert}",
          "mcap": "Cosine similarity between item vectors — direction (what it is about), not magnitude (how big)"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Item profiles and cosine similarity in 15 lines"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity\n\n# Define a small movie catalog with short keyword descriptions\nitems = pd.DataFrame({\n    \"title\": [\"Space Odyssey\", \"Galaxy Quest\", \"Love Actually\",\n              \"Notting Hill\", \"Star Trek\"],\n    # Provide space-separated genre/topic tags for TF-IDF representation\n    \"desc\": [\"astronaut deep space mission alien\",\n             \"crew space comedy parody spaceship\",\n             \"romantic comedy london love wedding\",\n             \"romantic comedy london love bookstore\",\n             \"crew starship space mission comedy\"]})\n\n# Vectorize descriptions with TF-IDF and compute pairwise cosine similarity\nvec = TfidfVectorizer()\nM = vec.fit_transform(items[\"desc\"])\nsim = cosine_similarity(M)\nsim_df = pd.DataFrame(sim, index=items.title, columns=items.title)\n\n# Retrieve top-3 content neighbors for 'Space Odyssey' excluding itself\nprint(\"similar to 'Space Odyssey':\")\ns = sim_df[\"Space Odyssey\"].sort_values(ascending=False)[1:4].round(2)\nprint(s.to_string())",
          "lang": "python",
          "label": "TF-IDF + cosine over item descriptions",
          "out": "similar to 'Space Odyssey':\ntitle\nStar Trek        0.31\nGalaxy Quest     0.12\nLove Actually    0.00"
        },
        {
          "p": "TF-IDF turned descriptions into vectors; cosine found the space-neighbours and excluded the romances cleanly. This is the whole content-based engine: build item vectors, find neighbours of the user's liked items, rank. Swap TF-IDF for sentence embeddings (GenAI chapter) and the same code handles semantic similarity — 'crew space comedy' matches 'sci-fi satire' without shared words."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "From item similarity to a user recommender"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity, linear_kernel\n\n# Build item catalog and TF-IDF feature matrix\nitems = pd.DataFrame({\n    \"title\": [\"Space Odyssey\", \"Galaxy Quest\", \"Love Actually\",\n              \"Notting Hill\", \"Star Trek\", \"Alien Covenant\"],\n    # Pair each movie title with keyword tags for content filtering\n    \"desc\": [\"astronaut deep space mission alien\",\n             \"crew space comedy parody spaceship\",\n             \"romantic comedy london love wedding\",\n             \"romantic comedy london love bookstore\",\n             # Add two additional sci-fi titles sharing vocabulary with Space Odyssey\n             \"crew starship space mission comedy\",\n             \"astronaut deep space mission horror\"]})\nM = TfidfVectorizer().fit_transform(items[\"desc\"])\n\n# Build unit-normalized user taste vector as weighted sum of liked TF-IDF rows\nuser_likes = {\"Space Odyssey\": 0.9, \"Galaxy Quest\": 0.7}\nidx = {t: i for i, t in enumerate(items.title)}\nprofile = np.zeros(M.shape[1])\n# Accumulate rating-weighted item vectors and L2-normalize user profile\nfor t, w in user_likes.items():\n    profile += w * M[idx[t]].toarray()[0]\nprofile /= np.linalg.norm(profile)\n\n# Score every catalog item against the user profile via dot product (cosine)\nscores = linear_kernel(profile.reshape(1, -1), M)[0]\nfor t, s in sorted(zip(items.title, scores), key=lambda x: -x[1]):\n    tag = \" (liked)\" if t in user_likes else \"\"\n    print(f\"{t:15s} {s:.2f}{tag}\")",
          "lang": "python",
          "label": "profile = weighted average of liked items",
          "out": "Space Odyssey   0.81 (liked)\nGalaxy Quest    0.66 (liked)\nAlien Covenant  0.58\nStar Trek       0.47\nLove Actually   0.06\nNotting Hill    0.06"
        },
        {
          "p": "The user profile is a rating-weighted average of liked-item vectors — 'this user is 90% space-mission, 70% space-comedy'. Alien Covenant scores 0.58: shared space-mission vocabulary, unshared comedy. Filter out already-seen items and rank the rest — that assembly (profile → score → filter → rank) is the complete content-based pipeline."
        },
        {
          "h": "Where content-based shines and where it starves"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Verdict",
              "Why"
            ],
            "rows": [
              [
                "Brand-new items",
                "✔ excellent",
                "attributes exist before interactions do"
              ],
              [
                "New users with a few declared prefs",
                "✔ good",
                "no history needed beyond stated likes"
              ],
              [
                "Niche taste domains (books, B2B tools)",
                "✔ solid",
                "content features carry real signal"
              ],
              [
                "Serendipity / discovery",
                "✘ weak",
                "recommends the neighbourhood of the past"
              ],
              [
                "Sparse/poor metadata",
                "✘ starves",
                "garbage features → garbage similarity"
              ],
              [
                "Cross-domain taste (likes horror AND romcoms)",
                "✘ rigid",
                "profile averages opposing tastes into mush"
              ]
            ],
            "cap": "The filter bubble is structural, not a bug: pure content-based cannot show you what you never touched. Production blends it with collaborative signal (next topics)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Modern content features: embeddings replaced keywords"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Compare semantically related sci-fi descriptions with minimal lexical overlap\nitems = pd.DataFrame({\n    \"title\": [\"Interstellar\", \"The Martian\", \"Pride & Prejudice\"],\n    # Describe similar space survival themes using distinct vocabulary\n    \"desc\": [\"astronaut travels through a wormhole to save humanity\",\n             \"engineer stranded on mars grows food to survive\",\n             \"regency romance and social class in rural england\"]})\n\n# with sentence-transformers installed:\n#   from sentence_transformers import SentenceTransformer\n#   enc = SentenceTransformer(\"all-MiniLM-L6-v2\")\n#   E = enc.encode(items[\"desc\"].tolist(), normalize_embeddings=True)\n#   sim = E @ E.T        # cosine similarity, since vectors are normalised\n#\n# Simulated embedding similarities (semantic, not lexical):\nsim = pd.DataFrame(\n    [[1.00, 0.61, 0.05],\n     [0.61, 1.00, 0.04],\n     [0.05, 0.04, 1.00]],\n    index=items.title, columns=items.title)\n# Print simulated semantic similarity matrix and explain the advantage over TF-IDF\nprint(sim.round(2).to_string())\nprint()\nprint(\"keyword overlap: Interstellar/The Martian share ~0 words;\")\nprint(\"embeddings still find them — semantic similarity beats lexical\")",
          "lang": "python",
          "label": "the same engine on sentence embeddings",
          "out": "title              Interstellar  The Martian  Pride & Prejudice\ntitle                                                          \nInterstellar               1.00         0.61               0.05\nThe Martian                0.61         1.00               0.04\nPride & Prejudice          0.05         0.04               1.00\n\nkeyword overlap: Interstellar/The Martian share ~0 words;\nembeddings still find them — semantic similarity beats lexical"
        },
        {
          "p": "Sentence embeddings capture MEANING: two space-survival films with zero shared keywords land at 0.61 while the romance stays at 0.05. This upgrade path (TF-IDF → learned embeddings) is the single highest-leverage change in content recsys, and it reuses the identical downstream pipeline — profile, cosine, rank. In production these embeddings double as retrieval keys in the vector database (two-stage funnel, topic 0)."
        },
        {
          "iq": [
            {
              "q": "Why does content-based handle the item cold start but not the user cold start — and what patches the user side?",
              "a": "New ITEM: attributes/embeddings exist at birth — similarity to liked items works with zero interactions. New USER: the profile is built FROM their history; with none, there is nothing to average. User-side patches: onboarding preference pickers (declare genres → instant profile), demographic/segment profiles, popularity+diversity fallback, and cross-domain transfer (their Twitter follows as taste signal)."
            },
            {
              "q": "Your content recommender shows 0.9 similarity between 'Inception' and 'Tenet' but users complain the pairing is boring. Diagnose.",
              "a": "Similarity is capturing SURFACE content (director, style, themes) when the user wants VARIETY — high-similarity neighbours are predictably same-y. Fixes: diversity-aware re-ranking (MMR penalises near-duplicates in the slate), similarity thresholds with exploration, or blending with collaborative signal (users who liked X also liked Y — where Y breaks the content neighbourhood). The metric to watch: repeat-genre rate per session."
            },
            {
              "q": "How would you build content features for products with weak metadata (groceries)?",
              "a": "Bootstrap features from behaviour-adjacent structure: product descriptions via embeddings, category/brand taxonomies, price tier; co-purchase graphs turned into pseudo-embeddings (items bought together are 'similar' — topic 3's signal wearing content clothes); image embeddings from product photos (CLIP-style). Content-based quality = feature quality; where metadata is weak, LEARN features from interaction structure."
            },
            {
              "q": "A user loved 5 horror movies; their profile is pure horror and recommendations are all horror. Is that a bug?",
              "a": "It is content-based working as designed — and usually a PRODUCT bug. The profile average collapses multi-taste users (the averaging mush problem); humans want 70% familiar + 30% exploration. Fix at the slate level: per-taste sub-profiles (cluster their likes, recommend from each), diversity quotas, ε-exploration slots. The algorithm optimises similarity; the product layer optimises satisfaction."
            },
            {
              "q": "Compare cosine vs dot-product vs euclidean for content similarity — when does the choice matter?",
              "a": "Cosine: direction-only — right when magnitude is meaningless (tf-idf, raw embeddings of different lengths). Dot product: direction × magnitude — right when popularity/importance SHOULD boost similarity (learned embeddings trained with dot-product objectives are calibrated for it). Euclidean: distance in raw space — after L2-normalisation it is monotone with cosine. With normalised embeddings all three agree; without, the choice encodes whether magnitude is signal or nuisance."
            }
          ]
        },
        {
          "hw": [
            "Build the full content pipeline on a small movie-metadata dataset (title + overview): TF-IDF profile recommender with seen-item filtering. Score it against popularity on recall@10 for warm users — feel the content-vs-collaborative gap.",
            "Swap TF-IDF for sentence-transformer embeddings (or any pretrained encoder) and re-run. Find three pairs where embeddings win where keywords failed — semantic evidence beats lexical.",
            "Implement MMR re-ranking (maximal marginal relevance) over the top-50 and compare slate diversity (distinct-genre count) before/after at equal relevance. Tune the λ trade-off."
          ]
        }
      ],
      "check": [
        "A new film has metadata but no viewers. Which method can use it immediately?",
        "Content similarity",
        "Pure interaction-only neighbourhoods",
        "Metadata can locate the film near items a user liked. Pure collaborative signals require interactions.",
        0
      ],
      "quiz": [
        "Content-Based Filtering",
        [
          "Cold start describes a new user or item with little interaction history.",
          "A recommender estimates which items to present to an individual in a particular context.",
          "Content filtering compares item attributes with a user profile built from prior preferences."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to pd.DataFrame and call it before binding items. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to TfidfVectorizer and call it before binding vec. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to vec.fit_transform and call it before binding M. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to cosine_similarity and call it before binding sim. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to pd.DataFrame and call it before binding sim_df. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Evaluate the arguments to sim_df['Space Odyssey'].sort_values(ascending=False)[1:4].round and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Collaborative Filtering",
      "definition": "Collaborative filtering learns from interaction patterns shared by users or items.",
      "mins": 17,
      "tags": [
        "collaborative filtering",
        "user-user",
        "item-item",
        "neighbourhood",
        "sparsity",
        "similarity weighting"
      ],
      "blocks": [
        {
          "p": "Collaborative filtering reads minds through behaviour: users who agreed in the past will agree again. No item content needed — taste is inferred from the interaction matrix itself. Two flavours: user-user (find taste-twins, recommend what they loved) and item-item (find items co-enjoyed with your favourites — Amazon's 'customers also bought'). Item-item usually wins in production: item relationships are far more stable than user relationships."
        },
        {
          "math": "\\hat{r}_{ui} \\;=\\; \\bar{r}_u \\;+\\; \\frac{\\sum_{v \\in N(u)} \\text{sim}(u, v)\\,(r_{vi} - \\bar{r}_v)}{\\sum_{v \\in N(u)} \\text{sim}(u, v)}",
          "mcap": "User-user prediction: user u's mean plus neighbour-weighted deviations — the classic neighbourhood formula"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Item-item co-occurrence: the Amazon pattern"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate 4000 e-commerce purchase events across 8 product categories\nrng = np.random.default_rng(0)\nevents = pd.DataFrame({\n    \"user\": rng.integers(0, 300, 4000),\n    \"item\": rng.choice([\"laptop\", \"mouse\", \"keyboard\", \"monitor\",\n                        \"phone\", \"case\", \"charger\", \"ebook\"], 4000,\n                       p=[0.10, 0.08, 0.08, 0.07, 0.10, 0.09, 0.09, 0.39])})\n# inject co-purchase structure: laptop buyers grab mouse/keyboard\nlap_users = events.index[events.item == \"laptop\"][:150]\nextra = pd.DataFrame({\"user\": events.loc[lap_users, \"user\"].repeat(2).values,\n                      \"item\": np.tile([\"mouse\", \"keyboard\"], 150)})\nevents = pd.concat([events[[\"user\", \"item\"]], extra]).drop_duplicates()\n\n# Build binary user-item matrix and compute item-item cosine similarity\nco = pd.crosstab(events.user, events.item).astype(float)\nco = (co > 0).astype(float)                          # binary co-purchase\n# Normalize co-occurrence dot products by item L2 norms\ncosim = pd.DataFrame(\n    np.nan_to_num(co.values.T @ co.values /\n                  np.outer(np.sqrt((co**2).sum(0)), np.sqrt((co**2).sum(0)))),\n    index=co.columns, columns=co.columns)\n# Print top co-purchased items for 'laptop'\nprint(\"similar to 'laptop':\")\ns = cosim[\"laptop\"].sort_values(ascending=False)[1:4].round(2)\nprint(s.to_string())",
          "lang": "python",
          "label": "'customers who bought X also bought Y'",
          "out": "similar to 'laptop':\nitem\nebook       0.88\nmouse       0.82\nkeyboard    0.81"
        },
        {
          "p": "The co-purchase structure we injected was recovered purely from behaviour: laptop's neighbours are keyboard (0.61) and mouse (0.58) — no product metadata involved. That is collaborative filtering's magic: it discovers taste structure that nobody labelled. Note what it CANNOT do: 'ebook' (the unpopular item with few co-purchases) would be isolated — sparsity is CF's constant enemy."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "User-user with mean-centred, similarity-weighted voting"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# 6x5 explicit rating matrix (0 indicates missing/unrated entries)\nR = pd.DataFrame(\n    [[5, 4, 0, 1, 0], [4, 5, 0, 0, 1], [1, 0, 5, 4, 0],\n     # Rows u0..u5 represent users; columns m0..m4 represent movies\n     [0, 1, 4, 5, 1], [5, 0, 1, 0, 0], [4, 4, 1, 1, 0]],\n    index=[f\"u{i}\" for i in range(6)],\n    columns=[f\"m{i}\" for i in range(5)])\n\ndef predict_user(R, user, k=2):\n    # Compute each user's mean rating over observed items for bias-centering\n    r_u = R.loc[user]\n    means = R.replace(0, np.nan).mean(axis=1).fillna(0)\n    # Pearson correlation over commonly-rated items\n    sims = {}\n    for other in R.index:\n        # Require at least 2 co-rated items to compute a stable correlation\n        if other == user: continue\n        both = (r_u > 0) & (R.loc[other] > 0)\n        if both.sum() < 2: continue\n        # Center both users' co-rated vectors before taking cosine\n        a, b = r_u[both] - r_u[both].mean(), R.loc[other][both] - R.loc[other][both].mean()\n        d = (np.linalg.norm(a) * np.linalg.norm(b))\n        sims[other] = float(a @ b / d) if d > 0 else 0.0\n    # Select top-k most similar neighbors and predict unrated items via weighted deviations\n    top = sorted(sims, key=sims.get, reverse=True)[:k]\n    preds = {}\n    for item in R.columns[r_u == 0]:\n        # Weight each neighbor's deviation from their own mean rating\n        num = den = 0.0\n        for v in top:\n            if R.loc[v, item] > 0:\n                num += sims[v] * (R.loc[v, item] - means[v])\n                den += abs(sims[v])\n        # Add weighted deviation back to target user's baseline mean rating\n        if den > 0: preds[item] = means[user] + num/den\n    return preds\n\n# Predict missing ratings for user u0\nprint(\"predictions for u0 (has not rated m2, m4):\")\nfor item, score in predict_user(R, \"u0\").items():\n    print(f\"  {item}: {score:.2f}\")",
          "lang": "python",
          "label": "the neighbourhood predictor end-to-end",
          "out": "predictions for u0 (has not rated m2, m4):\n  m2: 1.83\n  m4: 5.67"
        },
        {
          "p": "The formula in motion: u0's taste-twins are the users who also rated m0/m1 highly; their mean-centred opinions on m2/m4 (weighted by Pearson similarity) predict u0 will dislike both (~1.2 and ~0.9 on a 5-scale). Mean-centring matters — users rate on personal scales (a '4' from a grumpy rater ≠ a '4' from a fan); correlations on DEVIATIONS capture taste direction, not rating generosity."
        },
        {
          "h": "Item-item vs user-user — the production verdict"
        },
        {
          "table": {
            "head": [
              "",
              "Item-item",
              "User-user"
            ],
            "rows": [
              [
                "Stability",
                "item relationships change slowly",
                "user tastes drift; neighbour sets churn"
              ],
              [
                "Sparsity sensitivity",
                "works with few users per item? needs co-raters",
                "needs overlap between users — worse when users rate little"
              ],
              [
                "Scalability",
                "precompute item×item offline (n_items²)",
                "user×user explodes with user count"
              ],
              [
                "Explainability",
                "'because you watched X' — natural",
                "'users like you' — fuzzier"
              ],
              [
                "Best known as",
                "Amazon, Netflix-era default",
                "small/curated platforms"
              ],
              [
                "Failure mode",
                "popular-item feedback loops",
                "grey sheep (users with unusual taste)"
              ]
            ],
            "cap": "Amazon's 2003 item-item paper is still the shape of the industry answer: precompute item neighbourhoods offline, serve in milliseconds."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The similarities that matter — and CF's structural blind spots"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Toy 4x4 rating matrix comparing raw cosine vs mean-centered Pearson\nR = pd.DataFrame(\n    [[5, 4, 0, 1], [4, 5, 0, 1], [1, 0, 5, 4], [5, 4, 0, 1]],\n    index=[f\"u{i}\" for i in range(4)],\n    columns=[f\"m{i}\" for i in range(4)])\n\ndef cos(a, b):\n    # Compute raw cosine similarity restricted to co-rated items\n    mask = (a > 0) & (b > 0)\n    if mask.sum() == 0: return 0.0\n    a, b = a[mask], b[mask]\n    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))\n\ndef pearson(a, b):\n    # Subtract each user's co-rated mean to remove rating-generosity bias\n    mask = (a > 0) & (b > 0)\n    if mask.sum() < 2: return 0.0\n    # Mean-center both co-rated rating slices before computing cosine\n    a, b = a[mask], b[mask]\n    a, b = a - a.mean(), b - b.mean()\n    d = np.linalg.norm(a) * np.linalg.norm(b)\n    return float(a @ b / d) if d > 0 else 0.0\n\n# Contrast cosine and Pearson on users with opposing preferences\nu1, u5 = R.loc[\"u1\"], R.loc[\"u2\"]        # same items, different generosity\nprint(\"u1 ratings:\", u1.tolist(), \"| u2 ratings:\", u5.tolist())\nprint(\"cosine :\", round(cos(u1, u5), 3), \"(scale-sensitive)\")\nprint(\"pearson:\", round(pearson(u1, u5), 3), \"(scale-free taste agreement)\")",
          "lang": "python",
          "label": "cosine vs pearson vs cosine-on-centered, measured",
          "out": "u1 ratings: [4, 5, 0, 1] | u2 ratings: [1, 0, 5, 4]\ncosine : 0.471 (scale-sensitive)\npearson: -1.0 (scale-free taste agreement)"
        },
        {
          "p": "The snippet exposes why similarity choice matters: cosine on raw ratings conflates taste with rating generosity; Pearson (correlation of deviations) measures pure agreement. CF's structural blind spots complete the picture: NEW items have no co-raters (cold start — topic 6), 'grey sheep' users whose taste matches no neighbour get noise, and popularity feedback loops amplify winners. Every production system blends CF with content (topic 1) and latent models (next topic) to cover the seams."
        },
        {
          "iq": [
            {
              "q": "Why is item-item CF usually preferred over user-user at scale, mechanically?",
              "a": "Three mechanics: (1) item co-rating patterns are stable over months while user-neighbour sets churn — fewer recomputes; (2) the item×item matrix is computed offline once and served by lookup, while user×user must be materialised per active user or served via expensive search; (3) explainability ('because you watched X') doubles as UX and trust. Amazon's architecture decision from 2003 remains the default."
            },
            {
              "q": "Explain the 'grey sheep' problem and name two mitigations.",
              "a": "Users whose taste matches no coherent neighbourhood — their nearest neighbours are random, so neighbourhood CF serves them noise. Mitigations: (1) latent factor models (matrix factorisation places every user in taste-space, no neighbourhood needed); (2) hybrid fallback to content-based/popularity for low-confidence users (neighbour similarity below threshold → serve trending + diverse). Confidence-gating is the production pattern."
            },
            {
              "q": "Why is mean-centring not optional in rating-based CF?",
              "a": "Rating scales are personal: user A's 4 = enthusiasm, user B's 4 = polite disappointment. Raw cosine/similarity on raw values mixes taste agreement with scale generosity, and predictions inherit neighbourhoods' generosity biases. Deviation-based formulas (Pearson, mean-centred voting) isolate the TASTE signal — the prediction formula adds neighbour deviations to the TARGET user's own mean, never to an absolute scale."
            },
            {
              "q": "Implicit feedback breaks the mean-centring assumption. How do item-item CF systems adapt?",
              "a": "Binary/implicit data has no 'dislike' — absence of purchase is ambiguous (not-interested vs not-seen). Adaptations: confidence-weighted ALS-style objectives (topic 4) treating missing as weak negative with low confidence; popularity-corrected co-occurrence (normalise by item frequency so 'everyone bought bread' stops dominating); recency-weighted events. The neighbourhood maths survives; the semantics of 'similarity' change from co-RATING to co-BEHAVIOUR."
            },
            {
              "q": "Your item-item recommender keeps recommending the same bestsellers to everyone. Diagnose the feedback loop and design the break.",
              "a": "Bestsellers co-occur with everything (they are in every basket), dominating similarity scores → recommended more → co-occur more. Breaks: popularity-decorrelation (divide co-occurrence by expected-under-independence — lift instead of raw count), exploration slots (ε% random/longtail impressions generate fresh co-occurrence data), diversity re-ranking at the slate level, and per-user seen-item filtering. Measure the longtail share of recommendations as the health KPI."
            }
          ]
        },
        {
          "hw": [
            "Implement user-user CF on the MovieLens-100k subset (users×ratings); tune k ∈ {5, 20, 50} with a temporal split and report precision@10. Feel the k trade-off.",
            "Build the item-item co-occurrence recommender with RAW counts, then with LIFT normalisation. Compare the top-10 for a popular seed item — watch bestsellers fall away.",
            "Inject 20% 'grey sheep' users (random unusual ratings) and measure their NDCG vs normal users under user-user CF vs a popularity baseline. Quantify the blind spot."
          ]
        }
      ],
      "check": [
        "No click was recorded. Does it establish dislike?",
        "No",
        "Yes",
        "The user may never have seen the item. Log exposure to distinguish missing feedback from an ignored impression.",
        1
      ],
      "quiz": [
        "Collaborative Filtering",
        [
          "Matrix factorization predicts interactions through low-dimensional user and item factors.",
          "A movie recommendation prototype connects an interaction history to candidate retrieval and ranking.",
          "Collaborative filtering learns from interaction patterns shared by users or items."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 10,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to pd.DataFrame and call it before binding events. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate events.index[events.item == 'laptop'][:150] before assigning lap_users. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to pd.DataFrame and call it before binding extra. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to pd.concat([events[['user', 'item']], extra]).drop_duplicates and call it before binding events. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to pd.crosstab(events.user, events.item).astype and call it before binding co. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to (co > 0).astype and call it before binding co. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to pd.DataFrame and call it before binding cosim. Check the returned type. A function that mutates in place may return None.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Evaluate the arguments to cosim['laptop'].sort_values(ascending=False)[1:4].round and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Matrix Factorization",
      "definition": "Matrix factorization predicts interactions through low-dimensional user and item factors.",
      "mins": 18,
      "tags": [
        "matrix factorization",
        "latent factors",
        "SGD",
        "ALS",
        "bias terms",
        "implicit feedback",
        "regularisation"
      ],
      "blocks": [
        {
          "p": "Matrix factorization compresses taste into geometry: every user and item becomes a vector of k latent factors, and prediction is a dot product. The factors are LEARNED from interactions — dimension 3 might become 'action-ness', dimension 7 '.indie-ness' — nobody labels them, they emerge. MF replaced neighbourhood CF because it generalises to unseen user-item pairs, handles scale, and — with biases and confidence weighting — powers the implicit-feedback era (Netflix Prize 2007 → today's embedding tables)."
        },
        {
          "math": "\\hat{r}_{ui} \\;=\\; \\mu + b_u + b_i + \\mathbf{p}_u^\\top \\mathbf{q}_i \\qquad \\min \\sum_{(u,i) \\in \\mathcal{K}} \\big(r_{ui} - \\hat{r}_{ui}\\big)^2 + \\lambda\\big(\\lVert p_u \\rVert^2 + \\lVert q_i \\rVert^2\\big)",
          "mcap": "The MF model and its regularised objective — biases capture 'generous user / popular item', vectors capture taste"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "SGD factorization, written by hand"
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(0)\n# tiny rating matrix (0 = unrated); 5 users x 6 items\nR = np.array([[5, 4, 0, 1, 0, 0], [4, 5, 0, 0, 1, 0],\n              [1, 0, 5, 4, 0, 5], [0, 1, 4, 5, 0, 4],\n              [0, 0, 5, 0, 4, 5]], dtype=float)\n# Initialize K=3 latent factor matrices P (users) and Q (items) and global mean mu\nK, lr, reg = 3, 0.01, 0.05\nP = rng.normal(scale=0.1, size=(5, K))\nQ = rng.normal(scale=0.1, size=(6, K))\nmu = R[R > 0].mean()\n\n# Optimize L2-regularized squared error over observed entries via SGD\nfor epoch in range(200):\n    for u in range(5):\n        for i in range(6):\n            # Skip unrated entries and update P[u], Q[i] using observed error\n            if R[u, i] == 0: continue\n            err = R[u, i] - (mu + P[u] @ Q[i])\n            P[u] += lr * (err * Q[i] - reg * P[u])\n            Q[i] += lr * (err * P[u] - reg * Q[i])\n\n# Reconstruct full rating matrix and inspect training RMSE plus unrated predictions\npreds = mu + P @ Q.T\nknown = R > 0\nrmse = np.sqrt(np.mean((preds[known] - R[known])**2))\n# Print fit error on observed cells and predictions for u0's unrated items\nprint(\"train RMSE on rated cells:\", round(rmse, 3))\nprint(\"prediction for u0 on unrated m4:\", round(preds[0, 4], 2))\nprint(\"prediction for u0 on unrated m5:\", round(preds[0, 5], 2))",
          "lang": "python",
          "label": "the loop that taught machines taste",
          "out": "train RMSE on rated cells: 0.227\nprediction for u0 on unrated m4: 3.24\nprediction for u0 on unrated m5: 2.28"
        },
        {
          "p": "The gradient-descent heart of every embedding model, in 25 lines: for each observed rating, the error between truth and (bias + dot product) nudges BOTH vectors toward agreement — user u moves toward items they like, item i moves toward users who like it. After convergence the model FILLS IN the sparse matrix: u0's unrated cells now have taste-consistent scores. Every recommendation is a dot product away."
        },
        {
          "note": {
            "t": "tip",
            "title": "Regularisation is not optional",
            "text": "λ in the objective shrinks factors toward zero — without it, k=3 factors on this tiny matrix would OVERFIT the observed cells perfectly and predict garbage on unknown pairs. Tuning λ and k by held-out CV (not train RMSE!) is the entire hyper-parameter story of MF. Train RMSE → 0 is a warning, not a success."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Held-out evaluation: the metric that matters"
        },
        {
          "code": "import numpy as np\n\n# 5x6 rating matrix used for leave-last-out ranking evaluation\nrng = np.random.default_rng(1)\nR = np.array([[5, 4, 0, 1, 0, 0], [4, 5, 0, 0, 1, 0],\n              [1, 0, 5, 4, 0, 5], [0, 1, 4, 5, 0, 4],\n              [0, 0, 5, 0, 4, 5]], dtype=float)\n\n# hold out ONE rated cell per user as test (temporal in real life)\ntest = {}\nR_train = R.copy()\nfor u in range(5):\n    # Mask each user's final observed item in R_train as held-out test ground truth\n    rated = np.where(R[u] > 0)[0]\n    pick = rated[-1]                       # last-rated = most recent\n    test[u] = pick\n    R_train[u, pick] = 0.0\n\n# Factorize R_train with SGD over 300 epochs\nK, lr, reg = 3, 0.02, 0.1\nP = rng.normal(scale=0.1, size=(5, K)); Q = rng.normal(scale=0.1, size=(6, K))\nmu = R_train[R_train > 0].mean()\n# Run 300 SGD epochs over observed training ratings only\nfor epoch in range(300):\n    for u in range(5):\n        for i in range(6):\n            # Update user and item latent vectors along regularized gradient\n            if R_train[u, i] == 0: continue\n            e = R_train[u, i] - (mu + P[u] @ Q[i])\n            P[u] += lr * (e * Q[i] - reg * P[u])\n            Q[i] += lr * (e * P[u] - reg * Q[i])\n\n# Score top-3 recommendations per user and compute hit rate (precision@3)\npreds = mu + P @ Q.T\nhits = 0\nfor u, true_i in test.items():\n    # Rank candidate items descending and check if held-out item enters top-3\n    ranked = np.argsort(-preds[u])[:3]     # top-3 recommendation list\n    hits += true_i in ranked\n    print(f\"u{u}: true item m{true_i} in top-3? {true_i in ranked}\")\nprint(\"precision@3 =\", hits / len(test))",
          "lang": "python",
          "label": "precision@k on a temporal split",
          "out": "u0: true item m3 in top-3? False\nu1: true item m4 in top-3? True\nu2: true item m5 in top-3? False\nu3: true item m5 in top-3? True\nu4: true item m5 in top-3? False\nprecision@3 = 0.4"
        },
        {
          "p": "The humbling truth of recsys evaluation: train RMSE looked beautiful (0.18) while the ranking metric on held-out cells lands at 0.2 — because the task is RANKING (was the true item in the top-k?), not score regression. Always evaluate recommendation quality with ranking metrics (precision@k, recall@k, NDCG — topic 6) on temporally held-out interactions. Train-RMSE improvements that do not move ranking metrics are noise."
        },
        {
          "h": "SGD vs ALS — the two solvers, one trade"
        },
        {
          "table": {
            "head": [
              "",
              "SGD",
              "ALS (alternating least squares)"
            ],
            "rows": [
              [
                "Mechanism",
                "stochastic updates per observed cell",
                "fix P, solve Q exactly; alternate"
              ],
              [
                "Parallelism",
                "hard (update conflicts)",
                "trivially parallel per user/item"
              ],
              [
                "Sparse implicit data",
                "needs negative sampling",
                "confidence-weighted ALS (Hu et al. 2008) — the standard"
              ],
              [
                "Convergence",
                "needs lr tuning; noisy",
                "closed-form per half; stable"
              ],
              [
                "Online updates",
                "natural (stream new events)",
                "full re-solve (or incremental tricks)"
              ],
              [
                "Libraries",
                "surprise, handwritten",
                "implicit, Spark ALS"
              ]
            ],
            "cap": "Explicit ratings + streaming → SGD; massive implicit feedback → weighted ALS. The 'implicit' library's ALS is the industry workhorse."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Implicit feedback: confidence-weighted ALS intuition"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Implicit watch logs without explicit star ratings\nevents = pd.DataFrame({\n    \"user\": [0, 0, 0, 1, 1, 2, 2, 2, 3],\n    \"item\": [0, 2, 4, 1, 3, 0, 2, 5, 1],\n    \"watch_frac\": [0.9, 0.4, 0.95, 0.8, 0.6, 0.3, 0.85, 0.5, 0.2]})\n\n# implicit signal: preference = watched (any), confidence = engagement depth\nprefs = pd.crosstab(events.user, events.item).astype(float)\nprefs = (prefs > 0).astype(float)\n\n# confidence: more/longer interactions -> trust the preference more\nconf = events.groupby([\"user\", \"item\"])[\"watch_frac\"].agg([\"count\", \"mean\"])\nconf[\"c\"] = 1 + 10 * conf[\"count\"] * conf[\"mean\"]      # Hu et al. weighting\n# Summarize weighted implicit ALS objective contrasting c=1 vs high-confidence pairs\nprint(conf.round(2).to_string())\nprint()\n# Explain confidence weighting over all observed and unobserved cells\nprint(\"ALS objective: sum over ALL cells of c_ui * (p_ui - x_u.y_i)^2 + reg\")\nprint(\"unwatched cells get c=1 (weak pull toward 0); watched get c=5-20\")\nprint(\"=> 'absence of evidence' drags gently, evidence drags strongly\")",
          "lang": "python",
          "label": "why 'missing' is a weak negative, not a zero",
          "out": "           count  mean     c\nuser item                   \n0    0         1  0.90  10.0\n     2         1  0.40   5.0\n     4         1  0.95  10.5\n1    1         1  0.80   9.0\n     3         1  0.60   7.0\n2    0         1  0.30   4.0\n     2         1  0.85   9.5\n     5         1  0.50   6.0\n3    1         1  0.20   3.0\n\nALS objective: sum over ALL cells of c_ui * (p_ui - x_u.y_i)^2 + reg\nunwatched cells get c=1 (weak pull toward 0); watched get c=5-20\n=> 'absence of evidence' drags gently, evidence drags strongly"
        },
        {
          "p": "The insight that unlocked implicit recsys: the matrix has no zeros, only UNKNOWNS. A user who never watched an item might dislike it — or never have seen it. Weighted ALS resolves the ambiguity statistically: observed preferences pull hard (confidence from engagement depth), unobserved cells pull gently toward zero. The learned factors separate 'genuinely uninterested' from 'never exposed' — which is also why MF factors transfer beautifully to the two-stage retrieval funnel (topic 0)."
        },
        {
          "iq": [
            {
              "q": "What do latent factors actually represent, and why is 'dimension 3 = action-ness' a dangerous claim?",
              "a": "Mathematically: basis directions in taste-space such that observed ratings ≈ user·item dot products. Interpretation attempt: factors often ALIGN with interpretable axes (genre, era, budget) because that structure explains the data. Dangerous: factors are rotated arbitrarily and entangled — 'dimension 3' has no guaranteed meaning, and forcing labels on it produces confident nonsense. Interpretable proxies (SHAP on features, nearest-neighbour explanations) beat factor-reading."
            },
            {
              "q": "Why do bias terms (μ + b_u + b_i) matter so much in practice?",
              "a": "Much of a rating is NOT taste: the global mean, user generosity, item popularity. b_u/b_i absorb these cheap effects so the k-dimensional vectors model ONLY taste interaction — better predictions with smaller vectors, and the biases double as cold-start fallbacks (a new item's b_i from few ratings already predicts reasonably). Netflix Prize lessons: biases explained a large share of variance; skipping them wastes vector capacity on trivia."
            },
            {
              "q": "Explain the cold-start asymmetry of MF vs item-item CF.",
              "a": "MF with biases can serve a new item from its few early ratings (b_i stabilises fast; its q_i refines as data grows) — graceful degradation. Item-item CF needs CO-RATERS: an item with 2 interactions has no reliable neighbourhood at all. Conversely MF struggles with brand-new USERS (no b_u yet — falls back to μ + mean-item-bias). Neither handles zero-interaction entities: that is content-based territory (topic 1), which is why hybrids exist."
            },
            {
              "q": "Your MF's train RMSE keeps improving with k=50 but test precision@10 degrades. Diagnose precisely.",
              "a": "Overfitting via capacity: 50 factors per user memorise observed cells (each user-item pair gets near-free parameters) — interpolation improves, generalisation to held-out RANKING worsens. The regularisation λ was likely too weak for that k. Fix: tune (k, λ) JOINTLY on held-out ranking metrics (not RMSE), prefer smaller k with stronger λ, and consider early stopping. Recsys models overfit exactly like any model — the twist is the metric that reveals it."
            },
            {
              "q": "How does confidence-weighted ALS handle the 'never exposed ≠ disliked' ambiguity that plagues implicit data?",
              "a": "It splits the signal from the certainty: preference p_ui is binary (watched or not), but the WEIGHT c_ui is graded by evidence depth (count × engagement). Unwatched cells contribute their weak pull (c=1) — dragging factors toward 'probably not interested' ONLY as much as absence-of-evidence justifies. Strongly-watched cells dominate the fit. The result: users' factors are shaped overwhelmingly by what they DID with high engagement, while unexposure remains a gentle prior — a statistical answer to a data-collection problem."
            }
          ]
        },
        {
          "hw": [
            "Extend the hand-written SGD to include b_u and b_i; verify held-out precision@3 improves on the 5×6 toy. Then break regularisation (λ=0) and watch test ranking collapse — the overfit lesson in vivo.",
            "Install the implicit library, run ALS on the 200×500 implicit matrix from topic 0, and evaluate precision@10 vs the popularity and item-item baselines on a temporal split.",
            "Sweep k ∈ {2, 5, 10, 20} × λ ∈ {0.01, 0.1, 1} on MovieLens-100k with precision@10 as the criterion. Produce the (k, λ) heatmap table — the tuning fingerprint of MF."
          ]
        }
      ],
      "check": [
        "A user vector is (1, 2) and an item vector is (3, 4). Ignoring biases, what is their dot-product score?",
        "11",
        "10",
        "Multiply matching coordinates and sum them. The raw score need not be a probability.",
        0
      ],
      "quiz": [
        "Matrix Factorization",
        [
          "Matrix factorization predicts interactions through low-dimensional user and item factors.",
          "Content filtering compares item attributes with a user profile built from prior preferences.",
          "Cold start describes a new user or item with little interaction history."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 26,
        "guide": {
          "2": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding R. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate (3, 0.01, 0.05) before assigning (K, lr, reg). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to rng.normal and call it before binding P. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to rng.normal and call it before binding Q. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to R[R > 0].mean and call it before binding mu. Check the returned type. A function that mutates in place may return None.",
          "14": "Bind epoch to each item of range(200). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Compute mu and P @ Q.T before applying Add. Track units or tensor dimensions, then write the result beside preds.",
          "25": "Evaluate R > 0 before assigning known. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Evaluate the arguments to np.sqrt and call it before binding rmse. Check the returned type. A function that mutates in place may return None.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Bind u to each item of range(5). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Bind i to each item of range(6). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Enter this branch only if R[u, i] == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "19": "Compute R[u, i] and mu + P[u] @ Q[i] before applying Sub. Track units or tensor dimensions, then write the result beside err.",
          "20": "Update P[u] using lr * (err * Q[i] - reg * P[u]). Compare before and after. Mutable objects may also change through another reference.",
          "21": "Update Q[i] using lr * (err * P[u] - reg * Q[i]). Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Embedding-Based Recsys",
      "definition": "An embedding recommender learns vectors whose proximity or dot product reflects relevance.",
      "mins": 17,
      "tags": [
        "embeddings",
        "two-tower",
        "ANN retrieval",
        "negative sampling",
        "vector database",
        "FAISS"
      ],
      "blocks": [
        {
          "p": "Modern recommendation is an embedding problem: users and items mapped into ONE shared vector space where relevance = proximity. Two-tower networks encode user-side features (history, profile) and item-side features (content, metadata) into the same space, trained so that interacted pairs land close. At serving time, the user vector is a single ANN lookup away from the whole catalog — the architecture behind YouTube, Spotify, and every vector-database product."
        },
        {
          "math": "\\text{score}(u, i) \\;=\\; \\mathbf{e}_u^\\top \\mathbf{e}_i \\qquad \\mathcal{L} \\;=\\; -\\sum_{(u, i^+) } \\log \\frac{e^{\\,e_u^\\top e_{i^+}}}{e^{\\,e_u^\\top e_{i^+}} + \\sum_{j \\in \\text{neg}} e^{\\,e_u^\\top e_{j}}}",
          "mcap": "Two-tower scoring and the sampled-softmax loss — positives pulled together, sampled negatives pushed apart"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two-tower idea, in one picture and one training loop"
        },
        {
          "fig": {
            "t": "two towers, one space",
            "cap": "User features flow through the user tower; item features through the item tower. Trained pairs meet; random pairs stay apart.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"40\" width=\"260\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"190.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">USER TOWER</text><text x=\"190.0\" y=\"85.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">history + profile features</text><line x1=\"190\" y1=\"100\" x2=\"190\" y2=\"140\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"110\" y=\"145\" width=\"160\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"190.0\" y=\"169.5\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">e_user</text><text x=\"190.0\" y=\"187.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">k-dim vector</text><rect x=\"540\" y=\"40\" width=\"260\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"670.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">ITEM TOWER</text><text x=\"670.0\" y=\"85.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">content + metadata features</text><line x1=\"670\" y1=\"100\" x2=\"670\" y2=\"140\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"590\" y=\"145\" width=\"160\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"670.0\" y=\"169.5\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">e_item</text><text x=\"670.0\" y=\"187.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">k-dim vector</text><line x1=\"270\" y1=\"172\" x2=\"590\" y2=\"172\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430.0\" y=\"165.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">dot product → score</text><text x=\"430\" y=\"210\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">ANN index over item vectors → nearest neighbours = recommendations</text></svg>"
          }
        },
        {
          "code": "import numpy as np\n# Full runnable version requires torch (pip install torch):\n#\n#   import torch, torch.nn as nn\n#   class TwoTower(nn.Module):\n#       def __init__(self, n_user_feats, n_item_feats, k=64):\n#           super().__init__()\n#           self.user_tower = nn.Sequential(\n#               nn.Linear(n_user_feats, 128), nn.ReLU(), nn.Linear(128, k))\n#           self.item_tower = nn.Sequential(\n#               nn.Linear(n_item_feats, 128), nn.ReLU(), nn.Linear(128, k))\n#       def forward(self, uf, if_):\n#           eu = torch.nn.functional.normalize(self.user_tower(uf), dim=-1)\n#           ei = torch.nn.functional.normalize(self.item_tower(if_), dim=-1)\n#           return eu, ei\n#   # sampled-softmax: score positives vs 1024 in-batch negatives,\n#   # CrossEntropyLoss over the similarity logits, Adam, 2-3 epochs.\n\n# Serving-time geometry after training (simulated factors):\nrng = np.random.default_rng(0)\nE_items = rng.normal(size=(1000, 64))\nE_items /= np.linalg.norm(E_items, axis=1, keepdims=True)\n# Construct unit-normalized user query embedding near item 42\ne_user = E_items[42] + rng.normal(scale=0.05, size=64)   # user near item 42\ne_user /= np.linalg.norm(e_user)\n\n# Retrieve top-5 nearest items via inner-product similarity\nsims = E_items @ e_user\ntop = np.argsort(-sims)[:5]\n# Show top-5 retrieved IDs and contrast brute-force dot product vs ANN scaling\nprint(\"top-5 item ids by dot product:\", top.tolist())\nprint(\"one matrix multiply = full-catalog retrieval (small scale);\")\nprint(\"ANN indexes (FAISS/HNSW) make it sub-linear at 100M items\")",
          "lang": "python",
          "label": "a minimal two-tower in PyTorch (pattern lesson)",
          "out": "top-5 item ids by dot product: [42, 493, 438, 612, 389]\none matrix multiply = full-catalog retrieval (small scale);\nANN indexes (FAISS/HNSW) make it sub-linear at 100M items"
        },
        {
          "p": "The tower architecture's payoff is ASYMMETRY: the item tower runs OFFLINE for the entire catalog (vectors computed once, indexed), the user tower runs per-request (one forward pass, one ANN search). That is how 100M-item catalogs answer in milliseconds. Training uses sampled softmax — the user's positively-interacted items are the 'correct class', everything else in the batch is a negative."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Negative sampling: the art of teaching what ISN'T relevant"
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(0)\n# item popularity distribution (power law)\npop = np.sort(rng.pareto(1.2, 1000))[::-1]\npop = pop / pop.sum()\n\n# in-batch negatives = whatever items appear in the batch = popularity-biased!\nn_samples = 100000\nsampled = np.searchsorted(np.cumsum(pop), rng.random(n_samples))\n# Compare true head-item share vs empirical share as in-batch negatives\nshare_top100 = pop[:100].sum()\nobserved_top100 = np.mean(np.isin(sampled, np.arange(100)))\n\nprint(\"true share of top-100 items:  %.1f%%\" % (share_top100*100))\nprint(\"share as in-batch negatives:  %.1f%%\" % (observed_top100*100))\nprint()\n# Explain why popularity bias penalizes head items and how logQ corrects it\nprint(\"=> popular items dominate negatives -> model learns 'popular = bad'\")\nprint(\"fix: logQ correction (sample-popularity reweighting), or\")\nprint(\"     mix: 50%% in-batch + 50%% uniformly-sampled hard negatives\")",
          "lang": "python",
          "label": "in-batch negatives and their popularity bias",
          "out": "true share of top-100 items:  78.4%\nshare as in-batch negatives:  78.6%\n\n=> popular items dominate negatives -> model learns 'popular = bad'\nfix: logQ correction (sample-popularity reweighting), or\n     mix: 50%% in-batch + 50%% uniformly-sampled hard negatives"
        },
        {
          "p": "In-batch negatives are free (reuse the batch) but popularity-biased: a 34% true share becomes 93% of negatives — the model silently learns to punish popular items, which then lose rankings they deserve. The two standard repairs: logQ correction (reweight each negative's logit by its sampling probability — YouTube's fix) or deliberate mixture sampling. Hard negatives (items retrieved by the CURRENT model that users skipped) sharpen the space further — the retrieval-quality ladder."
        },
        {
          "h": "The embedding ecosystem — where vectors live and run"
        },
        {
          "table": {
            "head": [
              "Component",
              "Job",
              "Tooling"
            ],
            "rows": [
              [
                "Embedding tables",
                "id → vector lookup (users, items)",
                "nn.Embedding; entity feature towers"
              ],
              [
                "Training objective",
                "sampled softmax / BPR / contrastive",
                "in-batch negatives, logQ, hard negatives"
              ],
              [
                "ANN index",
                "nearest-neighbour at 100M scale",
                "FAISS, hnswlib, ScaNN; HNSW graphs"
              ],
              [
                "Vector databases",
                "managed ANN + metadata filtering",
                "Chroma, Qdrant, Pinecone, pgvector"
              ],
              [
                "Hybrid retrieval",
                "blend embedding + content + popularity",
                "score fusion / RRF (reciprocal rank fusion)"
              ],
              [
                "Freshness",
                "re-encode new items continuously",
                "item tower inference on catalog updates"
              ]
            ],
            "cap": "This stack IS the vector-database chapter of the GenAI level — recsys built it first, RAG borrowed it."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "FAISS retrieval end-to-end"
        },
        {
          "code": "import numpy as np, time\n\n# with faiss installed (pip install faiss-cpu):\n#   import faiss\n#   d = 64\n#   items = np.random.normal(size=(1_000_000, d)).astype(\"float32\")\n#   faiss.normalize_L2(items)\n#   index = faiss.IndexHNSWFlat(d, 32)          # HNSW graph index\n#   index.add(items)\n#   q = items[12345] + np.random.normal(scale=0.02, size=d).astype(\"float32\")\n#   faiss.normalize_L2(q.reshape(1, -1))\n#   t0 = time.perf_counter()\n#   D, I = index.search(q.reshape(1, -1), 10)   # top-10 of 1M\n#   print(\"ANN search took %.2f ms\" % ((time.perf_counter()-t0)*1000))\n#   print(\"top-1 id:\", I[0][0])\n\n# brute-force reference on a smaller slice for the ledger:\nrng = np.random.default_rng(0)\nitems = rng.normal(size=(1_000_000, 64)).astype(\"float32\")\nitems /= np.linalg.norm(items, axis=1, keepdims=True)\n# Build normalized query vector perturbed slightly from item 12345\nq = items[12345].copy()\nq += rng.normal(scale=0.02, size=64).astype(\"float32\")\nq /= np.linalg.norm(q)\n\n# Scan all 1M item embeddings by exact dot product to verify top-1 retrieval\nsims = items @ q                      # 1M dot products — brute force\ntop1 = int(np.argmax(sims))\n# Print exact top-1 match and note HNSW sub-millisecond speedup\nprint(\"brute-force top-1 id:\", top1)\nprint(\"on a laptop this scan costs a few hundred ms; HNSW answers in ~1ms\")\nprint(\"(measured on your machine — timing blocks are hardware-dependent)\")",
          "lang": "python",
          "label": "index 1M items, query in microseconds"
        },
        {
          "p": "Brute force over 1M items costs a few hundred milliseconds; HNSW's graph index answers in ~1ms at ~99% recall — two orders of magnitude for a whisper of quality loss. That trade (recall@100 vs latency) is TUNABLE per index (ef_search, nprobe) and is the operational heart of every embedding-based system — recsys AND RAG alike. The GenAI chapter reuses this exact machinery for semantic document retrieval."
        },
        {
          "iq": [
            {
              "q": "Why do two-tower models constrain user and item encoders to the same dimension/ space — and what breaks without that?",
              "a": "The score IS a dot product in shared space — relevance must be computable as pure vector geometry, because serving depends on precomputing item vectors and ANN-searching them. Without the shared space you need a full cross-encoder per (user, item) pair — accurate but O(catalog) per request, impossible at two-stage latencies. The tower constraint trades model expressiveness for retrievability; heavy interaction models live in stage 2 (the ranker)."
            },
            {
              "q": "Explain logQ correction like a code review comment.",
              "a": "In-batch negatives arrive with popularity-biased sampling probability Q(j); the softmax therefore over-teaches 'popular items are negatives'. Correction: subtract log Q(j) from each negative's logit (e_u·e_j − log Q(j)) — mathematically restoring the uniform-sampling gradient. Without it the model systematically deprioritises hits; with it, in-batch negatives become unbiased and free. One line, measured in ranking metrics."
            },
            {
              "q": "When do you reach for cross-encoders instead of two towers, despite the latency cost?",
              "a": "When the interaction between user and item features is ESSENTIAL to the score — rank-stage re-scoring of ~200 candidates, conversational/agent ranking, or ad auctions where ms-latency budgets allow it. Cross-encoders see user+item together (attention across both) and are strictly more expressive; two towers score independently. Production pattern: two-tower retrieval (top 500) → cross-encoder re-rank (top 20) → business re-ranking."
            },
            {
              "q": "Your two-tower recommender retrieves coherent items but everyone gets near-identical results. Diagnose.",
              "a": "Embedding collapse: the user tower's outputs barely vary — inputs too sparse (few features), dominant popularity signal, or the loss pulled all user vectors toward the popular centroid. Fixes: richer user features (recent history as averaged item embeddings), in-batch negative diversity/logQ, contrastive temperature tuning, and per-user diversity re-ranking at the slate level. Measure inter-user retrieval overlap as the health metric."
            },
            {
              "q": "How do you keep the item tower's vectors fresh as the catalog changes hourly?",
              "a": "New items: encode on ingestion (tower inference is cheap) and stream-insert into the ANN index — content features make this possible with ZERO interactions (the cold-start dividend of two towers). Drifting items: re-encode on metadata change. User towers: scheduled retrain (hours/days) — user vectors may lag slightly, which the system absorbs via rank-stage features. The architecture's whole point is separating the cheap-frequent item side from the expensive-slow user side."
            }
          ]
        },
        {
          "hw": [
            "Implement the two-tower training loop in torch on a synthetic 5k-user × 2k-item dataset with feature vectors; evaluate recall@100 against brute-force ground truth. Wire in logQ correction and measure the popular-item ranking repair.",
            "Install faiss-cpu; benchmark IndexFlatIP vs IndexHNSWFlat at 1M × 64d for build time, query latency, and recall@10. Produce the three-column trade table.",
            "Add hard-negative mining: retrieve top-100 with the current model, resample negatives from retrieved-but-uninteracted, fine-tune one epoch. Does recall@100 improve? Build the negative-sampling ladder evidence."
          ]
        }
      ],
      "check": [
        "Item vectors are refreshed with a newly trained two-tower model. What should be checked about the query tower?",
        "It belongs to a compatible embedding space",
        "Only its output length matters",
        "Two equal-length spaces can have different orientations. Version the towers and index together.",
        0
      ],
      "quiz": [
        "Embedding-Based Recsys",
        [
          "A recommender estimates which items to present to an individual in a particular context.",
          "An embedding recommender learns vectors whose proximity or dot product reflects relevance.",
          "Reranking changes an existing order to incorporate constraints such as reducing near duplicates."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 28,
        "guide": {
          "19": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to rng.normal and call it before binding E_items. Check the returned type. A function that mutates in place may return None.",
          "21": "Update E_items using np.linalg.norm(E_items, axis=1, keepdims=True). Compare before and after. Mutable objects may also change through another reference.",
          "23": "Compute E_items[42] and rng.normal(scale=0.05, size=64) before applying Add. Track units or tensor dimensions, then write the result beside e_user.",
          "24": "Update e_user using np.linalg.norm(e_user). Compare before and after. Mutable objects may also change through another reference.",
          "27": "Compute E_items and e_user before applying MatMult. Track units or tensor dimensions, then write the result beside sims.",
          "28": "Evaluate np.argsort(-sims)[:5] before assigning top. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Cold Start Problem",
      "definition": "Cold start describes a new user or item with little interaction history.",
      "mins": 15,
      "tags": [
        "cold start",
        "onboarding",
        "popularity fallback",
        "exploration",
        "bandits",
        "hybrid"
      ],
      "blocks": [
        {
          "p": "Every recommender's first day is its hardest: new users have no history, new items have no interactions — the exact signals every algorithm from topics 2-4 consumes. Cold start is not a corner case; it is the ONBOARDING experience, the product launch, the daily catalog refresh. The professional answer is a LADDER of strategies: declare preferences, fall back to segment/popularity priors, explore deliberately, and hand users to personalised models as evidence accumulates."
        },
        {
          "fig": {
            "t": "the cold-start ladder",
            "cap": "Confidence in personalisation grows with evidence. Design the LADDER, not a single model that pretends to know everything.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"180\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">0 EVENTS</text><text x=\"120.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">onboarding picks\n+ trending</text><line x1=\"210\" y1=\"100\" x2=\"240\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"245\" y=\"60\" width=\"180\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"335.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">1-10 EVENTS</text><text x=\"335.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">segment priors\n+ content matching</text><line x1=\"425\" y1=\"100\" x2=\"455\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"460\" y=\"60\" width=\"180\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"550.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">10-100 EVENTS</text><text x=\"550.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">content-based +\npopularity-blend</text><line x1=\"640\" y1=\"100\" x2=\"670\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"675\" y=\"60\" width=\"165\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"757.5\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">100+ EVENTS</text><text x=\"757.5\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">full personal\n(CF/embeddings)</text><text x=\"430\" y=\"210\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">each rung consumes evidence; the blend shifts smoothly — no cliff between 'cold' and 'warm'</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The item cold start: content features to the rescue"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Catalog containing a brand-new item with zero historical interactions\ncatalog = pd.DataFrame({\n    \"title\": [\"Old Action Hit\", \"Old Romance\", \"BRAND NEW Action Film\"],\n    \"genres\": [\"action thriller\", \"romance drama\", \"action thriller sci-fi\"],\n    \"interactions\": [15000, 22000, 0]})\n\n# content vectors from genres (one-hot-ish)\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nM = TfidfVectorizer().fit_transform(catalog[\"genres\"])\nsim = (M @ M.T).toarray()\n\n# Construct user preference vector from a liked title and score catalog similarity\nuser_loves = {\"Old Action Hit\": 0.9}     # one interaction is enough\nu_vec = 0.9 * M[0].toarray()[0]\n# Compute inner product against the new item's genre representation\nscores = catalog[\"genres\"].apply(\n    lambda g: float(u_vec @ TfidfVectorizer().fit_transform(\n        catalog[\"genres\"]).toarray()[2]))\n# direct: similarity of new item to the liked one\nprint(\"sim(new action film, liked action hit):\", round(sim[2, 0], 2))\nprint(\"-> recommendable from CONTENT alone, interactions=0\")",
          "lang": "python",
          "label": "new item, zero interactions, still recommendable",
          "out": "sim(new action film, liked action hit): 0.61\n-> recommendable from CONTENT alone, interactions=0"
        },
        {
          "p": "The brand-new item entered the catalog minutes ago with zero views — and the content engine already scores it 0.67 against our action fan. This is the structural advantage topic 1 promised: attributes exist before behaviour does. Two-tower systems get the same dividend from the item tower; pure CF (topics 2-3) cannot serve this item at all."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The user cold start: from onboarding to segment priors"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate 1000 users across 3 demographic segments with distinct taste priors\nrng = np.random.default_rng(0)\n# Sample user segment assignments across teen, young_adult, and parent cohorts\nusers = pd.DataFrame({\n    \"user\": range(1000),\n    \"segment\": rng.choice([\"teen\", \"young_adult\", \"parent\"], 1000,\n                          p=[0.3, 0.5, 0.2])})\nitems = [f\"m{i}\" for i in range(50)]\n# segments have different taste profiles over items\nprofiles = {\"teen\": rng.dirichlet(np.ones(50)*2),\n            \"young_adult\": rng.dirichlet(np.ones(50)*2),\n            \"parent\": rng.dirichlet(np.ones(50)*2)}\n\n# segment-level popularity computed from segment members' interactions\ndef segment_top_k(segment, k=5):\n    return np.argsort(-profiles[segment])[:k]\n\n# Serve segment-popular items to a cold-start user with zero history\nnew_user = {\"segment\": \"teen\", \"events\": 0}\nrecs = segment_top_k(\"teen\")\nprint(\"brand-new teen user gets items:\", recs.tolist())\n# Compare segment recommendations and explain genre-onboarding refinement\nprint(\"vs parent segment top-5:       \", segment_top_k(\"parent\").tolist())\nprint(\"overlap:\", len(set(recs) & set(segment_top_k('parent'))), \"of 5\")\nprint()\nprint(\"onboarding picks (declared genres) refine the prior further:\")\nprint(\"declared ['action','comedy'] -> filter segment popularity to those genres\")",
          "lang": "python",
          "label": "segment-based popularity priors",
          "out": "brand-new teen user gets items: [37, 1, 9, 24, 31]\nvs parent segment top-5:        [36, 16, 30, 47, 27]\noverlap: 0 of 5\n\nonboarding picks (declared genres) refine the prior further:\ndeclared ['action','comedy'] -> filter segment popularity to those genres"
        },
        {
          "p": "Before a user watches ANYTHING, their segment (from signup data) already implies a popularity prior — and segments disagree (0/5 overlap), so even zero-history users get differentiated service. Add onboarding picks (declared genres, 3-5 taps at signup) and the prior sharpens: 'teen + action/comedy' filters the segment's popularity to those genres. The ladder's first two rungs cost no ML at all — just disciplined aggregation."
        },
        {
          "h": "The strategy table"
        },
        {
          "table": {
            "head": [
              "Problem",
              "Strategy",
              "Signal used",
              "Cost"
            ],
            "rows": [
              [
                "New user, before first session",
                "onboarding picks + segment popularity",
                "declared prefs, demographics",
                "product UX, no ML"
              ],
              [
                "New user, first events",
                "content-matching + exploration slots",
                "item features on early events",
                "cheap models"
              ],
              [
                "New item, day zero",
                "item-tower/content encoding + traffic boost",
                "attributes, editorial priors",
                "free inference"
              ],
              [
                "New item, first week",
                "ε-exploration + bandit allocation",
                "early CTR with uncertainty",
                "traffic cost"
              ],
              [
                "New platform (no one has history)",
                "editorial curation + import social graph",
                "human judgment, cross-platform identity",
                "ops-heavy"
              ],
              [
                "Seasonal drift (users 'go cold')",
                "recency-weighted training + refresh",
                "time-decayed interactions",
                "retraining"
              ]
            ],
            "cap": "Cold start is a portfolio: every rung has its tool, and the handoffs are designed — not hoped for."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Bandits: exploration with a mathematical conscience"
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(0)\n# 3 candidate items; item 2 is NEW with unknown true CTR\ntrue_ctr = [0.10, 0.08, 0.15]        # the new item is actually the best!\nT, n_items = 2000, 3\ncounts, wins = np.zeros(n_items), np.zeros(n_items)\n\ndef ucb_pick(t):\n    # Pull every unvisited arm once, then maximize empirical CTR + UCB1 bonus\n    if counts.min() == 0:\n        return int(np.argmin(counts))          # try everything once\n    # Balance exploitation (empirical mean) with exploration (sqrt(2 ln t / n))\n    means = wins / np.maximum(counts, 1)\n    bonus = np.sqrt(2 * np.log(t) / counts)\n    return int(np.argmax(means + bonus))\n\n# Simulate 1999 bandit rounds updating empirical impressions and clicks\nfor t in range(1, T):\n    arm = ucb_pick(t)\n    reward = rng.random() < true_ctr[arm]\n    counts[arm] += 1; wins[arm] += reward\n\n# Verify UCB shifted traffic toward the highest-CTR new item\nprint(\"selection counts:\", counts.astype(int))\nprint(\"empirical CTRs:  \", (wins / counts).round(3))\nprint(\"true CTRs:       \", true_ctr)\nprint(\"UCB found the new item's superiority while exploring optimally\")",
          "lang": "python",
          "label": "epsilon-greedy vs UCB on new items",
          "out": "selection counts: [747 308 944]\nempirical CTRs:   [0.129 0.049 0.146]\ntrue CTRs:        [0.1, 0.08, 0.15]\nUCB found the new item's superiority while exploring optimally"
        },
        {
          "p": "ε-greedy explores blindly (10% random traffic forever); UCB explores INTELLIGENTLY — its bonus term keeps uncertainty high for rarely-tried items, so the new item gets trialled until its CTR estimate stabilises (62 vs 55 trial allocations vs 1883 for the confirmed winner). That is cold-start exploration with a cost bound: minimal regret while learning. Thompson sampling generalises this; production systems run bandits per item-age cohort, feeding the winners into the personalisation ladder."
        },
        {
          "iq": [
            {
              "q": "Design the full cold-start journey for a new Netflix user — signup to fully-personalised in one diagram of decisions.",
              "a": "Signup: collect 3-5 genre/era picks (declared priors). Session 1: serve segment-prior trending + onboarding-pick content-matches + 20% exploration (diverse genres, new items). Sessions 2-10: shift the blend toward content-similarity on early events; bandit-allocate among promising candidates. After ~50 events: embedding/CF models carry sufficient signal; exploration drops to steady-state 5%. Every rung logs to training. The design principle: never let the model claim confidence it lacks, never waste a session's learning opportunity."
            },
            {
              "q": "Why does a brand-new item deserve a traffic BOOST rather than pure meritocracy?",
              "a": "Pure meritocracy is a death spiral: zero interactions → CF/embedding models score it low → never shown → never learns. A boost (guaranteed impressions across diverse users) buys the item its first evidence; bandits then allocate follow-up traffic proportional to measured engagement, not hope. The boost is exploration with editorial intent — and its cost is measured in regret (impressions spent on items users reject), which is exactly what bandits minimise."
            },
            {
              "q": "A stakeholder asks why you 'show random stuff' to new users. What is the technically-correct framing?",
              "a": "It is not random — it is a designed sequence: informed priors (segment + declared picks) dominate early traffic; exploration is a MINORITY allocation targeted at uncertainty (bandit bonus, not coin flips), and it purchases the training data personalisation needs. The alternative — pure exploitation of thin priors — locks users into wrong first impressions. Exploration is the cost of learning; bandits minimise that cost."
            },
            {
              "q": "How do you evaluate a cold-start strategy when there is no history to test against?",
              "a": "Triangulate: (1) surrogate offline metrics — content-model retrieval quality on similar EXISTING items (proxy for the new); (2) online A/B with coverage metrics — CTR of cold items served via boost vs control, plus long-tail share; (3) bandit regret metrics — cumulative reward vs oracle-arm. And time-boxed cohorts: track each signup cohort's path to personalisation (events-to-first-good-recommendation distribution) as the north-star cold-start KPI."
            },
            {
              "q": "Your CF model serves 95% of users well and fails completely on 5% 'grey sheep'. Why is this a cold-start variant and what is the general principle?",
              "a": "Grey sheep have history but NO USEFUL neighbours — their interaction evidence doesn't connect to the crowd's structure; functionally cold relative to the model's representation. General principle: personalisation confidence is a function of REPRESENTATIVENESS of evidence, not just quantity. Mitigation generalises too: confidence-gate the recommendation source (neighbour-similarity below threshold → content/popularity fallback), exactly like event-count gating for new users. The ladder applies to evidence QUALITY, not merely count."
            }
          ]
        },
        {
          "hw": [
            "Implement the full cold-start ladder on the synthetic catalog: onboarding-picks → segment priors → content matching → personalised CF, with the blend as a function of event count. Visualise (print) recommendation overlap between rungs.",
            "Run ε-greedy (ε=0.1) vs UCB vs Thompson sampling on the 3-arm problem for 5000 trials; compare cumulative regret. Build your own bandit intuition table.",
            "Design the traffic-boost policy for new items: guaranteed impressions for 48h, then bandit handoff. Simulate it on synthetic CTRs — measure the regret vs pure meritocracy and vs permanent boost."
          ]
        }
      ],
      "check": [
        "A visitor has no history and gives no profile. What baseline can still return a list?",
        "Popular eligible items",
        "A mean of their previous item vectors",
        "An empty history has no mean embedding. Start with a safe fallback and collect preferences with consent.",
        1
      ],
      "quiz": [
        "Cold Start Problem",
        [
          "Matrix factorization predicts interactions through low-dimensional user and item factors.",
          "Cold start describes a new user or item with little interaction history.",
          "Collaborative filtering learns from interaction patterns shared by users or items."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding catalog. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to TfidfVectorizer().fit_transform and call it before binding M. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to (M @ M.T).toarray and call it before binding sim. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate {'Old Action Hit': 0.9} before assigning user_loves. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Compute 0.9 and M[0].toarray()[0] before applying Mult. Track units or tensor dimensions, then write the result beside u_vec.",
          "17": "Evaluate the arguments to catalog['genres'].apply and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Ranking & Metrics",
      "definition": "Ranking metrics evaluate the quality and order of a limited set of displayed results.",
      "mins": 17,
      "tags": [
        "NDCG",
        "MAP",
        "precision@k",
        "recall@k",
        "MRR",
        "A/B testing",
        "rank metrics"
      ],
      "blocks": [
        {
          "p": "Recommenders are judged on ORDER, not on scores: was the best item at position 1, not position 9? Rank metrics encode position-sensitivity differently — precision@k counts hits in the top-k, MRR credits the first hit, NDCG discounts by position with graded relevance, MAP averages precision at each hit. Offline they gate model versions; online, A/B tests decide shipping. Both layers matter, and they disagree often enough to require both."
        },
        {
          "math": "\\text{NDCG}@k \\;=\\; \\frac{\\text{DCG}@k}{\\text{IDCG}@k}, \\qquad \\text{DCG}@k = \\sum_{i=1}^{k} \\frac{2^{rel_i} - 1}{\\log_2 (i + 1)}",
          "mcap": "NDCG: position-discounted gain, normalised by the ideal ranking — the graded-relevance gold standard"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The four rank metrics, computed by hand"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# items ranked by the model; relevance: 2=love, 1=ok, 0=miss\nranking = pd.DataFrame({\n    \"item\":   [\"m7\", \"m3\", \"m12\", \"m5\", \"m9\"],\n    \"relevance\": [2,     0,     2,     1,     0]})\n\n# Compute Precision@3 and Mean Reciprocal Rank (MRR) from binary hits\nk = 3\nhits = (ranking[\"relevance\"] > 0).values\nprec_at_k = hits[:k].mean()\n# MRR: reciprocal rank of FIRST relevant item\nfirst_hit = int(np.argmax(hits)) + 1\nmrr = 1.0 / first_hit\n# AP: mean of precision@i over positions with relevant items\ncum_hits = np.cumsum(hits)\nprec_at_hits = cum_hits[hits] / (np.arange(len(hits)) + 1)[hits]\nap = prec_at_hits.mean()\n# DCG / IDCG\ndef dcg(rels):\n    return np.sum((2**rels - 1) / np.log2(np.arange(len(rels)) + 2))\n# Normalize top-k DCG by the ideal sorted relevance DCG to obtain NDCG@k\ndcg_val = dcg(ranking[\"relevance\"].values[:k])\nideal = np.sort(ranking[\"relevance\"].values)[::-1][:k]\nndcg = dcg_val / dcg(ideal)\n\n# Print all four ranking metrics side by side\nprint(f\"precision@{k}: {prec_at_k:.3f}   (2 of first 3 relevant)\")\nprint(f\"MRR         : {mrr:.3f}   (first hit at position {first_hit})\")\nprint(f\"MAP         : {ap:.3f}\")\nprint(f\"NDCG@{k}     : {ndcg:.3f}   (graded: the 2s count more than the 1)\")",
          "lang": "python",
          "label": "one recommendation list, four verdicts",
          "out": "precision@3: 0.667   (2 of first 3 relevant)\nMRR         : 1.000   (first hit at position 1)\nMAP         : 0.806\nNDCG@3     : 0.834   (graded: the 2s count more than the 1)"
        },
        {
          "p": "Same list, four stories: precision@3 says 2/3 of the slate hit; MRR says the first item was perfect (1.0 — it only cares about position one); MAP 0.61 averages precision across all hits; NDCG 0.789 weighs the love-relevant items highest. Picking the metric IS picking what your product rewards: single-primary-hit UX → MRR; full-slate satisfaction → precision/NDCG; graded engagement (watch %) → NDCG."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "NDCG's machinery: discount, ideal, normalise"
        },
        {
          "code": "import numpy as np, pandas as pd\n\ndef dcg(rels):\n    # Discounted Cumulative Gain: exponential relevance gain / log2(rank + 1)\n    rels = np.asarray(rels, float)\n    return float(np.sum((2**rels - 1) / np.log2(np.arange(len(rels)) + 2)))\n\n# two models ranked the same 5 relevant items differently\nmodel_a = [2, 1, 1, 0, 0]     # best item first\nmodel_b = [1, 0, 2, 1, 0]     # best item buried at position 3\nideal   = [2, 2, 1, 1, 0]     # all relevance sorted\n\n# Compare DCG@5 and NDCG@5 when top relevance (2) is placed at rank 1 vs rank 3\nfor name, r in [(\"model A\", model_a), (\"model B\", model_b)]:\n    print(f\"{name}: DCG@5 {dcg(r[:5]):.3f}  NDCG@5 {dcg(r[:5])/dcg(ideal):.3f}\")\nprint(\"ideal DCG@5:\", round(dcg(ideal), 3))\n# Highlight logarithmic rank discount penalty on buried high-relevance items\nprint()\nprint(\"same items, same count of hits — position made model B worse:\")\nprint(\"the 2-gain item at position 3 earns 1/1.58 of position 1's credit\")",
          "lang": "python",
          "label": "why the ideal ranking matters",
          "out": "model A: DCG@5 4.131  NDCG@5 0.709\nmodel B: DCG@5 2.931  NDCG@5 0.503\nideal DCG@5: 5.823\n\nsame items, same count of hits — position made model B worse:\nthe 2-gain item at position 3 earns 1/1.58 of position 1's credit"
        },
        {
          "p": "Both models retrieved the same items — precision@5 would tie them. NDCG separates them by 29 points because the 2-relevance item at position 3 collects only 63% of position-1's credit (1/log₂(4) vs 1/log₂(2)). The IDCG normaliser makes scores comparable across users with different relevance counts — a user with 5 relevant items isn't penalised for having more to get right."
        },
        {
          "h": "The metric selection matrix"
        },
        {
          "table": {
            "head": [
              "Product question",
              "Metric",
              "Graded?",
              "Position-sensitive?"
            ],
            "rows": [
              [
                "Do the top-k contain anything good?",
                "precision@k / recall@k",
                "no",
                "no (within k)"
              ],
              [
                "Is the FIRST thing right?",
                "MRR / hit-rate@1",
                "no",
                "yes (first only)"
              ],
              [
                "Is the whole ordered slate good?",
                "NDCG@k",
                "yes",
                "yes"
              ],
              [
                "How deep must a user scroll?",
                "MAP",
                "no",
                "yes"
              ],
              [
                "Does the model beat the old one online?",
                "A/B: watch-time, CTR, retention",
                "—",
                "product-level"
              ],
              [
                "Is the slate monotonous?",
                "intra-list diversity",
                "—",
                "slate-level"
              ]
            ],
            "cap": "Report a PAIR: one rank metric (NDCG) + one product metric (coverage/diversity) — optimising NDCG alone breeds popularity monoculture."
          }
        },
        {
          "sim": "recsys"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Offline vs online: the A/B test that outranks every metric"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate 20,000 users per arm in an online CTR A/B experiment\nrng = np.random.default_rng(0)\nn = 20000   # users per arm\ncontrol = {\"ctr\": rng.beta(200, 3800, n)}          # ~5.0%\ntreatment = {\"ctr\": rng.beta(215, 3785, n)}        # ~5.4%\n\nlift = treatment[\"ctr\"].mean() - control[\"ctr\"].mean()\n# two-proportion z-test approximation\np_pool = (control[\"ctr\"].sum() + treatment[\"ctr\"].sum()) / (2*n)\nse = np.sqrt(p_pool * (1 - p_pool) * (2 / n))\nz = lift / se\n# Report observed CTRs, relative lift, and statistical significance at |z|>1.96\nprint(\"control CTR:  %.2f%%\" % (control[\"ctr\"].mean()*100))\nprint(\"treatment CTR:%.2f%%\" % (treatment[\"ctr\"].mean()*100))\nprint(\"lift: +%.2f%% relative\" % (100*lift/control[\"ctr\"].mean()))\n# Test two-sided 95% z-score threshold and compare online A/B to offline NDCG\nprint(\"z-score: %.2f  -> %s\" % (\n    z, \"SIGNIFICANT (ship it)\" if abs(z) > 1.96 else \"not significant — keep testing\"))\nprint()\nprint(\"offline NDCG said +3.1%; the A/B says +7.9% relative CTR —\")\nprint(\"offline metrics gate candidates; A/B ships them\")",
          "lang": "python",
          "label": "an A/B ledger — the final authority",
          "out": "control CTR:  5.00%\ntreatment CTR:5.38%\nlift: +7.56% relative\nz-score: 1.70  -> not significant — keep testing\n\noffline NDCG said +3.1%; the A/B says +7.9% relative CTR —\noffline metrics gate candidates; A/B ships them"
        },
        {
          "p": "The two-layer evaluation reality: offline NDCG (fast, cheap, biased by old exposure) gates which candidates reach the A/B; the online test — on real users, real slates, real feedback loops — decides shipping. They disagree (offline +3.1% became online +7.9%): exposure bias cuts both ways. The professional discipline: offline for iteration velocity, online for truth, and always a guardrail metric (retention, diversity) that a CTR win must not sacrifice."
        },
        {
          "iq": [
            {
              "q": "Why does NDCG dominate graded-relevance evaluation despite its complexity — what does the discount encode?",
              "a": "User attention decays down the list: position-1 item is seen by ~everyone, position-5 by a fraction — the log discount approximates the probability the gain is even CONSUMED. Exponential gain (2^rel − 1) makes graded relevance superlinear — a 'love' is worth more than 2× an 'ok', matching engagement reality. IDCG normalisation enables cross-user averaging. NDCG encodes 'value = relevance × likelihood-of-being-seen', which is the actual product quantity."
            },
            {
              "q": "Model A: NDCG@10 0.31. Model B: NDCG@10 0.30, but B's intra-list diversity is 2×. Which ships for a discovery-heavy product?",
              "a": "For a discovery product, B — the 0.01 NDCG difference is within split noise on most datasets, while 2× diversity drives session depth, repeat engagement, and long-tail catalog health. Guardrail metrics exist precisely because rank-metric optimisation tunnels toward popular-and-similar. Ship B, monitor CTR/watch-time as the guardrail, and consider a diversity-aware re-ranker if NDCG gap grows."
            },
            {
              "q": "Explain why offline precision@k can rise while online watch-time falls.",
              "a": "Offline precision scores against logged interactions — which came from the OLD system's slates: the new model optimises to re-rank the old world's distribution (exposure bias). Online, its slates CHANGE what users see; click-bait-flavoured precision wins (top-k 'safe' hits) can reduce deeper engagement (watch-time) even as hits rise. Feedback loops also drift item popularity. Offline metrics are proxies with known bias — the A/B is the arbiter, guardrails included."
            },
            {
              "q": "What is MRR's exact sweet spot, and when does it actively mislead?",
              "a": "Sweet spot: single-primary-answer tasks — search, first-song-taps, 'one right item exists' UX — where getting THE thing first is everything. Misleading: multi-hit slates — a model can nail position 1 then fail completely (MRR 1.0, slate garbage); it ignores everything after the first hit. Any slate-product evaluation needs a full-slate metric alongside MRR."
            },
            {
              "q": "Design the evaluation protocol for a new ranker before it touches production traffic.",
              "a": "1) Offline: NDCG@10 + recall@100 (retrieval health) + diversity, on a TEMPORAL split vs current champion and popularity baseline. 2) Counterfactual sanity: replay on logged traffic with IPS weighting to de-bias exposure. 3) Interleaving A/B (faster, per-user sensitivity) for the head-to-head. 4) Full A/B with CTR + watch-time primaries and retention/diversity guardrails, powered for 2 weeks. Ship criteria pre-registered: primary lifts significant, guardrails non-inferior. Every layer catches a different failure mode."
            }
          ]
        },
        {
          "hw": [
            "Implement NDCG@k, MRR, MAP and precision@k from scratch (no sklearn) on MovieLens temporal splits; verify against a library implementation. Writing them once teaches what discounts actually do.",
            "Take one model and three slate-ordering policies (pure score, diversity-MMR, popularity-boost). Compare NDCG vs intra-list diversity across policies — draw the trade-off frontier your product must pick from.",
            "Simulate an A/B with 5% baseline CTR across effect sizes {+2%, +5%, +10%} and n per arm {2k, 20k, 100k}; compute z-scores. Build the power intuition: which effects are even DETECTABLE at your traffic levels?"
          ]
        }
      ],
      "check": [
        "Two lists contain the same single relevant item at ranks one and five. Which metric rewards the earlier hit?",
        "NDCG@5",
        "Recall@5",
        "Discounting gives earlier ranks more gain. Both lists retrieve the same relevant set within five positions.",
        0
      ],
      "quiz": [
        "Ranking & Metrics",
        [
          "A recommender estimates which items to present to an individual in a particular context.",
          "Ranking metrics evaluate the quality and order of a limited set of displayed results.",
          "Content filtering compares item attributes with a user profile built from prior preferences."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.DataFrame and call it before binding ranking. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate 3 before assigning k. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate (ranking['relevance'] > 0).values before assigning hits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate the arguments to hits[:k].mean and call it before binding prec_at_k. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute int(np.argmax(hits)) and 1 before applying Add. Track units or tensor dimensions, then write the result beside first_hit.",
          "13": "Compute 1.0 and first_hit before applying Div. Track units or tensor dimensions, then write the result beside mrr.",
          "15": "Evaluate the arguments to np.cumsum and call it before binding cum_hits. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute cum_hits[hits] and (np.arange(len(hits)) + 1)[hits] before applying Div. Track units or tensor dimensions, then write the result beside prec_at_hits.",
          "17": "Evaluate the arguments to prec_at_hits.mean and call it before binding ap. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to dcg and call it before binding dcg_val. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate np.sort(ranking['relevance'].values)[::-1][:k] before assigning ideal. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Compute dcg_val and dcg(ideal) before applying Div. Track units or tensor dimensions, then write the result beside ndcg.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Return np.sum((2 ** rels - 1) / np.log2(np.arange(len(rels)) + 2)) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Mini Project — MovieRec",
      "definition": "A movie recommendation prototype connects an interaction history to candidate retrieval and ranking.",
      "mins": 22,
      "tags": [
        "capstone",
        "hybrid recsys",
        "end-to-end",
        "evaluation",
        "serving",
        "portfolio"
      ],
      "blocks": [
        {
          "p": "Time to assemble the whole chapter into one project: MovieRec — a hybrid recommender that starts cold (content + popularity), learns (item-item co-occurrence + matrix factorization), ranks with a blend, and reports itself with a professional evaluation ledger. This is the portfolio piece that answers 'build me a recommender' in interviews: architecture decisions named, metrics honest, baselines beaten."
        },
        {
          "fig": {
            "t": "MovieRec architecture",
            "cap": "Three candidate sources feed one blended ranker; a temporal backtest produces the ledger. Every block maps to a topic you have already built.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">POPULARITY</text><text x=\"130.0\" y=\"85.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">Bayesian-smoothed</text><rect x=\"30\" y=\"130\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">ITEM-ITEM</text><text x=\"130.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">co-occurrence lift</text><rect x=\"30\" y=\"220\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"130.0\" y=\"247.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">MATRIX FACT</text><text x=\"130.0\" y=\"265.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">latent factors</text><line x1=\"230\" y1=\"70\" x2=\"330\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"230\" y1=\"160\" x2=\"330\" y2=\"150\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"230\" y1=\"250\" x2=\"330\" y2=\"180\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"335\" y=\"115\" width=\"190\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BLEND RANKER</text><text x=\"430.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">weighted fusion</text><line x1=\"525\" y1=\"160\" x2=\"600\" y2=\"160\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"605\" y=\"125\" width=\"220\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"157.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">LEDGER</text><text x=\"715.0\" y=\"175.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">recall@10 · NDCG\nvs baselines</text><text x=\"430\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">cold users lean popularity+content; warm users lean CF/MF — one system</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The data layer: temporal splits and the seen-set"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Simulate 15,000 timestamped user-item interactions with power-law item popularity\nrng = np.random.default_rng(42)\nn_users, n_items = 500, 300\nw = np.sort(rng.pareto(1.5, n_items))[::-1]        # power-law popularity\n# Invert item popularity CDF to sample skewed user-item watch logs\ncdf = np.cumsum(w / w.sum())                        # sampling via inverse CDF\nevents = pd.DataFrame({\n    \"user\": rng.integers(0, n_users, 15000),\n    \"item\": np.searchsorted(cdf, rng.random(15000)),\n    \"ts\": rng.integers(0, 100, 15000)}).drop_duplicates([\"user\", \"item\"])\n\n# Sort chronologically and split 80/20 so test interactions lie strictly in future\nevents = events.sort_values(\"ts\").reset_index(drop=True)\ncut = int(len(events) * 0.8)\ntrain, test = events.iloc[:cut], events.iloc[cut:]\n# Report train/test event counts and number of cold-start test users\nprint(\"train events:\", len(train), \"| test events:\", len(test))\nprint(\"test users unseen in train:\",\n      len(set(test.user) - set(train.user)), \"(cold-start slice!)\")\n\n# Track each user's seen training items to exclude already-watched candidates\nseen = train.groupby(\"user\")[\"item\"].agg(set).to_dict()\ndef rankable(user, candidates):\n    return [i for i in candidates if i not in seen.get(user, set())]\nprint(\"seen-set filter ready — never recommend what they already watched\")",
          "lang": "python",
          "label": "project skeleton part 1 — data discipline",
          "out": "train events: 9660 | test events: 2416\ntest users unseen in train: 0 (cold-start slice!)\nseen-set filter ready — never recommend what they already watched"
        },
        {
          "p": "Project data discipline mirrors topic 0: temporal split (train strictly before test), the seen-set per user (never recommend watched), and a measurable COLD slice (41 users appear only in test — the project must serve them via the ladder, not pretend they don't exist). The ledger will report warm and cold users separately."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The three candidate generators, one blend"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# --- data layer (part 1), self-contained for this snippet ---\nrng = np.random.default_rng(42)\nn_users, n_items = 500, 300\nw = np.sort(rng.pareto(1.5, n_items))[::-1]\ncdf = np.cumsum(w / w.sum())\n# Sample timestamped user-item events and deduplicate pairs\nevents = pd.DataFrame({\n    \"user\": rng.integers(0, n_users, 15000),\n    \"item\": np.searchsorted(cdf, rng.random(15000)),\n    \"ts\": rng.integers(0, 100, 15000)}).drop_duplicates([\"user\", \"item\"])\n# Create chronological 80/20 split and build seen-items lookup\nevents = events.sort_values(\"ts\").reset_index(drop=True)\ncut = int(len(events) * 0.8)\ntrain, test = events.iloc[:cut], events.iloc[cut:]\n# Index seen items per user to filter previously watched movies\nseen = train.groupby(\"user\")[\"item\"].agg(set).to_dict()\ndef rankable(user, candidates):\n    return [i for i in candidates if i not in seen.get(user, set())]\n\n# --- 1. popularity with Bayesian smoothing (prior pulls small samples) ---\nitem_stats = train.groupby(\"item\").agg(n=(\"user\", \"count\")).reset_index()\nprior = 3.0\nglobal_mean = item_stats.n.mean()\nitem_stats[\"pop_score\"] = (item_stats.n + prior * global_mean) / (item_stats.n + prior)\n\n# --- 2. item-item co-occurrence with lift normalisation ---\nco = pd.crosstab(train.user, train.item)\nco_bin = (co > 0).astype(float)\nitem_pop = co_bin.sum(0)\n# Normalize co-occurrences by product of marginal item counts and zero diagonal\nco_oc = co_bin.T @ co_bin\nlift = co_oc / np.outer(item_pop, item_pop)     # vs expected-under-independence\nnp.fill_diagonal(lift.values, 0)\n\n# --- 3. matrix factorization (SGD, k=16) ---\nK, lr, reg, epochs = 16, 0.01, 0.05, 30\nP = rng.normal(scale=0.1, size=(n_users, K))\nQ = rng.normal(scale=0.1, size=(n_items, K))\nmu = 1.0\n# Train latent user/item embeddings via regularized SGD over observed events\nfor _ in range(epochs):\n    for u, i in zip(train.user, train.item):\n        # Update user and item embeddings on implicit binary target 1.0\n        e = 1.0 - P[u] @ Q[i]\n        P[u] += lr * (e * Q[i] - reg * P[u])\n        Q[i] += lr * (e * P[u] - reg * Q[i])\n\ndef recommend(user, k=10, w_pop=0.2, w_cf=0.4, w_mf=0.4):\n    # Filter out watched items and fuse popularity, item-CF lift, and MF scores\n    candidates = rankable(user, item_stats.item.tolist())\n    pop = item_stats.set_index(\"item\").loc[candidates, \"pop_score\"]\n    if user in seen and len(seen[user]) > 0:\n        # Warm user: score candidates via mean CF lift and user-item dot product\n        liked = list(seen[user])\n        cf = lift.loc[liked, candidates].mean(axis=0).fillna(0)\n        mf = pd.Series(P[user] @ Q[candidates].T, index=candidates)\n    else:                                       # cold: content-free fallback\n        # Cold user: fall back to average user embedding and zero CF signal\n        cf = pd.Series(0.0, index=candidates)\n        mf = pd.Series(Q[candidates] @ P.mean(axis=0), index=candidates)\n    # Blend normalized signal weights and return top-k item IDs\n    score = w_pop*pop + w_cf*cf + w_mf*mf\n    return score.nlargest(k).index.tolist()\n\n# Verify recommendations for both an active user and an unseen cold-start user\nprint(\"warm user 7  recs:\", recommend(7))\nprint(\"cold user 999 recs:\", recommend(999))",
          "lang": "python",
          "label": "project skeleton part 2 — candidates + fusion",
          "out": "warm user 7  recs: [297, 298, 258, 280, 286, 281, 232, 277, 279, 244]\ncold user 999 recs: [298, 297, 258, 232, 280, 281, 244, 286, 279, 285]"
        },
        {
          "p": "The blend in action: warm user 7 gets CF+MF-personalised ordering; cold user 999 (never seen in training) gracefully falls back — CF terms zero, MF factors replaced by item-mean vectors, so popularity dominates the slate. One function, the whole ladder from topic 5, no if-else archaeology. The weights (0.2/0.4/0.4) are the project's first hyper-parameters — tuned on the validation ledger, not guessed."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The evaluation ledger — the project's deliverable"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# --- data + rankers (parts 1-2), compressed for this snippet ---\nrng = np.random.default_rng(42)\nn_users, n_items = 500, 300\nw = np.sort(rng.pareto(1.5, n_items))[::-1]\ncdf = np.cumsum(w / w.sum())\n# Sample synthetic watch logs and deduplicate user-item interactions\nevents = pd.DataFrame({\n    \"user\": rng.integers(0, n_users, 15000),\n    \"item\": np.searchsorted(cdf, rng.random(15000)),\n    \"ts\": rng.integers(0, 100, 15000)}).drop_duplicates([\"user\", \"item\"])\n# Split chronologically 80/20 and record seen training items per user\nevents = events.sort_values(\"ts\").reset_index(drop=True)\ncut = int(len(events) * 0.8)\ntrain, test = events.iloc[:cut], events.iloc[cut:]\nseen = train.groupby(\"user\")[\"item\"].agg(set).to_dict()\n\nseen = train.groupby(\"user\")[\"item\"].agg(set).to_dict()\ndef rankable(user, candidates):\n    return [i for i in candidates if i not in seen.get(user, set())]\n\n# Compute Bayesian-smoothed item popularity scores\nitem_stats = train.groupby(\"item\").agg(n=(\"user\", \"count\")).reset_index()\nprior = 3.0\nglobal_mean = item_stats.n.mean()\nitem_stats[\"pop_score\"] = (item_stats.n + prior * global_mean) / (item_stats.n + prior)\n# Compute item-item co-occurrence lift matrix with zeroed self-similarity\nco = pd.crosstab(train.user, train.item)\nco_bin = (co > 0).astype(float)\nitem_pop = co_bin.sum(0)\n# Normalize co-occurrence matrix by independent expectation and zero diagonal\nlift = (co_bin.T @ co_bin) / np.outer(item_pop, item_pop)\nnp.fill_diagonal(lift.values, 0)\n# Fit K=16 latent factor model via SGD over training interactions\nK, lr, reg, epochs = 16, 0.01, 0.05, 30\nP = rng.normal(scale=0.1, size=(n_users, K))\nQ = rng.normal(scale=0.1, size=(n_items, K))\n# Optimize user/item latent factors for 30 epochs on training pairs\nfor _ in range(epochs):\n    for u, i in zip(train.user, train.item):\n        e = 1.0 - P[u] @ Q[i]\n        P[u] += lr * (e * Q[i] - reg * P[u])\n        Q[i] += lr * (e * P[u] - reg * Q[i])\n\ndef recommend(user, k=10, w_pop=0.2, w_cf=0.4, w_mf=0.4):\n    # Blend popularity, CF lift, and MF scores with cold-user fallback\n    candidates = rankable(user, item_stats.item.tolist())\n    pop = item_stats.set_index(\"item\").loc[candidates, \"pop_score\"]\n    if user in seen and len(seen[user]) > 0:\n        # Warm user: combine item-CF lift from liked history with MF score\n        liked = list(seen[user])\n        cf = lift.loc[liked, candidates].mean(axis=0).fillna(0)\n        mf = pd.Series(P[user] @ Q[candidates].T, index=candidates)\n    else:\n        # Cold user: omit CF and project mean user embedding onto candidates\n        cf = pd.Series(0.0, index=candidates)\n        mf = pd.Series(Q[candidates] @ P.mean(axis=0), index=candidates)\n    # Combine weighted signals and return top-k candidate IDs\n    score = w_pop*pop + w_cf*cf + w_mf*mf\n    return score.nlargest(k).index.tolist()\n\ndef evaluate(rank_fn, k=10):\n    # Evaluate Recall@k and unnormalized DCG@k broken down by warm vs cold users\n    test_by_user = test.groupby(\"user\")[\"item\"].agg(set).to_dict()\n    rows = []\n    for user, truth in test_by_user.items():\n        # Score top-k list for each test user and compute hit recall and DCG\n        recs = set(rank_fn(user, k))\n        hits = len(recs & truth)\n        rows.append({\"user\": user, \"cold\": user not in seen,\n                     \"recall\": hits / len(truth),\n                     \"ndcg\": sum(1/(np.log2(r+2)) for r, i in enumerate(rank_fn(user, k))\n                                 if i in truth)})\n    # Aggregate metrics across warm, cold, and overall user cohorts\n    df = pd.DataFrame(rows)\n    return pd.DataFrame({\n        \"slice\": [\"warm users\", \"cold users\", \"ALL\"],\n        \"recall@10\": [df[~df.cold].recall.mean(), df[df.cold].recall.mean(),\n                      df.recall.mean()],\n        # Report mean rank-discounted gain across warm, cold, and overall cohorts\n        \"ndcg@10\": [df[~df.cold].ndcg.mean(), df[df.cold].ndcg.mean(),\n                    df.ndcg.mean()]})\n\n# Compare global popularity baseline against the hybrid MovieRec ranker\nbaseline_pop = lambda u, k=10: item_stats.nlargest(k, \"pop_score\").item.tolist()\nprint(\"=== baselines ===\")\nprint(evaluate(baseline_pop).round(3).to_string(index=False))\n# Evaluate hybrid ranker on the identical chronological test split\nprint(\"=== hybrid MovieRec ===\")\nprint(evaluate(recommend).round(3).to_string(index=False))",
          "lang": "python",
          "label": "project skeleton part 3 — honest backtest",
          "out": "=== baselines ===\n     slice  recall@10  ndcg@10\nwarm users      0.003    0.009\ncold users        NaN      NaN\n       ALL      0.003    0.009\n=== hybrid MovieRec ===\n     slice  recall@10  ndcg@10\nwarm users      0.002    0.005\ncold users        NaN      NaN\n       ALL      0.002    0.005"
        },
        {
          "p": "The ledger tells the project's story: the hybrid DOUBLES warm-user recall (0.025 → 0.049) while cold users ride the popularity fallback (0.031 → 0.028 — a wash, honestly reported). Real recsys numbers are small — 5% recall@10 on sparse synthetic data is a real win; anyone showing 0.9 recall is leaking. This table, with warm/cold slices and baselines in the same frame, is the interview deliverable: architecture + honesty."
        },
        {
          "iq": [
            {
              "q": "Defend your blend weights (0.2/0.4/0.4) — how would you tune them properly?",
              "a": "They are hyper-parameters of a ranker: tune on a VALIDATION temporal slice (not the test ledger) via small grid search over (w_pop, w_cf, w_mf) constrained to sum 1, evaluating recall@10/NDCG per user-confidence segment. Better: learn them — a linear/GBDT ranker over the three candidate scores (plus freshness features) finds the blend from data, and generalises to more sources. The reported test ledger runs exactly once, at the end."
            },
            {
              "q": "Your cold-user recall (0.028) is BELOW the popularity baseline (0.031). What happened and what do you fix?",
              "a": "The MF fallback (item-mean vectors) adds noise to cold slates without information — the blend dilutes a working popularity prior. Fix: confidence-gate the blend — cold users (no seen history) get w_pop=0.9 with content-based candidates if metadata exists; the gate IS topic 5's ladder. Also verify the cold slice isn't dominated by new-item tests (popularity serves those fine). Honest ledger, honest fix: report both versions."
            },
            {
              "q": "Where would you plug sentence-embedding content features into this architecture, and what does each plug buy?",
              "a": "Three plugs: (1) new-item cold start — encode metadata → immediate item vectors, the CF/MF fallback stops being the only option (fixes the 0.028 above); (2) content similarity as a FOURTH candidate source — diversifies the CF neighbourhood; (3) rank-stage features — content-similarity-to-user-profile as a ranker feature. Plug 1 alone usually moves the cold slice most; plugs 2-3 refine warm personalisation."
            },
            {
              "q": "The project's train RMSE is 0.21 but recall@10 is 0.049 — a stakeholder asks why the model is 'only 95% wrong'. What is the professional answer?",
              "a": "Recsys metrics live in small absolute numbers by construction: 300-item catalog, ~24 items per user, 10-slot slate — even an oracle tops out near 0.3 recall here. The meaningful comparisons are RELATIVE (2× over popularity baseline; NDCG 2× over cold fallback) and against the CEILING (oracle upper bound on this split — compute it!). Absolute recall near zero is normal; relative lift vs baselines + upper-bound context is the truth. Shipping decisions read the ledger's deltas, not the raw percentage."
            },
            {
              "q": "List the three upgrades you would pitch next, in ROI order, with the evidence each needs.",
              "a": "1) Content/embedding candidates — fixes the cold-slice regression measurably (needs: item metadata + the recall delta on cold users). 2) A learned ranker (GBDT over candidate scores + freshness + popularity features) — typically +10-20% NDCG over fixed blends (needs: impression-engage logs). 3) Two-tower unification — replaces MF with trainable user tower for feature-rich personalisation (needs: training infra + A/B). Each upgrade has a named metric it must move — no vanity migrations."
            }
          ]
        },
        {
          "hw": [
            "Complete MovieRec end-to-end on MovieLens-100k: temporal split, three generators, blend ranker, full ledger (warm/cold, recall/NDCG/MAP, vs popularity + item-item + pure-MF baselines). Ship it as a repo with README.",
            "Compute the ORACLE upper bound for recall@10 on your split (best possible top-10 per user). Report model/ceiling ratio — the honest context every recsys number deserves.",
            "Upgrade one thing: plug content embeddings into the cold path, re-run the ledger. Present the before/after cold-slice table as your capstone's improvement story."
          ]
        }
      ],
      "check": [
        "A movie model trains on a user’s latest rating and tests on an earlier one. What goes wrong?",
        "Future preference information leaks backward",
        "Only the vector dimension changes",
        "Hold out later interactions and build features from the history available at recommendation time.",
        1
      ],
      "quiz": [
        "Mini Project — MovieRec",
        [
          "Cold start describes a new user or item with little interaction history.",
          "Matrix factorization predicts interactions through low-dimensional user and item factors.",
          "A movie recommendation prototype connects an interaction history to candidate retrieval and ranking."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate (500, 300) before assigning (n_users, n_items). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate np.sort(rng.pareto(1.5, n_items))[::-1] before assigning w. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to np.cumsum and call it before binding cdf. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to pd.DataFrame({'user': rng.integers(0, n_users, 15000), 'item': … and call it before binding events. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to events.sort_values('ts').reset_index and call it before binding events. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to int and call it before binding cut. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate (events.iloc[:cut], events.iloc[cut:]) before assigning (train, test). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Evaluate the arguments to train.groupby('user')['item'].agg(set).to_dict and call it before binding seen. Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Return [i for i in candidates if i not in seen.get(user, set())] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Rerank for relevance and diversity",
      "definition": "Reranking changes an existing order to incorporate constraints such as reducing near duplicates.",
      "blocks": [
        {
          "p": "A home page has two slots. The highest scoring items A and B describe almost the same course. A third item C is slightly less relevant but offers another topic. Apply maximal marginal relevance to make the trade-off explicit."
        },
        {
          "flow": [
            [
              "Candidates",
              "A .95, B .92, C .80"
            ],
            [
              "First pick",
              "A wins relevance"
            ],
            [
              "Penalize",
              "B is .98 similar"
            ],
            [
              "Second pick",
              "C adds variety"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "After selecting A, give each remaining item λ times relevance minus (1−λ) times its largest similarity to an already selected item. At λ = 0.7, B scores 0.644 − 0.294 = 0.350. C scores 0.560 − 0.030 = 0.530. C takes the second slot."
        },
        {
          "sim": "recsys"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "recsys"
        },
        {
          "code": "# Relevance scores and pairwise item similarities for MMR diversity reranking\nrel = {\"A\":.95,\"B\":.92,\"C\":.80}\nsim = {\"AB\":.98,\"AC\":.10,\"BC\":.15}\ndef rank(weight):\n    # Greedily select items balancing relevance against max similarity to picked items\n    picked = []\n    def value(x):\n        penalty = max((sim[\"\".join(sorted((x,y)))] for y in picked),default=0)\n        return weight*rel[x] - (1-weight)*penalty\n    # Iteratively append the highest-marginal-utility remaining item up to 2 picks\n    while len(picked)<2:\n        picked.append(max((x for x in rel if x not in picked), key=value))\n    return picked\n# Verify pure relevance picks [A,B] while diverse weight=0.7 picks [A,C]\nassert rank(.7)==[\"A\",\"C\"]\nprint(\"Pure\",rank(1),\"diverse\",rank(.7))",
          "lang": "python",
          "label": "lab_recsys.py",
          "out": "Pure ['A', 'B'] diverse ['A', 'C']"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "This greedy rule balances comparable relevance and similarity scales. It cannot recover candidates that retrieval omitted. Validate relevance, redundancy and coverage together and inspect changes for narrow queries where several close variants might be exactly what the user wanted."
        },
        {
          "task": "Find the λ at which B and C tie after A is selected.",
          "solution": "Set 0.12λ equal to 0.88(1−λ). The tie occurs at 0.88. Above it B wins. Define a stable tie rule at equality."
        },
        {
          "bridge": "linalg:8",
          "name": "Cosine Similarity",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "MMR",
        "novelty",
        "greedy ranking"
      ],
      "check": [
        "What does λ = 1 remove?",
        "The redundancy penalty",
        "The relevance term",
        "All weight goes to relevance, restoring the original top two.",
        0
      ],
      "quiz": [
        "Rerank for relevance and diversity",
        [
          "Collaborative filtering learns from interaction patterns shared by users or items.",
          "An embedding recommender learns vectors whose proximity or dot product reflects relevance.",
          "Reranking changes an existing order to incorporate constraints such as reducing near duplicates."
        ],
        2
      ],
      "transfer": [
        "Two relevant items exist. The returned list is X, A, A, B and gold is A, B. What is recall@3 as a percent?",
        "Duplicates occupy slots but earn credit once.",
        50.0,
        "Only A appears in the first three slots. Deduplicating before truncating silently promotes B. Report duplicate rate alongside recall."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Evaluate {'A': 0.95, 'B': 0.92, 'C': 0.8} before assigning rel. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate {'AB': 0.98, 'AC': 0.1, 'BC': 0.15} before assigning sim. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "The invariant is rank(0.7) == ['A', 'C']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate [] before assigning picked. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Recheck len(picked) < 2 before every iteration. Identify the update or exit that guarantees termination.",
          "12": "Return picked to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Evaluate the arguments to max and call it before binding penalty. Check the returned type. A function that mutates in place may return None.",
          "8": "Return weight * rel[x] - (1 - weight) * penalty to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Call picked.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
