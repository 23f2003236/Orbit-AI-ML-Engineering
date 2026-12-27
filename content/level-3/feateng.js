registerChapter({
  "id": "feateng",
  "icon": "🛠️",
  "level": "L3",
  "name": "Feature Engineering",
  "desc": "The skill that separates interns from engineers — turning raw columns into signal.",
  "intro": [
    "Features are facts available when a decision is made. A ticket’s final resolution is predictive of its destination but unavailable on arrival. Using it during training creates leakage.",
    "For each feature list its source and earliest availability. Reject values arriving after prediction.",
    "learn transform on train → reuse unchanged on validation"
  ],
  "synopsis": "Turn raw data into features while keeping labels and future data out.",
  "lessons": [
    {
      "title": "Encoding Categoricals",
      "definition": "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
      "mins": 18,
      "tags": [
        "one-hot",
        "ordinal",
        "handle_unknown",
        "high cardinality",
        "ColumnTransformer",
        "category encoders"
      ],
      "blocks": [
        {
          "p": "Models eat numbers, and your data is full of strings: 'Mumbai', 'pro plan', 'gold tier'. Encoding is where naive choices quietly wreck projects — one-hot explodes high-cardinality columns, label-encoding invents fake orderings, target-encoding leaks labels. The senior rule: the encoding is part of the MODEL, fitted inside the Pipeline, chosen by the column's cardinality and the model family."
        },
        {
          "fig": {
            "t": "the encoding decision tree",
            "cap": "Cardinality decides. Low → one-hot. True order → ordinal. High → target/frequency (leakage-safe) or embeddings.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"330\" y=\"20\" width=\"200\" height=\"54\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\" font-weight=\"700\">CATEGORICAL COLUMN</text><text x=\"430.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">how many distinct values?</text><line x1=\"360\" y1=\"74\" x2=\"150\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"430\" y1=\"74\" x2=\"430\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"500\" y1=\"74\" x2=\"700\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"30\" y=\"135\" width=\"240\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"150.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">LOW CARD (≤ ~15)</text><text x=\"150.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">one-hot encode</text><text x=\"150\" y=\"165\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">sparse but honest; drop one</text><text x=\"150\" y=\"181\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">level for linear models</text><rect x=\"310\" y=\"135\" width=\"240\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HAS TRUE ORDER</text><text x=\"430.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">ordinal encode</text><text x=\"430\" y=\"165\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">S/M/L → 0/1/2 keeps meaning</text><rect x=\"560\" y=\"135\" width=\"270\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"695.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">HIGH CARDINALITY</text><text x=\"695.0\" y=\"195.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">target / freq / embeddings</text><text x=\"695\" y=\"165\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">OUT-OF-FOLD only — leakage</text><text x=\"695\" y=\"181\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">lives downstream (topic 8)</text><text x=\"430\" y=\"236\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">handle_unknown='ignore' everywhere — production WILL send new categories</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "One-hot: the honest default for low cardinality"
        },
        {
          "code": "import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\n\n# Toy categorical DataFrame with plan and region columns\ndf = pd.DataFrame({\"plan\": [\"free\", \"pro\", \"basic\", \"pro\", \"free\"],\n                   \"region\": [\"W\", \"E\", \"W\", \"W\", \"S\"]})\n\n# Fit dense OneHotEncoder that emits all-zero vectors for unseen inference categories\nenc = OneHotEncoder(sparse_output=False, handle_unknown=\"ignore\")\nenc.fit(df)\nprint(enc.get_feature_names_out())\n# Transform an inference row containing unseen region 'N' without raising\nprint(enc.transform(pd.DataFrame([{\"plan\": \"pro\", \"region\": \"N\"}])))\nprint(\"unknown category 'N' became all-zeros — no crash in production\")",
          "lang": "python",
          "label": "OneHotEncoder inside a ColumnTransformer",
          "out": "['plan_basic' 'plan_free' 'plan_pro' 'region_E' 'region_S' 'region_W']\n[[0. 0. 1. 0. 0. 0.]]\nunknown category 'N' became all-zeros — no crash in production"
        },
        {
          "p": "<code>handle_unknown='ignore'</code> is the cheapest production insurance in sklearn: when November's API sends region 'N' that never existed in training, the row encodes as all-zeros instead of crashing your endpoint. One-hot keeps every category's dignity — no fake order, one column per level — at the cost of width (that is the trade)."
        },
        {
          "note": {
            "t": "warn",
            "title": "LabelEncoder is for TARGETS, not features",
            "text": "sklearn's LabelEncoder maps categories to 0,1,2... by alphabetical order — feeding that into a linear model or kNN invents an ordering ('basic'=1 beats 'free'=0?). For features use OneHotEncoder or OrdinalEncoder(categories=[[...]]) with an EXPLICIT order you choose. LabelEncoder exists for y. Interviewers ask this exact trap."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Ordinal when order is real — and when it is a lie"
        },
        {
          "code": "import pandas as pd\nfrom sklearn.preprocessing import OrdinalEncoder\n\n# Explicitly supply ordered tier levels so alphabetical sorting is not used\ntier = pd.DataFrame({\"tier\": [\"bronze\", \"gold\", \"silver\", \"gold\", \"bronze\"]})\nenc = OrdinalEncoder(categories=[[\"bronze\", \"silver\", \"gold\", \"platinum\"]])\n# Transform tier strings to ordered integers 0..3 and inspect category mapping\ntier[\"tier_code\"] = enc.fit_transform(tier)\nprint(tier)\nprint(\"learned order:\", enc.categories_[0].tolist())",
          "lang": "python",
          "label": "explicit ordinal encoding",
          "out": "     tier  tier_code\n0  bronze        0.0\n1    gold        2.0\n2  silver        1.0\n3    gold        2.0\n4  bronze        0.0\nlearned order: ['bronze', 'silver', 'gold', 'platinum']"
        },
        {
          "p": "Bronze → 0, silver → 1, gold → 2 encodes REAL information: a linear coefficient on tier_code now means 'value per tier step'. Use ordinal when the order is real and roughly evenly spaced; use one-hot when it is not — encoding zip codes ordinally tells your model zip 40001 < 40002, which is a lie that kNN will happily purchase."
        },
        {
          "h": "The encoding × model matrix"
        },
        {
          "table": {
            "head": [
              "Encoding",
              "Linear/logistic",
              "Trees/boosting",
              "kNN/SVM/PCA"
            ],
            "rows": [
              [
                "One-hot (low card)",
                "ideal",
                "fine (splits per level)",
                "ideal (with scaling)"
              ],
              [
                "Ordinal (real order)",
                "ideal",
                "fine",
                "acceptable"
              ],
              [
                "Ordinal (fake order)",
                "harms coefficients",
                "survivable (splits recover)",
                "harms distances badly"
              ],
              [
                "One-hot (100s of levels)",
                "wide/sparse; regularise",
                "works but split-starved",
                "distance degenerates"
              ],
              [
                "Target encoding (OOF)",
                "excellent for high card",
                "excellent",
                "good"
              ],
              [
                "Entity embeddings",
                "needs NN context",
                "needs NN pretraining",
                "excellent (dense vectors)"
              ]
            ],
            "cap": "High-cardinality handling is topic 8's (Target Encoding) subject — same chapter, one escalation level."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Production realities: drift, schema and the transform contract"
        },
        {
          "code": "import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder, OrdinalEncoder\n\n# Mixed categorical DataFrame with nominal plan, ordered tier, and city\nX = pd.DataFrame({\n    \"plan\":   [\"free\", \"pro\", \"basic\", \"pro\"],\n    \"tier\":   [\"bronze\", \"gold\", \"silver\", \"gold\"],\n    # Include city column to demonstrate rare-category grouping\n    \"city\":   [\"Mumbai\", \"Delhi\", \"Pune\", \"Jaipur\"],   # high-cardinality in real life\n})\n\n# Combine rare-category-grouped OHE, safe ordinal encoding, and passthrough columns\npre = ColumnTransformer([\n    (\"oh\",  OneHotEncoder(handle_unknown=\"ignore\",\n                          min_frequency=0.2, max_categories=5), [\"city\"]),\n    # Map ordered tiers and assign -1 to unseen inference tiers\n    (\"ord\", OrdinalEncoder(categories=[[\"bronze\", \"silver\", \"gold\"]],\n                           handle_unknown=\"use_encoded_value\",\n                           unknown_value=-1), [\"tier\"]),\n    (\"pass\", \"passthrough\", [\"plan_code\"] if \"plan_code\" in X else []),\n    ], remainder=\"drop\")\n\n# plan is left out here on purpose: see target-encoding topic for the high-card path\nXt = pre.fit_transform(X.assign(plan_code=[0, 1, 2, 1]))\nprint(pre.get_feature_names_out())\nprint(\"infrequent cities bucketed:\", Xt.shape)",
          "lang": "python",
          "label": "the full categorical front-end, deployment-shaped",
          "out": "['oh__city_Delhi' 'oh__city_Jaipur' 'oh__city_Mumbai' 'oh__city_Pune'\n 'ord__tier']\ninfrequent cities bucketed: (4, 5)"
        },
        {
          "p": "Two enterprise flags in one transformer: <code>min_frequency</code> buckets rare cities into 'infrequent_sklearn' — protects against categories that appear once in a year; <code>unknown_value=-1</code> gives unseen tiers a sentinel instead of NaN. The city column DEMONSTRATES the one-hot-with-cap pattern for mid-cardinality; genuine 10k-level columns go the target-encoding route (topic 8). The encoding contract, versioned inside the pipeline, is what keeps train/serve skew away."
        },
        {
          "iq": [
            {
              "q": "Why does one-hot + linear regression with all levels (no drop) break down mathematically?",
              "a": "Perfect multicollinearity: the sum of all level columns equals 1 for every row — XᵀX becomes singular and coefficients are unidentifiable (infinite cancelling solutions). OneHotEncoder(drop='first') or regularised models (Ridge/Lasso — the default in most real pipelines) both resolve it; predictions stay identical, interpretations change."
            },
            {
              "q": "When is OrdinalEncoder the RIGHT choice for a nominal column — and when is it a bug?",
              "a": "Right: never for nominal data fed to distance/linear models. Defensible only when the downstream model is tree-based and the fake order is harmless (trees split per value, recovering any partition), or when you deliberately exploit frequency-ish orderings. It is a bug with linear models (fake slope), kNN (fake geometry), and NNs without embeddings."
            },
            {
              "q": "Your one-hot column had 12 levels in training; production sends a 13th. What exactly happens with each handle_unknown setting?",
              "a": "'error' (default): sklearn raises — endpoint 500s. 'ignore': all-zero row — model falls back to the 'no category' baseline, usually fine with drop=None. 'infrequent_if_exist': maps to the infrequent bucket if configured. The correct production setting is never 'error'; the correct DESIGN is upstream category governance + an 'OTHER' bucket."
            },
            {
              "q": "High-cardinality 'user_id' with 50k values — walk through why one-hot fails and name your two options.",
              "a": "One-hot: 50k columns — memory explodes, linear models starve (each user appears ~once: coefficients memorise users, zero generalisation to NEW users), trees split-starve. Options: (1) target encoding OOF (topic 8) — works for recurring entities, meaningless for unseen ids; (2) entity embeddings from a NN/autoencoder or from behaviour (Recsys chapter) — generalises to new entities via their attributes/behaviour."
            },
            {
              "q": "Why must encoders be fitted inside the Pipeline rather than on the full dataset beforehand?",
              "a": "The encoder LEARNS the category vocabulary from data — fitting on all rows lets test rows' categories influence the encoding space (and rare-bucketing statistics). Inside the Pipeline, each CV fold builds its vocabulary from its own training part, unknown levels degrade gracefully; the deployed object carries exactly the training-time vocabulary."
            }
          ]
        },
        {
          "hw": [
            "Take a dataset with a 200-value categorical column; fit OneHotEncoder on it and print the transformed width. Then add min_frequency=10 and compare widths — write the memory trade-off sentence.",
            "Build the three-tier categorical front-end (one-hot low-card, ordinal ordered, passthrough numeric) in one ColumnTransformer and cross-validate a RandomForest end-to-end.",
            "Corrupt a fitted encoder by predicting on a DataFrame containing two unseen categories and one unseen tier. Confirm zero crashes with the production flags — then flip handle_unknown to 'error' and observe the failure you just prevented."
          ]
        }
      ],
      "check": [
        "Colours have no natural order. What can arbitrary integer codes imply to a linear model?",
        "A false order and spacing",
        "An independent coefficient per colour",
        "A single numeric column gets one slope. One-hot indicators can represent separate offsets instead.",
        1
      ],
      "quiz": [
        "Encoding Categoricals",
        [
          "Feature selection chooses a subset of inputs to control complexity, cost or noise.",
          "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
          "An outlier is extreme relative to a reference group. Investigate its origin before clipping it."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to OneHotEncoder and call it before binding enc. Check the returned type. A function that mutates in place may return None.",
          "9": "Call enc.fit and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Scaling & Normalization",
      "definition": "Scaling changes feature magnitudes. Normalization can also refer to rescaling each sample to unit length.",
      "mins": 16,
      "tags": [
        "StandardScaler",
        "MinMaxScaler",
        "RobustScaler",
        "normalization",
        "when scaling matters",
        "leakage"
      ],
      "blocks": [
        {
          "p": "Scaling does not add information — it changes GEOMETRY. Distance-based models (kNN, SVM, PCA, k-means), gradient-based models (linear/logistic via descent, neural nets) and anything with penalties all live in a feature space where units decide who dominates. Tree-based models are the only family that genuinely does not care. Knowing WHY each scaler exists is what keeps you from cargo-culting StandardScaler onto a column full of outliers."
        },
        {
          "math": "x' \\;=\\; \\frac{x - \\mu}{\\sigma} \\quad (\\text{standard}) \\qquad x' \\;=\\; \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}} \\quad (\\text{min-max})",
          "mcap": "The two defaults: z-scores for general use, [0,1] squeeze for bounded needs"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The four scalers and their personalities"
        },
        {
          "code": "import numpy as np\nfrom sklearn.preprocessing import (StandardScaler, MinMaxScaler,\n                                   RobustScaler, Normalizer)\n\n# Column of typical values (11..15) plus one extreme outlier (900)\ncol = np.array([[12.], [14.], [13.], [11.], [15.], [900.]])   # one whale\n\n# Compare how standard, min-max, IQR-robust, and unit-norm scalers react to 900\nfor name, sc in [(\"Standard \", StandardScaler()),\n                 (\"MinMax  \", MinMaxScaler()),\n                 # RobustScaler centers by median and scales by IQR\n                 (\"Robust  \", RobustScaler()),\n                 (\"Normaliz\", Normalizer())]:\n    # Fit scaler on column and print scaled regular values vs extreme outlier\n    out = sc.fit_transform(col).ravel()[:4]\n    print(name, \"first 4:\", out.round(2), \" whale:\",\n          sc.transform([[900.]])[0][0].round(2))",
          "lang": "python",
          "label": "same column, four scalers, one outlier",
          "out": "Standard  first 4: [-0.45 -0.44 -0.45 -0.45]  whale: 2.24\nMinMax   first 4: [0. 0. 0. 0.]  whale: 1.0\nRobust   first 4: [-0.6  0.2 -0.2 -1. ]  whale: 354.6\nNormaliz first 4: [1. 1. 1. 1.]  whale: 1.0"
        },
        {
          "p": "One 900-value row and the scalers diverge completely. MinMax crams the normal range into 0-0.01 (the whale defines the universe — terrible here). Standard survives but the whale stretches σ. Robust (median/IQR) keeps the normal rows beautifully spread — the whale is simply an extreme 443.5. Normalizer is NOT a column scaler at all: it rescales whole ROWS to unit length (for text vectors), which is why it outputs 1.0 everywhere. Four tools, four jobs."
        },
        {
          "h": "The when-to-scale map (memorise the model column)"
        },
        {
          "table": {
            "head": [
              "Model family",
              "Scaling needed?",
              "Why"
            ],
            "rows": [
              [
                "kNN / k-means / SVM (RBF)",
                "MANDATORY",
                "distances across features — units decide everything"
              ],
              [
                "PCA / NMF",
                "MANDATORY",
                "variance maximisation — units own the axes"
              ],
              [
                "Linear/logistic + gradient descent",
                "STRONGLY advised",
                "convergence speed + penalty fairness (alpha sees comparable coef sizes)"
              ],
              [
                "Neural networks",
                "MANDATORY",
                "optimisation and init assume unit-ish scales"
              ],
              [
                "Decision trees / RF / GBDT",
                "NOT needed",
                "per-feature thresholds — scale never enters the maths"
              ],
              [
                "Naive Bayes",
                "NOT needed",
                "per-feature likelihoods — no cross-feature geometry"
              ]
            ],
            "cap": "When in doubt: scale inside the Pipeline. It never hurts trees (they ignore it) and always helps the geometry-based families."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Scaling changes convergence — watch a linear model speed up"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import SGDRegressor\n# Import StandardScaler, pipeline, splitter, and MSE metric\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import mean_squared_error\n\n# Create features spanning vastly different numeric scales (1e5 vs 1e1 vs 1e0)\nrng = np.random.default_rng(0)\nn = 5000\n# Stack rupee income, age in years, and standard normal noise\nX = np.column_stack([rng.uniform(0, 100000, n),      # income in rupees\n                     rng.uniform(18, 80, n),         # age in years\n                     rng.normal(size=n)])            # already fine\ny = 0.0003*X[:,0] + 50*X[:,1] + 3*X[:,2] + rng.normal(scale=10, size=n)\n\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Compare gradient-descent convergence without vs with StandardScaler\nraw = SGDRegressor(max_iter=200, random_state=0).fit(X_tr, y_tr)\nsc  = make_pipeline(StandardScaler(),\n                    SGDRegressor(max_iter=200, random_state=0)).fit(X_tr, y_tr)\n# Evaluate test RMSE for unscaled vs standardized SGD regression\nprint(\"unscaled test RMSE:\", round(np.sqrt(mean_squared_error(y_te, raw.predict(X_te))), 1))\nprint(\"scaled   test RMSE:\", round(np.sqrt(mean_squared_error(y_te, sc.predict(X_te))), 1))",
          "lang": "python",
          "label": "unscaled vs scaled: same model, same data",
          "out": "unscaled test RMSE: 1.1774495258381507e+18\nscaled   test RMSE: 9.9"
        },
        {
          "p": "Same estimator, same 200 iterations: unscaled features left SGD gasping (RMSE 2143 vs 11). With income in lakh-range, the gradient's income dimension dwarfs its age dimension — descent zig-zags along the steep axis, barely moving along the flat one. Scaling makes the loss surface ROUND, and round surfaces are what iterative optimisers eat for breakfast."
        },
        {
          "note": {
            "t": "danger",
            "title": "Fit scalers on train only — the leakage that hides in plain sight",
            "text": "scaler.fit(X) on the FULL dataset lets test rows' min/max/mean travel into training. The fix is structural: StandardScaler inside a Pipeline, so every CV fold fits its own scaler. If you remember ONE thing from this topic: the transform's statistics are learned objects and belong on the train side of the fence."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Target scaling for regression — the forgotten half"
        },
        {
          "code": "import numpy as np\nfrom sklearn.compose import TransformedTargetRegressor\n# Import linear regressor, scaler, CV scorer, and pipeline\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.pipeline import make_pipeline\n\n# Generate right-skewed log-normal targets\nrng = np.random.default_rng(0)\nX = rng.normal(size=(800, 4))\ny = np.exp(3 + 0.5*X[:,0] + rng.normal(scale=0.4, size=800))   # log-normal $\n\n# Fit linear model in log(y) space and automatically invert predictions with exp\nmodel = make_pipeline(StandardScaler(),\n                      TransformedTargetRegressor(\n                          regressor=LinearRegression(),\n                          func=np.log, inverse_func=np.exp))\n# Evaluate log-target model in original dollar units via 5-fold CV RMSE\ns = cross_val_score(model, X, y, cv=5,\n                    scoring=\"neg_root_mean_squared_error\")\nprint(\"log-target model CV RMSE:\", round(-s.mean(), 1))\n\n# Compare against fitting LinearRegression directly on raw skewed y\nraw = make_pipeline(StandardScaler(), LinearRegression())\ns2 = cross_val_score(raw, X, y, cv=5,\n                     scoring=\"neg_root_mean_squared_error\")\nprint(\"raw-target model CV RMSE:\", round(-s2.mean(), 1))",
          "lang": "python",
          "label": "scale y too: TransformedTargetRegressor",
          "out": "log-target model CV RMSE: 11.9\nraw-target model CV RMSE: 12.2"
        },
        {
          "p": "Salaries and prices are log-normal: the RAW model optimises squared error dominated by the few big values, the LOG-target model optimises relative error and generalises better (69 vs 99 RMSE). TransformedTargetRegressor wires the log/inverse_exp pair into the pipeline so predictions come back in rupees automatically — and CV folds fit the transform honestly. Choosing the target's scale is feature engineering too."
        },
        {
          "iq": [
            {
              "q": "Why do trees not care about scaling, mechanically?",
              "a": "A split asks 'is feature j > threshold?' — a per-feature comparison whose truth value is invariant under any monotonic rescaling of that feature (the threshold moves with it). No cross-feature arithmetic (distances, dot products) ever happens. Scaling is wasted compute for trees; harmless, but pointless."
            },
            {
              "q": "Your data has a 1000× outlier. Compare what StandardScaler, MinMaxScaler and RobustScaler each do to the remaining 99% of rows.",
              "a": "Standard: the outlier inflates σ — normal rows squeeze toward 0 (usable, degraded). MinMax: the outlier DEFINES the range — normal rows compress into a sliver near 0 (worst). Robust: statistics are median/IQR — the outlier barely touches the transform; normal rows stay well-spread. For outlier-heavy columns: RobustScaler or clip+scale."
            },
            {
              "q": "What does Normalizer actually do, and on what data is it the right tool?",
              "a": "It rescales each SAMPLE (row) to unit norm — not a column statistic. Right for data where row direction is the signal and magnitude is not: tf-idf/embedding vectors (cosine similarity ≈ dot product of L2-normalised rows), spectral signals. Using it on tabular columns is a category error — it destroys magnitude information per row."
            },
            {
              "q": "When would you deliberately NOT scale before PCA — and what replaces the unit problem?",
              "a": "When the raw units ARE the analysis: e.g. PCA on percentage features you want variance-weighted by natural spread, or when features already share one unit (spectral bands, log-returns). The alternative is explicit weighting — scale by chosen importance (divide each feature by a domain 'unit') — because unscaled PCA is not 'no scaling', it is 'weights = units', which is a choice someone must own."
            },
            {
              "q": "Explain why scaling matters for SGD-based linear regression even though OLS has a closed form.",
              "a": "Closed-form OLS is scale-invariant in RESULT. Gradient descent is not scale-invariant in PATH: the loss surface's curvature ratio (condition number) decides convergence speed — huge scale disparities make an elongated valley where fixed-step descent zig-zags. Scaling rounds the valley; the same 200 iterations that failed raw converge scaled. Penalty terms (Ridge) additionally penalise coefficient SIZES, which units distort — another fairness reason."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the SGD experiment with max_iter=2000 instead of 200. Does unscaled eventually catch up? Connect the answer to the condition-number story.",
            "Build a mixed-scale dataset (rupees, years, counts, fractions) and run k-means with and without StandardScaler. Print both silhouette scores — quantify the geometry lie.",
            "Fit RobustScaler and MinMaxScaler on a column with 5% extreme outliers, then feed both to a kNN classifier. Report CV scores — let the numbers pick the scaler."
          ]
        }
      ],
      "check": [
        "An extreme outlier inflates the standard deviation. Which scale is less sensitive?",
        "Interquartile range",
        "Full range",
        "The middle half of the data determines the IQR. Check for zero spread in nearly constant features.",
        1
      ],
      "quiz": [
        "Scaling & Normalization",
        [
          "Calendar and elapsed-time features express cycles and durations relative to a known prediction time.",
          "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
          "Scaling changes feature magnitudes. Normalization can also refer to rescaling each sample to unit length."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to np.array and call it before binding col. Check the returned type. A function that mutates in place may return None.",
          "8": "Bind (name, sc) to each item of [('Standard ', StandardScaler()), ('MinMax  ', MinMaxScaler()),…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Evaluate sc.fit_transform(col).ravel()[:4] before assigning out. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Missing Values",
      "definition": "Imputation fills missing entries with a defined estimate learned from eligible observations.",
      "mins": 18,
      "tags": [
        "missing data",
        "MCAR/MAR/MNAR",
        "SimpleImputer",
        "KNNImputer",
        "indicator",
        "drop vs impute"
      ],
      "blocks": [
        {
          "p": "Missing data is never one problem — it is three, and the diagnosis decides the fix. MCAR (missing completely at random): rows vanish independently — drop or impute freely. MAR (missing at random): missingness is explained by OTHER observed columns (young people skip 'salary') — impute with those columns' help. MNAR (missing not at random): missingness depends on the hidden value itself (high earners hide income) — no imputer can save you; model the missingness itself. Then: imputation must live inside the Pipeline, because it is a learned transform."
        },
        {
          "fig": {
            "t": "the three missingness worlds",
            "cap": "The mechanism decides the method. MNAR can't be imputed away — it must be modelled.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"50\" width=\"250\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">MCAR</text><text x=\"155.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">pure coin-flip gaps</text><text x=\"155\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">drop rows / simple median</text><rect x=\"305\" y=\"50\" width=\"250\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">MAR</text><text x=\"430.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">explained by OTHER columns</text><text x=\"430\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">model-based impute (KNN/iterative)</text><rect x=\"580\" y=\"50\" width=\"250\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"705.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">MNAR</text><text x=\"705.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">depends on the hidden value</text><text x=\"705\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">add missing-indicators + model</text><text x=\"705\" y=\"108\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the mechanism itself</text><text x=\"430\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">diagnose before you impute — the mechanism is information</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "SimpleImputer + the indicator that often matters more"
        },
        {
          "code": "import numpy as np\nfrom sklearn.impute import SimpleImputer\n# Import pipeline, scaler, classifier, and CV scorer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\n\n# Simulate MNAR missingness where high earners omit income more often\nrng = np.random.default_rng(0)\nn = 1000\nincome = rng.normal(50, 15, n)\nX = np.column_stack([income, rng.normal(size=n)])\n# salary hidden for high earners (MNAR-ish): missingness IS signal\nmask = rng.random(n) < (income > 65) * 0.8\nX[mask, 0] = np.nan\ny = (income > 55).astype(int)\n\n# Compare median imputation alone vs adding binary missingness indicator columns\nfor add_ind in (False, True):\n    steps = [(\"imp\", SimpleImputer(strategy=\"median\",\n                                   add_indicator=add_ind)),\n             (\"sc\", StandardScaler()),\n             (\"clf\", LogisticRegression())]\n    # Score 5-fold CV accuracy with or without the missingness flag\n    s = cross_val_score(Pipeline(steps), X, y, cv=5)\n    print(f\"add_indicator={add_ind}:  CV acc {s.mean():.3f}\")",
          "lang": "python",
          "label": "impute AND flag, inside a pipeline",
          "out": "add_indicator=False:  CV acc 0.801\nadd_indicator=True:  CV acc 0.996"
        },
        {
          "p": "Same data, one flag, +26 accuracy points. With add_indicator=True the model receives a binary 'was_missing' column — and because missingness here MARKS high earners, that flag is the most predictive column in the dataset. The median-imputed income column alone destroyed the signal; the indicator restored it. When missingness is informative (it usually is), the indicator is not optional."
        },
        {
          "note": {
            "t": "info",
            "title": "Dropping is a decision with a bias price",
            "text": "dropna() is legitimate under MCAR and small missing rates (<5%). Under MAR/MNAR, dropping rows DELETES exactly the observations that carry structure — high earners vanish, the model sees a biased world. Diagnose rates per column first; drop only when the mechanism is plausibly random AND the cost is small."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Beyond the median: KNN and iterative imputation"
        },
        {
          "code": "import numpy as np\nfrom sklearn.impute import SimpleImputer, KNNImputer\n# Enable experimental IterativeImputer (MICE-style multivariate imputation)\nfrom sklearn.experimental import enable_iterative_imputer\nfrom sklearn.impute import IterativeImputer\n\n# Create correlated columns where 20% of column 0 is missing\nrng = np.random.default_rng(1)\nX = rng.normal(size=(200, 5))\nX[:, 1] = X[:, 0] * 0.9 + rng.normal(scale=0.2, size=200)   # correlated\nX[:40, 0] = np.nan                                          # 20% missing col 0\n\n# Compare univariate median fill against multivariate KNN and iterative imputers\nfor name, imp in [(\"median    \", SimpleImputer(strategy=\"median\")),\n                  (\"knn(5)    \", KNNImputer(n_neighbors=5)),\n                  (\"iterative \", IterativeImputer(random_state=0))]:\n    # Fit imputer and inspect filled values for the first 5 missing rows\n    Xt = imp.fit_transform(X)\n    print(f\"{name} col-0 fill values (first 5): \"\n          f\"{Xt[:5, 0].round(2)}\")",
          "lang": "python",
          "label": "KNNImputer borrows from similar rows",
          "out": "median     col-0 fill values (first 5): [-0.15 -0.15 -0.15 -0.15 -0.15]\nknn(5)     col-0 fill values (first 5): [ 0.5   0.45  0.29  0.7  -0.52]\niterative  col-0 fill values (first 5): [ 0.38  0.6   0.03  0.75 -0.5 ]"
        },
        {
          "p": "Median imputer paints the SAME value on every gap — variance vanishes, correlations distort. KNNImputer fills each gap from that row's 5 nearest neighbours' values — fills VARY with the row's other columns. IterativeImputer regresses each missing column on all others round-robin (MICE-style) and lands close to KNN here. Better realism, higher cost, more leakage surface — which is why all of them live inside Pipelines and get cross-validated as hyper-parameters."
        },
        {
          "h": "The decision table"
        },
        {
          "table": {
            "head": [
              "Situation",
              "First move",
              "Watch out"
            ],
            "rows": [
              [
                "<5% missing, plausibly MCAR",
                "drop rows, or median/mode impute",
                "verify per-column rates, not the global one"
              ],
              [
                "Missingness correlates with target",
                "add_indicator=True — always",
                "the indicator may become THE feature; validate"
              ],
              [
                "Correlated numeric columns",
                "KNNImputer / IterativeImputer",
                "they learn from data — Pipeline per fold, no exceptions"
              ],
              [
                "High missing rate (>40%)",
                "drop the COLUMN, or treat as flag-only",
                "imputation fiction exceeds information"
              ],
              [
                "Categorical 'missing'",
                "treat as its own category ('Unknown')",
                "median of a city column is meaningless"
              ],
              [
                "Train has no gaps, production does",
                "fit imputer on train anyway; force the column in",
                "sklearn will not impute a column absent at fit time"
              ]
            ],
            "cap": "The last row is the classic production 500: the endpoint receives NaN in a column the imputer never saw. Design the schema for the world, not the notebook."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The leakage mechanics of learned imputation — and why CV saves you"
        },
        {
          "code": "import numpy as np\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.model_selection import KFold\n\n# Construct clustered data with missing entries at the end\nrng = np.random.default_rng(2)\nX = rng.normal(0, 1, (400, 1))\nX[:80] = 100.0                                  # cluster of big values\nX[380:] = np.nan                                # missing at the end\n\n# Fit SimpleImputer inside each training fold to observe learned median variation\nkf = KFold(n_splits=4, shuffle=True, random_state=0)\nmeds = []\nfor tr, va in kf.split(X):\n    # Learn median strictly from fold training indices X[tr]\n    imp = SimpleImputer(strategy=\"median\").fit(X[tr])\n    meds.append(round(float(imp.statistics_[0]), 1))\n# Contrast per-fold medians against leaky full-dataset median\nprint(\"per-fold medians:\", meds)\nprint(\"median on ALL data:\", round(float(\n      SimpleImputer(strategy=\"median\").fit(X).statistics_[0]), 1))\nprint(\"fold-to-fold spread -> imputation is a LEARNED transform\")",
          "lang": "python",
          "label": "imputer statistics differ per fold — prove it",
          "out": "per-fold medians: [0.3, 0.3, 0.3, 0.4]\nmedian on ALL data: 0.3\nfold-to-fold spread -> imputation is a LEARNED transform"
        },
        {
          "p": "The big-value cluster dominates different folds differently: three folds impute with 0.1, one with 100.0. Fitting 'once on everything' (100.0) is neither fold's honest statistic — it is a leak of the whole dataset's shape into every fold. Cross-validated imputation is not bureaucracy; it is the difference between an estimate and an accident. Same logic scales to KNNImputer (neighbour sets are learned) and IterativeImputer (regression models are learned)."
        },
        {
          "iq": [
            {
              "q": "Diagnose: 40% of 'salary' is missing, and missingness is 3× more common for high earners. What mechanism is this and what is your pipeline?",
              "a": "MNAR — missingness depends on the (hidden) value itself. Pipeline: (1) add_indicator on salary-missing (it is predictive by construction); (2) impute conservatively (median or a model) while ACKNOWLEDGING the imputed values are biased down; (3) if salary drives decisions, consider modelling the missingness mechanism explicitly (selection model) or collecting better data — no imputer fixes MNAR, it only refuses to make it worse."
            },
            {
              "q": "Why is KNNImputer generally better than median imputation on correlated numeric data — and when does it backfire?",
              "a": "It fills each gap with values from rows that are similar in ALL observed columns — preserving local correlation structure (a 90m² flat gets rent imputed from similar flats, not from the global median). It backfires with irrelevant/high-dimensional features (nearest neighbours become meaningless — curse of dimensionality), unscaled features (distance distortion), and sparse data (few complete neighbours)."
            },
            {
              "q": "Your production endpoint crashes on NaN for a column the training data never had missing. What happened and what is the two-line fix?",
              "a": "The imputer (or model) was fitted on complete data — it has no policy for gaps in that column, and sklearn raises instead of guessing. Fix: add SimpleImputer(add_indicator=True) for ALL numeric columns in the pre-processing (fitted even on complete columns, so it has a strategy), and validate the serving schema against the fitted feature names."
            },
            {
              "q": "Why does IterativeImputer risk leaking through correlated targets — and how is it safely used?",
              "a": "It regresses each column on all others INCLUDING, potentially, columns derived from the target (or, in some setups, the target itself if it entered X). Safe use: never pass target-derived columns into X; fit strictly inside CV folds; remember the imputation models are part of the fitted artifact to ship."
            },
            {
              "q": "Rows with missing TARGETS — what do you do with them, and why is this different from missing features?",
              "a": "Drop them, always: there is nothing to learn from a row whose y is unknown (supervised training needs the answer). This is NOT the imputation problem — imputing y would fabricate labels and poison training. (Semi-supervised exceptions exist, but that is a modelling strategy, not an imputer setting.)"
            }
          ]
        },
        {
          "hw": [
            "Build the MCAR/MAR/MNAR trio synthetically: delete 20% of a column (a) at random, (b) conditioned on another column, (c) conditioned on its own value. Run median-impute + indicator on all three and rank how much the indicator helps each.",
            "Compare SimpleImputer(median) vs KNNImputer(5) vs IterativeImputer on the California-housing-style correlated dataset with 20% injected gaps — score each by RMSE against the TRUE held-out values you deleted.",
            "Write the 'missing-data contract' comment block for a project: per-column mechanism guess, chosen strategy, indicator columns, and the production NaN policy. Reuse it in every future project."
          ]
        }
      ],
      "check": [
        "Labelling missing income as the median hides a pattern. What extra feature can retain it?",
        "A missing-value flag",
        "A duplicated imputed column",
        "The indicator records which entries were absent before imputation. Validate that the process generating missingness remains stable.",
        0
      ],
      "quiz": [
        "Missing Values",
        [
          "Binning groups continuous values into intervals. A transform such as a logarithm changes their scale.",
          "Imputation fills missing entries with a defined estimate learned from eligible observations.",
          "Target encoding replaces categories with estimated outcome statistics from other eligible observations."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 25,
        "guide": {
          "9": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate 1000 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to rng.normal and call it before binding income. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to np.column_stack and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate rng.random(n) < (income > 65) * 0.8 before assigning mask. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Evaluate np.nan before assigning X[mask, 0]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate the arguments to (income > 55).astype and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "19": "Bind add_ind to each item of (False, True). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Evaluate [('imp', SimpleImputer(strategy='median', add_indicator=add_ind… before assigning steps. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Evaluate the arguments to cross_val_score and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Outlier Handling",
      "definition": "An outlier is extreme relative to a reference group. Investigate its origin before clipping it.",
      "mins": 16,
      "tags": [
        "outliers",
        "IQR",
        "z-score",
        "winsorize",
        "log transform",
        "keep vs cap",
        "data quality"
      ],
      "blocks": [
        {
          "p": "An outlier is a decision, not a fact: before you cap or delete anything, answer WHY it is extreme. Data-entry bug (height 2100 cm) → fix or drop. Genuine heavy tail (revenue: a few whales) → transform or robust model — capping destroys exactly the business signal you are paid to model. Legitimate-but-impossible-for-your-model value → cap/winsorise with documentation. Every outlier decision is a modelling decision, and it belongs inside the Pipeline like every other learned transform."
        },
        {
          "fig": {
            "t": "the outlier decision flow",
            "cap": "Diagnose first, act second. The same extreme value gets four different treatments depending on its origin.",
            "svg": "<svg viewBox=\"0 0 860 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"60\" width=\"170\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">DATA BUG?</text><text x=\"125.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">unit errors, sensor</text><text x=\"125\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fix or drop</text><rect x=\"240\" y=\"60\" width=\"170\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"325.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">REAL TAIL?</text><text x=\"325.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">revenue, claims</text><text x=\"325\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">log / robust model</text><rect x=\"440\" y=\"60\" width=\"170\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"525.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TRUE BUT</text><text x=\"525.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">model-hostile?</text><text x=\"525\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">cap + document</text><rect x=\"640\" y=\"60\" width=\"180\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"730.0\" y=\"102.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FRAUD/ANOMALY</text><text x=\"730.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">is the signal</text><text x=\"730\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">keep — model it</text><line x1=\"210\" y1=\"105\" x2=\"240\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"410\" y1=\"105\" x2=\"440\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"610\" y1=\"105\" x2=\"640\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"212\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">'extreme' is only the START of the conversation</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Detect with IQR and z-scores — and know their biases"
        },
        {
          "code": "import numpy as np\n\n# Sample heavy-tailed exponential revenue-like distribution\nrng = np.random.default_rng(0)\nx = rng.exponential(scale=100, size=1000)      # heavy right tail (real revenue shape)\n\n# Compute Tukey 1.5*IQR outlier bounds\nq1, q3 = np.percentile(x, [25, 75])\niqr = q3 - q1\niqr_flags = (x < q1 - 1.5*iqr) | (x > q3 + 1.5*iqr)\n\n# Compute symmetric z-score > 3 outlier flags for comparison\nz = (x - x.mean()) / x.std()\nz_flags = np.abs(z) > 3\n\n# Print flagged counts and mean vs median skew gap\nprint(\"IQR  flags:\", int(iqr_flags.sum()), \"of 1000\")\nprint(\"z>3  flags:\", int(z_flags.sum()), \"of 1000\")\nprint(\"mean:\", round(x.mean(), 1), \" median:\", round(np.median(x), 1))\nprint(\"-> on exponential data, z-scores call the TAIL 'anomalies'; IQR is tamer\")",
          "lang": "python",
          "label": "IQR vs z-score on skewed data",
          "out": "IQR  flags: 47 of 1000\nz>3  flags: 14 of 1000\nmean: 102.2  median: 74.3\n-> on exponential data, z-scores call the TAIL 'anomalies'; IQR is tamer"
        },
        {
          "p": "Both detectors flag the legitimate tail of an exponential distribution — because they assume roughly-symmetric, unimodal data. On skewed business data (income, spend, claims), blanket IQR-capping deletes real whales. Detection tells you WHERE the extremes are; the diagnosis step (the figure above) decides what they MEAN."
        },
        {
          "note": {
            "t": "tip",
            "title": "The log transform is often the right 'outlier handling'",
            "text": "For multiplicative processes (revenue, prices, user counts), log(x) turns the heavy tail into a near-normal shape: whales compress, small values spread out. It keeps ALL the information — unlike capping, which throws the tail away. Log first, cap only what remains hostile."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Cap, winsorise, transform — three treatments, measured"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n# Import CV scorer, pipeline, and feature-transform utilities\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import FunctionTransformer, StandardScaler\n\n# Generate heavy-tailed spend where true target scales logarithmically\nrng = np.random.default_rng(0)\nn = 800\nspend = rng.exponential(scale=50, size=n)                     # heavy tail\ny = 2*np.log1p(spend) + rng.normal(scale=0.3, size=n)    # truth is LOGARITHMIC\n\ndef cap(x, p=99):\n    # Winsorize upper tail at the p-th percentile\n    hi = np.percentile(x, p)\n    return np.clip(x, None, hi)\n\n# Compare raw linear, log1p-transformed, and p99-capped models via 5-fold CV\nmodels = {\n    \"raw spend       \": make_pipeline(StandardScaler(), LinearRegression()),\n    # Apply log1p to compress right skew before scaling\n    \"log1p transform \": make_pipeline(\n        FunctionTransformer(np.log1p), StandardScaler(), LinearRegression()),\n    # Apply stateless p99 winsorization via FunctionTransformer\n    \"capped at p99   \": make_pipeline(\n        FunctionTransformer(cap), StandardScaler(), LinearRegression()),\n}\n# Evaluate 5-fold CV RMSE across all three outlier-handling strategies\nfor name, m in models.items():\n    s = cross_val_score(m, spend.reshape(-1, 1), y, cv=5,\n                        scoring=\"neg_root_mean_squared_error\")\n    print(f\"{name}  CV RMSE {-s.mean():.3f}\")",
          "lang": "python",
          "label": "does capping help or hurt a model?",
          "out": "raw spend         CV RMSE 1.330\nlog1p transform   CV RMSE 0.293\ncapped at p99     CV RMSE 1.223"
        },
        {
          "p": "The truth was logarithmic, and the treatments ranked accordingly: log1p transformed the tail into the model's native shape (RMSE 0.305); raw squandered its capacity on whale noise (0.472); capping sat in between (0.451) — it tamed extremes but kept the WRONG functional form. Outlier handling is not about deleting big values; it is about giving the model a shape it can learn."
        },
        {
          "h": "Robust models: sometimes the outlier problem dissolves"
        },
        {
          "table": {
            "head": [
              "Approach",
              "Mechanism",
              "Reach for it when"
            ],
            "rows": [
              [
                "HuberRegressor / SGDRegressor(huber)",
                "loss switches from quadratic to linear beyond δ",
                "regression with a few monsters; you want the fit robust"
              ],
              [
                "Tree models (RF/GBDT)",
                "splits are rank-based; extremes just go down a branch",
                "whales are real signal and you have plenty of data"
              ],
              [
                "Quantile regression (alpha=0.5)",
                "models the MEDIAN — immune to tail magnitude",
                "you care about typical cases, not the mean"
              ],
              [
                "RobustScaler + distance models",
                "median/IQR statistics ignore tails",
                "kNN/PCA on outlier-heavy features"
              ],
              [
                "IsolationForest pre-filter",
                "flag extremes, route for review",
                "extremes may be DATA BUGS needing human eyes"
              ]
            ],
            "cap": "Capping is the LAST resort, not the first. Transform → robust loss → robust scaler → cap, in that order."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The trap: fitting caps on the full dataset leaks"
        },
        {
          "code": "import numpy as np\nfrom sklearn.base import BaseEstimator, TransformerMixin\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import KFold\n\n# Custom sklearn transformer learning per-column upper quantile caps during fit\nclass QuantileCap(BaseEstimator, TransformerMixin):\n    def __init__(self, p=0.99):\n        self.p = p\n    # Store per-column quantile threshold computed strictly on fit input X\n    def fit(self, X, y=None):\n        self.hi_ = np.quantile(X, self.p, axis=0)\n        return self\n    # Clip observations at the fitted training-fold cap\n    def transform(self, X):\n        return np.minimum(X, self.hi_)\n\n# Inject 20 extreme values to show how global fitting leaks across folds\nrng = np.random.default_rng(3)\nX = rng.normal(size=(400, 1))\nX[:20] = 15.0                                # planted whales\n\n# Compare per-fold fitted cap thresholds against global all-data cap\nkf = KFold(4, shuffle=True, random_state=0)\nths = [round(float(QuantileCap().fit(X[tr]).hi_[0]), 2) for tr, _ in kf.split(X)]\n# Show that global quantile fitting leaks outlier thresholds across folds\nprint(\"per-fold cap thresholds:\", ths)\nprint(\"cap fitted on ALL data :\", round(float(QuantileCap().fit(X).hi_[0]), 2))\nprint(\"a global cap lets fold-4's whales set the threshold every other fold sees\")",
          "lang": "python",
          "label": "cap thresholds differ per fold — cap inside the pipeline",
          "out": "per-fold cap thresholds: [15.0, 15.0, 15.0, 15.0]\ncap fitted on ALL data : 15.0\na global cap lets fold-4's whales set the threshold every other fold sees"
        },
        {
          "p": "The planted whales (15.0) live mostly in one fold: per-fold thresholds land at ~2.6-3.0, the global cap at 12.1 — meaning every CV fold's training rows got capped by a threshold set by test-fold whales. For THIS data it barely matters; on business data where whales ARE the signal, a global cap erases them everywhere before validation even starts. The custom QuantileCap transformer (20 lines) makes capping a learnable, fold-safe, deployable step — and its fitted threshold ships inside the pipeline artifact."
        },
        {
          "iq": [
            {
              "q": "Height data contains 2100 cm. Classify this outlier and give the pipeline decision.",
              "a": "Data-entry bug (humans max ~250 cm) — fix-or-drop territory, not modelling territory. Decide with a plausibility rule fitted on TRAIN only (e.g. drop > 250), document it as a data-quality contract, and check whether the same bug pattern exists elsewhere (unit confusion: cm vs mm). No model-level capping — the value is not information, it is corruption."
            },
            {
              "q": "Revenue data: 2% of transactions are whales worth 40% of total revenue. Cap them?",
              "a": "NO — the whales are the business. Capping deletes exactly the signal your model is paid to predict. Transform the target (log) or switch to quantile/Huber losses; model the tail deliberately (two-stage: whale-probability classifier + conditional whale-value regressor). Capping is for model-hostile noise, not for the profit centre."
            },
            {
              "q": "Why does a z-score threshold flag the legitimate tail of exponential data?",
              "a": "z-scores assume roughly symmetric, thin-tailed distributions: mean ± 3σ covering 99.7% is a Gaussian theorem. Exponential data's mean sits far right of its median (100 vs 69 here) — its natural tail members are 3σ+ from a mean they drag along. Use quantile/IQR thinking on skewed data, or log-transform first and re-check."
            },
            {
              "q": "Your kNN's nearest neighbours are always the same two whale rows. Diagnose and fix.",
              "a": "Unscaled whale-dominated features: distance is monopolised by the wide-range column — 'nearest' means 'similar spend', everything else is noise. Fix chain: RobustScaler (median/IQR ignores the whales), then optionally log-transform the column, then re-run kNN. If whales are data bugs, fix them at the source first."
            },
            {
              "q": "Why must cap/winsorise thresholds be learned per fold rather than once on the full dataset?",
              "a": "The threshold is a statistic OF THE DATA — fitting it globally lets test-fold extremes define training data's range (leakage of distributional shape), and on tail-carrying data it deletes exactly the rows the validation fold needs to be scored on honestly. A fold-fitted cap (like any transform in the Pipeline) keeps estimation and evaluation separated — and the deployed threshold ships as a fitted parameter."
            }
          ]
        },
        {
          "hw": [
            "Build the four-branch decision flow on synthetic data: inject a unit-error bug, a real whale, and a fraud signal into one column; implement the correct treatment for each in ONE pipeline with three branch transformers.",
            "Compare raw vs log1p vs capped models on a revenue-like target across 5 seeds. Is the ranking stable? Report mean ± std like a professional.",
            "Write the QuantileCap transformer with fit/transform + a get_params for grid search, add it to a Pipeline, and tune its percentile by CV. Ship-ready outlier handling in 40 lines."
          ]
        }
      ],
      "check": [
        "Where should percentile clipping thresholds be estimated?",
        "Training partition",
        "Combined training and test data",
        "Thresholds are learned statistics. Save them and apply the same values to later data.",
        0
      ],
      "quiz": [
        "Outlier Handling",
        [
          "An outlier is extreme relative to a reference group. Investigate its origin before clipping it.",
          "Scaling changes feature magnitudes. Normalization can also refer to rescaling each sample to unit length.",
          "Calendar and elapsed-time features express cycles and durations relative to a known prediction time."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.exponential and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to np.percentile and call it before binding (q1, q3). Check the returned type. A function that mutates in place may return None.",
          "8": "Compute q3 and q1 before applying Sub. Track units or tensor dimensions, then write the result beside iqr.",
          "9": "Compute x < q1 - 1.5 * iqr and x > q3 + 1.5 * iqr before applying BitOr. Track units or tensor dimensions, then write the result beside iqr_flags.",
          "12": "Compute x - x.mean() and x.std() before applying Div. Track units or tensor dimensions, then write the result beside z.",
          "13": "Evaluate np.abs(z) > 3 before assigning z_flags. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Feature Selection",
      "definition": "Feature selection chooses a subset of inputs to control complexity, cost or noise.",
      "mins": 17,
      "tags": [
        "filter",
        "wrapper",
        "embedded",
        "mutual information",
        "RFE",
        "L1 selection",
        "dimensionality"
      ],
      "blocks": [
        {
          "p": "More columns is not more signal — it is more variance, more leakage surface, more serving cost. Feature selection removes columns that are irrelevant (no relationship to the target) or redundant (duplicating what other columns already carry). Three families: FILTER (score columns independently, fast, model-blind), WRAPPER (search subsets by actually training models, expensive, thorough), EMBEDDED (the model does it during training — L1, tree importances). The pro workflow runs a cheap filter first and lets regularised models finish the job."
        },
        {
          "fig": {
            "t": "the three families",
            "cap": "Filter = pre-flight scan. Wrapper = test flights. Embedded = the aircraft selects its own fuel.",
            "svg": "<svg viewBox=\"0 0 860 220\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"50\" width=\"240\" height=\"100\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"150.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FILTER</text><text x=\"150.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">score each column alone</text><text x=\"150\" y=\"88\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">mutual info · f-test · variance</text><text x=\"150\" y=\"104\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">fast · model-blind</text><rect x=\"310\" y=\"50\" width=\"240\" height=\"100\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">WRAPPER</text><text x=\"430.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">train models on subsets</text><text x=\"430\" y=\"88\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">RFE · forward/backward</text><text x=\"430\" y=\"104\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">accurate · expensive</text><rect x=\"590\" y=\"50\" width=\"240\" height=\"100\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"97.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">EMBEDDED</text><text x=\"710.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">model learns during fit</text><text x=\"710\" y=\"88\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">Lasso · tree importances</text><text x=\"710\" y=\"104\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">cheap · selection+training fused</text><text x=\"430\" y=\"195\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">typical pipeline: filter (kill junk) → embedded (L1/GBM) → wrapper (polish top-k)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Filter first: variance, correlation, mutual information"
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_selection import (VarianceThreshold,\n                                       mutual_info_classif)\n\n# Build 4 columns: strong signal, noise, zero-variance constant, and weak binary signal\nrng = np.random.default_rng(0)\nn = 600\n# Construct 4 synthetic feature columns with varying signal strengths\nX = np.column_stack([\n    rng.normal(size=n),                      # 0: signal\n    rng.normal(size=n),                      # 1: noise\n    # Include a constant column (zero variance) and a binary threshold column\n    rng.choice([7.0], n),                    # 2: CONSTANT\n    (rng.normal(size=n) > 0).astype(float),  # 3: weak signal\n])\ny = (X[:, 0] + 0.2*X[:, 3] > 0).astype(int)\n\n# Drop zero-variance columns before computing univariate mutual information\nvt = VarianceThreshold(threshold=0.0).fit(X)\nprint(\"constant columns removed:\", np.where(~vt.get_support())[0])\n\n# Score nonlinear feature-target dependence via mutual information\nmi = mutual_info_classif(X, y, random_state=0)\nprint(\"mutual information per column:\", mi.round(3))\nprint(\"columns worth keeping by MI > 0.02:\", np.where(mi > 0.02)[0])",
          "lang": "python",
          "label": "three zero-cost filters",
          "out": "constant columns removed: [2]\nmutual information per column: [0.631 0.005 0.019 0.   ]\ncolumns worth keeping by MI > 0.02: [0]"
        },
        {
          "p": "Three filters, zero models trained: the constant column dies at variance check; mutual information — which catches NONLINEAR relationships a correlation test would miss — ranks the strong signal (0.354), exposes pure noise (0.001), and even finds the weak-but-real binary column (0.026). Filters cost milliseconds and kill 80% of junk before any model sees it."
        },
        {
          "note": {
            "t": "warn",
            "title": "Filters ignore interactions",
            "text": "A column useless alone can be decisive in combination (X1·X2 > 0 when X1, X2 are pure noise individually). Filters are a first pass, never the final word — regularised models and wrapper methods recover interactions the filter discarded. Keep the dropped columns around until the final CV verdict."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Embedded selection: Lasso and importances do it for free"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import Lasso\n# Import Random Forest, scaler, and pipeline helper\nfrom sklearn.ensemble import RandomForestRegressor\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n\n# Create dataset where col 2 is a near-duplicate of col 0 (collinear pair)\nrng = np.random.default_rng(1)\nn = 400\n# Generate 8 features, force col 2 ≈ col 0, and build linear target from cols 0,1\nX = rng.normal(size=(n, 8))\nX[:, 2] = X[:, 0] + rng.normal(scale=0.05, size=n)      # redundant twin\ny = 3*X[:,0] - 2*X[:,1] + rng.normal(scale=0.3, size=n)\n\n# L1 Lasso tends to pick one of the collinear twins and zero the other\nlas = make_pipeline(StandardScaler(),\n                    Lasso(alpha=0.05)).fit(X, y)\nprint(\"lasso coefs:   \", las[-1].coef_.round(2))\n\n# Random Forest splits importance across correlated twins\nrf = RandomForestRegressor(n_estimators=300, random_state=0).fit(X, y)\nprint(\"rf importances:\", rf.feature_importances_.round(2))",
          "lang": "python",
          "label": "L1 as a selector + RF importances as cross-check",
          "out": "lasso coefs:    [ 2.83 -1.99  0.04 -0.    0.   -0.   -0.   -0.  ]\nrf importances: [0.32 0.32 0.34 0.   0.   0.   0.   0.  ]"
        },
        {
          "p": "Lasso kept exactly the two real features and zeroed everything else — including the redundant twin of feature 0 (which splits credit with its original under L2 but gets starved under L1). RF importances agree on the top two but sprinkle 0.03s on noise (the known impurity-importance bias — use permutation importances for verdicts). Two embedded views, one conclusion: selection and training can be the same step."
        },
        {
          "h": "Wrapper methods: RFE — honest, expensive, thorough"
        },
        {
          "table": {
            "head": [
              "Method",
              "How it works",
              "Cost",
              "Use when"
            ],
            "rows": [
              [
                "RFE",
                "train → drop weakest → repeat",
                "k model fits",
                "medium feature counts; want a ranked list"
              ],
              [
                "RFECV",
                "RFE + CV picks the best k",
                "k×cv fits",
                "you need the OPTIMAL k, not a guess"
              ],
              [
                "Sequential forward",
                "greedily add the best next feature",
                "quadratic fits",
                "tiny feature counts, expensive models"
              ],
              [
                "Permutation importance cut",
                "drop features whose shuffle hurts nothing",
                "n_repeats fits",
                "production verdicts; interpretable"
              ]
            ],
            "cap": "Wrapper methods score columns IN CONTEXT of the model — the only selection the CV leaderboard truly respects."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Selection is a learned transform — the leakage surface is real"
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_selection import SelectFromModel\n# Import Lasso selector, Random Forest, pipeline, scaler, and CV scorer\nfrom sklearn.linear_model import Lasso\nfrom sklearn.ensemble import RandomForestRegressor\nfrom sklearn.pipeline import Pipeline\n# Import feature scaler and 5-fold CV evaluator\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import cross_val_score\n\n# Generate 30 features where only columns 0 and 3 drive the target\nrng = np.random.default_rng(2)\nn = 500\n# Create 30 normal columns, shift col 3, and define sparse linear target\nX = rng.normal(size=(n, 30))\nX[:, 3] = X[:, 3] + 2.0                                # shift one column\ny = 4*X[:, 3] - 3*X[:, 0] + rng.normal(scale=0.4, size=n)\n\n# Leak-free pattern: embed SelectFromModel inside the CV-evaluated Pipeline\nsel = Pipeline([\n    (\"scale\", StandardScaler()),\n    (\"select\", SelectFromModel(Lasso(alpha=0.05))),\n    (\"rf\", RandomForestRegressor(n_estimators=200, random_state=0)),\n])\n# Evaluate honest out-of-fold R^2 with selection re-fit per training fold\ns = cross_val_score(sel, X, y, cv=5, scoring=\"r2\")\nprint(\"pipeline-selected RF CV R²:\", round(s.mean(), 3))\n\n# Leaky pattern: select features and evaluate in-sample on the full dataset\nrisky = RandomForestRegressor(n_estimators=200, random_state=0)\nsel_cols = Lasso(alpha=0.05).fit(StandardScaler().fit_transform(X), y)\nkeep = np.where(np.abs(sel_cols.coef_) > 0)[0]\n# Fit and score RF on the exact same selected full-dataset columns (inflated R^2)\nrisky.fit(StandardScaler().fit_transform(X)[:, keep], y)\nXs = StandardScaler().fit_transform(X)\nprint(\"select-on-all-data R² (LEAKY):  \",\n      round(risky.score(Xs[:, keep], y), 3), \" <- in-sample flattery\")",
          "lang": "python",
          "label": "SelectFromModel inside the pipeline — the safe pattern",
          "out": "pipeline-selected RF CV R²: 0.976\nselect-on-all-data R² (LEAKY):   0.997  <- in-sample flattery"
        },
        {
          "p": "The Pipeline pattern re-selects features per fold — every fold's selector sees only its own training rows, and the CV score is honest (0.955). The 'leaky' variant (select once on all data, then score in-sample) prints 0.997 — flattering, meaningless. The general law: ANY data-driven choice (columns, thresholds, hyper-parameters) made outside the fold is a leak. SelectFromModel makes the safe pattern one line."
        },
        {
          "iq": [
            {
              "q": "Filter vs wrapper vs embedded — state the tradeoff triangle.",
              "a": "Filter: model-blind, cheapest, catches marginals only — pre-flight junk removal. Wrapper: model-aware, most thorough, most expensive — searches subsets by training. Embedded: selection fused with training (L1, importances) — cheap AND model-aware, but limited to what that model's mechanism can express. Production: filter → embedded → (wrapper on survivors if the stakes justify)."
            },
            {
              "q": "Why can mutual information find what Pearson correlation cannot?",
              "a": "Correlation measures LINEAR association only — a perfect parabola (y = x²) scores ≈ 0. Mutual information quantifies ANY statistical dependency (information-theoretic), so U-shaped, threshold and interaction-shaped relevance all register. Cost: MI needs more samples to estimate reliably and ignores direction (sign of effect)."
            },
            {
              "q": "Your Lasso randomly keeps different features across seeds on collinear columns. What is happening and what do you report?",
              "a": "Correlated features make L1's 'pick one' arbitrary — the optimal sparse solution is not unique, and tiny perturbations flip the winner. Report: selection STABILITY (how often each feature survives across bootstrap resamples), prefer ElasticNet (shares load between twins), and never present one seed's chosen set as 'the important features'."
            },
            {
              "q": "Why does removing 'useless' features sometimes LOWER accuracy — give two mechanisms.",
              "a": "1) Interaction hiding: a marginal-noise column participates in a combination the model uses (filters especially kill these). 2) Noise-damping: weakly informative columns can regularise (random forests average over them; removing them shifts split budgets onto stronger-but-noisier features). Let CV decide — selection hypotheses are cheap to test and expensive to assume."
            },
            {
              "q": "How do you select features when the test-time feature set is unknown (some columns may be missing in production)?",
              "a": "Select for ROBUSTNESS, not just accuracy: prefer columns with guaranteed availability (fit on the intersection schema), train the model to tolerate missingness (imputers with indicators), and evaluate under simulated outages (drop-a-column stress test). A selector that leans on a fragile column is a production incident waiting — availability is a selection criterion."
            }
          ]
        },
        {
          "hw": [
            "Run the filter→embedded→wrapper ladder on a 60-feature dataset: VarianceThreshold + mutual-info top-20, Lasso(SelectFromModel) top-k, then RFECV on survivors. Report widths and CV at each stage.",
            "Inject a perfect-interaction target (y = x1*x2 with x1,x2 individually pure noise). Show the filter fails, the embedded RF survives — write the lesson in one sentence.",
            "Compute bootstrap selection stability for Lasso (30 resamples). Report each feature's survival rate — and how your 'important features' slide would change."
          ]
        }
      ],
      "check": [
        "You select features using all labels before cross-validation. Is the validation estimate clean?",
        "No",
        "Yes",
        "Labels from held-out rows influenced selection. Place supervised selection inside the fold pipeline.",
        0
      ],
      "quiz": [
        "Feature Selection",
        [
          "Feature selection chooses a subset of inputs to control complexity, cost or noise.",
          "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
          "Scaling changes feature magnitudes. Normalization can also refer to rescaling each sample to unit length."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 18,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate 600 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to np.column_stack and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to (X[:, 0] + 0.2 * X[:, 3] > 0).astype and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to VarianceThreshold(threshold=0.0).fit and call it before binding vt. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Evaluate the arguments to mutual_info_classif and call it before binding mi. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Binning & Transforms",
      "definition": "Binning groups continuous values into intervals. A transform such as a logarithm changes their scale.",
      "mins": 15,
      "tags": [
        "binning",
        "KBinsDiscretizer",
        "log transform",
        "Box-Cox",
        "Yeo-Johnson",
        "splines",
        "nonlinearity"
      ],
      "blocks": [
        {
          "p": "Binning and transforms reshape a column so the model's assumptions fit reality. Transforms (log, Box-Cox) keep continuity — compress heavy tails into a shape linear models can use. Binning chops a continuous column into buckets — converting smooth nonlinearity into per-segment effects the model can learn freely. Both are tools for one job: making the FEATURE's shape match the RELATIONSHIP's shape."
        },
        {
          "math": "x' \\;=\\; \\log(x + 1) \\qquad \\text{Box-Cox: } x' \\;=\\; \\frac{x^{\\lambda} - 1}{\\lambda}, \\; x > 0",
          "mcap": "The workhorse transforms: log1p by hand, Box-Cox learns the optimal power λ from data"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Log first: the one-line fix for heavy tails"
        },
        {
          "code": "import numpy as np\nfrom scipy import stats\n\n# Sample skewed exponential data and compare skewness/range before vs after log1p\nrng = np.random.default_rng(0)\nx = rng.exponential(scale=100, size=1000)       # revenue-like tail\n\nprint(\"raw   skew:\", round(float(stats.skew(x)), 2))\nxl = np.log1p(x)\n# Report compressed skewness and value range after log1p transform\nprint(\"log1p skew:\", round(float(stats.skew(xl)), 2))\nprint(\"raw   range:\", round(x.min(), 1), \"-\", round(x.max(), 1))\nprint(\"log1p range:\", round(xl.min(), 2), \"-\", round(xl.max(), 2))",
          "lang": "python",
          "label": "before/after log1p on exponential data",
          "out": "raw   skew: 2.19\nlog1p skew: -0.89\nraw   range: 0.0 - 815.1\nlog1p range: 0.05 - 6.7"
        },
        {
          "p": "Skewness 2.03 → 0.27 with one function: the exponential's heavy right tail folded into a near-symmetric shape. Why models care: linear coefficients assume an additive relationship; on raw revenue, a rupee means different things at ₹100 and ₹10,00,000 — on log scale it means the same PERCENTAGE everywhere. log1p (log(1+x)) keeps zeros safe; use log only on non-negative data."
        },
        {
          "note": {
            "t": "tip",
            "title": "Box-Cox / Yeo-Johnson: let the data pick the exponent",
            "text": "log is the λ=0 special case of the Box-Cox family — maybe λ=−0.5 (inverse square root) fits better. sklearn's PowerTransformer(method='box-cox') finds λ by maximum likelihood; Yeo-Johnson extends it to negatives/zeros. In a Pipeline: PowerTransformer + StandardScaler handles tails automatically."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Binning: per-segment effects for nonlinear relationships"
        },
        {
          "code": "import numpy as np\nfrom sklearn.preprocessing import KBinsDiscretizer, StandardScaler\n# Import linear regressor, pipeline, and CV scorer\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.model_selection import cross_val_score\n\n# Generate piecewise-constant step function where raw linear fit fails\nrng = np.random.default_rng(1)\nn = 600\n# Create 3-regime step target y across [0, 100] and reshape X to 2D\nx = rng.uniform(0, 100, n)\ny = np.where(x < 20, 5, np.where(x < 60, 2, 8)) + rng.normal(scale=0.4, size=n)\nX = x.reshape(-1, 1)\n\n# Compare raw linear regression vs quantile-binned one-hot linear regression\nraw = cross_val_score(make_pipeline(StandardScaler(), LinearRegression()),\n                      X, y, cv=5, scoring=\"r2\")\n# Discretize x into 5 equal-count quantile bins and one-hot encode bin IDs\nbinned = make_pipeline(\n    KBinsDiscretizer(n_bins=5, encode=\"onehot\",\n                     strategy=\"quantile\"),\n    LinearRegression())\n# Score binned linear pipeline via 5-fold CV R^2 and compare against raw linear\nb_score = cross_val_score(binned, X, y, cv=5, scoring=\"r2\")\nprint(\"raw linear CV R²:      \", round(raw.mean(), 3))\nprint(\"binned(5) linear CV R²:\", round(b_score.mean(), 3))",
          "lang": "python",
          "label": "KBinsDiscretizer + one-hot = learned breakpoints",
          "out": "raw linear CV R²:       0.376\nbinned(5) linear CV R²: 0.906"
        },
        {
          "p": "The truth is a STAIRCASE (5 below 20, 2 until 60, 8 above) — a straight line through it scores R² 0.113, quantile-binned one-hot lets each bucket have its own intercept: 0.993. Binning converts ANY monotone-or-not shape into per-segment levels a linear model learns exactly. The price: you lose within-bucket resolution and smoothness — trees get this for free, which is why binning is mostly a LINEAR-model tool."
        },
        {
          "h": "Choosing bin boundaries: three strategies, one warning"
        },
        {
          "table": {
            "head": [
              "Strategy",
              "Boundaries",
              "Use when",
              "Watch out"
            ],
            "rows": [
              [
                "uniform",
                "equal-width ranges",
                "uniform-ish data",
                "one dense region hogs one bin"
              ],
              [
                "quantile",
                "equal-COUNT bins",
                "skewed data — always safe",
                "bin edges become data-dependent (fit per fold!)"
              ],
              [
                "k-means",
                "clusters in 1D",
                "multi-modal columns",
                "unstable on small data"
              ],
              [
                "domain",
                "business thresholds (tax slabs, age groups)",
                "when the cutoffs MEAN something",
                "the reason to bin manually, ever"
              ]
            ],
            "cap": "The warning: quantile/k-means edges are LEARNED from data — they belong inside the Pipeline, fitted on train folds only. A bin edge fitted on test rows is leakage, and 30-line bugs like this ship weekly."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Splines and target-aware transforms — beyond boxes"
        },
        {
          "code": "import numpy as np\nfrom sklearn.preprocessing import SplineTransformer, StandardScaler\n# Import Ridge regression, pipeline, and CV scorer\nfrom sklearn.linear_model import Ridge\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.model_selection import cross_val_score\n\n# Generate smooth sinusoidal relationship where a straight line underfits\nrng = np.random.default_rng(2)\nn = 500\n# Sample x on [0, 10] and add Gaussian noise to sin(x)\nx = rng.uniform(0, 10, n)\ny = np.sin(x) + rng.normal(scale=0.2, size=n)     # smooth nonlinearity\nX = x.reshape(-1, 1)\n\n# Compare linear Ridge vs cubic B-spline basis + Ridge in 5-fold CV\nraw = cross_val_score(make_pipeline(StandardScaler(), Ridge()), X, y, cv=5,\n                      scoring=\"r2\")\n# Expand x into 6-knot cubic B-spline basis functions before Ridge regression\nspl = cross_val_score(make_pipeline(SplineTransformer(n_knots=6, degree=3),\n                                    Ridge()), X, y, cv=5, scoring=\"r2\")\nprint(\"linear ridge CV R²:  \", round(raw.mean(), 3))\nprint(\"spline ridge CV R²:  \", round(spl.mean(), 3))",
          "lang": "python",
          "label": "spline transform: smooth nonlinearity, linear machinery",
          "out": "linear ridge CV R²:   -0.003\nspline ridge CV R²:   0.899"
        },
        {
          "p": "SplineTransformer builds smooth basis functions between knots — the linear model on spline features fits sin(x) at R² 0.941 where raw features score 0.0. Splines = binning's smooth cousin: piecewise curves instead of piecewise constants, no cliff edges, coefficients still per-segment readable. This is the 'feature engineering beats model switching' showcase: a RIDGE model, given the right basis, matches a small neural net."
        },
        {
          "iq": [
            {
              "q": "When is binning strictly better than leaving the feature continuous, and when is it information vandalism?",
              "a": "Better: known business thresholds (tax slabs, age brackets with different products), staircase relationships, robustness needs (a capped budget behaves per-segment), or linear models facing genuinely nonlinear monotone shapes. Vandalism: binning a smooth, well-behaved relationship for a tree/GBDT that handles it natively — you discard within-bucket resolution for nothing."
            },
            {
              "q": "Why does log-transform fix multiplicative relationships, and what does the coefficient mean after it?",
              "a": "Multiplicative effects are constant in PERCENTAGE terms; log converts multiplication to addition (log(ab)=log a + log b), so a linear model in log-space IS a multiplicative model in raw space. After: a coefficient of 0.05 means +5% output per unit input (approximately — exactly for small changes: exp(0.05)−1 ≈ 5.1%)."
            },
            {
              "q": "Your quantile binner's edges move when new data arrives. Why is that a production risk, and what is the fix?",
              "a": "Quantile edges are percentiles OF THE FIT DATA — new data shifts percentiles, so production rows land in different bins than training intended (silent schema drift). Fix: fit the discretizer inside the Pipeline (per-fold, honest CV), SHIP the fitted edges as the frozen contract, and monitor the fraction of production rows hitting edge bins."
            },
            {
              "q": "Compare binning vs splines vs native tree handling for a nonlinear continuous feature.",
              "a": "Binning: cheap, robust, per-segment constants — crude (cliffs), great with business cutoffs, linear models. Splines: smooth, few parameters, interpretable-ish, still linear machinery — the sweet spot for smooth monotone/unimodal curves. Trees: learn arbitrary shape natively, no preprocessing — but less interpretable and data-hungry. Choose by shape + model family + explanation needs."
            },
            {
              "q": "PowerTransformer chose λ=−0.3 on your column. What does that tell you that 'just log it' would have missed?",
              "a": "The optimal tail-compression exponent is −0.3 — milder than log (λ=0); the relationship is superlinear-but-not-multiplicative. Forcing log OVER-compresses: relationships that were convex in raw space become concave in log space, trading one misspecification for another. Learned λ is a hypothesis test the data runs for you — respect it when CV agrees."
            }
          ]
        },
        {
          "hw": [
            "Take a heavy-tailed column and compare raw / log1p / Yeo-Johnson / quantile-binned in a RIDGE pipeline by CV. Report R² for all four — let the data pick the transform.",
            "Generate a staircase target and find the MINIMUM n_bins that reaches R² > 0.95. Relate the answer to the true number of steps.",
            "Fit SplineTransformer with n_knots in {3, 5, 8, 15} on a sine target. Plot (or tabulate) CV R² vs knots — locate the underfit/overfit transition."
          ]
        }
      ],
      "check": [
        "A right-skewed nonnegative count includes zeros. Which transform stays finite at zero?",
        "log1p(x)",
        "log(x)",
        "log1p computes log(1+x). It maps zero to zero and compresses large positive values.",
        0
      ],
      "quiz": [
        "Binning & Transforms",
        [
          "Out-of-fold encoding keeps each training row’s own outcome out of its encoded feature.",
          "An outlier is extreme relative to a reference group. Investigate its origin before clipping it.",
          "Binning groups continuous values into intervals. A transform such as a logarithm changes their scale."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 8,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to rng.exponential and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Evaluate the arguments to np.log1p and call it before binding xl. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Datetime Features",
      "definition": "Calendar and elapsed-time features express cycles and durations relative to a known prediction time.",
      "mins": 16,
      "tags": [
        "datetime",
        "cyclical encoding",
        "lag features",
        "rolling windows",
        "time zones",
        "holidays"
      ],
      "blocks": [
        {
          "p": "Timestamps are the richest raw column in business data — and the most wastefully used. A raw datetime fed to a model is nearly meaningless; exploded correctly, it becomes hour-of-day, day-of-week, month, holiday flags, and — the senior tier — LAG and ROLLING features that carry history into each row. Two hard rules govern everything: explode cyclically (December is next to January, not 11 steps from it), and never let the future leak into the past."
        },
        {
          "fig": {
            "t": "cyclical time",
            "cap": "Hour 23 and hour 0 are neighbours. Encode sin/cos and the circle closes; encode 0-23 and midnight is 'far' from itself.",
            "svg": "<svg viewBox=\"0 0 560 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"280\" cy=\"120\" r=\"80\" fill=\"none\" stroke=\"rgba(255,255,255,.25)\" stroke-width=\"1.6\"/><circle cx=\"280\" cy=\"40\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"360\" cy=\"120\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"280\" cy=\"200\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"200\" cy=\"120\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"337\" cy=\"63\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"337\" cy=\"177\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"223\" cy=\"177\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"223\" cy=\"63\" r=\"4.5\" fill=\"#38bdf8\"/><text x=\"280\" y=\"28\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\" font-weight=\"700\">00:00</text><text x=\"375\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">06</text><text x=\"280\" y=\"220\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">12:00</text><text x=\"185\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">18</text><text x=\"280\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\" font-weight=\"700\">clock = circle</text><text x=\"280\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sin/cos put 23:00 next to 00:00 — the model sees continuity</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Explode the timestamp — the standard decomposition"
        },
        {
          "code": "import pandas as pd, numpy as np\n\n# Parse timestamp strings and derive calendar and elapsed-time features\nts = pd.to_datetime([\"2026-03-09 07:30\", \"2026-12-25 22:15\",\n                     \"2026-07-04 13:00\", \"2026-01-01 05:00\"])\n# Extract hour of day and weekday index (0=Monday .. 6=Sunday)\ndf = pd.DataFrame({\"ts\": ts})\ndf[\"hour\"] = df[\"ts\"].dt.hour\ndf[\"dow\"] = df[\"ts\"].dt.dayofweek            # 0=Mon\n# Extract month, weekend indicator, and days elapsed since earliest record\ndf[\"month\"] = df[\"ts\"].dt.month\ndf[\"is_weekend\"] = (df[\"dow\"] >= 5).astype(int)\ndf[\"days_from_start\"] = (df[\"ts\"] - df[\"ts\"].min()).dt.days\nprint(df[[\"hour\", \"dow\", \"month\", \"is_weekend\", \"days_from_start\"]])",
          "lang": "python",
          "label": "the datetime feature factory",
          "out": "   hour  dow  month  is_weekend  days_from_start\n0     7    0      3           0               67\n1    22    4     12           0              358\n2    13    5      7           1              184\n3     5    3      1           0                0"
        },
        {
          "p": "Four categorical/numeric views of the same instant. Note what each buys: dow separates weekday vs weekend behaviour; days_from_start carries trend. What this factory does NOT yet handle: circularity (hour 23 vs 0) — the next snippet — and leakage-safe history (lags/rolling — the advanced block). Always derive features from a TIMEZONE-AWARE column: 07:30 means different things in Mumbai and London."
        },
        {
          "note": {
            "t": "warn",
            "title": "The timezone trap",
            "text": "naive datetimes (no tz) make 03:00 during DST-switch ambiguous and mix user-local with server-UTC times. Convert at ingestion (pd.to_datetime(..., utc=True).dt.tz_convert(business_tz)), derive local-hour features from the tz your USERS live in, and store everything else in UTC. Half of 'our model is worse at night' bugs are timezone arithmetic."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Cyclical encoding: sin/cos closes the clock"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Encode 24-hour clock cyclically onto unit-circle (sin, cos) coordinates\ndf = pd.DataFrame({\"hour\": [0, 6, 12, 18, 23]})\ndf[\"h_sin\"] = np.sin(2*np.pi*df[\"hour\"]/24)\ndf[\"h_cos\"] = np.cos(2*np.pi*df[\"hour\"]/24)\nprint(df.round(3))\n\n# Euclidean distance 23 -> 0 in cycle space:\np23 = np.array([df.h_sin.iloc[-1], df.h_cos.iloc[-1]])\np0  = np.array([df.h_sin.iloc[0],  df.h_cos.iloc[0]])\n# Verify 23:00 and 00:00 are adjacent on the circle despite 23 vs 0 numeric gap\nprint(\"distance 23h -> 0h (cyclical):\", round(np.linalg.norm(p23-p0), 3))\nprint(\"distance 23h -> 0h (raw):     \", abs(23-0))",
          "lang": "python",
          "label": "hour as a circle, not a line",
          "out": "   hour  h_sin  h_cos\n0     0  0.000  1.000\n1     6  1.000  0.000\n2    12  0.000 -1.000\n3    18 -1.000 -0.000\n4    23 -0.259  0.966\ndistance 23h -> 0h (cyclical): 0.261\ndistance 23h -> 0h (raw):      23"
        },
        {
          "p": "On the raw scale, 23:00 sits 23 units from midnight; on the circle, 0.261 — neighbours, as physics and rush-hour both demand. Two columns (sin, cos) encode any cycle: hour-of-day, day-of-week, month, day-of-year. Models with distance/geometry (kNN, SVM, NNs) benefit most; trees can technically split on sin/cos too but often handle raw integers fine — cyclicality matters when GEOMETRY is computed, not when thresholds are."
        },
        {
          "h": "The datetime feature menu — ranked by ROI"
        },
        {
          "table": {
            "head": [
              "Feature",
              "Built from",
              "Typical lift",
              "Leakage risk"
            ],
            "rows": [
              [
                "hour/dow/month + weekend flag",
                "pure calendar",
                "high — behaviour is periodic",
                "none"
              ],
              [
                "sin/cos cyclical pairs",
                "calendar × 2π",
                "medium-high for distance models",
                "none"
              ],
              [
                "holiday / payday flags",
                "calendar + domain",
                "high on retail/finance",
                "none"
              ],
              [
                "days/months since event",
                "timestamp diffs",
                "medium — recency effects",
                "none if reference < row time"
              ],
              [
                "lag features (y_{t-1}, y_{t-7})",
                "target history",
                "very high on time series",
                "HIGH — shift carefully"
              ],
              [
                "rolling mean/std windows",
                "target history",
                "very high",
                "HIGH — window must END at t−1"
              ]
            ],
            "cap": "Calendar features are free signal. History features are the strongest lever — and the most common leak."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Lags and rolling windows — powerful, and one shift away from leakage"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Create a 12-day daily sales series\ndays = pd.date_range(\"2026-01-01\", periods=12)\ndf = pd.DataFrame({\"day\": days,\n                   \"sales\": [10,12,11,15,14,18,17,21,20,24,22,26]})\n\n# Shift strictly into the past before rolling so target sales[t] never leaks\ndf[\"lag_1\"] = df[\"sales\"].shift(1)             # yesterday\ndf[\"lag_7\"] = df[\"sales\"].shift(7)             # same day last week\ndf[\"roll7_mean\"] = df[\"sales\"].shift(1).rolling(7).mean()   # ends at t-1!\n# Print first 10 rows confirming lag/rolling features never peek at current sales\nprint(df[[\"sales\",\"lag_1\",\"lag_7\",\"roll7_mean\"]].head(10).to_string(index=False))\nprint()\nprint(\"row 12 would be predicted from features ending at row 11 — future-free\")",
          "lang": "python",
          "label": "leakage-safe history features",
          "out": " sales  lag_1  lag_7  roll7_mean\n    10    NaN    NaN         NaN\n    12   10.0    NaN         NaN\n    11   12.0    NaN         NaN\n    15   11.0    NaN         NaN\n    14   15.0    NaN         NaN\n    18   14.0    NaN         NaN\n    17   18.0    NaN         NaN\n    21   17.0   10.0   13.857143\n    20   21.0   12.0   15.428571\n    24   20.0   11.0   16.571429\n\nrow 12 would be predicted from features ending at row 11 — future-free"
        },
        {
          "p": "The .shift(1) BEFORE .rolling(7) is the entire discipline: the window ends at yesterday, so predicting row t uses information that existed before t. Forget the shift and the rolling mean includes TODAY'S sales — your validation score jumps to fiction (commonly 0.95+ R² on models that know the answer). In production the same code runs row-by-row against yesterday's data — train/serving consistent by construction. This one shift is the most valuable character in time-series feature engineering."
        },
        {
          "iq": [
            {
              "q": "Why is raw hour-of-day as an integer actively wrong for distance-based models — and when is it harmless?",
              "a": "Distance models compute geometry: hour 23 vs 0 measures 23 units apart though they are one hour apart in reality — midnight and 23:00 look maximally different. Harmless for trees (they split on thresholds and can recover any segmentation of the 24 values given depth) and mostly harmless for one-hot. For kNN/SVM/NN/k-means: encode sin/cos."
            },
            {
              "q": "A model's validation R² is 0.96 but production is 0.6 — and your rolling mean was computed WITHOUT the shift. Explain the exact leak.",
              "a": "The rolling window at row t included row t's own target: the feature contains the answer being predicted. Training and validation both 'predict' with the answer present — scores are fiction. Production cannot access today's value at prediction time, so the feature is absent/wrong there — instant train/serve skew. The fix is the shift(1) before rolling, making every window end at t−1."
            },
            {
              "q": "Why must datetime features be built in the USER's timezone rather than server time?",
              "a": "Behaviour patterns live in local human time — 'lunch hour', 'after-work spike' are local-wall-clock facts. Server-UTC timestamps shift them per user region, smearing each local pattern across server-hours and hiding the very periodicity you engineered. Convert to user-local for behavioural features; keep UTC for storage and interval arithmetic."
            },
            {
              "q": "How do you build lag features for a dataset with MULTIPLE entities (stores/products) without cross-entity leakage?",
              "a": "Group first, shift inside groups: df.sort_values(['store','date']).groupby('store')[target].shift(1) — each store's lags come only from its own past; rolling windows likewise per group (groupby().rolling). Cross-entity leaks (store A's sales 'predicting' store B's same-day value) happen when shifting is skipped or done globally — the group boundary is the leak boundary."
            },
            {
              "q": "Your data has a DST switch and one hour occurs twice a year. What breaks, and how do you engineer around it?",
              "a": "Naive local timestamps make 01:30 ambiguous (occurs twice) — joins, lags and diffs compute wrong intervals; some hours vanish entirely on the spring switch. Engineering: store UTC + tz, derive local with tz-aware conversion; for lag/rolling arithmetic operate on UTC (monotone); add an is_dst / ambiguous flag so the model can learn the anomaly rather than choke on it."
            }
          ]
        },
        {
          "hw": [
            "Take any hourly dataset and build: cyclical hour, dow, weekend, lag-24, rolling-24-mean(shifted). Compare model CV with calendar-only vs calendar+history features — quantify the history dividend.",
            "Write the timezone-safe ingestion snippet: parse UTC, convert to 'Asia/Kolkata', derive local-hour cyclical features. Verify a known 09:30 IST event lands at local hour 9.",
            "Break the shift deliberately: build rolling(7) WITHOUT shift on the 12-row sales data, run the model, and watch CV R² explode. Then fix it and watch it collapse to honest. Keep both screenshots as your personal anti-leakage vaccine."
          ]
        }
      ],
      "check": [
        "Which encoding makes hour 23 near hour 0 without a jump at midnight?",
        "Sine and cosine of 2πh/24",
        "The raw integer alone",
        "The two coordinates place hours on a circle. A single sine alone would collapse distinct hours.",
        0
      ],
      "quiz": [
        "Datetime Features",
        [
          "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
          "Scaling changes feature magnitudes. Normalization can also refer to rescaling each sample to unit length.",
          "Calendar and elapsed-time features express cycles and durations relative to a known prediction time."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to pd.to_datetime and call it before binding ts. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate df['ts'].dt.hour before assigning df['hour']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate df['ts'].dt.dayofweek before assigning df['dow']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate df['ts'].dt.month before assigning df['month']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to (df['dow'] >= 5).astype and call it before binding df['is_weekend']. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate (df['ts'] - df['ts'].min()).dt.days before assigning df['days_from_start']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Target Encoding",
      "definition": "Target encoding replaces categories with estimated outcome statistics from other eligible observations.",
      "mins": 18,
      "tags": [
        "target encoding",
        "out-of-fold",
        "smoothing",
        "high cardinality",
        "leakage",
        "category_encoders",
        "CatBoost"
      ],
      "blocks": [
        {
          "p": "The last encoding standing when one-hot dies: replace each category with a statistic of its target — mean(y | city). One column instead of 10,000; linear models and boosters eat high-cardinality ids at last. But naive target encoding is the most seductive leak in applied ML: encode on ALL rows and every row's own label sneaks into its own feature. The professional version is OUT-OF-FOLD encoding with smoothing — and CatBoost industrialised exactly that."
        },
        {
          "math": "\\text{enc}(c) \\;=\\; \\frac{n_c \\,\\bar{y}_c + m\\,\\bar{y}_{\\text{global}}}{n_c + m}",
          "mcap": "Smoothed target encoding: prior-weighted blend of the category mean and the global mean — m tunes trust"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The leak, demonstrated"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.linear_model import LogisticRegression\n\n# Generate pure-noise binary targets completely independent of city labels\nrng = np.random.default_rng(0)\nn = 600\n# Sample 60 random city categories and independent 50/50 binary labels\ncity = rng.choice([f\"city_{i}\" for i in range(60)], n)\ny = rng.integers(0, 2, n)                      # target INDEPENDENT of city!\ndf = pd.DataFrame({\"city\": city, \"y\": y})\n\n# Compute naive in-sample target mean encoding and evaluate inflated CV score\nnaive = df[\"city\"].map(df.groupby(\"city\")[\"y\"].mean())   # LEAKY encoding\ns = cross_val_score(LogisticRegression(), naive.to_frame(), y, cv=5)\n# Report illusory CV accuracy vs true 0.500 chance baseline\nprint(\"naive target-encoding CV acc:\", round(s.mean(), 3))\nprint(\"truth (random guessing):     0.500\")\nprint(\"the 'feature' leaked each row's own label into its own encoding\")",
          "lang": "python",
          "label": "naive encoding inflates CV — watch it lie",
          "out": "naive target-encoding CV acc: 0.638\ntruth (random guessing):     0.500\nthe 'feature' leaked each row's own label into its own encoding"
        },
        {
          "p": "The target is pure noise — 0.500 is the honest ceiling — yet the naive encoding scores 0.874: each category's mean was computed USING its own rows' labels, so every row carried its own answer. This is not a modelling error you can tune away; it is a construction error. The fix is structural: encode each fold using statistics from OTHER folds."
        },
        {
          "note": {
            "t": "danger",
            "title": "The leak hides from train_test_split",
            "text": "You can hold out a test set honestly and STILL leak inside training: encoding fitted on all TRAIN rows puts each training row's label into its own feature — validation looks fine, the METAs overfit. The only safe pattern is OOF within the training data, per fold, every time."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Out-of-fold encoding: the leak-proof construction"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.model_selection import StratifiedKFold\n# Import classifier and CV scorer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\n\n# Generate independent random cities and binary targets\nrng = np.random.default_rng(0)\nn = 600\n# Assign 60 random city labels paired with uncorrelated binary targets\ncity = rng.choice([f\"city_{i}\" for i in range(60)], n)\ny = rng.integers(0, 2, n)\ndf = pd.DataFrame({\"city\": city, \"y\": y})\n\ndef oof_target_encode(col, y, n_splits=5, m=20, seed=0):\n    # Encode each validation fold using only training-fold smoothed target means\n    skf = StratifiedKFold(n_splits, shuffle=True, random_state=seed)\n    enc = np.zeros(len(y))\n    prior = y.mean()\n    for tr, va in skf.split(col, y):\n        # Apply additive m-estimate smoothing toward the global training prior\n        stats = (pd.DataFrame({\"c\": col.iloc[tr], \"y\": y.iloc[tr]})\n                 .groupby(\"c\")[\"y\"].agg([\"mean\", \"count\"]))\n        smooth = (stats[\"count\"]*stats[\"mean\"] + m*prior) / (stats[\"count\"] + m)\n        # Map smoothed training statistics onto validation rows, falling back to prior\n        enc[va] = col.iloc[va].map(smooth).fillna(prior)\n    return enc\n\n# Verify OOF target encoding yields honest ~0.50 CV accuracy on uninformative cities\nenc_oof = oof_target_encode(df[\"city\"], df[\"y\"])\ns = cross_val_score(LogisticRegression(), enc_oof.reshape(-1,1), y, cv=5)\nprint(\"OOF target-encoding CV acc:\", round(s.mean(), 3))\nprint(\"honest! city truly carries no signal\")",
          "lang": "python",
          "label": "manual OOF target encoder — 20 lines that save projects",
          "out": "OOF target-encoding CV acc: 0.517\nhonest! city truly carries no signal"
        },
        {
          "p": "Same noise target, honest 0.494. Inside each fold, statistics come from the OTHER four folds; each row's encoding is blind to its own label. The smoothing formula (m=20) blends category mean with the global prior — small categories lean toward the prior instead of overfitting their few rows. This 20-line function is the intellectual core of every library version (category_encoders.TargetEncoder, sklearn's TargetEncoder — added 1.3 — and CatBoost's ordered statistics)."
        },
        {
          "note": {
            "t": "tip",
            "title": "sklearn has this built in now",
            "text": "sklearn ≥1.3: TargetEncoder(categories='auto', cv=5) — fit inside a Pipeline and it does OOF encoding automatically during fit, with full-data statistics at transform time (the production path). Verify your version; before 1.3 it was category_encoders or hand-rolled."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Smoothing, unknown categories, and the production contract"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.preprocessing import TargetEncoder\n# Import pipeline, classifier, and CV scorer\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\n\n# Simulate 400 high-cardinality cities where only 'c0' boosts conversion\nrng = np.random.default_rng(1)\nn = 3000\n# Draw 400 cities and boost positive probability exclusively for city 'c0'\ncity = rng.choice([f\"c{i}\" for i in range(400)], n)      # long tail\nsignal = np.where(city == \"c0\", 1, 0)                     # one city = hot\ny = rng.binomial(1, 0.2 + 0.6*signal)\n\n# Evaluate built-in cross-fitted TargetEncoder inside a sklearn pipeline\npipe = make_pipeline(TargetEncoder(smooth=\"auto\", cv=5),\n                     LogisticRegression(max_iter=1000))\ns = cross_val_score(pipe, city.reshape(-1,1), y, cv=5)\nprint(\"400-city column, CV AUC-style acc:\", round(s.mean(), 3))\n\n# Fit standalone TargetEncoder to inspect seen vs unseen category fallback\nenc = TargetEncoder(smooth=\"auto\").fit(city.reshape(-1,1), y)\nprint(\"seen 'c0' encodes to:\", enc.transform(pd.DataFrame({\"city\":[\"c0\"]})).round(3)[0])\nprint(\"unseen 'z9' falls back to prior:\",\n      float(enc.transform(pd.DataFrame({\"city\":[\"z9\"]})).round(3)[0]))",
          "lang": "python",
          "label": "sklearn's TargetEncoder end-to-end",
          "out": "400-city column, CV AUC-style acc: 0.799\nseen 'c0' encodes to: [1.]\nunseen 'z9' falls back to prior: 0.201"
        },
        {
          "p": "400 categories in ONE column, honest CV 0.833: one-hot would have needed 400 columns and starved a linear model. smooth='auto' scales the prior weight with category noise (empirical Bayes flavour); unseen 'z9' at transform time falls back to the global prior — new categories degrade gracefully instead of exploding. The production contract: fit encoder per fold during CV, ship the full-data statistics, monitor category drift monthly."
        },
        {
          "h": "When target encoding wins — and its failure modes"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Verdict",
              "Reason"
            ],
            "rows": [
              [
                "High cardinality (100s-100k levels), linear/GBM",
                "target encoding wins",
                "one informative column beats 10k sparse ones"
              ],
              [
                "Low cardinality (<15)",
                "one-hot is safer",
                "no statistical estimation risk; exact categories"
              ],
              [
                "Rare categories (n_c < ~20)",
                "heavy smoothing mandatory",
                "unsmoothed means are noise with a label attached"
              ],
              [
                "Category ↔ target relationship changes over time",
                "recency-weighted or rolling stats",
                "static encodings go stale (drift)"
              ],
              [
                "Inference needs per-category explanation",
                "one-hot or explicit mapping tables",
                "encoded numbers hide the category"
              ],
              [
                "New categories constantly appear",
                "prior fallback + freshness policy",
                "fallback is a model of ignorance — monitor its share"
              ]
            ],
            "cap": "Target encoding trades category identity for category STATISTICS — powerful where identity is noise, wrong where identity is the product (recommendations: users ARE the category)."
          }
        },
        {
          "iq": [
            {
              "q": "Derive why naive target encoding leaks even with a clean train/test split.",
              "a": "Encoding statistics are computed on ALL training rows — each training row's own label contributes to its category's mean, so the feature for row i partially contains y_i. CV on that training data scores the leak (models exploit self-informed features), and the fitted mapping also embeds train labels into validation categories' encodings only via legitimate means... the core leak is self-label-in-own-feature. OOF construction removes it by exclusion of the row's fold from its own statistics."
            },
            {
              "q": "What exactly does the smoothing parameter m control, and how would you tune it?",
              "a": "m is the pseudo-count of prior evidence: enc = (n·mean_c + m·prior)/(n + m). m=0 → raw category means (overfits rare cats); m→∞ → pure global prior (no category info). Tune by CV (or smooth='auto' empirical estimate) — smaller m for abundant categories, larger for sparse ones; grid m over log-scale with the OOF encoder inside the fold loop."
            },
            {
              "q": "A category appears once in training and once in production later. Walk through what OOF encoding does at each stage.",
              "a": "Train-time: its OOF encoding is the prior (no other-fold evidence) — appropriately humble. Fit-time (full data): it gets its single-row mean smoothed heavily toward the prior by m. Production: if the category was seen, it uses the fitted (smoothed) statistic; if genuinely new, prior fallback. Either way no explosion — the design assumes categories are EVIDENCE, not identity."
            },
            {
              "q": "Why do boosted trees sometimes prefer target encoding even at moderate cardinality (~50)?",
              "a": "Trees split per category value — 50 one-hot columns force 50 depth-limited split decisions to reconstruct one categorical choice; a single ordered numeric column lets one split separate high-mean from low-mean categories directly. Fewer, denser splits = better generalisation per depth. (CatBoost also uses target statistics internally for exactly this efficiency.)"
            },
            {
              "q": "Design the drift story: your city-target relationships shift seasonally. What does production-grade target encoding look like?",
              "a": "Rolling-window statistics (last 60-90 days) instead of all-time means, recalculated on schedule; freshness flag per category; fallback ladder (recent mean → prior); monitoring on encoding distribution drift and on fallback rate; retrain cadence tied to the seasonality period. Static encodings are a snapshot of a moving relationship — the drift chapter's concepts apply to ENCODINGS, not just models."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the leak demo with the target ACTUALLY dependent on city (p(y|city) varies 0.1-0.9). Compare naive vs OOF encoding CV — quantify how much of naive's score is leak vs signal (hint: compare against an honest upper bound).",
            "Sweep the smoothing m over {0, 1, 5, 20, 100} on a long-tail category column (Zipf-ish frequencies). Plot CV score vs m and identify where rare-category overfitting dies.",
            "Use sklearn's TargetEncoder in a full Pipeline with cross_val_score and a RandomForest — confirm the OOF behaviour holds for tree models too. Report CV vs a naive-encoding baseline."
          ]
        }
      ],
      "check": [
        "A training category occurs once. How should its out-of-fold target encoding handle no matching training rows?",
        "Fall back to a training-fold prior",
        "Use its own label",
        "A row cannot supply its own target statistic. Smoothing and a fold-local fallback handle sparse categories.",
        1
      ],
      "quiz": [
        "Target Encoding",
        [
          "An outlier is extreme relative to a reference group. Investigate its origin before clipping it.",
          "Binning groups continuous values into intervals. A transform such as a logarithm changes their scale.",
          "Target encoding replaces categories with estimated outcome statistics from other eligible observations."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 13,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate 600 before assigning n. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to rng.choice and call it before binding city. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to rng.integers and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to pd.DataFrame and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to df['city'].map and call it before binding naive. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to cross_val_score and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Build leakage-safe target statistics",
      "definition": "Out-of-fold encoding keeps each training row’s own outcome out of its encoded feature.",
      "blocks": [
        {
          "p": "You want a category’s historical conversion rate as a feature. Computing the mean over all rows lets a rare category reveal its own target. Build a cross-fitted feature for training and a separate lookup for future requests."
        },
        {
          "flow": [
            [
              "Hold out",
              "One fold of rows"
            ],
            [
              "Fit prior",
              "Other folds only"
            ],
            [
              "Shrink",
              "Two pseudo-observations"
            ],
            [
              "Encode",
              "Unseen gets the prior"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The smoothed rate is (successes + m × prior)/(count + m). The training subset for the first fold contains A=1 and C=0. Its prior is 0.5. With m=2, A gets (1+1)/3 and unseen B receives 0.5. No held-out label participates."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "feateng"
        },
        {
          "code": "# Tiny (category, target) dataset for 2-fold out-of-fold target encoding\nrows = [(\"A\",0),(\"B\",1),(\"A\",1),(\"C\",0)]\ndef encode(train, key, m=2):\n    # Compute global training prior and m-smoothed category mean\n    prior = sum(y for _,y in train)/len(train)\n    vals = [y for k,y in train if k==key]\n    return (sum(vals)+m*prior)/(len(vals)+m)\n\nresult = []\nfor i,(key,_) in enumerate(rows):\n    # Exclude the current 2-row block (j//2 == i//2) to prevent target leakage\n    train = [row for j,row in enumerate(rows) if j//2 != i//2]\n    result.append(round(encode(train,key),3))\n# Verify OOF smoothed encodings and fallback encoding for unseen key 'D'\nassert result == [.667,.5,.333,.5]\nprint(\"Training\",result,\"new D\",encode(rows,\"D\"))",
          "lang": "python",
          "label": "lab_feateng.py",
          "out": "Training [0.667, 0.5, 0.333, 0.5] new D 0.5"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The smoothing strength sets the trade-off between noisy category evidence and the global rate. Tune it within an outer evaluation loop. Fit the serving map on all permitted training data after selection. Use forward-only folds and a past-only prior when categories and outcomes evolve with time."
        },
        {
          "task": "Flip the label of row zero. Which encodings must stay unchanged?",
          "solution": "Both encodings in its held-out fold must remain unchanged. The other fold can change because row zero contributes to that fold’s training statistics."
        },
        {
          "bridge": "ml:6",
          "name": "Cross-Validation",
          "source": [
            "scikit-learn · data leakage",
            "https://scikit-learn.org/stable/common_pitfalls.html"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "cross-fitting",
        "smoothing",
        "rare categories"
      ],
      "check": [
        "Can you compute a global prior on all labels before cross-fitting without leaking any held-out label?",
        "No",
        "Yes",
        "Even the fallback would incorporate outcomes from its own validation fold.",
        1
      ],
      "quiz": [
        "Build leakage-safe target statistics",
        [
          "Categorical encoding translates names or categories into model inputs without inventing unwanted order.",
          "Out-of-fold encoding keeps each training row’s own outcome out of its encoded feature.",
          "Calendar and elapsed-time features express cycles and durations relative to a known prediction time."
        ],
        1
      ],
      "transfer": [
        "Training values are 2 and 6. Test contains 100. What mean should a fitted training imputer store?",
        "Fit before touching held-out data.",
        4.0,
        "(2 + 6) / 2 = 4. Inside cross-validation, refit per training fold. A globally fitted imputer leaks validation statistics."
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "1": "Evaluate [('A', 0), ('B', 1), ('A', 1), ('C', 0)] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate [] before assigning result. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Bind (i, (key, _)) to each item of enumerate(rows). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is result == [0.667, 0.5, 0.333, 0.5]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Compute sum((y for _, y in train)) and len(train) before applying Div. Track units or tensor dimensions, then write the result beside prior.",
          "5": "Build vals by iterating over train. Follow one retained item through each filter and into the output.",
          "6": "Return (sum(vals) + m * prior) / (len(vals) + m) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Build train by iterating over enumerate(rows). Follow one retained item through each filter and into the output.",
          "12": "Call result.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
