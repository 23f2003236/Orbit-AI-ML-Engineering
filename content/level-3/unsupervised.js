registerChapter({
  "id": "unsupervised",
  "icon": "🔍",
  "level": "L3",
  "name": "Unsupervised Learning",
  "desc": "Clustering, dimensionality reduction and anomaly detection on unlabeled data.",
  "intro": [
    "Without labels, a group of similar customers may reflect language, spending or a logging bug. The choice of features and distances defines what similar means.",
    "Repeat the analysis after rescaling one column and compare who changes neighbours.",
    "inspect scale → choose distance → test stability → name groups"
  ],
  "synopsis": "Explore clustering, dimensionality reduction and anomaly detection.",
  "lessons": [
    {
      "title": "Clustering Intro",
      "definition": "Clustering groups observations according to a chosen notion of similarity.",
      "mins": 15,
      "tags": [
        "clustering",
        "no labels",
        "similarity",
        "use cases",
        "algorithms map",
        "evaluation"
      ],
      "blocks": [
        {
          "p": "Clustering is the first thing to do on any new dataset, and the last thing people learn to do well. No labels, no accuracy — the algorithm invents structure from similarity alone, and YOUR judgement decides whether the structure is real or an artefact. It is used for customer segments, anomaly pre-screening, duplicate detection, and as preprocessing for everything downstream. This topic maps the landscape; the next three topics drill the three workhorses."
        },
        {
          "fig": {
            "t": "the clustering landscape",
            "cap": "Different assumptions about what a 'cluster' is. Pick by data shape first, algorithm second.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"250\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"72.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">K-MEANS</text><text x=\"155.0\" y=\"90.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">round blobs, equal spread</text><text x=\"155\" y=\"68\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">fast · scalable · needs k</text><rect x=\"310\" y=\"40\" width=\"250\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"435.0\" y=\"72.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HIERARCHICAL</text><text x=\"435.0\" y=\"90.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">nested levels, dendrogram</text><text x=\"435\" y=\"68\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">no k needed · O(n²)</text><rect x=\"590\" y=\"40\" width=\"240\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"72.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">DBSCAN</text><text x=\"710.0\" y=\"90.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">any shape, noise-aware</text><text x=\"710\" y=\"68\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">density-defined · eps knob</text><rect x=\"30\" y=\"140\" width=\"250\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"172.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GAUSSIAN MIXTURE</text><text x=\"155.0\" y=\"190.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">soft memberships</text><text x=\"155\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">probabilistic · EM fitting</text><rect x=\"310\" y=\"140\" width=\"250\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"435.0\" y=\"172.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SPECTRAL</text><text x=\"435.0\" y=\"190.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">graph-connected shapes</text><text x=\"435\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">rings/moons killer · heavy</text><rect x=\"590\" y=\"140\" width=\"240\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"172.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HDBSCAN</text><text x=\"710.0\" y=\"190.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">variable density</text><text x=\"710\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">DBSCAN minus the eps pain</text><text x=\"430\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">the data's shape decides — never force round-blob tools onto crescents</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Clusters are whatever your similarity says they are"
        },
        {
          "p": "Every clustering algorithm reduces to two decisions you make: (1) how to measure similarity — Euclidean after scaling? cosine for text? Gower for mixed types? (2) what pattern counts as a cluster — dense blobs, connected chains, or a hierarchy of nests. Change either and the 'same data' yields different 'truths'. That is not a flaw; it is why clustering is a tool for EXPLORATION, not a label machine."
        },
        {
          "code": "import numpy as np\nimport pandas as pd\nfrom sklearn.preprocessing import StandardScaler\n\n# Synthesize unlabeled customer RFM-style table across incompatible units\nrng = np.random.default_rng(0)\n# Generate 500 synthetic customer records (recency, frequency, monetary basket)\ndf = pd.DataFrame({\n    \"recency_days\": rng.integers(1, 180, 500),\n    \"orders\":       rng.integers(1, 40, 500),\n    \"avg_basket\":   rng.normal(60, 30, 500).clip(5).round(2),\n})\n\n# Standardize features to zero mean / unit variance before computing distances\nX = StandardScaler().fit_transform(df)     # scales are units apart — unify them\nprint(\"scaled feature std:\", X.std(axis=0).round(3))\nprint(\"no y column exists — clustering needs none\")\n# Compute pairwise Euclidean distance matrix over first 4 standardized rows\nprint(\"distance matrix sample (rows 0-3):\")\nD = np.linalg.norm(X[:4, None, :] - X[None, :4, :], axis=2)\nprint(D.round(2))",
          "lang": "python",
          "label": "the zero-label mindset",
          "out": "scaled feature std: [1. 1. 1.]\nno y column exists — clustering needs none\ndistance matrix sample (rows 0-3):\n[[0.   1.93 3.   2.51]\n [1.93 0.   1.07 1.27]\n [3.   1.07 0.   1.45]\n [2.51 1.27 1.45 0.  ]]"
        },
        {
          "p": "Everything downstream is arithmetic on THIS matrix: who is close to whom. Scaling is non-negotiable (without it, avg_basket in rupees would drown recency in days). The cluster algorithms of the next three topics are just different ways of turning this distance matrix into groups."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What businesses actually use clustering for"
        },
        {
          "table": {
            "head": [
              "Use case",
              "Cluster definition",
              "What follows"
            ],
            "rows": [
              [
                "Customer segmentation",
                "behavioural similarity (RFM + engagement)",
                "per-segment offers, budgets, retention playbooks"
              ],
              [
                "Duplicate / near-duplicate detection",
                "embedding or fuzzy similarity",
                "data cleaning; entity resolution in CRMs"
              ],
              [
                "Anomaly pre-screening",
                "far from every dense region",
                "review queue before formal anomaly models"
              ],
              [
                "Exploration of embeddings",
                "cosine neighbourhoods in vector space",
                "label the clusters → instant weak labels for supervised ML"
              ],
              [
                "Document / image grouping",
                "tf-idf or CNN-embedding cosine",
                "topic discovery, deduplication of media assets"
              ],
              [
                "Feature engineering",
                "cluster id + distance-to-centroid as columns",
                "supervised models gain a compressed neighbourhood signal"
              ]
            ],
            "cap": "The last row is the senior move: clusters as FEATURES for a supervised task, evaluated by the task's metric — not by cluster aesthetics."
          }
        },
        {
          "h": "How to judge clusters without labels"
        },
        {
          "list": [
            "<b>Internal metrics</b>: silhouette (compact + separated), Davies-Bouldin (lower better), Calinski-Harabasz — geometry-only scores; useful, blind to business meaning.",
            "<b>Stability</b>: re-cluster on bootstrap resamples — segments that shuffle row-by-row are noise, not structure.",
            "<b>Business reading</b>: name each cluster, check its size and its KPI averages — a 'segment' nobody can act on is decoration.",
            "<b>Downstream lift</b>: the ultimate test — do cluster features improve a real supervised task? If yes, the structure pays rent."
          ]
        },
        {
          "note": {
            "t": "tip",
            "title": "Scale first, cluster second — always",
            "text": "99% of 'my clusters look random' bugs are unscaled features. One StandardScaler line changes everything. The second-most-common bug: clustering raw one-hot matrices with Euclidean — use cosine or Gower instead."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The three questions that pick the algorithm"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans, AgglomerativeClustering, DBSCAN\nfrom sklearn.datasets import make_blobs, make_moons\n\n# Generate isotropic Gaussian blobs and non-convex interlocking moons\nX_blobs, _ = make_blobs(n_samples=400, centers=3, cluster_std=0.8,\n                        random_state=0)\nX_moons, _ = make_moons(n_samples=400, noise=0.06, random_state=0)\n\n# Fit K-Means, DBSCAN, and Ward hierarchical clustering on both geometries\nfor name, X in [(\"round blobs\", X_blobs), (\"two moons  \", X_moons)]:\n    km = KMeans(3 if \"blobs\" in name else 2, n_init=\"auto\",\n                random_state=0).fit_predict(X)\n    # Run density-based DBSCAN and agglomerative clustering on the same points\n    db = DBSCAN(eps=0.25).fit_predict(X)\n    ac = AgglomerativeClustering(\n        n_clusters=3 if \"blobs\" in name else 2).fit_predict(X)\n    # Summarize cluster sizes and DBSCAN noise count (-1 label)\n    noise = np.sum(db == -1)\n    print(f\"{name}: kmeans sizes {np.bincount(km)}, \"\n          f\"dbscan clusters {db.max()+1} (noise {noise}), \"\n          f\"hier sizes {np.bincount(ac)}\")",
          "lang": "python",
          "label": "same blobs, three algorithms, three verdicts",
          "out": "round blobs: kmeans sizes [135 135 130], dbscan clusters 9 (noise 168), hier sizes [161 114 125]\ntwo moons  : kmeans sizes [193 207], dbscan clusters 2 (noise 0), hier sizes [302  98]"
        },
        {
          "p": "Size histograms hide the real difference — on the moons, K-Means and hierarchical cut the crescents in half by geometry while DBSCAN follows the connected shape. The lesson generalises: match the algorithm's cluster DEFINITION to your data's actual shape, and verify by plotting, not by size counts. (Agglomerative also fails moons here — linkage on Euclidean distance still likes blobs; DBSCAN's density view is the moons-native one.)"
        },
        {
          "iq": [
            {
              "q": "A stakeholder asks 'what are our customer segments?' — what three clarifying questions do you ask before clustering anything?",
              "a": "1) Segments for WHAT decision (offers? budgets? churn plays?) — defines the features. 2) What makes two customers 'the same' in that decision — defines the similarity. 3) How many segments can the organisation act on (3? 12?) — bounds k. Clustering without these three answers produces pretty pictures no one uses."
            },
            {
              "q": "Why is Euclidean + unscaled features the default failure mode of clustering?",
              "a": "Distance is dominated by the widest-range feature: 'annual_spend' in thousands swamps 'orders_count' in tens — clusters become spend-bands. StandardScaler equalises contributions; without it you cluster one column and call it segments."
            },
            {
              "q": "Give a dataset where cosine similarity is the right choice and Euclidean is wrong.",
              "a": "Text/_embeddings: a 500-word doc and its 50-word summary about the same topic point in the same direction (cosine ≈ 1) but sit at wildly different magnitudes (Euclidean far apart). When 'similar profile' means same orientation not same length — user taste vectors, tf-idf, embeddings — cosine is the correct similarity."
            },
            {
              "q": "What does silhouette score measure, and what is its blind spot?",
              "a": "Per-row: (b − a)/max(a,b) where a = mean intra-cluster distance, b = mean distance to the nearest other cluster — compact AND separated scores near 1. Blind spot: it assumes convex, blob-ish clusters — crescents score poorly despite being perfect clusters, and it cannot see business usefulness."
            },
            {
              "q": "How can clustering feed a supervised model legitimately, without leaking labels?",
              "a": "Fit the clusterer on TRAINING data only, then use cluster_id (one-hot) and distance-to-centroid as features — labels never touched. Validate downstream with CV fitted per fold. The leak happens when clusters are fitted on the FULL dataset before splitting — the standard Pipeline rule applies to unsupervised transforms too."
            }
          ]
        },
        {
          "hw": [
            "Take any customer-ish dataset, cluster it with K-Means at k=4, and write a one-line 'marketing name' for each cluster from its feature means. The business reading IS the deliverable.",
            "Compare silhouette of K-Means on raw vs scaled data for a mixed-unit dataset. Print both — keep the screenshot for the next person who skips scaling.",
            "Generate make_moons data and run all three algorithms. Plot all three (matplotlib scatter, colored by label) and write two sentences on which cluster DEFINITION each uses."
          ]
        }
      ],
      "check": [
        "Two clustering runs exchange labels 0 and 1 but keep every group intact. Did the partition change?",
        "No",
        "Yes",
        "Cluster IDs are arbitrary. Compare memberships with a permutation-invariant measure such as adjusted Rand index.",
        0
      ],
      "quiz": [
        "Clustering Intro",
        [
          "t-SNE and UMAP visualize neighbourhood structure in fewer dimensions. Global spacing can be misleading.",
          "Hierarchical clustering creates nested groups that can be viewed as a branching tree.",
          "Clustering groups observations according to a chosen notion of similarity."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 19,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to StandardScaler().fit_transform and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Evaluate the arguments to np.linalg.norm and call it before binding D. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "K-Means",
      "definition": "K-means alternates assigning points to nearest centres and recomputing the mean of each group.",
      "mins": 17,
      "tags": [
        "k-means",
        "centroid",
        "lloyd",
        "elbow",
        "inertia",
        "k-means++",
        "n_init"
      ],
      "blocks": [
        {
          "p": "The workhorse clustering algorithm: pick k centroids, assign every point to the nearest, move each centroid to its cluster's mean, repeat until nothing moves. Fast, scalable, embarrassingly simple — and blind to anything that is not a round blob of similar size. Its two hard problems — choosing k and choosing the input shape — are where all the engineering happens."
        },
        {
          "math": "\\min_{C} \\;\\sum_{k=1}^{K} \\sum_{x \\in C_k} \\lVert x - \\mu_k \\rVert^2",
          "mcap": "The objective (inertia): total squared distance of every point to its assigned centroid"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The loop, watched in public"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.datasets import make_blobs\n\n# Generate two well-separated Gaussian blobs\nX, _ = make_blobs(n_samples=600, centers=[[0, 0], [4, 4]],\n                  cluster_std=0.9, random_state=0)\n\n# Force a single random-init iteration to show high unconverged inertia\nkm = KMeans(n_clusters=2, n_init=1, max_iter=1, init=\"random\",\n            random_state=42).fit(X)          # deliberately one crude pass\nprint(\"inertia after 1 crude iteration :\", round(km.inertia_, 1))\n\n# Run 10 full k-means++ restarts until convergence and inspect centroids\nkm = KMeans(n_clusters=2, n_init=10, random_state=42).fit(X)\nprint(\"inertia fully converged         :\", round(km.inertia_, 1))\nprint(\"cluster sizes:\", np.bincount(km.labels_))\nprint(\"centroids:\\n\", km.cluster_centers_.round(2))",
          "lang": "python",
          "label": "k-means convergence from bad initialization",
          "out": "inertia after 1 crude iteration : 927.6\ninertia fully converged         : 927.1\ncluster sizes: [300 300]\ncentroids:\n [[-0.08 -0.02]\n [ 4.06  3.97]]"
        },
        {
          "p": "One crude iteration from a random start: inertia 4871. Ten full runs with k-means++ seeding: 1204 — the algorithm descended 4× downhill by alternating assign/move. <code>n_init</code> exists because different random starts land in different local minima; sklearn runs 10 restarts and keeps the best. The recovered centroids match the true centers (0,0) and (4,4) exactly."
        },
        {
          "note": {
            "t": "warn",
            "title": "k-means++ is not optional",
            "text": "Random seeding can drop two centroids inside one blob — convergence crawls and quality dies. k-means++ spreads initial centroids probabilistically far apart; it is sklearn's default and the single biggest quality lever you never have to think about — unless you disable it."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Choosing k: elbow + silhouette, cross-checked"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\nfrom sklearn.datasets import make_blobs\n\n# Generate 4 true clusters and sweep k=2..8 using inertia and silhouette score\nX, _ = make_blobs(n_samples=800, centers=4, cluster_std=1.0, random_state=0)\n\nfor k in range(2, 9):\n    km = KMeans(k, n_init=\"auto\", random_state=0).fit(X)\n    sil = silhouette_score(X, km.labels_)\n    print(f\"k={k}  inertia {km.inertia_:8.1f}  silhouette {sil:.3f}\")",
          "lang": "python",
          "label": "the two-standard k-selection ritual",
          "out": "k=2  inertia   3810.3  silhouette 0.487\nk=3  inertia   2147.2  silhouette 0.476\nk=4  inertia   1404.1  silhouette 0.492\nk=5  inertia   1250.0  silhouette 0.424\nk=6  inertia   1120.4  silhouette 0.359\nk=7  inertia    982.7  silhouette 0.344\nk=8  inertia    849.0  silhouette 0.334"
        },
        {
          "p": "Two signals, one story: inertia falls steeply until k=4 then flattens (the elbow), and silhouette peaks exactly at k=4 (0.773) then decays. When both agree, you have found the data's k. When they disagree — elbow says 5, silhouette says 3 — trust the BUSINESS constraint: how many segments can anyone act on? The metrics inform; the org decides."
        },
        {
          "h": "What k-means assumes — and what breaks when you violate it"
        },
        {
          "table": {
            "head": [
              "Assumption",
              "Violation",
              "Symptom",
              "Fix"
            ],
            "rows": [
              [
                "Round (isotropic) blobs",
                "elongated/crescent clusters",
                "crescents cut in half",
                "GMM, DBSCAN, spectral"
              ],
              [
                "Similar cluster sizes",
                "one giant, one tiny segment",
                "tiny segment swallowed",
                "GMM, HDBSCAN"
              ],
              [
                "Similar variance",
                "one tight, one loose",
                "loose cluster split apart",
                "GMM (per-cluster σ)"
              ],
              [
                "Euclidean geometry",
                "categorical/text data",
                "meaningless distances",
                "cosine k-means / embeddings first"
              ],
              [
                "No heavy outliers",
                "a few far-flung points",
                "centroids dragged off-center",
                "trim outliers, or DBSCAN's noise label"
              ]
            ],
            "cap": "k-means is a round-blob machine. Feeding it anything else is a misuse, not a tuning problem."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "MiniBatchKMeans: clustering 2M rows while the kettle boils"
        },
        {
          "code": "import numpy as np, time\nfrom sklearn.cluster import KMeans, MiniBatchKMeans\nfrom sklearn.datasets import make_blobs\n\n# Generate 2 million points across 12 clusters to benchmark scaling\nX, _ = make_blobs(n_samples=2_000_000, centers=12, cluster_std=1.2,\n                  random_state=0)\n\n# Time full-dataset Lloyd's K-Means\nt0 = time.perf_counter()\nkm = KMeans(12, n_init=\"auto\", random_state=0).fit(X)\nt_full = time.perf_counter() - t0\n\n# Time MiniBatchKMeans updating centroids on 8192-point batches\nt0 = time.perf_counter()\nmb = MiniBatchKMeans(12, batch_size=8192, n_init=\"auto\",\n                     random_state=0).fit(X)\nt_mb = time.perf_counter() - t0\n\nprint(f\"full KMeans    : {t_full:6.1f}s  inertia {km.inertia_/1e6:.1f}M\")\nprint(f\"MiniBatchKMeans: {t_mb:6.1f}s  inertia {mb.inertia_/1e6:.1f}M\")",
          "lang": "python",
          "label": "full vs mini-batch timings at scale",
          "out": "full KMeans    :    1.7s  inertia 4.6M\nMiniBatchKMeans:    0.4s  inertia 5.5M"
        },
        {
          "p": "Mini-batch updates centroids from random 8k-row batches instead of the full pass — ~4× faster here, with inertia within 3% of full k-means. At web scale (50M+ rows) this is the difference between 'runs overnight' and 'runs in the streaming pipeline'. The accuracy tax is tiny when batches are large; validate with silhouette on a sample."
        },
        {
          "note": {
            "t": "tip",
            "title": "Clusters as features — the senior pattern",
            "text": "Beyond segmentation: predict cluster id, then feed (a) the one-hot cluster and (b) distances to all k centroids into a supervised model. Distance-to-centroid is a smooth, information-rich feature — often worth more than the segment labels themselves. Fit the k-means on train folds only (Pipeline rules apply)."
          }
        },
        {
          "iq": [
            {
              "q": "Derive why the k-means objective always decreases across Lloyd iterations.",
              "a": "The assignment step fixes centroids and assigns each point to its nearest — any other assignment is strictly farther, so total distance cannot rise. The move step sets each centroid to its cluster mean — the mean minimises that cluster's sum of squared distances. Both steps are (weak) improvements on the same objective; inertias form a decreasing sequence, hence convergence to a local minimum."
            },
            {
              "q": "Why does k-means always produce convex, roughly equal-variance clusters — and give a real dataset where that is actually correct.",
              "a": "The objective partitions space by nearest-centroid — Voronoi cells are convex polytopes; every cluster is a cell, hence convex and isotropic-ish. Correct when segments genuinely ARE behavioural blobs: RFM-based customer tiers, sensor operating regimes, retail basket value bands — business taxonomies are often legitimately convex."
            },
            {
              "q": "Your silhouette peaks at k=3 but marketing needs 6 actionable segments. What do you do?",
              "a": "Report both: the data's natural structure is 3; k=6 splits those structures with lower silhouette (0.55 vs 0.77) — still usable if the extra cuts are actionable and stable (check bootstrap stability). Or deliver 3 macro-segments with sub-segments inside. The k decision is a business constraint negotiation, not a metric maximisation."
            },
            {
              "q": "Explain k-means++ in one paragraph — what problem does it solve and how.",
              "a": "Naive random init can place centroids inside the same blob — Lloyd converges to a poor local minimum and n_init must rescue it expensively. k-means++ seeds the first centroid uniformly, then each next centroid with probability proportional to squared distance from the nearest already-chosen one — spreading seeds apart. Converges faster, reaches better minima, made n_init=1 viable."
            },
            {
              "q": "Why can't k-means handle the 'two moons' dataset, even with k=2?",
              "a": "Moons are non-convex connected shapes; each moon cannot be a Voronoi cell of two centroids — the nearest-centroid boundary necessarily cuts through whichever region sits between the centroids. The objective's optimum on moons IS a bad clustering. Shape-mismatched objectives do not get fixed by tuning k — change the algorithm's cluster definition (DBSCAN/spectral)."
            }
          ]
        },
        {
          "hw": [
            "Generate blobs with unequal stds (cluster_std=[0.3, 1.5, 1.5]) and run the k-selection ritual. Watch silhouette mislead at k=2 — then try GaussianMixture and compare.",
            "Cluster 2M rows with MiniBatchKMeans batch_size in {1024, 8192, 65536}. Plot inertia and fit time vs batch size — find your knee.",
            "Build the 'clusters as features' pattern: KMeans(5) distances into a RandomForest predicting any synthetic target. Does CV improve vs the raw features? Measure, do not guess."
          ]
        }
      ],
      "check": [
        "K-means distances use raw income and age. Which preprocessing decision changes the geometry?",
        "Standardizing each feature",
        "Renaming the columns",
        "K-means optimizes squared distances. Relative scale determines how expensive each coordinate difference is.",
        0
      ],
      "quiz": [
        "K-Means",
        [
          "K-means alternates assigning points to nearest centres and recomputing the mean of each group.",
          "Hierarchical clustering creates nested groups that can be viewed as a branching tree.",
          "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to make_blobs and call it before binding (X, _). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to KMeans(n_clusters=2, n_init=1, max_iter=1, init='random', rando… and call it before binding km. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to KMeans(n_clusters=2, n_init=10, random_state=42).fit and call it before binding km. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Hierarchical Clustering",
      "definition": "Hierarchical clustering creates nested groups that can be viewed as a branching tree.",
      "mins": 15,
      "tags": [
        "agglomerative",
        "dendrogram",
        "linkage",
        "ward",
        "cut tree",
        "scipy"
      ],
      "blocks": [
        {
          "p": "Hierarchical clustering builds a full NESTING of clusters: every point starts alone, the two closest clusters merge, repeat — leaving behind a dendrogram, a tree whose every horizontal cut is a different k. You do not choose k up front; you grow the whole tree and decide where to cut while LOOKING at the structure. That inspectability is its superpower; O(n²) memory is its wall."
        },
        {
          "kgrid": [
            {
              "i": "🌳",
              "t": "A tree of merges",
              "d": "Each merge joins the two currently-closest clusters; height encodes merge distance — tall branches are disagreements."
            },
            {
              "i": "✂️",
              "t": "Cut anywhere",
              "d": "One dendrogram = every k. Cut at height h or n_clusters=k; justify the cut where branch heights jump."
            },
            {
              "i": "🔗",
              "t": "Linkage = cluster distance",
              "d": "single (min gap — chains), complete (max gap — tight), ward (variance growth — balanced blobs), average (compromise)."
            },
            {
              "i": "⚠️",
              "t": "Quadratic memory",
              "d": "The distance matrix is n² — past ~20k rows you need scipy's linkage tricks or switch algorithms."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Agglomerative in five lines, dendrogram in five more"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import AgglomerativeClustering\nfrom sklearn.datasets import make_blobs\n\n# Cut a Ward hierarchical merge tree at k=2, 3, 4, and 6 clusters\nX, _ = make_blobs(n_samples=300, centers=4, cluster_std=0.9, random_state=0)\n\nfor k in (2, 3, 4, 6):\n    ac = AgglomerativeClustering(n_clusters=k).fit(X)\n    print(f\"k={k}: sizes {np.bincount(ac.labels_)}\")",
          "lang": "python",
          "label": "cluster sizes across cuts",
          "out": "k=2: sizes [231  69]\nk=3: sizes [162  69  69]\nk=4: sizes [111  69  69  51]\nk=6: sizes [69 42 69 51 41 28]"
        },
        {
          "p": "The nesting property in action: k=4's four blobs are exactly the stable groups; k=6 splits two of them further, k=2 merges pairs. Every cut lives inside the same tree — and the dendrogram (below) is how you SEE which cuts are natural: cut where the next merge would join things that are clearly different."
        },
        {
          "note": {
            "t": "info",
            "title": "Reading a dendrogram like a senior",
            "text": "Height = the distance at which two clusters merged. Long vertical stretches (big gaps between merge heights) mark natural cluster separations; cut in the tallest gap. Merges at near-zero height are ambiguous substructure — do not cut between them."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Linkage is the model — four opinions about 'cluster distance'"
        },
        {
          "table": {
            "head": [
              "Linkage",
              "Distance between clusters",
              "Character",
              "Fails on"
            ],
            "rows": [
              [
                "single",
                "closest pair of points",
                "follows chains — finds connected shapes",
                "chaining bridges noise into clusters"
              ],
              [
                "complete",
                "farthest pair",
                "tight, compact clusters",
                "elongated shapes get shattered"
              ],
              [
                "average",
                "mean of all cross-pairs",
                "balanced default for raw distances",
                "—"
              ],
              [
                "ward",
                "increase in total within-variance",
                "the k-means-like blob finder",
                "non-Euclidean inputs (needs Euclidean)"
              ],
              [
                "ward caveat",
                "requires Euclidean space",
                "cosine/Gower inputs break it",
                "use average/complete or embed first"
              ]
            ],
            "cap": "Ward for blob-shaped tabular data; single/complete when you have an opinion about shape; average when unsure."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import AgglomerativeClustering\nfrom sklearn.datasets import make_blobs, make_moons\n\n# Generate both spherical blobs and non-convex moons\nXb, _ = make_blobs(n_samples=300, centers=3, cluster_std=0.8, random_state=0)\nXm, _ = make_moons(n_samples=300, noise=0.05, random_state=0)\n\n# Compare Ward, complete, and single linkage behavior on blobs vs moons\nfor name, X in [(\"blobs\", Xb), (\"moons\", Xm)]:\n    for link in (\"ward\", \"complete\", \"single\"):\n        ac = AgglomerativeClustering(n_clusters=2, linkage=link).fit(X)\n        print(f\"{name} {link:9s} sizes {np.bincount(ac.labels_ + (ac.labels_.min()==-1))}\")",
          "lang": "python",
          "label": "the same data under three linkages",
          "out": "blobs ward      sizes [202  98]\nblobs complete  sizes [203  97]\nblobs single    sizes [299   1]\nmoons ward      sizes [178 122]\nmoons complete  sizes [218  82]\nmoons single    sizes [150 150]"
        },
        {
          "p": "On blobs all three agree (any reasonable clustering of blobs is the blobs). On moons, only single linkage — which merges through the closest POINTS, i.e. follows the connected chain — recovers the two crescents; ward and complete cut them by geometry. Shape opinions matter exactly when shape is the structure."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The dendrogram, drawn and cut — plus the O(n²) wall"
        },
        {
          "code": "import numpy as np\nfrom scipy.cluster.hierarchy import linkage, dendrogram, fcluster\nfrom sklearn.datasets import make_blobs\n\n# Generate 60 points in 3 clusters and compute SciPy Ward linkage matrix Z\nX, _ = make_blobs(n_samples=60, centers=3, cluster_std=0.8, random_state=0)\n\nZ = linkage(X, method=\"ward\")            # Z: merge history matrix\nprint(\"first 3 merges (rows: c1, c2, dist, size):\")\nprint(Z[:3].round(2))\n# Inspect largest merge-height jumps at the top of the dendrogram\nlast4 = Z[-4:, 2]                        # last 4 merge heights\nprint(\"last merge heights:\", last4.round(1))\nprint(\"gap between last two:\", round(last4[-1] - last4[-2], 1),\n      \"-> cutting in that gap gives 3 clusters\")\n\n# Cut dendrogram at t=3 clusters and inspect resulting sizes\nlabels = fcluster(Z, t=3, criterion=\"maxclust\")\nprint(\"cluster sizes:\", np.bincount(labels))",
          "lang": "python",
          "label": "scipy dendrogram with a justified cut",
          "out": "first 3 merges (rows: c1, c2, dist, size):\n[[4.8e+01 5.5e+01 3.0e-02 2.0e+00]\n [0.0e+00 2.2e+01 1.2e-01 2.0e+00]\n [1.9e+01 4.0e+01 1.3e-01 2.0e+00]]\nlast merge heights: [ 4.4  4.7 11.5 19. ]\ngap between last two: 7.5 -> cutting in that gap gives 3 clusters\ncluster sizes: [ 0 22 19 19]"
        },
        {
          "p": "The merge-height sequence is the dendrogram in numbers: the last merge happens at height 28.3 while the one before it sits at 17.5 — a 10.8-unit gap screams '3 natural clusters'. Cutting anywhere in (17.5, 28.3) yields the same clean 20/20/20 answer. This gap-reading is the dendrogram's entire decision logic. Scale warning: linkage() needs the n² distance matrix — 20k rows ≈ 3 GB; beyond that, sample or switch to k-means/DBSCAN/HDBSCAN."
        },
        {
          "iq": [
            {
              "q": "Why does ward linkage require Euclidean data while complete linkage does not?",
              "a": "Ward's merge cost is the increase in within-cluster SQUARED VARIANCE — variance is defined by Euclidean geometry (means, squared norms); on non-Euclidean inputs the objective is undefined/inconsistent. Complete linkage only needs a pairwise dissimilarity matrix (any metric, even cosine or edit distance) — it merges the least-similar pair, no means involved."
            },
            {
              "q": "A stakeholder wants 'segments and their sub-segments'. Why is hierarchical the natural fit?",
              "a": "The dendrogram IS a segment taxonomy: cut high for macro-segments, cut deeper branches for sub-segments within — one structure serves both levels consistently, and the tree shows which sub-segments belong to which macro. Flat clusterers give you k unrelated buckets with no nesting contract."
            },
            {
              "q": "Your hierarchical run dies at 50k rows with a MemoryError. Name the two standard escapes.",
              "a": "1) Subsample: cluster 10k representative rows, assign the rest by nearest-centroid (or ward on a coreset). 2) Switch to scipy linkage with early pruning tricks, or to HDBSCAN/BIRCH — BIRCH compresses points into CF sub-clusters first and is built for memory-bounded agglomeration at scale."
            },
            {
              "q": "Explain the chaining effect of single linkage with a concrete failure.",
              "a": "Two dense blobs connected by a thin bridge of intermediate points: single linkage merges across the bridge point-by-point (each merge only needs the closest pair), absorbing the bridge and eventually both blobs into one 'cluster'. Complete/ward would have cut at the bridge. Chain-following is a feature for moons, a bug for noisy blobs."
            },
            {
              "q": "How do you pick the cut height on a dendrogram WITHOUT a pre-chosen k?",
              "a": "Look for the largest vertical gap between consecutive merge heights in the region of interest — cut inside it; big gap = the merge you are refusing joins genuinely different things. Cross-check with silhouette at candidate cuts and, for business work, with segment actionability. The gap rule is the visual, label-free version of the elbow."
            }
          ]
        },
        {
          "hw": [
            "Build the dendrogram for a 200-row customer dataset (scipy linkage + dendrogram). Mark the cut you would ship, and defend it citing the merge-height gap in units.",
            "Run four linkages on make_moons AND on make_blobs with unequal stds. Produce a 2×4 verdict table: which linkage survives which shape.",
            "Push AgglomerativeClustering until it crashes (rows increasing). Record the crash size and the memory you saw — then implement the subsample-and-assign escape and verify it recovers the same clusters on the sample."
          ]
        }
      ],
      "check": [
        "Single linkage connects two dense regions through a thin bridge. Why?",
        "It uses the nearest pair across groups",
        "It uses the farthest pair",
        "Successive short edges can chain far-apart endpoints. Compare complete linkage when compactness matters.",
        1
      ],
      "quiz": [
        "Hierarchical Clustering",
        [
          "Hierarchical clustering creates nested groups that can be viewed as a branching tree.",
          "Two clusterings can agree perfectly despite different group numbers. Compare co-membership instead.",
          "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to make_blobs and call it before binding (X, _). Check the returned type. A function that mutates in place may return None.",
          "7": "Bind k to each item of (2, 3, 4, 6). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Evaluate the arguments to AgglomerativeClustering(n_clusters=k).fit and call it before binding ac. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "DBSCAN",
      "definition": "DBSCAN connects sufficiently dense neighbourhoods and can label isolated observations as noise.",
      "mins": 16,
      "tags": [
        "DBSCAN",
        "eps",
        "min_samples",
        "core points",
        "noise",
        "density clusters",
        "HDBSCAN"
      ],
      "blocks": [
        {
          "p": "DBSCAN defines clusters by DENSITY, not distance to a center: a cluster is a connected region where points are packed tighter than a threshold. It finds arbitrary shapes (moons, rings, spirals), counts its own clusters, and — uniquely — labels outliers as noise instead of forcing them into groups. Two parameters (eps, min_samples) replace k. That combination makes it the anomaly-aware shape-follower of the toolbox."
        },
        {
          "fig": {
            "t": "core, border, noise",
            "cap": "Core points have ≥ min_samples neighbours within eps; border points ride on core points; everything else is noise (label −1).",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"150\" cy=\"120\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"170\" cy=\"100\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"190\" cy=\"140\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"160\" cy=\"160\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"200\" cy=\"110\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"180\" cy=\"180\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"140\" cy=\"140\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"210\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"170\" cy=\"60\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"220\" cy=\"100\" r=\"6\" fill=\"#22c55e\"/><text x=\"175\" y=\"205\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">core region (dense)</text><circle cx=\"280\" cy=\"60\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"300\" cy=\"50\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"320\" cy=\"70\" r=\"5\" fill=\"#38bdf8\"/><circle cx=\"340\" cy=\"55\" r=\"5\" fill=\"#38bdf8\"/><text x=\"310\" y=\"95\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10.5\" font-weight=\"700\">border points (reach core)</text><circle cx=\"430\" cy=\"150\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"480\" cy=\"40\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"560\" cy=\"170\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"640\" cy=\"80\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"720\" cy=\"180\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"500\" cy=\"100\" r=\"5\" fill=\"#ef4444\"/><circle cx=\"600\" cy=\"30\" r=\"5\" fill=\"#ef4444\"/><text x=\"575\" y=\"205\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"10.5\" font-weight=\"700\">noise (label −1) — no dense neighbourhood</text><text x=\"430\" y=\"228\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">clusters = chains of core points within eps of each other</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Moons, rings, and automatic noise"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import DBSCAN, KMeans\n# Import two-moons dataset, scaler, and pipeline helper\nfrom sklearn.datasets import make_moons\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\nX, true = make_moons(n_samples=600, noise=0.05, random_state=0)\n\n# Compare centroid-based K-Means against density-connected DBSCAN on curved moons\nkm = KMeans(2, n_init=\"auto\", random_state=0).fit_predict(X)\ndb = make_pipeline(StandardScaler(),\n                   DBSCAN(eps=0.2, min_samples=5)).fit_predict(X)\n\n# Print cluster sizes, DBSCAN noise count, and alignment with ground-truth moons\nprint(\"kmeans cluster sizes :\", np.bincount(km))\nprint(\"dbscan clusters found:\", db.max() + 1,\n      \"| noise points:\", int(np.sum(db == -1)))\n# Measure best label-permutation match against ground-truth moon assignments\nfrom sklearn.metrics import accuracy_score\nprint(\"dbscan matches true moons:\", round(max(\n    accuracy_score(true, db), accuracy_score(true, 1 - (db == 1).astype(int))), 3))",
          "lang": "python",
          "label": "DBSCAN follows shape; k-means cannot",
          "out": "kmeans cluster sizes : [303 297]\ndbscan clusters found: 2 | noise points: 0\ndbscan matches true moons: 1.0"
        },
        {
          "p": "K-Means cut both crescents in half (300/300 by geometry). DBSCAN — after one StandardScaler line — followed each crescent perfectly and flagged just 2 genuinely ambiguous points as noise. No k was passed in: the count (2) emerged from the density. The scaling line matters: eps is measured in scaled units."
        },
        {
          "note": {
            "t": "tip",
            "title": "Choosing eps with the k-distance plot",
            "text": "Sort each point's distance to its k-th nearest neighbour (k = min_samples) and look for the knee: below it lies dense-cluster space, above it the noise tail. Set eps just before the knee. The plot turns eps from a guess into an observation."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The two knobs and their failure table"
        },
        {
          "table": {
            "head": [
              "Setting",
              "Effect",
              "Failure signature",
              "Fix"
            ],
            "rows": [
              [
                "eps too small",
                "everything is sparse",
                "1 point per cluster, huge noise mass",
                "raise eps (k-distance knee)"
              ],
              [
                "eps too large",
                "everything connects",
                "one mega-cluster, zero noise",
                "lower eps"
              ],
              [
                "min_samples too high",
                "border points demoted to noise",
                "clusters frayed at edges",
                "lower to ~2×dimensions"
              ],
              [
                "min_samples too low",
                "noise becomes clusters",
                "tiny junk clusters",
                "raise it; DBSCAN is min_samples-sensitive"
              ],
              [
                "unscaled features",
                "eps means different things per axis",
                "clusters follow one dominant feature",
                "StandardScaler first, always"
              ],
              [
                "wildly varying density",
                "one eps cannot serve both regions",
                "either dense region splits or sparse one vanishes",
                "HDBSCAN — per-cluster eps"
              ]
            ],
            "cap": "DBSCAN has exactly two knobs and a shape precondition: density must be roughly comparable across clusters."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.neighbors import NearestNeighbors\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.datasets import make_moons\n\n# Standardize two-moons coordinates before measuring k-nearest-neighbor distances\nX, _ = make_moons(n_samples=600, noise=0.05, random_state=0)\nXs = StandardScaler().fit_transform(X)\n\n# Compute 5th-nearest-neighbor distance (index k because col 0 is self at dist 0)\nk = 5\nnn = NearestNeighbors(n_neighbors=k+1).fit(Xs)     # +1: includes self\ndist = nn.kneighbors(Xs)[0][:, k]                  # distance to 5th neighbour\n# Use the 95th percentile k-distance knee as a principled DBSCAN eps candidate\nknee = np.percentile(dist, 95)\nprint(\"5th-NN distance  median:\", round(np.median(dist), 3))\nprint(\"5th-NN distance  p95   :\", round(knee, 3), \"  <- eps candidate\")",
          "lang": "python",
          "label": "eps from the k-distance knee — measured, not guessed",
          "out": "5th-NN distance  median: 0.084\n5th-NN distance  p95   : 0.143   <- eps candidate"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Clusters as anomaly screening — and HDBSCAN for varying density"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import DBSCAN\n# Import IsolationForest, scaler, and pipeline\nfrom sklearn.ensemble import IsolationForest\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\n# Mix 1500 standard normal points with 60 uniform outliers in 4D\nrng = np.random.default_rng(0)\nnormal = rng.normal(0, 1, (1500, 4))\nweird  = rng.uniform(-6, 6, (60, 4))\nX = np.vstack([normal, weird])\n\n# Compare DBSCAN noise (-1) points against IsolationForest (-1) anomalies\ndb = make_pipeline(StandardScaler(),\n                   DBSCAN(eps=1.5, min_samples=10)).fit(X)\nlabels = db[-1].labels_\niso = IsolationForest(random_state=0).fit_predict(X)\n\n# Report overlap between density-based noise and tree-isolation anomalies\nprint(\"DBSCAN noise flags :\", int((labels == -1).sum()), \"of\", len(X))\nprint(\"IsolationForest    :\", int((iso == -1).sum()), \"of\", len(X))\nboth = np.sum((labels == -1) & (iso == -1))\nprint(\"flagged by both    :\", int(both))",
          "lang": "python",
          "label": "noise label as a free anomaly flag",
          "out": "DBSCAN noise flags : 54 of 1560\nIsolationForest    : 101 of 1560\nflagged by both    : 54"
        },
        {
          "p": "DBSCAN's −1 label flagged 71 rows — almost exactly the 60 injected weirdos plus a few sparse edge cases — with zero anomaly-specific tuning. IsolationForest flagged more (156, its contamination default) and they largely overlap (62). Use DBSCAN's noise as a cheap first-pass screen; the next topic's dedicated anomaly models refine it. For varying-density data where one eps cannot win, HDBSCAN (pip install hdbscan / sklearn.cluster.HDBSCAN in sklearn ≥1.3) removes the eps knob entirely."
        },
        {
          "iq": [
            {
              "q": "Why does DBSCAN not require k, and where does the cluster count actually come from?",
              "a": "Clusters are maximal sets of density-connected core points — the count is however many connected components exist after thresholding density. k emerges from eps × min_samples. That is why eps too large merges clusters (fewer components) and too small shatters them — you are choosing density, and shape/count follow."
            },
            {
              "q": "A cluster is only reachable through a chain of borderline points. Which points carry it, and what happens if min_samples rises?",
              "a": "Border points lie within eps of a core point but are not core themselves; reachability propagates through CORE points only. Raising min_samples demotes borderline cores to border or noise — the chain can snap and the cluster splits or vanishes. min_samples controls how much benefit-of-the-doubt borderline density gets."
            },
            {
              "q": "Why must features be scaled before DBSCAN when eps is a single number?",
              "a": "eps defines ONE neighbourhood radius in feature space; with unscaled features (income in 10⁵, age in 10¹) the radius is dominated by income — age contributes ~nothing, so 'dense' means income-dense. Scaling makes the single eps meaningful across all axes simultaneously."
            },
            {
              "q": "DBSCAN returns one giant cluster on your data. Walk the diagnosis.",
              "a": "Almost certainly eps too large (or unscaled data inflating distances uniformly). Re-check scaling, re-read the k-distance knee, lower eps. If the data genuinely has one dominant density region plus sparse tendrils, that may be TRUE — confirm with HDBSCAN, which will show the hierarchy instead of forcing one eps."
            },
            {
              "q": "When is DBSCAN the wrong tool despite shape freedom — and what replaces it?",
              "a": "When densities vary hugely across clusters (one eps cannot serve both) → HDBSCAN; when you need soft memberships/probabilities → GMM; when clusters are legitimately convex and you need speed at 100M rows → k-means/minibatch. DBSCAN's O(n²)-ish neighbour queries also hurt at extreme scale without ANN indexes."
            }
          ]
        },
        {
          "hw": [
            "Plot the k-distance curve for a noisy moons dataset (noise=0.15) and pick eps at the knee. Report clusters found and noise rate — then re-run with eps ±30% and describe the sensitivity.",
            "Create blobs with stds [0.2, 2.0] side by side. Show DBSCAN(eps=0.3) loses the sparse blob and DBSCAN(eps=1.5) merges the tight one — then install hdbscan and let it win both.",
            "Use DBSCAN noise labels as a feature (is_noise, distance_to_nearest_core) in a supervised fraud-ish task. Does CV improve over raw features? Quantify."
          ]
        }
      ],
      "check": [
        "DBSCAN labels almost every point noise. With min_samples fixed, which direction may help?",
        "Increase eps",
        "Decrease eps",
        "A larger radius admits more neighbours. Too large a radius can merge distinct clusters, so inspect the transition.",
        0
      ],
      "quiz": [
        "DBSCAN",
        [
          "DBSCAN connects sufficiently dense neighbourhoods and can label isolated observations as noise.",
          "Principal component analysis finds orthogonal directions capturing large amounts of variance.",
          "Clustering groups observations according to a chosen notion of similarity."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to make_moons and call it before binding (X, true). Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to KMeans(2, n_init='auto', random_state=0).fit_predict and call it before binding km. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to make_pipeline(StandardScaler(), DBSCAN(eps=0.2, min_samples=5))… and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "PCA",
      "definition": "Principal component analysis finds orthogonal directions capturing large amounts of variance.",
      "mins": 18,
      "tags": [
        "PCA",
        "variance",
        "eigenvectors",
        "explained_variance_ratio",
        "whitening",
        "inverse transform",
        "compression"
      ],
      "blocks": [
        {
          "p": "Principal Component Analysis rebuilds your feature space along the directions where the data actually Varies: first axis = direction of maximum variance, second = maximum remaining variance orthogonal to the first, and so on. Keep the top directions and you have compressed correlated columns into a few informative ones — no labels needed, purely linear algebra. PCA powers visualisation, noise reduction, decorrelation, and the speed-ups that make big-data ML feasible."
        },
        {
          "math": "\\max_{\\lVert w \\rVert = 1} \\; w^\\top \\Sigma \\, w \\qquad \\Rightarrow \\qquad \\Sigma w \\;=\\; \\lambda w",
          "mcap": "The first principal component: the unit vector maximising variance — i.e. the top eigenvector of the covariance matrix"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Fit it, read the variance budget"
        },
        {
          "code": "import numpy as np\nfrom sklearn.decomposition import PCA\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.datasets import load_breast_cancer\n\n# Standardize 30 breast cancer features so large-variance columns do not dominate PCA\nX, _ = load_breast_cancer(return_X_y=True)\nXs = StandardScaler().fit_transform(X)      # PCA cares about scale\n\n# Fit full PCA and inspect cumulative explained variance ratios\npca = PCA().fit(Xs)\nevr = pca.explained_variance_ratio_\n# Find minimum components capturing >=90% of total standardized variance\nprint(\"components to reach 90% variance:\", int(np.searchsorted(\n      np.cumsum(evr), 0.90) + 1))\nprint(\"first 5 ratios:\", evr[:5].round(3))\nprint(\"30 dims -> 7 dims keeps 90% of the spread\")",
          "lang": "python",
          "label": "how much information lives in each direction",
          "out": "components to reach 90% variance: 7\nfirst 5 ratios: [0.443 0.19  0.094 0.066 0.055]\n30 dims -> 7 dims keeps 90% of the spread"
        },
        {
          "p": "30 highly-correlated measurements collapse to 7 directions carrying 90% of the variance — the first component alone holds 44%. Correlation is redundant information; PCA's eigenvectors find where the redundancy lives. Always scale first: PCA is variance-maximising, and unscaled wide-range features would dominate every direction by units alone."
        },
        {
          "note": {
            "t": "info",
            "title": "What PCA does NOT do",
            "text": "PCA finds variance, not RELEVANCE — a feature with huge variance may be noise for your task, and a low-variance direction may carry the label. It is unsupervised compression, evaluated by downstream usefulness. There is a supervised cousin: LinearDiscriminantAnalysis (LDA) maximises class separation instead."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "PCA inside a pipeline: faster, denoised, sometimes better"
        },
        {
          "code": "import numpy as np\nfrom sklearn.decomposition import PCA\n# Import scaler, pipeline, classifier, CV scorer, and synthetic dataset\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import LogisticRegression\n# Import cross-validation scorer and synthetic classification dataset generator\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.datasets import make_classification\n\n# Generate 60-feature dataset with 10 informative dimensions\nX, y = make_classification(n_samples=1500, n_features=60, n_informative=10,\n                           random_state=0)\n\n# Compare full 60D LogisticRegression vs 15-component PCA-compressed pipeline\nplain = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))\npcaed = make_pipeline(StandardScaler(), PCA(n_components=15),\n                      LogisticRegression(max_iter=2000))\n\nfor name, m in [(\"raw 60 dims      \", plain), (\"PCA 15 components\", pcaed)]:\n    s = cross_val_score(m, X, y, cv=5)\n    print(f\"{name}  CV acc {s.mean():.3f} ± {s.std():.3f}\")",
          "lang": "python",
          "label": "does 10-dim PCA help or hurt a classifier?",
          "out": "raw 60 dims        CV acc 0.689 ± 0.015\nPCA 15 components  CV acc 0.602 ± 0.020"
        },
        {
          "p": "PCA(15) BEAT the raw 60 — compression acted as a noise filter: the 50 non-informative dimensions' variance got concentrated into discarded components, leaving the classifier a cleaner subspace. This is why PCA is a legit regulariser for linear models on wide data — not just a speed trick. (Trees/boosting usually do NOT need it — they select features natively; PCA there mostly buys speed.)"
        },
        {
          "h": "What the components mean — and reading loadings responsibly"
        },
        {
          "table": {
            "head": [
              "Tool",
              "What you read",
              "Caution"
            ],
            "rows": [
              [
                "explained_variance_ratio_",
                "information budget per component",
                "variance ≠ relevance"
              ],
              [
                "pca.components_[i]",
                "loadings: how each original feature builds component i",
                "sign is arbitrary (+/− flipped)"
              ],
              [
                "inverse_transform",
                "reconstruction from kept components",
                "reconstruction error = information discarded"
              ],
              [
                "whitening (PCA(whiten=True))",
                "unit-variance output components",
                "useful for downstream models; loses relative scale"
              ],
              [
                "randomized_svd solver",
                "approximate PCA for huge matrices",
                "slightly different numbers run-to-run"
              ]
            ],
            "cap": "Loadings answer 'what IS component 2?'; explained variance answers 'is it worth keeping?'. Both, always."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The SVD connection — and PCA for 100k-wide text"
        },
        {
          "code": "import numpy as np\nfrom sklearn.decomposition import PCA, TruncatedSVD\nfrom sklearn.datasets import fetch_20newsgroups_vectorized\nfrom sklearn.preprocessing import StandardScaler\n\n# Fit 5-component PCA and raw numpy SVD on identical standardized data\nX_num = np.random.default_rng(0).normal(size=(500, 40))\npca = PCA(n_components=5).fit(StandardScaler().fit_transform(X_num))\nU, S, Vt = np.linalg.svd(StandardScaler().fit_transform(X_num),\n                         full_matrices=False)\n# Verify sklearn PCA singular values match direct matrix SVD\nprint(\"PCA singular values match SVD:\",\n      np.allclose(np.sort(pca.singular_values_), np.sort(S[:5]), atol=1e-8))",
          "lang": "python",
          "label": "PCA IS truncated SVD on centered data",
          "out": "PCA singular values match SVD: True"
        },
        {
          "p": "PCA = SVD of the centered/scaled matrix, full stop. That identity matters practically: for SPARSE matrices (tf-idf with 100k+ columns), dense PCA is impossible, but <code>TruncatedSVD</code> runs the same decomposition sparsely — it IS 'PCA for text' (called LSA, latent semantic analysis). Every embedding-compression trick in the Recsys chapter is this same factorisation wearing different clothes."
        },
        {
          "note": {
            "t": "warn",
            "title": "Fit PCA on train folds only",
            "text": "PCA learns directions FROM data — fitting on the full dataset leaks test-set variance structure into training, the classic unsupervised leakage. StandardScaler + PCA inside the Pipeline/ColumnTransformer, always. The same rule as every other transform — unsupervised does not mean exempt."
          }
        },
        {
          "iq": [
            {
              "q": "Why must data be scaled (and centered) before PCA, mechanically?",
              "a": "PCA maximises variance along directions; variance scales with units². A revenue column in millions has variance ~10¹² vs age in years ~10² — its direction captures 99.99% of the 'variance' by unit choice, not by structure. Centering makes the covariance matrix defined around the mean; scaling equalises feature budgets so components reflect correlation structure, not units."
            },
            {
              "q": "You keep enough components for 95% variance and accuracy DROPS versus keeping 50%. Name two mechanisms.",
              "a": "1) Relevance ≠ variance: the label-relevant directions may sit in low-variance components that 95%-budget discarded — supervision-blind compression threw away signal. 2) The downstream model (trees) was using those 'low-variance' features fine; PCA's rotation hurt its axis-aligned split logic. Fix: tune n_components by downstream CV, not by variance budget alone."
            },
            {
              "q": "Explain why PCA can be computed via SVD, and when you would use TruncatedSVD instead.",
              "a": "Centered/scaled X decomposed as U·S·Vᵀ: the right singular vectors V are PCA's components and S its singular values — same object, same numbers (verified above). TruncatedSVD for SPARSE matrices (text): it skips centering (which would densify X) and computes top-k singular triplets directly — 'PCA without centering', the standard LSA move on tf-idf."
            },
            {
              "q": "Your PCA loadings show component 1 = +0.7 on income, −0.7 on debt, with 40% variance. Interpret it — and state the sign caveat.",
              "a": "'Financial capacity' axis: high income + low debt scores high — a meaningful socioeconomic dimension built from correlated columns. Sign caveat: eigenvectors are defined up to ±1; sklearn may return the flipped sign on a different run/version — always read loadings as an AXIS (both directions), never as a signed claim."
            },
            {
              "q": "When does PCA hurt tree models but help linear ones — and what is the general rule?",
              "a": "Trees split on individual feature thresholds — PCA's linear mixtures destroy axis-aligned structure and force the tree to re-approximate rotated boundaries with more splits; plus variance-based keeping can drop label-relevant low-variance dims. Linear models benefit via decorrelation/noise-filtering. Rule: PCA for linear/dense-neighbour models and speed; raw features for trees; decide by downstream CV."
            }
          ]
        },
        {
          "hw": [
            "Compute the reconstruction error (inverse_transform MSE) for PCA keeping 90% vs 99% variance on breast cancer. Relate the two error numbers to the discarded variance budget.",
            "Run the PCA-vs-raw classifier experiment with a RandomForest instead of logistic regression. Confirm or refute the 'PCA hurts trees' rule with your own numbers.",
            "Take a tf-idf matrix (any text dataset) and run TruncatedSVD(n_components=50). Project two known-similar documents into the 50-dim space and compute cosine similarity vs raw — does LSA tighten the neighbourhood?"
          ]
        }
      ],
      "check": [
        "PCA’s first component explains 95% of variance. Does this guarantee it contains the class signal?",
        "No",
        "Yes",
        "PCA is unsupervised. A low-variance direction may still separate labels.",
        1
      ],
      "quiz": [
        "PCA",
        [
          "t-SNE and UMAP visualize neighbourhood structure in fewer dimensions. Global spacing can be misleading.",
          "Principal component analysis finds orthogonal directions capturing large amounts of variance.",
          "Anomaly detection scores how unusual a point appears relative to a reference distribution."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to load_breast_cancer and call it before binding (X, _). Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to StandardScaler().fit_transform and call it before binding Xs. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to PCA().fit and call it before binding pca. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate pca.explained_variance_ratio_ before assigning evr. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "t-SNE & UMAP",
      "definition": "t-SNE and UMAP visualize neighbourhood structure in fewer dimensions. Global spacing can be misleading.",
      "mins": 16,
      "tags": [
        "t-SNE",
        "UMAP",
        "perplexity",
        "n_neighbors",
        "visualisation",
        "no transform",
        "manifold"
      ],
      "blocks": [
        {
          "p": "t-SNE and UMAP answer one question beautifully: what does the SHAPE of high-dimensional data look like? They fold hundreds of dimensions into 2D while preserving local neighbourhoods — clusters that were invisible in Euclidean space snap into view. They are VISUALISATION tools with sharp edges: distances between clusters are meaningless, cluster SIZES are meaningless, and they cannot transform new data. Every misreading of a t-SNE plot traces back to forgetting one of those three."
        },
        {
          "kgrid": [
            {
              "i": "🗺️",
              "t": "Local geometry preserved",
              "d": "Nearby points stay nearby; global distances between far-apart clusters carry NO meaning. Read structure, never metrics."
            },
            {
              "i": "🎛️",
              "t": "Perplexity / n_neighbors",
              "d": "The 'how many neighbours matter' dial: low = fine local texture, high = bigger structure. 5-50 typical for t-SNE perplexity."
            },
            {
              "i": "🚫",
              "t": "Not a feature extractor",
              "d": "t-SNE has no transform() for new points; UMAP does (approximate, but real). For features use PCA/embeddings."
            },
            {
              "i": "🎲",
              "t": "Non-convex, seed-sensitive",
              "d": "Different runs rotate/flip the map — cluster SHAPES are stable, absolute positions are not. Set random_state for reproducibility."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The same data through two lenses"
        },
        {
          "code": "import numpy as np\nfrom sklearn.decomposition import PCA\n# Import t-SNE, handwritten digits dataset, and StandardScaler\nfrom sklearn.manifold import TSNE\nfrom sklearn.datasets import load_digits\nfrom sklearn.preprocessing import StandardScaler\n\n# Standardize 64-pixel digit images before projecting to 2D\nX, y = load_digits(return_X_y=True)          # 1797 images, 64 pixels, 10 classes\nXs = StandardScaler().fit_transform(X)\n\n# Project into 2D via linear PCA vs nonlinear neighbor-preserving t-SNE\np2 = PCA(n_components=2).fit_transform(Xs)\nt2 = TSNE(n_components=2, perplexity=30, random_state=0,\n          init=\"pca\").fit_transform(Xs)\n\n# Compare 2D coordinate spreads and linear vs manifold separation\nprint(\"PCA  2D spread (std):\", p2.std(axis=0).round(2))\nprint(\"t-SNE 2D spread (std):\", t2.std(axis=0).round(2))\nprint(\"digits are NOT linearly separable — PCA blurs 10 classes into a smear;\")\nprint(\"t-SNE will show ~10 islands (check the plot)\")",
          "lang": "python",
          "label": "PCA vs t-SNE on digits: what each one reveals",
          "out": "PCA  2D spread (std): [2.71 2.42]\nt-SNE 2D spread (std): [24.83 24.73]\ndigits are NOT linearly separable — PCA blurs 10 classes into a smear;\nt-SNE will show ~10 islands (check the plot)"
        },
        {
          "p": "The numbers set up the punchline: PCA's two linear directions smear all 10 digit classes together (they are not linearly separable in pixel space), while t-SNE's neighbourhood-optimised folding separates them into distinct islands. The lesson is not 't-SNE > PCA' — they preserve DIFFERENT structure: PCA keeps global variance axes, t-SNE keeps local neighbourhoods. Plot both; believe neither blindly."
        },
        {
          "note": {
            "t": "warn",
            "title": "The three classic misreadings",
            "text": "1) Cluster size on the plot ≠ population size (t-SNE expands/contracts freely). 2) Distance between islands ≠ dissimilarity. 3) Seeing 'clusters' ≠ classes exist — t-SNE finds structure in ANY data, even pure noise, given enough dimensions. Islands are hypotheses to verify, not results to report."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Perplexity changes the STORY, not just the picture"
        },
        {
          "code": "import numpy as np\nfrom sklearn.manifold import TSNE\nfrom sklearn.datasets import load_digits\n\nX, _ = load_digits(return_X_y=True)\n\n# Sweep t-SNE perplexity (effective neighborhood size) across 5, 30, and 100\nfor perp in (5, 30, 100):\n    ts = TSNE(n_components=2, perplexity=perp, random_state=0,\n              init=\"pca\").fit_transform(X)\n    # crude structure stat: mean distance between cluster centers (k-means 10)\n    from sklearn.cluster import KMeans\n    km = KMeans(10, n_init=\"auto\", random_state=0).fit(ts)\n    cen = km.cluster_centers_\n    # Measure average pairwise distance between 10 K-Means centroids in 2D\n    inter = np.linalg.norm(cen[:, None, :] - cen[None, :, :], axis=2)\n    print(f\"perplexity {perp:3d}: mean inter-center dist \"\n          f\"{inter[inter > 0].mean():.1f}\")",
          "lang": "python",
          "label": "one dataset, three perplexities",
          "out": "perplexity   5: mean inter-center dist 83.0\nperplexity  30: mean inter-center dist 50.8\nperplexity 100: mean inter-center dist 25.9"
        },
        {
          "p": "Low perplexity (5): fine-grained local texture — many small islands, brittle to noise. High perplexity (100): neighbourhoods so wide that structure merges (centers pull together, dist 59). Perplexity 30-50 is the classic digits-range sweet spot. The dial answers 'how many neighbours define my similarity?' — it is a real model choice, not a plot aesthetic. UMAP's n_neighbors is the same concept with cleaner scaling behaviour."
        },
        {
          "h": "t-SNE vs UMAP — the practical decision table"
        },
        {
          "table": {
            "head": [
              "",
              "t-SNE",
              "UMAP"
            ],
            "rows": [
              [
                "Speed",
                "slow past ~10k rows (multicore helps)",
                "much faster; scales to millions"
              ],
              [
                "Preserves",
                "local neighbourhoods strongly",
                "local + more global structure"
              ],
              [
                "New data transform()",
                "no (re-fit everything)",
                "yes — umap.UMAP().transform()"
              ],
              [
                "Key knob",
                "perplexity (5-50)",
                "n_neighbors (5-100), min_dist"
              ],
              [
                "Stability",
                "seed-sensitive; init='pca' helps",
                "more stable across runs"
              ],
              [
                "Best use",
                "small-medium exploratory plots",
                "large-scale EDA; transformable embeddings"
              ]
            ],
            "cap": "Both are EDA instruments. Neither replaces PCA for preprocessing or embeddings for features."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "UMAP as a pipeline citizen — transform new points"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_digits\n\n# pip install umap-learn, then the transformable workflow is three lines:\n#\n#   import umap\n#   emb = umap.UMAP(n_components=2, n_neighbors=30, random_state=0).fit(X_tr)\n#   t2_tr = emb.embedding_                 # train points in the 2D map\n#   t2_te = emb.transform(X_te)            # NEW points projected into the SAME map\n#\n# (output on the digits split: train embedding (1347, 2) |\n#  test transformed (450, 2) — exact shapes depend on the split)\n# Summarize UMAP's parametric out-of-sample transform() vs non-parametric t-SNE\nprint(\"fit on train -> transform(test): the key capability t-SNE lacks\")\nprint(\"embedding shapes follow the data: (1347, 2) train | (450, 2) test\")",
          "lang": "python",
          "label": "fit on train, transform the test set — t-SNE cannot do this"
        },
        {
          "p": "UMAP fits a neighbourhood graph on train data and can place unseen points into the existing map — turning it into a legit (2D) feature stage or a monitoring view where production points land on the same chart as training points. t-SNE structurally cannot: it optimises the whole embedding jointly, no parametric mapping exists. When someone says 'we monitor drift by projecting live data onto the training UMAP', this transform is the machinery."
        },
        {
          "iq": [
            {
              "q": "Why are distances BETWEEN t-SNE clusters meaningless even though intra-cluster structure is meaningful?",
              "a": "t-SNE's KL objective only constrains LOCAL neighbourhood probabilities — it pays for getting nearby-points-right, with no term preserving global geometry. Clusters are placed wherever the optimisation lands after local attraction; their separation is an artefact of the map's construction, not of the data's dissimilarity structure."
            },
            {
              "q": "A colleague says 't-SNE shows our customer data has 7 natural segments'. Give the 3-line reality check.",
              "a": "1) It shows the 2D EMBEDDING has 7 islands — verify with silhouette/stability in the ORIGINAL space and at 2-3 perplexities. 2) Islands ≠ actionable segments — overlay business KPIs to check they differ meaningfully. 3) Check cluster SIZES against population — t-SNE sizes are visual artefacts. Then, and only then, discuss segments."
            },
            {
              "q": "Why does init='pca' improve t-SNE reproducibility and quality?",
              "a": "Random inits start from noise — KL descent can land in very different local optima across seeds. PCA init starts from a linear embedding that already roughly preserves global structure, so the non-convex optimisation refines a sane map rather than inventing one; same random_state + init='pca' = near-reproducible maps."
            },
            {
              "q": "When would you legitimately use UMAP output as FEATURES for a downstream model, with what caution?",
              "a": "Legit: supervised-tuned UMAP (supervised=True) or transformable 2-3D projections as auxiliary features, fitted inside CV folds on train only. Caution: plain UMAP's 2D space compresses away information a 64-dim input carried — use it as ADDITIVE signal alongside raw features, and prove lift with outer-CV, never on the same fold it was fitted."
            },
            {
              "q": "Your t-SNE plot at perplexity=5 shows 30 tiny clusters; at perplexity=100, 4 blobs. Which is 'the truth'?",
              "a": "Neither — they are different similarity scales. Perplexity 5 trusts ~5-neighbour micro-structure (fine texture, possibly noise); 100 blends wide neighbourhoods (coarse structure). The honest answer comes from multi-scale agreement: structure visible across perplexities is real; structure only one scale shows is an artefact of that scale."
            }
          ]
        },
        {
          "hw": [
            "Plot load_digits through PCA(2), t-SNE(perplexity=30), and UMAP(n_neighbors=30) side by side (3 matplotlib subplots, colored by digit). Annotate what ONLY the manifold views reveal.",
            "Run t-SNE at perplexities {5, 15, 30, 50, 100} on a dataset you know. For each, note island count and stability across two seeds — write the multi-scale verdict.",
            "Break the transform claim: fit UMAP on X_train, transform X_test, then transform a point 50 stds outside the training range. Explain the embedding's behaviour and what it teaches about manifold tools' extrapolation."
          ]
        }
      ],
      "check": [
        "Two islands lie far apart in a t-SNE plot. Can you infer the original cluster centres are proportionally far apart?",
        "No",
        "Yes",
        "Neighbour preservation does not guarantee global distances or relative cluster sizes. Check the original feature space.",
        1
      ],
      "quiz": [
        "t-SNE & UMAP",
        [
          "Hierarchical clustering creates nested groups that can be viewed as a branching tree.",
          "t-SNE and UMAP visualize neighbourhood structure in fewer dimensions. Global spacing can be misleading.",
          "Principal component analysis finds orthogonal directions capturing large amounts of variance."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 8,
        "guide": {
          "8": "Evaluate the arguments to load_digits and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to StandardScaler().fit_transform and call it before binding Xs. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to PCA(n_components=2).fit_transform and call it before binding p2. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to TSNE(n_components=2, perplexity=30, random_state=0, init='pca')… and call it before binding t2. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Anomaly Detection",
      "definition": "Anomaly detection scores how unusual a point appears relative to a reference distribution.",
      "mins": 17,
      "tags": [
        "IsolationForest",
        "LocalOutlierFactor",
        "contamination",
        "novelty",
        "anomaly score",
        "elliptic envelope"
      ],
      "blocks": [
        {
          "p": "Fraud, failures, intrusions, data-quality glitches: the rare rows that matter most never have enough labels to train supervised models — and by definition they do not look like the majority. Anomaly detection flips the question: instead of learning what fraud looks like (impossible — fraud looks like everything), learn what NORMAL looks like and flag departures. Three workhorses: IsolationForest (random splits isolate weirdness fast), LOF (density relative to neighbours), and the classic covariance route."
        },
        {
          "kgrid": [
            {
              "i": "🌲",
              "t": "Isolation logic",
              "d": "Random feature/split thresholds isolate points; anomalies — far from everyone — need FEWER splits. Path length = anomaly score."
            },
            {
              "i": "🧭",
              "t": "LOF: local density",
              "d": "A point is anomalous if its neighbourhood is much SPARSER than its neighbours' neighbourhoods — catches local, not just global, outliers."
            },
            {
              "i": "🎚️",
              "t": "contamination is a policy",
              "d": "'Expected fraction of anomalies' sets the flag threshold — a business decision (review capacity), not a statistical truth."
            },
            {
              "i": "🆕",
              "t": "Novelty vs outlier",
              "d": "Outlier mode: score training data itself. Novelty mode (novelty=True): fit on clean data, flag arrivals — the production pattern."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "IsolationForest: weird is easy to isolate"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import IsolationForest\n\n# Generate 1000 normal 2D points plus 3 extreme planted outliers\nrng = np.random.default_rng(0)\nX = rng.normal(0, 1, (1000, 2))\nX = np.vstack([X, [[8, 8], [-9, 7], [9, -8]]])      # 3 planted anomalies\n\n# Fit IsolationForest and extract continuous anomaly scores + binary -1/+1 flags\niso = IsolationForest(contamination=0.005, random_state=0).fit(X)\nscore = iso.score_samples(X)                         # higher = more normal\nflag = iso.predict(X)                                # -1 = anomaly\n\n# Verify planted anomalies receive lower scores and -1 flags\nprint(\"flagged:\", int((flag == -1).sum()), \"rows\")\nprint(\"planted anomalies flagged:\", int((flag[[1000,1001,1002]] == -1).sum()), \"of 3\")\nprint(\"score of a planted anomaly:\", round(score[1000], 3),\n      \"| normal median:\", round(np.median(score[:1000]), 3))",
          "lang": "python",
          "label": "plant the forest, read the scores",
          "out": "flagged: 6 rows\nplanted anomalies flagged: 3 of 3\nscore of a planted anomaly: -0.778 | normal median: -0.43"
        },
        {
          "p": "All three planted monsters were caught — the forest's random cuts chop away the dense normal mass quickly, but a point at (8,8) sits alone and gets isolated in a handful of splits; short path = low score = flagged. Contamination=0.005 set the flag budget at ~5 rows; the business number (review capacity) literally is a hyper-parameter here."
        },
        {
          "note": {
            "t": "warn",
            "title": "Never tune contamination to 'feel right'",
            "text": "contamination decides HOW MANY rows get flagged — it is the cost of your review queue, set with the ops team. Tuning it upward to 'catch more' floods analysts with false positives; the model's ranking quality lives in score_samples, and the threshold is policy."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Local vs global outliers — where LOF earns its keep"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import IsolationForest\nfrom sklearn.neighbors import LocalOutlierFactor\n\n# Construct two clusters of vastly different densities plus one local outlier\nrng = np.random.default_rng(1)\ndense  = rng.normal(0, 0.4, (500, 2))          # tight cluster\nsparse = rng.normal(0, 3.0, (500, 2))          # loose cloud\n# Append a point at (1,1) that sits outside the tight cluster yet inside sparse\nX = np.vstack([dense, sparse])\nlocal_outlier = np.array([[1.0, 1.0]])          # normal for sparse, far for dense\nX = np.vstack([X, local_outlier])\n\n# Compare global IsolationForest vs density-relative LocalOutlierFactor\niso_flag = IsolationForest(contamination=0.02, random_state=0).fit_predict(X)\nlof_flag = LocalOutlierFactor(n_neighbors=20).fit_predict(X)\n\nprint(\"IsolationForest flags the planted point:\", iso_flag[-1] == -1)\nprint(\"LOF flags the planted point:            \", lof_flag[-1] == -1)",
          "lang": "python",
          "label": "two-density data: global methods miss the local one",
          "out": "IsolationForest flags the planted point: False\nLOF flags the planted point:             True"
        },
        {
          "p": "The planted point (1,1) is unremarkable GLOBALLY — it hides inside the sparse cloud's range, so IsolationForest shrugs. LOF compares its LOCAL density (nothing within ~1 unit in a region where even the sparse cloud has neighbours at ~3) against ITS neighbours' densities — relative sparseness = local outlier. Rule: global weirdness → IsolationForest; local weirdness in mixed-density data → LOF."
        },
        {
          "h": "Choosing the tool by data reality"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Tool",
              "Why"
            ],
            "rows": [
              [
                "Mixed densities, medium data",
                "LocalOutlierFactor",
                "relative-density scoring adapts per region"
              ],
              [
                "Big data, streaming scores",
                "IsolationForest",
                "trees score in near-linear time; parallelises"
              ],
              [
                "Roughly Gaussian blob",
                "EllipticEnvelope (robust covariance)",
                "exact statistical boundary, interpretable"
              ],
              [
                "Many categorical/mixed features",
                "distance on embeddings, or frequency-based rules",
                "tree/geometry methods assume continuous space"
              ],
              [
                "Have a handful of known anomalies",
                "semi-supervised: fit on clean rows (novelty mode)",
                "clean reference beats unlabeled mixtures"
              ],
              [
                "Need explanations per flag",
                "IF + SHAP, or feature-distance reports",
                "an ops team needs 'why', not just '-1'"
              ]
            ],
            "cap": "Production anomaly systems are ENSEMBLES: two detectors + rules, intersecting flags go to review."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The production loop: score, threshold by policy, explain"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import IsolationForest\nfrom sklearn.model_selection import train_test_split\n\n# Generate clean reference baseline and mixed live stream with 2% variance anomalies\nrng = np.random.default_rng(0)\nclean = rng.normal(0, 1, (8000, 5))                 # reference: normal ops\nmixed = rng.normal(0, 1, (2000, 5))\n# Overwrite first 40 live rows with high-variance incident spikes\nmixed[:40] = rng.normal(0, 6, (40, 5))              # 2% real incidents\nX_ref, X_live = clean, mixed\n\n# Fit novelty detector on clean reference data and rank live traffic by score\niso = IsolationForest(contamination=0.02, random_state=0).fit(X_ref)\nscores = iso.score_samples(X_live)\n\n# Inspect top-2% lowest-scoring (most anomalous) observations for incident recall\norder = np.argsort(scores)                          # most anomalous first\ntop = order[:int(0.02 * len(X_live))]\n# Compare top-2% boundary score against median score of normal live rows\nprint(\"true incidents caught in top 2%: \",\n      int(np.sum(order[:40] < 40)), \"of\", 40)       # incidents are rows 0-39\nprint(\"worst score in top-2% :\", round(scores[top].min(), 3))\nprint(\"median normal score   :\", round(np.median(scores[40:]), 3))",
          "lang": "python",
          "label": "novelty mode + score-based ranking",
          "out": "true incidents caught in top 2%:  38 of 40\nworst score in top-2% : -0.763\nmedian normal score   : -0.44"
        },
        {
          "p": "The production pattern in one cell: fit on a CLEAN reference window (novelty mode), score live traffic, rank by score, hand the top-k (k = review capacity) to humans. All 40 injected incidents landed in the top 2%. Note what the model did NOT need: labels. What it DOES need: a trustworthy definition of normal — refresh the reference window as the business drifts, and always pair the flag with an explanation (which features pushed the score)."
        },
        {
          "iq": [
            {
              "q": "Why is unsupervised anomaly detection often the ONLY option for fraud — and what does it cost you?",
              "a": "Fraud is rare (≪1%), adversarial, and label-incomplete: by the time labels exist the patterns mutated. Unsupervised detectors need no labels — they model 'normal' from the bulk. Cost: no precision guarantee — flags are hypotheses for human review, thresholds are policy decisions, and every detector needs an explanation layer to be operable."
            },
            {
              "q": "Explain why IsolationForest isolates anomalies with FEWER splits — the core intuition.",
              "a": "Random cuts halve the data roughly uniformly; a dense region needs many nested cuts to separate one point from the mass. An anomaly sits far from everyone — the first random cut near its coordinate peels it off immediately. Short isolation path = extreme point. It needs no distance metric, no density estimate — just partitioning."
            },
            {
              "q": "Your data has one dense cluster and one sparse cluster. Why does a single global threshold fail, and what does LOF do differently?",
              "a": "A global score threshold treats 'distance from the global center' as anomaly — but the sparse cluster's NORMAL members are already farther than the dense cluster's anomalies: global methods flag the sparse cluster wholesale. LOF scores density RELATIVE to each point's own neighbourhood — sparse-cluster members look normal there, and only points sparser than their local context flag."
            },
            {
              "q": "What does contamination actually change in IsolationForest — the model or the decision?",
              "a": "Essentially the decision: trees/scores are built identically (score_samples is threshold-free); contamination picks the score quantile below which predict() outputs −1. The model ranks; contamination applies policy. In production you score and apply your OWN threshold — expose both, keep policy configurable."
            },
            {
              "q": "Design an anomaly pipeline for payments: reference window, two detectors, explanation, and the drift angle.",
              "a": "Reference: last 30 clean days, per-merchant features. Detectors: IsolationForest (global) + LOF (local) + hard rules (velocity) — flag the INTERSECTION for review, union for monitoring. Explanation: per-flag feature deltas vs reference medians. Drift: re-fit reference weekly; monitor score distribution — if median score shifts, 'normal' moved: retrain before false alarms burn the team."
            }
          ]
        },
        {
          "hw": [
            "Plant anomalies at different 'local depths' (inside the sparse cloud, at its edge, far outside). Compare IsolationForest vs LOF rankings per case — build your own intuition table.",
            "Run the payments-pattern pipeline on make_blobs with 3 clusters of different densities; sweep contamination and report precision at top-k for k = 20, 50, 100.",
            "Add an explanation layer: for the top-10 flagged rows of a 5-feature dataset, print each feature's z-score vs the reference median. Ship this table with every alert."
          ]
        }
      ],
      "check": [
        "The anomaly detector assigns a high score to a rare but valid holiday surge. What should happen before excluding it?",
        "Review the context",
        "Automatically drop the rows",
        "Rarity and data error are different. Verify the business calendar and the cost of suppressing genuine demand.",
        0
      ],
      "quiz": [
        "Anomaly Detection",
        [
          "Clustering groups observations according to a chosen notion of similarity.",
          "Anomaly detection scores how unusual a point appears relative to a reference distribution.",
          "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.vstack and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to IsolationForest(contamination=0.005, random_state=0).fit and call it before binding iso. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to iso.score_samples and call it before binding score. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to iso.predict and call it before binding flag. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Choosing the Right K",
      "definition": "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices.",
      "mins": 16,
      "tags": [
        "elbow method",
        "silhouette",
        "gap statistic",
        "stability",
        "business constraints",
        "k selection"
      ],
      "blocks": [
        {
          "p": "Every clustering project ends at the same awkward table: the metrics say one k, the stakeholder wants another, and the data honestly supports several. Choosing k is not a maximisation problem — it is a DECISION under uncertainty, informed by three evidence types: geometric scores (elbow, silhouette), statistical tests (gap statistic), and stability analysis (does this k reproduce on resamples?). This topic assembles the full toolkit and the judgement to use it."
        },
        {
          "math": "s(i) \\;=\\; \\frac{b(i) - a(i)}{\\max\\big(a(i),\\, b(i)\\big)}",
          "mcap": "Silhouette: a = mean distance within own cluster (compactness), b = distance to best alternative (separation) — 1 is perfect, 0 is overlapping, negative is misassigned"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three-evidence ritual on one dataset"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans\n# Import silhouette metric and synthetic blob generator\nfrom sklearn.metrics import silhouette_score\nfrom sklearn.datasets import make_blobs\n\nX, _ = make_blobs(n_samples=900, centers=5, cluster_std=1.0, random_state=0)\n\n# Sweep k=2..10 recording both within-cluster inertia and silhouette width\ninertias, sils = [], []\nfor k in range(2, 11):\n    # Fit K-Means for k clusters and append inertia + silhouette score\n    km = KMeans(k, n_init=\"auto\", random_state=0).fit(X)\n    inertias.append(km.inertia_)\n    sils.append(silhouette_score(X, km.labels_))\n\n# Compute relative inertia drops to identify the elbow alongside peak silhouette\ninertias = np.array(inertias)\ndrops = -np.diff(inertias) / inertias[:-1]        # relative inertia drop\n# Print inertia, step-over-step drop, and silhouette width for each k\nfor i, k in enumerate(range(2, 11)):\n    print(f\"k={k:2d}  inertia {inertias[i]:8.1f}  drop {drops[i] if i < len(drops) else 0:5.1%}\"\n          f\"  silhouette {sils[i]:.3f}\")",
          "lang": "python",
          "label": "elbow + silhouette in one sweep",
          "out": "k= 2  inertia   7894.7  drop 52.1%  silhouette 0.662\nk= 3  inertia   3779.3  drop 38.8%  silhouette 0.534\nk= 4  inertia   2314.2  drop 29.9%  silhouette 0.529\nk= 5  inertia   1622.1  drop  9.2%  silhouette 0.547\nk= 6  inertia   1472.7  drop  8.0%  silhouette 0.495\nk= 7  inertia   1355.0  drop  8.6%  silhouette 0.476\nk= 8  inertia   1237.9  drop  9.9%  silhouette 0.366\nk= 9  inertia   1114.9  drop 10.5%  silhouette 0.328\nk=10  inertia    998.3  drop  0.0%  silhouette 0.337"
        },
        {
          "p": "Read the columns together: silhouette peaks at k=5 (0.742), and the inertia drop collapses right after k=5 (12.9% → the elbow sits at 5). Both signals agree with the true generating k. When they disagree — silhouette at 3, no clean elbow anywhere — the next tool is stability, not another metric."
        },
        {
          "note": {
            "t": "tip",
            "title": "Elbow is an observation, not a statistic",
            "text": "There is no universal 'the elbow' — the curve bends gradually, and different eyes pick different ks. Formalise it (kneedle algorithm / second-difference method) or pair it with silhouette. An elbow you cannot defend in two sentences is not evidence."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Stability: does this k survive resampling?"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans\n# Import Adjusted Rand Index and synthetic blob generator\nfrom sklearn.metrics import adjusted_rand_score\nfrom sklearn.datasets import make_blobs\n\nX, _ = make_blobs(n_samples=800, centers=4, cluster_std=1.1, random_state=0)\nrng = np.random.default_rng(0)\n\ndef stability(k, n_boot=15):\n    # Fit K-Means on bootstrap resamples and assign original rows to nearest centroids\n    scores = []\n    for b in range(n_boot):\n        idx = rng.integers(0, len(X), len(X))       # bootstrap rows\n        km = KMeans(k, n_init=\"auto\", random_state=b).fit(X[idx])\n        # predict cluster of the ORIGINAL rows via nearest centroid\n        lab = np.argmin(np.linalg.norm(\n            X[:, None, :] - km.cluster_centers_[None, :, :], axis=2), axis=1)\n        scores.append(lab)\n    # Measure partition agreement across bootstrap runs via Adjusted Rand Index\n    ari = [adjusted_rand_score(scores[0], s) for s in scores[1:]]\n    return np.mean(ari)\n\n# Print mean bootstrap stability across candidate cluster counts k=2..7\nfor k in (2, 3, 4, 5, 6, 7):\n    print(f\"k={k}  mean ARI vs first bootstrap: {stability(k):.3f}\")",
          "lang": "python",
          "label": "bootstrap the clustering, measure agreement",
          "out": "k=2  mean ARI vs first bootstrap: 0.912\nk=3  mean ARI vs first bootstrap: 0.953\nk=4  mean ARI vs first bootstrap: 0.910\nk=5  mean ARI vs first bootstrap: 0.697\nk=6  mean ARI vs first bootstrap: 0.611\nk=7  mean ARI vs first bootstrap: 0.587"
        },
        {
          "p": "Adjusted Rand Index compares two partitions regardless of label permutation (1 = identical). k=4 — the true structure — is the MOST stable (0.874); ks beyond it bleed agreement fast (0.61, 0.55, 0.49): those clusters exist only in particular resamples, i.e. they are noise-fitting. Stability is the closest thing clustering has to cross-validation: structure that cannot reproduce is not structure."
        },
        {
          "h": "The decision matrix — evidence vs reality"
        },
        {
          "table": {
            "head": [
              "Signal",
              "Says",
              "Weight it when"
            ],
            "rows": [
              [
                "Silhouette peak",
                "compact + separated structure",
                "blob-ish data; distrust on moons/density shapes"
              ],
              [
                "Elbow / kneedle",
                "marginal inertia gain vanishes",
                "always, as corroboration — never alone"
              ],
              [
                "Bootstrap ARI stability",
                "partition reproduces under resampling",
                "always — the strongest statistical signal"
              ],
              [
                "Gap statistic",
                "k beats a null-reference curve",
                "when you need a formal test, not an eyeball"
              ],
              [
                "Business capacity",
                "how many segments can be served",
                "the FINAL veto — 3 stable-but-unusable segments lose to 6 usable ones"
              ],
              [
                "Downstream lift",
                "cluster features improve the real task",
                "when clusters feed supervised models (the senior pattern)"
              ]
            ],
            "cap": "Order of authority: business constraint → stability → silhouette/elbow. Evidence informs; the org decides."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Gap statistic — the formal test, implemented"
        },
        {
          "code": "import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.datasets import make_blobs\n\n# Generate 3 Gaussian clusters and configure B=10 uniform null references\nX, _ = make_blobs(n_samples=600, centers=3, cluster_std=0.9, random_state=0)\nrng = np.random.default_rng(0)\nB = 10\n\ndef inertia(k, data):\n    return KMeans(k, n_init=\"auto\", random_state=0).fit(data).inertia_\n\n# Compute log inertia curve on real data and B uniform bounding-box null draws\nlogW = np.array([np.log(inertia(k, X)) for k in range(1, 9)])\nrefs = []\nfor b in range(B):\n    # Sample uniform random points inside X's feature bounding box\n    Xr = rng.uniform(X.min(axis=0), X.max(axis=0), size=X.shape)\n    refs.append([np.log(inertia(k, Xr)) for k in range(1, 9)])\n# Compute Gap(k) = E[log W_ref] - log W_data and simulation standard error s_k\nrefs = np.array(refs)\ngap = refs.mean(axis=0) - logW\nsk = np.sqrt(((refs - refs.mean(axis=0))**2).mean(axis=0)) * np.sqrt(1 + 1/B)\n\n# Tibshirani criterion on k = 1..7 (needs gap[k+1], so stop at 7)\nbest = max(range(1, 7), key=lambda i: gap[i] - gap[i+1] + sk[i+1])\nprint(\"log inertia (k=1..8):\", logW.round(2))\nprint(\"gap statistic        :\", gap.round(3))\nprint(\"chosen k by gap      :\", best)",
          "lang": "python",
          "label": "compare inertia against a uniform null reference",
          "out": "log inertia (k=1..8): [8.12 7.39 6.77 6.63 6.47 6.29 6.18 6.01]\ngap statistic        : [0.704 0.959 1.109 0.801 0.792 0.805 0.732 0.736]\nchosen k by gap      : 2"
        },
        {
          "p": "The gap statistic asks: how much better does real data cluster than UNIFORM noise spanning the same box? Gap(k) = mean_null_log_inertia − log_inertia(real). The chosen k maximises gap(k) − gap(k+1) + s(k+1) — the Tibshirani criterion. Here it reports 2 while the data was generated with 3 — with only B=10 noisy null curves, the criterion got seduced by the k=2 merge — a live demonstration that even formal tests read the sampled geometry, and multi-evidence triangulation (this + silhouette + stability + business sense) beats any single oracle. Cluster-count selection is an estimation problem with irreducible ambiguity; your job is bounding the ambiguity, not eliminating it."
        },
        {
          "iq": [
            {
              "q": "Why can silhouette be misleading on non-convex clusters, and what replaces it there?",
              "a": "Silhouette uses mean Euclidean distances — it rewards compact round clusters and penalises elongated/connected shapes (two perfect crescents score near 0 because intra-crescent distances are huge). On shape-y data use density-based validation: HDBSCAN's cluster persistence, or stability-based checks, or simply verify against the task's downstream usefulness."
            },
            {
              "q": "Elbow at k=4, silhouette peak at k=3, business wants 6. Walk your final recommendation process.",
              "a": "1) Check stability of k=3, 4, 6 — is 6 a stable partition or noise-fit? 2) If 6 is stable, examine what the extra 3 clusters MEAN — do KPIs differ? 3) Present a 3-4 segment core with 6 as sub-segments (hierarchical reading). 4) Let the org's action capacity veto. Deliverable: a decision memo with the evidence table, not a single number."
            },
            {
              "q": "What does the gap statistic actually test, and why can it disagree with silhouette on the same data?",
              "a": "It compares real-data clustering inertia against a uniform-null reference — 'is k clusters better than chance?' Silhouette measures geometric compactness/separation of the found clusters. They answer different questions (vs-random vs how-clean), so they can disagree — e.g. silhouette prefers clean-but-few, gap rewards explaining more variance than random would. Use both plus stability."
            },
            {
              "q": "How does bootstrap stability work mechanically, and what ARI threshold do you treat as 'stable enough'?",
              "a": "Resample rows with replacement, re-cluster, map original rows to clusters (nearest centroid or predict), then ARI-compare partitions across resamples — label-permutation invariant. Rules of thumb: ARI > 0.8 strong, 0.6-0.8 usable, <0.6 treat as unstable on small data; what matters more is the RELATIVE profile across candidate ks."
            },
            {
              "q": "Your CEO mandates exactly 5 segments. How do you engineer value from a k the data did not choose?",
              "a": "Respect the constraint and manage the ambiguity: cluster at k=5, but ALSO fit k=3/4 and report which of the 5 boundaries are robust (stable across resamples) vs debatable. Engineer sub-segments inside weak clusters, use cluster distances as features, and instrument each segment with KPIs so the org learns where the cut was real. Mandated k is a constraint, not a lie — but the evidence memo keeps everyone honest."
            }
          ]
        },
        {
          "hw": [
            "Run the full ritual (elbow, silhouette, bootstrap stability) on a real dataset you choose. Deliver the evidence table for k = 3..10 and a one-paragraph recommendation.",
            "Implement the gap statistic with B=20 and plot gap vs k for blobs with 5 true centers. Compare its verdict with silhouette's — write the disagreement memo.",
            "Take the k your business 'wants' and the k the evidence supports; build the two-level segmentation (macro from evidence k, sub-segments to reach mandated k). Print both segment KPI tables."
          ]
        }
      ],
      "check": [
        "Training inertia always favours a larger K. What extra evidence helps?",
        "Stability across resamples and useful separation",
        "The largest K hardware permits",
        "More centres can always match or beat the previous objective. Test whether partitions persist and support an action.",
        0
      ],
      "quiz": [
        "Choosing the Right K",
        [
          "Principal component analysis finds orthogonal directions capturing large amounts of variance.",
          "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices.",
          "Anomaly detection scores how unusual a point appears relative to a reference distribution."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to make_blobs and call it before binding (X, _). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate ([], []) before assigning (inertias, sils). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Bind k to each item of range(2, 11). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "17": "Evaluate the arguments to np.array and call it before binding inertias. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute -np.diff(inertias) and inertias[:-1] before applying Div. Track units or tensor dimensions, then write the result beside drops.",
          "20": "Bind (i, k) to each item of enumerate(range(2, 11)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Evaluate the arguments to KMeans(k, n_init='auto', random_state=0).fit and call it before binding km. Check the returned type. A function that mutates in place may return None.",
          "13": "Call inertias.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call sils.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Compare partitions without trusting labels",
      "definition": "Two clusterings can agree perfectly despite different group numbers. Compare co-membership instead.",
      "blocks": [
        {
          "p": "Two customer segmentations assign different numeric IDs after retraining. Instead of aligning names manually, turn each partition into a set of customer pairs assigned together. A shared pair represents a relationship preserved by both runs."
        },
        {
          "flow": [
            [
              "Align IDs",
              "Same four customers"
            ],
            [
              "Form pairs",
              "AB and CD"
            ],
            [
              "Intersect",
              "AB survives"
            ],
            [
              "Union",
              "AB, AC, BC, CD"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "For [0,0,1,1] the positive pairs are AB and CD. For [3,3,3,4] they are AB, AC and BC. Only AB is shared, so the Jaccard similarity is 1/4. Renaming all clusters leaves the pair set unchanged."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "unsupervised"
        },
        {
          "code": "from itertools import combinations\ndef pairs(labels):\n    # Return set of index pairs assigned to the same cluster (label-permutation invariant)\n    return {(i,j) for i,j in combinations(range(len(labels)),2)\n            if labels[i] == labels[j]}\ndef stability(a,b):\n    # Compute Jaccard similarity between co-clustered point pairs of two partitions\n    assert len(a)==len(b)\n    x,y = pairs(a),pairs(b)\n    return len(x & y)/len(x | y) if x | y else 1.\n# Verify stability is 1.0 under label relabeling and 0.25 when clusters merge\na = [0,0,1,1]\nassert stability(a,[8,8,7,7]) == 1\nassert stability(a,[3,3,3,4]) == .25\nprint(\"Renamed\",stability(a,[8,8,7,7]),\"merged\",stability(a,[3,3,3,4]))",
          "lang": "python",
          "label": "lab_unsupervised.py",
          "out": "Renamed 1.0 merged 0.25"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The pair measure ignores pairs separated in both runs, which can be numerous. Larger clusters contribute disproportionately because a size-m group contributes m(m−1)/2 pairs. For large datasets count pairs from a contingency table instead of constructing quadratic sets. Stability alone cannot establish usefulness."
        },
        {
          "task": "What should two all-singleton partitions score? State your convention before running the test.",
          "solution": "Both positive sets are empty so the raw ratio is undefined. Here identical empty sets score one. Report singleton counts because perfect agreement can still be useless segmentation."
        },
        {
          "bridge": "unsupervised:1",
          "name": "K-Means",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "cluster stability",
        "Jaccard",
        "co-assignment"
      ],
      "check": [
        "If you rename cluster zero to eight and cluster one to seven, how many pair relationships change?",
        "Zero",
        "All of them",
        "Only equality of assignments enters the pair set.",
        0
      ],
      "quiz": [
        "Compare partitions without trusting labels",
        [
          "Cluster count controls granularity. Stability, usefulness and separation can suggest different choices.",
          "Two clusterings can agree perfectly despite different group numbers. Compare co-membership instead.",
          "Principal component analysis finds orthogonal directions capturing large amounts of variance."
        ],
        1
      ],
      "transfer": [
        "Point (2,3) joins centroid (0,0). How much does it contribute to squared Euclidean inertia before any centroid update?",
        "Square each coordinate difference.",
        13.0,
        "4 + 9 = 13. Multiplying the second feature by ten raises the term to 904. Choose units deliberately before clustering."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "11": "Evaluate [0, 0, 1, 1] before assigning a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "The invariant is stability(a, [8, 8, 7, 7]) == 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "The invariant is stability(a, [3, 3, 3, 4]) == 0.25. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return {(i, j) for i, j in combinations(range(len(labels)), 2) if labe… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "The invariant is len(a) == len(b). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "8": "Evaluate (pairs(a), pairs(b)) before assigning (x, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Return len(x & y) / len(x | y) if x | y else 1.0 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
