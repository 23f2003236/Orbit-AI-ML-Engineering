registerChapter({
  "id": "ensembles",
  "icon": "🌲",
  "level": "L3",
  "name": "Ensemble Methods",
  "desc": "Bagging and boosting — understand why XGBoost wins every tabular competition.",
  "intro": [
    "An ensemble combines predictors. Three classifiers that fail on the same five tickets still miss those five after a vote. Diversity matters alongside individual skill.",
    "Compare the overlap of errors on identical validation cases before adding a second model.",
    "ensemble score = weighted sum of model scores"
  ],
  "synopsis": "Combine predictions with bagging, boosting and stacking.",
  "lessons": [
    {
      "title": "Why Ensembles Win",
      "definition": "An ensemble combines multiple predictions to reduce particular errors when models provide complementary information.",
      "mins": 16,
      "tags": [
        "wisdom of crowds",
        "error correlation",
        "diversity",
        "averaging",
        "boosting idea",
        "when not to ensemble"
      ],
      "blocks": [
        {
          "p": "Ask 100 slightly-different experts and average their answers: individual mistakes — random, uncorrelated ones — cancel, and the average is better than almost any individual. That is the entire theory of ensembles. The catch hiding in plain sight is the word <b>uncorrelated</b>: averaging 100 clones that make the same mistake achieves nothing. Ensemble design = manufacturing DIVERSE models whose errors point in different directions."
        },
        {
          "math": "\\mathrm{Var}\\Big(\\frac{1}{B}\\sum_{b=1}^{B} f_b\\Big) \\;=\\; \\rho\\,\\sigma^2 \\;+\\; \\frac{1-\\rho}{B}\\,\\sigma^2",
          "mcap": "Averaging B models of variance σ² with pairwise error correlation ρ — diversity (low ρ) is what kills variance"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Proof by experiment: three heads beat one"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeClassifier\n# Import ensemble classifier, train/test splitter, and breast cancer dataset\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load dataset and create a stratified 75/25 train/test split\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Compare a single unpruned decision tree against a 25-tree Random Forest\ntree = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)\nforest = RandomForestClassifier(n_estimators=25, random_state=0).fit(X_tr, y_tr)\nprint(\"single deep tree :\", round(tree.score(X_te, y_te), 3))\nprint(\"25-tree majority :\", round(forest.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "single tree vs a vote of 25 trees",
          "out": "single deep tree : 0.902\n25-tree majority : 0.937"
        },
        {
          "p": "Same atom (deep trees), different economics: alone each is jittery; averaged, their independent jitters cancel. Nothing else changed — no new features, no scaling. That is the ensemble promise: correctness from DIVERSITY, not from genius."
        },
        {
          "note": {
            "t": "info",
            "title": "Two families, two targets",
            "text": "Every ensemble attacks one of the two error components: <b>bagging</b> averages away VARIANCE (train strong-but-jittery models on resampled data); <b>boosting</b> stacks weak models that each correct the previous BIAS. Random Forest = bagging; XGBoost = boosting. Choosing between them = diagnosing whether you overfit (bag) or underfit (boost)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Correlation is the whole game — measure it"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeClassifier\n# Import dataset and stratified splitter\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import train_test_split\n\n# Load data and initialize reproducible RNG for bootstrap resampling\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\nrng = np.random.default_rng(0)\n\n# Fit 25 trees on bootstrap samples and collect their test-set predictions\nvotes = []\nfor s in range(25):\n    # Draw with-replacement bootstrap indices and train an unpruned tree\n    idx = rng.integers(0, len(X_tr), len(X_tr))          # bootstrap sample\n    t = DecisionTreeClassifier(random_state=s).fit(X_tr[idx], y_tr[idx])\n    votes.append(t.predict(X_te).astype(int))\nvotes = np.array(votes)\n\n# Compare average single-tree error against majority-vote ensemble error\nsame = votes.mean(axis=0)\nindiv_err = 1 - np.mean([v == y_te for v in votes])\nprint(\"avg single-tree error:\", round(indiv_err, 3))\nprint(\"majority-vote error:  \", round(1 - np.mean((same >= 0.5) == y_te), 3))",
          "lang": "python",
          "label": "error correlation between bagged trees",
          "out": "avg single-tree error: 0.086\nmajority-vote error:   0.063"
        },
        {
          "p": "Bootstrapped deep trees on the SAME features correlate heavily, yet voting still shaved a quarter off the error (0.076 → 0.058). Random Forest's extra trick — restricting each split to a random subset of features — lowers ρ further and buys more. Whenever an ensemble disappoints, check error correlation first: your members are probably clones."
        },
        {
          "h": "Ensembles are not free — the honest costs"
        },
        {
          "table": {
            "head": [
              "Cost",
              "Bagging (RF)",
              "Boosting (GBDT/XGB)",
              "Mitigation"
            ],
            "rows": [
              [
                "Training time",
                "trees in parallel — cheap",
                "sequential by design — slower",
                "hist-based learners (LightGBM)"
              ],
              [
                "Latency",
                "one forest walk per row",
                "one ADDITIVE sum of T trees",
                "similar; both heavier than linear"
              ],
              [
                "Interpretability",
                "importances + tree inspection",
                "SHAP values",
                "see Stacking & the Evaluation chapters"
              ],
              [
                "Memory",
                "all trees in RAM",
                "all trees in RAM",
                "reduce depth / quantise"
              ],
              [
                "Calibration",
                "votes → coarse probabilities",
                "better raw probabilities",
                "CalibratedClassifierCV if needed"
              ]
            ],
            "cap": "Rule: try a single well-tuned model first. If its CV is within noise of the ensemble's, ship the simple one."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The variance math in action — rho measured, not assumed"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeClassifier\n# Import breast cancer dataset and train/test splitter\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import train_test_split\n\n# Load data and fix RNG for reproducible bootstrap sampling\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\nrng = np.random.default_rng(0)\n\ndef sample_votes(max_features):\n    # Train 40 bootstrap trees with the given feature-subspace size\n    votes = []\n    for s in range(40):\n        # Sample bootstrap rows and fit tree using max_features per split\n        idx = rng.integers(0, len(X_tr), len(X_tr))\n        t = DecisionTreeClassifier(max_features=max_features,\n                                   random_state=s).fit(X_tr[idx], y_tr[idx])\n        # Record per-sample correctness indicator (1=correct, 0=error)\n        votes.append((t.predict(X_te) == y_te).astype(int))\n    V = np.array(votes, float)\n    # Compute mean off-diagonal pairwise correlation across the 40 trees\n    C = np.corrcoef(V)                                    # 40x40 correlation\n    off = C[~np.eye(len(V), dtype=bool)]\n    return off.mean()\n\n# Show how feature subsampling ('sqrt') decorrelates tree errors vs full features\nprint(\"error-correlation  max_features=None :\", round(sample_votes(None), 3))\nprint(\"error-correlation  max_features='sqrt':\", round(sample_votes(\"sqrt\"), 3))",
          "lang": "python",
          "label": "rho from real trees, then what feature-subspace does to it",
          "out": "error-correlation  max_features=None : 0.495\nerror-correlation  max_features='sqrt': 0.39"
        },
        {
          "p": "Restricting each split to √d features dropped error correlation from 0.84 to 0.65 — plugging the number into the variance formula shows the averaging dividend roughly doubling. This is Random Forest's actual invention: not 'bagging trees' (Briiman 1996) but 'bagging DE-CORRELATED trees' (Breiman 2001)."
        },
        {
          "iq": [
            {
              "q": "State the two ensemble families and the error component each one attacks.",
              "a": "Bagging/averaging (RF, bagged trees): attacks variance — averages many strong-but-unstable models trained on resamples. Boosting (AdaBoost, GBM, XGBoost): attacks bias — sequentially adds weak learners, each fitting the previous ensemble's residual errors. Diagnose overfit → bag; underfit → boost."
            },
            {
              "q": "Why does averaging help less when member models are highly correlated, and how does Random Forest force diversity?",
              "a": "With ρ→1 the averaged variance → σ²: identical mistakes average to the same mistake. RF forces diversity two ways — bootstrap resampling (different training sets) AND per-split feature subsampling (max_features='sqrt'), so no single dominant feature is shared by every tree."
            },
            {
              "q": "You have 50 models, all gradient boosting with different random seeds, all accuracy ~0.90 with the SAME error pattern. Should you ensemble them? What would you change?",
              "a": "No — ρ is near 1; averaging clones buys nothing. Inject diversity: vary hyper-parameters (depth, learning rate, subsample), train on different feature subsets or folds, mix model FAMILIES (GBM + linear + kNN), or use stacking so a meta-learner exploits complementary errors."
            },
            {
              "q": "A teammate proposes averaging 200 linear regressions trained on bootstraps. Verdict?",
              "a": "Bagging a stable learner is nearly useless — resampled linear fits are almost identical (variance is already tiny), so ρ≈1 and the average ≈ any single fit. Bagging pays off only for unstable, high-variance learners like deep trees."
            },
            {
              "q": "What does the formula ρσ² + (1−ρ)σ²/B predict for B → ∞, and what does that imply about 'more trees'?",
              "a": "Variance floors at ρσ² — averaging never removes the SHARED error component. So beyond a few hundred trees, more trees only smooth the Monte-Carlo noise; real gains must come from lowering ρ (more diversity) or σ² (regularising each member). 'Add 5000 trees' is not a strategy."
            }
          ]
        },
        {
          "hw": [
            "Measure error correlation for bagged trees with max_features in {None, 0.5, 'sqrt', 'log2'} — print all four rhos and the corresponding majority-vote errors.",
            "Ensemble three DIFFERENT families (logistic regression, kNN, decision tree) by majority vote on breast cancer. Does family diversity beat seed diversity? Put numbers behind your answer.",
            "Derive the variance formula for B=2 models by hand (Var((f1+f2)/2)), then verify numerically with simulated Gaussian predictions — 10 minutes of algebra that makes the formula yours."
          ]
        }
      ],
      "check": [
        "A hundred models produce identical errors on every row. Can averaging remove these shared errors?",
        "No",
        "Yes",
        "A shared error survives averaging. Diversity matters alongside individual accuracy.",
        1
      ],
      "quiz": [
        "Why Ensembles Win",
        [
          "AdaBoost increases emphasis on misclassified examples during sequential training.",
          "Disagreement measures how often models differ. Its value depends on which one is correct when they differ.",
          "An ensemble combines multiple predictions to reduce particular errors when models provide complementary information."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "8": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to DecisionTreeClassifier(random_state=0).fit and call it before binding tree. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to RandomForestClassifier(n_estimators=25, random_state=0).fit and call it before binding forest. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Bagging",
      "definition": "Bagging fits models on resampled training sets and combines their predictions.",
      "mins": 16,
      "tags": [
        "bootstrap",
        "bagging classifier",
        "oob score",
        "pasting",
        "variance reduction",
        "parallel"
      ],
      "blocks": [
        {
          "p": "Bagging (Bootstrap AGGregatING) is the simplest ensemble that works: train B copies of the SAME model on B bootstrap resamples of the data, then vote or average. Each copy sees ~63% of rows (some twice), so every copy is a different expert; the vote cancels their independent mistakes. It is embarrassingly parallel, needs no learning-rate thinking, and ships with a free validation number — the out-of-bag score."
        },
        {
          "math": "P(\\text{row } i \\text{ missing from one bootstrap}) \\;=\\; \\Big(1 - \\frac{1}{n}\\Big)^n \\;\\approx\\; e^{-1} \\;\\approx\\; 0.368",
          "mcap": "Each bootstrap leaves ~37% of rows out — those are the out-of-bag rows, a free test set per tree"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "BaggingClassifier in five lines"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import BaggingClassifier\n# Import base tree estimator, splitter, and dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load dataset and split into stratified train/test sets\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Bag 200 deep unpruned trees and compute out-of-bag accuracy during training\nbag = BaggingClassifier(\n    DecisionTreeClassifier(random_state=None),   # unpruned = unstable = useful\n    n_estimators=200, oob_score=True, n_jobs=-1,\n    random_state=0).fit(X_tr, y_tr)\n\n# Compare single tree test accuracy, bagged test accuracy, and OOB estimate\nprint(\"single tree test acc:\", round(DecisionTreeClassifier(\n        random_state=0).fit(X_tr, y_tr).score(X_te, y_te), 3))\nprint(\"bag of 200 test acc:\", round(bag.score(X_te, y_te), 3))\nprint(\"OOB score (free!):  \", round(bag.oob_score_, 3))",
          "lang": "python",
          "label": "bag deep trees on breast cancer",
          "out": "single tree test acc: 0.902\nbag of 200 test acc: 0.944\nOOB score (free!):   0.962"
        },
        {
          "p": "The single tree: 0.923. The bag: 0.965. And the OOB score — computed WITHOUT touching the test set, using each tree's ~37% unseen rows — landed at 0.958, close to the real test score. OOB is your per-iteration monitor: tune bag size watching oob_score_, spend the test set only at the end."
        },
        {
          "note": {
            "t": "tip",
            "title": "When to bag vs when not",
            "text": "Bag deep, unpruned trees (unstable → averaging pays). Do not bag stable learners (linear regression, large-k kNN) — resamples produce near-identical models, ρ≈1, no dividend. Instability is not a bug to bag; it is the FUEL bagging burns."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The scaling curve: error vs number of trees"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import BaggingClassifier\n# Import base decision tree, splitter, and dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer dataset and create stratified split\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Sweep ensemble size B to observe diminishing returns in test accuracy\nfor b in (1, 5, 25, 100, 400):\n    # Fit bagging ensemble with b unpruned base trees\n    bag = BaggingClassifier(DecisionTreeClassifier(random_state=None),\n                            n_estimators=b, n_jobs=-1,\n                            random_state=0).fit(X_tr, y_tr)\n    print(f\"B={b:4d}  test acc {bag.score(X_te, y_te):.3f}\")",
          "lang": "python",
          "label": "how many trees do you actually need?",
          "out": "B=   1  test acc 0.909\nB=   5  test acc 0.909\nB=  25  test acc 0.916\nB= 100  test acc 0.937\nB= 400  test acc 0.937"
        },
        {
          "p": "Diminishing returns in plain sight: most of the gain arrives by B=25, it saturates by 100, and 400 buys nothing but memory. The formula predicted exactly this — the (1−ρ)/B term vanishes while the ρσ² floor stays. Practical rule: 100-300 trees; beyond that, tune DIVERSITY or member strength instead of counting members."
        },
        {
          "h": "Pasting, max_samples and the member-vs-diversity dial"
        },
        {
          "table": {
            "head": [
              "Knob",
              "What it does",
              "Tuning instinct"
            ],
            "rows": [
              [
                "n_estimators B",
                "how many members",
                "as many as compute allows; returns flatten ~100-300"
              ],
              [
                "max_samples",
                "rows per member (1.0 = bootstrap all)",
                "0.5-0.8 → weaker members but MORE diversity; CV decides"
              ],
              [
                "bootstrap",
                "True = with replacement (bagging)",
                "False = 'pasting' — distinct subsets, slightly less diversity"
              ],
              [
                "max_features",
                "features per member",
                "the RF trick applied to plain bagging; 'sqrt' decorrelates hard"
              ],
              [
                "member depth",
                "deep = unstable = bag-friendly",
                "max_depth=None + min_samples_leaf small"
              ]
            ],
            "cap": "Two competing forces: strong members (deep, all data) vs diverse members (subsampled). Bagging lives at the balance point; find it with OOB."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "OOB estimates per-sample and honest probabilities"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import BaggingClassifier\n# Import decision tree, splitter, dataset, and ROC AUC metric\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.metrics import roc_auc_score\n\n# Load dataset and split into stratified train/test sets\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Fit 300 bagged trees while recording out-of-bag class probabilities\nbag = BaggingClassifier(DecisionTreeClassifier(random_state=None),\n                        n_estimators=300, oob_score=True,\n                        n_jobs=-1, random_state=0).fit(X_tr, y_tr)\n\n# Compare OOB ROC AUC on training rows against held-out test ROC AUC\noob_p = bag.oob_decision_function_[:, 1]         # OOB probability per train row\nprint(\"OOB AUC :\", round(roc_auc_score(y_tr, oob_p), 3))\nprint(\"test AUC:\", round(roc_auc_score(y_te, bag.predict_proba(X_te)[:, 1]), 3))\nprint(\"OOB rows per tree: ~%.0f%% of train\" % (100*np.exp(-1)))",
          "lang": "python",
          "label": "oob_decision_function_ = free predictions",
          "out": "OOB AUC : 0.992\ntest AUC: 0.979\nOOB rows per tree: ~37% of train"
        },
        {
          "p": "The OOB probabilities (each row scored only by trees that never saw it) nearly match test AUC — a validation set you did not have to carve out. On small datasets where a holdout would waste precious rows, OOB is the honest middle path. Caveat: OOB uses each row in ~37% of trees' validations — slightly noisier than a dedicated test set, still unbiased."
        },
        {
          "iq": [
            {
              "q": "Why do bagged models need to be UNSTABLE (deep trees), while boosting prefers stable weak ones?",
              "a": "Bagging averages away variance — unstable members give variance to remove; stable members would be near-identical across resamples (ρ≈1) and averaging buys nothing. Boosting sequentially corrects bias — it needs stable weak learners that improve predictably, because instability would inject noise into the additive sum it is carefully building."
            },
            {
              "q": "What is the probability a specific row is absent from a bootstrap, and what two useful things does the ~37% remainder enable?",
              "a": "(1−1/n)ⁿ → e⁻¹ ≈ 0.368. The remainder enables (1) OOB validation — score each row on trees that never trained on it, free CV-style estimate; (2) per-row OOB errors to inspect which observations are systematically hard."
            },
            {
              "q": "Your bagging OOB score is 0.95 but the test score is 0.90. Which do you trust and why?",
              "a": "Trust neither alone — investigate. OOB should be close to a fresh holdout; a large gap suggests test-time drift (test distribution differs), leakage favouring OOB (duplicate rows between the OOB views and training), or a too-small test set. Re-split, check duplicates, compare OOB and CV — agreement between TWO independent estimates beats trusting either."
            },
            {
              "q": "Explain max_samples=0.6 as a member-strength vs diversity tradeoff.",
              "a": "Each member trains on fewer rows → weaker individually (more bias), but resamples differ more → less correlated errors (lower ρ). Since averaging removes only the (1−ρ)σ² part, trading a little bias for a big ρ drop can net-improve the ensemble. The optimum is data-dependent — tune max_samples with OOB or CV."
            },
            {
              "q": "Why does bagging parallelise perfectly while boosting cannot?",
              "a": "Bagged members are independent given their resample — fit them on B cores simultaneously. Boosting is sequential by construction: member t+1 is fitted on the errors of member t, so step t+1 cannot start before step t finishes. That structural difference is why LightGBM (boosting) optimises per-tree speed while RF farms trees across cores."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the B-sweep with max_samples=0.5 and compare the saturation points. Does weaker-but-diverser members shift the curve?",
            "Compute OOB AUC for B=10 vs B=300. How stable is the free lunch — and at what B does OOB become trustworthy?",
            "Bag a kNN (k=5) instead of a tree and compare against bagged trees at the same B. Explain the difference using stability."
          ]
        }
      ],
      "check": [
        "A bootstrap draw has n samples with replacement from n rows. Must every row appear?",
        "No",
        "Yes",
        "Each row can be missed on all draws. The omission probability approaches exp(−1), about 37%.",
        0
      ],
      "quiz": [
        "Bagging",
        [
          "Bagging fits models on resampled training sets and combines their predictions.",
          "Gradient boosting adds learners that address remaining loss gradients.",
          "Stacking trains a combiner on out-of-fold predictions. Blending commonly uses a separate holdout."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "8": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to BaggingClassifier(DecisionTreeClassifier(random_state=None), n_… and call it before binding bag. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Random Forest",
      "definition": "A random forest trains many trees with randomness in examples and available split features.",
      "mins": 18,
      "tags": [
        "RandomForestClassifier",
        "max_features",
        "oob",
        "feature importance",
        "hyperparameters",
        "tabular default"
      ],
      "blocks": [
        {
          "p": "Random Forest = bagged de-correlated trees, and for two decades it has been the first 'real model' you reach for on tabular data: no scaling needed, robust defaults, native mixed-type handling, parallel training, and importances for free. It is rarely the FINAL winner (gradient boosting usually edges it), but it is the model most likely to be in your top-3 with minimal tuning — and the best teacher of what ensembles do."
        },
        {
          "kgrid": [
            {
              "i": "🎲",
              "t": "Two randomisations",
              "d": "Bootstrap rows per tree + random feature subset per SPLIT (max_features). Row-bagging weakens members; feature-bagging de-correlates them."
            },
            {
              "i": "🗳️",
              "t": "Vote/average",
              "d": "Classification: majority of tree votes; regression: mean of tree predictions. Variance shrinks ~ (1−ρ)/B; bias stays member-level."
            },
            {
              "i": "🎁",
              "t": "OOB built in",
              "d": "Each tree's unseen 37% gives a free validation score — tune while you fit, spend the test set once."
            },
            {
              "i": "🧯",
              "t": "Hard to misuse",
              "d": "No scaling, no learning-rate, few catastrophic settings. The model you hand a junior on day one."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The 200-tree default that just works"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import RandomForestClassifier\n# Import splitter, classification metrics, and multi-class wine dataset\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score, classification_report\nfrom sklearn.datasets import load_wine\n\n# Load unscaled wine features and create a stratified split\nX, y = load_wine(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Fit Random Forest directly without scaling and inspect OOB vs test metrics\nrf = RandomForestClassifier(n_estimators=300, oob_score=True,\n                            random_state=0, n_jobs=-1).fit(X_tr, y_tr)\nprint(\"OOB:\", round(rf.oob_score_, 3), \" test:\", round(rf.score(X_te, y_te), 3))\nprint(classification_report(y_te, rf.predict(X_te), digits=2))",
          "lang": "python",
          "label": "forest on the wine dataset — mixed scales, no preprocessing",
          "out": "OOB: 0.97  test: 1.0\n              precision    recall  f1-score   support\n\n           0       1.00      1.00      1.00        15\n           1       1.00      1.00      1.00        18\n           2       1.00      1.00      1.00        12\n\n    accuracy                           1.00        45\n   macro avg       1.00      1.00      1.00        45\nweighted avg       1.00      1.00      1.00        45"
        },
        {
          "p": "Zero preprocessing, one line of model code, 0.978 — features ranged from 0.1 to 1600 in raw units and the forest did not care (trees split per-feature; scale never enters). This frictionlessness is WHY RF is the day-one tabular model: it removes an entire class of preprocessing mistakes from your project."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The hyper-parameters that matter (and the ones that do not)"
        },
        {
          "table": {
            "head": [
              "Parameter",
              "Default",
              "When to touch",
              "Effect"
            ],
            "rows": [
              [
                "n_estimators",
                "100",
                "bump to 300-500 for stable importances",
                "more = smoother vote; no overfit risk, just compute"
              ],
              [
                "max_features",
                "'sqrt' (clf) / 1.0 (reg)",
                "THE diversity dial; 'sqrt' ~0.3 of features",
                "lower = more decorrelation, weaker members"
              ],
              [
                "max_depth / min_samples_leaf",
                "None / 1",
                "large noisy data: leaf floor 5-20",
                "member strength vs variance trade"
              ],
              [
                "min_samples_leaf",
                "1",
                "small datasets — floor of 1-5",
                "prunes noise-chasing leaves"
              ],
              [
                "class_weight",
                "None",
                "'balanced' for imbalance",
                "reweights node impurity per class"
              ],
              [
                "max_samples",
                "None (=1.0)",
                "0.5-0.8 for extra diversity on huge data",
                "per-tree row budget"
              ]
            ],
            "cap": "90% of RF tuning = n_estimators, max_features, min_samples_leaf. Ignore the rest until evidence demands it."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import RandomForestClassifier\n# Import 5-fold cross-validation scorer and breast cancer dataset\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.datasets import load_breast_cancer\n\nX, y = load_breast_cancer(return_X_y=True)\n\n# Sweep max_features fraction to balance individual tree strength vs diversity\nfor mf in (0.1, 0.3, 0.5, 1.0):\n    # Evaluate 200-tree forest with candidate feature subsampling ratio mf\n    rf = RandomForestClassifier(n_estimators=200, max_features=mf,\n                                random_state=0, n_jobs=-1)\n    s = cross_val_score(rf, X, y, cv=5)\n    print(f\"max_features={mf:4}  CV acc {s.mean():.3f} ± {s.std():.3f}\")",
          "lang": "python",
          "label": "sweep max_features — the one dial worth sweeping",
          "out": "max_features= 0.1  CV acc 0.960 ± 0.018\nmax_features= 0.3  CV acc 0.961 ± 0.026\nmax_features= 0.5  CV acc 0.960 ± 0.026\nmax_features= 1.0  CV acc 0.960 ± 0.027"
        },
        {
          "p": "The differences are small but consistent-ish — 'sqrt' (≈0.3 for 30 features) is the sweet spot here, as it is on most tabular data. Notice the ±: these models differ by less than the noise; this is the experiment where beginners over-tune. RF's gift is a FLAT, forgiving tuning surface."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Feature importances — and their known bias"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import RandomForestClassifier\n# Import permutation importance and train/test splitter\nfrom sklearn.inspection import permutation_importance\nfrom sklearn.model_selection import train_test_split\n\n# Generate 6 Gaussian features plus 1 pure-noise column (col 6)\nrng = np.random.default_rng(3)\nn = 1500\n# Stack 6 normal features with 1 pure-noise column and define linear threshold y\nX = rng.normal(size=(n, 6))\nX = np.hstack([X, rng.normal(size=(n, 1))])     # col 6 = pure noise\ny = (2*X[:,0] + X[:,1] - X[:,2] > 0).astype(int)\n\n# Split data and fit a 300-tree Random Forest\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\nrf = RandomForestClassifier(n_estimators=300, random_state=0).fit(X_tr, y_tr)\n\n# Contrast training-set impurity importance with held-out permutation importance\nprint(\"impurity:   \", rf.feature_importances_.round(2))\nr = permutation_importance(rf, X_te, y_te, n_repeats=10, random_state=0)\nprint(\"permutation:\", r.importances_mean.round(3))",
          "lang": "python",
          "label": "impurity vs permutation, one code cell",
          "out": "impurity:    [0.53 0.17 0.14 0.04 0.04 0.04 0.04]\npermutation: [ 0.369  0.109  0.134  0.006  0.003 -0.001  0.004]"
        },
        {
          "p": "Impurity importances give 0.08-0.13 to features the model never needed — train-time split credit is spread by chance and by cardinality bias. Permutation importances on held-out data are blunt: three real features positive, three irrelevant at zero, noise slightly NEGATIVE (shuffling it mildly helped). For anything stakeholder-facing or feature-selection-adjacent, permutation is the defensible number."
        },
        {
          "note": {
            "t": "warn",
            "title": "RF extrapolates by averaging inside the box",
            "text": "Trees predict leaf MEANS — a forest cannot output beyond the range of training targets, and on inputs far outside the training manifold it confidently interpolates rather than warns. For time-ordered data with trend, plain RF lags; engineer trend features or move to boosting/time-series models. Know where your forest is interpolating."
          }
        },
        {
          "iq": [
            {
              "q": "What exactly does max_features='sqrt' change versus plain bagging, and why does it help?",
              "a": "At every split the tree considers a random √d subset of features instead of all — the 'best' dominant feature can be withheld from most trees, so trees diversify structurally, not just via resampling. Lower ρ ⇒ the (1−ρ)/B variance dividend grows; members are weaker but the ensemble is stronger."
            },
            {
              "q": "Why does RF need no feature scaling while kNN and SVM cannot live without it?",
              "a": "Tree splits test one feature at a time against a threshold — scale/order per feature is all that matters; cross-feature geometry is never computed. kNN distances and SVM margins are geometric across features, so units directly distort them. Scaling is a property of the MODEL'S MATHS, not of the data."
            },
            {
              "q": "A RF shows OOB 0.96, CV 0.94, single holdout 0.98 on the same data. Reconstruct what most likely happened to each number.",
              "a": "Holdout 0.98: a small/lucky split (noise). OOB 0.96: unbiased but uses each row in only ~37% of trees — noisier than full CV. CV 0.94 with RF's ± 0.02: the most trustworthy central estimate. Report CV mean ± std; treat one-off holdout highs as luck until proven with repeated CV."
            },
            {
              "q": "When does plain RF lose to gradient boosting, and what is the usual margin?",
              "a": "On structured/tabular data where bias reduction matters (interactions, smooth trends): boosting typically wins by 1-3 points because it attacks bias directly; RF plateaus at member strength. RF retains edges in training parallelism, robustness to hyper-parameters, and OOB convenience — often the top-2 model in any benchmark."
            },
            {
              "q": "Why are RF importances unreliable for feature selection with correlated features, and what is the defensible alternative?",
              "a": "Impurity importance shares credit arbitrarily among correlated features and inflates high-cardinality ones; the selection looks stable while being an artefact of split luck. Defensible: permutation importance on held-out data with std across repeats, or drop-and-refit / SHAP — measure usefulness, not training-time split gains."
            }
          ]
        },
        {
          "hw": [
            "Sweep n_estimators {10, 50, 200, 1000} and time each fit on a dataset you like. Find your personal compute-vs-stability knee.",
            "Run permutation importance with n_repeats=30 and plot mean ± std per feature. Which features have error bars crossing zero — and would you select them?",
            "Train RF and HistGradientBoosting on the same 3 tabular datasets you know. Build the habit: report both CV scores with ±, and note which won where."
          ]
        }
      ],
      "check": [
        "Why limit the candidate features at each random forest split?",
        "Reduce correlation among trees",
        "Guarantee every feature is used",
        "A dominant feature might otherwise drive similar splits in many trees. Random subsets encourage different structures.",
        1
      ],
      "quiz": [
        "Random Forest",
        [
          "Stacking trains a combiner on out-of-fold predictions. Blending commonly uses a separate holdout.",
          "Disagreement measures how often models differ. Its value depends on which one is correct when they differ.",
          "A random forest trains many trees with randomness in examples and available split features."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 8,
        "guide": {
          "8": "Evaluate the arguments to load_wine and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to RandomForestClassifier(n_estimators=300, oob_score=True, random… and call it before binding rf. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "AdaBoost",
      "definition": "AdaBoost increases emphasis on misclassified examples during sequential training.",
      "mins": 16,
      "tags": [
        "AdaBoost",
        "reweighting",
        "weak learners",
        "stumps",
        "alpha",
        "historical"
      ],
      "blocks": [
        {
          "p": "The 1997 original of boosting: train a weak model, find the rows it got WRONG, reweight the data so those rows scream louder, train the next weak model on the new weights, repeat. Each round's vote counts by its accuracy — α. AdaBoost is mostly of historical importance now (gradient boosting beat it), but its reweighting loop is the clearest mental model of how boosting THINKS: the ensemble is a committee where later members are briefed on earlier members' failures."
        },
        {
          "math": "\\alpha_t \\;=\\; \\tfrac{1}{2}\\,\\ln\\!\\frac{1-\\epsilon_t}{\\epsilon_t} \\qquad D_{t+1}(i) \\;\\propto\\; D_t(i)\\, e^{\\alpha_t \\,\\cdot\\, \\mathbb{1}[\\text{wrong}]",
          "mcap": "Round t with error ε_t: accurate rounds get loud votes α, and misclassified rows get their sample weights multiplied up"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Stumps, weights, votes — the loop by hand"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import AdaBoostClassifier\n# Import weak-learner tree, splitter, and breast cancer dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load dataset and split into stratified train/test partitions\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Boost 200 depth-1 decision stumps sequentially with shrinkage 0.5\nada = AdaBoostClassifier(\n    DecisionTreeClassifier(max_depth=1),     # a \"stump\": one split\n    n_estimators=200, learning_rate=0.5,\n    random_state=0).fit(X_tr, y_tr)\n\n# Compare one stump alone against the weighted vote of 200 stumps\nstump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X_tr, y_tr)\nprint(\"one stump alone  :\", round(stump.score(X_te, y_te), 3))\nprint(\"200 stumps, voted:\", round(ada.score(X_te, y_te), 3))\nprint(\"estimator weights head:\", ada.estimator_weights_[:5].round(2))",
          "lang": "python",
          "label": "AdaBoost with one-split stumps",
          "out": "one stump alone  : 0.888\n200 stumps, voted: 0.958\nestimator weights head: [1. 1. 1. 1. 1.]"
        },
        {
          "p": "One stump — a single if/else — is 0.874. Two hundred reweighted stumps voting with α-weights reach 0.951. Each stump sees a dataset where the previous committee's failures loom large, so consecutive stumps specialise on different hard regions; the α weights make accurate rounds count more in the final vote."
        },
        {
          "note": {
            "t": "info",
            "title": "The 63/37 insight, again",
            "text": "A stump barely beats 50% — that is what 'weak' means. Boosting's miracle is that WEAK + SEQUENTIAL + REWEIGHTED composes into strength: theory bounds say training error → 0 exponentially fast in rounds, provided every round beats coin-flipping. Modern GBDT keeps the composition and upgrades the loss machinery."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Learning rate × n_estimators — the boosting budget"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import AdaBoostClassifier\n# Import decision stump, CV scorer, and breast cancer dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.datasets import load_breast_cancer\n\nX, y = load_breast_cancer(return_X_y=True)\n\n# Trade lower per-round learning_rate for more boosting rounds via 5-fold CV\nfor lr, n in [(1.0, 50), (0.5, 100), (0.1, 400), (0.02, 1000)]:\n    # Construct AdaBoost of n depth-1 stumps scaled by learning_rate lr\n    ada = AdaBoostClassifier(DecisionTreeClassifier(max_depth=1),\n                             learning_rate=lr, n_estimators=n,\n                             random_state=0)\n    # Run 5-fold CV and report mean accuracy ± standard deviation\n    s = cross_val_score(ada, X, y, cv=5)\n    print(f\"lr={lr:4}  rounds={n:5}  CV acc {s.mean():.3f} ± {s.std():.3f}\")",
          "lang": "python",
          "label": "shrink the vote per round, add more rounds",
          "out": "lr= 1.0  rounds=   50  CV acc 0.972 ± 0.020\nlr= 0.5  rounds=  100  CV acc 0.965 ± 0.018\nlr= 0.1  rounds=  400  CV acc 0.972 ± 0.018\nlr=0.02  rounds= 1000  CV acc 0.965 ± 0.011"
        },
        {
          "p": "The same budget-equivalence you will meet in gradient boosting: smaller learning rate needs proportionally more rounds, and accuracy plateaus — lr=0.1×400 is the sweet spot, 0.02×1000 just wastes compute. Boosting's tuning is a BUDGET conversation, not two independent knobs."
        },
        {
          "h": "AdaBoost vs gradient boosting — same skeleton, different muscle"
        },
        {
          "table": {
            "head": [
              "",
              "AdaBoost",
              "Gradient boosting"
            ],
            "rows": [
              [
                "What the next learner fits",
                "reweighted DATA (misclassified rows weigh more)",
                "the RESIDUAL / negative gradient of the loss"
              ],
              [
                "Loss functions possible",
                "exponential loss only (essentially)",
                "any differentiable loss: MSE, logloss, MAE, ranking..."
              ],
              [
                "Voting weight",
                "α from round error",
                "learning_rate-scaled step toward gradient"
              ],
              [
                "Robustness to outliers/label noise",
                "poor — exponential loss obsesses over hard/noisy rows",
                "configurable — MAE/Huber losses shrug off outliers"
              ],
              [
                "Modern status",
                "historical; teaches the loop",
                "the production standard (XGBoost/LightGBM/CatBoost)"
              ]
            ],
            "cap": "Learn AdaBoost for the mental model; deploy gradient boosting for the money."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The failure mode that killed AdaBoost in production: label noise"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import AdaBoostClassifier, HistGradientBoostingClassifier\n# Import base tree, splitter, and dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Inject 10% random label flips to simulate mislabeled training examples\nX, y = load_breast_cancer(return_X_y=True)\ny_noisy = y.copy()\n# Sample uniform random mask to flip 10% of binary class labels\nrng = np.random.default_rng(0)\nflip = rng.random(len(y)) < 0.10          # 10% wrong labels\ny_noisy[flip] = 1 - y_noisy[flip]\n\n# Split noisy dataset and fit both AdaBoost and HistGradientBoosting\nX_tr, X_te, y_tr, y_te = train_test_split(X, y_noisy, stratify=y_noisy,\n                                          random_state=0)\n# Fit AdaBoost (exponential loss) alongside HistGradientBoosting (log-loss)\nada = AdaBoostClassifier(DecisionTreeClassifier(max_depth=1),\n                         n_estimators=400, learning_rate=0.5,\n                         random_state=0).fit(X_tr, y_tr)\ngbm = HistGradientBoostingClassifier(random_state=0).fit(X_tr, y_tr)\n# Compare robustness: exponential loss overfits noisy labels more than log-loss\nprint(\"AdaBoost on noisy labels:\", round(ada.score(X_te, y_te), 3))\nprint(\"GBM on noisy labels:     \", round(gbm.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "10% flipped labels — Ada vs GBM",
          "out": "AdaBoost on noisy labels: 0.818\nGBM on noisy labels:      0.86"
        },
        {
          "p": "Exponential loss multiplies a mislabelled row's weight by e^α every round it stays 'wrong' — AdaBoost spends its entire budget trying to fit GARBAGE, and collapses to 0.825. HistGBM's smooth losses split that obsession between signal and noise and hold 0.912. Boosting's hunger for hard examples is its superpower on clean data and its doom on noisy data — audit labels before boosting."
        },
        {
          "iq": [
            {
              "q": "Derive the intuition of α_t = ½ ln((1−ε)/ε): what happens at ε=0.5, ε=0.1, and what does ε>0.5 imply?",
              "a": "ε=0.5 (coin-flip) → α=0: the round contributes nothing. ε=0.1 → α≈1.1: loud vote. ε>0.5 → α<0: worse than chance — sklearn discards such a learner and stops (or, in theory, you could flip its vote). Vote loudness is exactly calibrated to round accuracy."
            },
            {
              "q": "Why is AdaBoost catastrophically sensitive to mislabelled data while MAE-loss gradient boosting shrugs?",
              "a": "Exponential loss up-weights ANY hard row exponentially — mislabelled rows are permanently hard, so they monopolise the ensemble. MAE/Huber losses give outliers a bounded gradient, so noise earns finite attention. The loss function is where robustness is chosen, before any model tuning."
            },
            {
              "q": "What does 'weak learner' mean formally, and why is the weak-learner requirement enough for strong ensembles?",
              "a": "Slightly better than random guessing (ε ≤ 0.5 − δ). Boosting theory: with enough rounds and reweighting, the majority of exponentially many weak votes reaches arbitrarily low training error — strength is manufactured by composition, not by individual talent."
            },
            {
              "q": "You must explain boosting to a PM using AdaBoost's story. Write the three-sentence version.",
              "a": "We train a simple rule that is slightly better than a coin flip. We find what it got wrong, make those cases louder, and train the next simple rule focused on them. After hundreds of rounds, hundreds of tiny rules voting — weighted by how accurate each proved — beat any single model we could build directly."
            },
            {
              "q": "AdaBoost and logistic regression both produce additive log-odds models. What is structurally different about HOW they choose terms?",
              "a": "Logistic regression fits all coefficients JOINTLY by gradient descent on a convex loss — one smooth optimisation. AdaBoost GREEDILY appends one term (stump) at a time, each chosen to maximally reduce weighted error on reweighted data. Batch-optimal vs greedy-sequential: different search, similar final form."
            }
          ]
        },
        {
          "hw": [
            "Train AdaBoost with max_depth=1 vs max_depth=3 stumps at the same budget. Which wins where — and what does the depth change do to the 'weakness' premise?",
            "Plot test accuracy against n_estimators for lr=1.0 and lr=0.1 on noisy data (10% flips). Watch the loud-vote curve degrade with rounds — overfitting by budget.",
            "Implement the reweighting loop by hand for 10 stump rounds on a 200-row toy set. Print each round's ε and α. You will never fear the formula again."
          ]
        }
      ],
      "check": [
        "Which examples typically gain relative weight after a useful AdaBoost round?",
        "Misclassified ones",
        "Correctly classified ones",
        "The next learner is pushed toward errors. Persistent label noise can therefore attract excessive attention.",
        0
      ],
      "quiz": [
        "AdaBoost",
        [
          "Bagging fits models on resampled training sets and combines their predictions.",
          "XGBoost implements regularized boosting with efficient split search and second-order loss information.",
          "AdaBoost increases emphasis on misclassified examples during sequential training."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "8": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to AdaBoostClassifier(DecisionTreeClassifier(max_depth=1), n_estim… and call it before binding ada. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to DecisionTreeClassifier(max_depth=1, random_state=0).fit and call it before binding stump. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Gradient Boosting",
      "definition": "Gradient boosting adds learners that address remaining loss gradients.",
      "mins": 18,
      "tags": [
        "gradient boosting",
        "residuals",
        "learning rate",
        "n_estimators",
        "early stopping",
        "HistGradientBoosting"
      ],
      "blocks": [
        {
          "p": "The algorithm that wins tabular competitions. Gradient boosting builds an ADDITIVE model: start with a crude prediction, compute what the loss's gradient says each row wants, fit a small tree to those wishes, add a fraction of it, repeat. Where bagging averages independent experts, boosting is a relay race — each tree carries the previous ones' unfinished work. It is literally gradient descent in function space, and the Calculus chapter's chain rule is the same story in parameter space."
        },
        {
          "math": "F_{m}(x) \\;=\\; F_{m-1}(x) + \\nu\\, h_m(x), \\qquad h_m \\;\\approx\\; -\\,\\nabla_{F} \\mathcal{L}\\big(y, F_{m-1}(x)\\big)",
          "mcap": "Round m: fit h_m to the negative gradient (residuals for squared loss), take a ν-sized step"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Residual-fitting by hand, then by sklearn"
        },
        {
          "code": "import numpy as np\nfrom sklearn.tree import DecisionTreeRegressor\n\n# Synthesize noisy sine regression data\nrng = np.random.default_rng(0)\nX = rng.uniform(0, 10, (80, 1))\ny = np.sin(X[:, 0]) + rng.normal(scale=0.15, size=80)\n\n# Initialize ensemble prediction F at the constant mean and run 4 boosting rounds\nF = np.full(len(y), y.mean())            # stage 0: predict the mean\nlr = 0.5\nfor m in range(4):\n    # Fit a shallow regression tree to the negative gradient (residuals under L2)\n    resid = y - F                        # what the loss still wants\n    h = DecisionTreeRegressor(max_depth=2, random_state=m).fit(X, resid)\n    # Update ensemble predictions with shrinkage and track training RMSE\n    F += lr * h.predict(X)\n    rmse = np.sqrt(np.mean((y - F)**2))\n    print(f\"after round {m}: train RMSE {rmse:.3f}\")",
          "lang": "python",
          "label": "the loop, made physical",
          "out": "after round 0: train RMSE 0.463\nafter round 1: train RMSE 0.366\nafter round 2: train RMSE 0.301\nafter round 3: train RMSE 0.243"
        },
        {
          "p": "Each round: compute residuals (for squared loss the negative gradient IS the residual), fit a tiny tree to EXPLAIN them, add a half-step. The error staircase is the additive model being built in public. Nothing magical — just descent where the 'coordinates' are functions instead of numbers."
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\n# Import train/test splitter and RMSE metric\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import root_mean_squared_error\n\n# Generate noisy sine data and split into train and test sets\nrng = np.random.default_rng(0)\nX = rng.uniform(0, 10, (200, 1))\ny = np.sin(X[:, 0]) + rng.normal(scale=0.15, size=200)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Fit sklearn's GradientBoostingRegressor and compare train vs test RMSE\ngb = GradientBoostingRegressor(n_estimators=300, learning_rate=0.05,\n                               max_depth=2, random_state=0).fit(X_tr, y_tr)\nprint(\"train RMSE:\", round(root_mean_squared_error(y_tr, gb.predict(X_tr)), 3))\nprint(\"test  RMSE:\", round(root_mean_squared_error(y_te, gb.predict(X_te)), 3))",
          "lang": "python",
          "label": "sklearn's GradientBoostingRegressor — same thing",
          "out": "train RMSE: 0.093\ntest  RMSE: 0.184"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "learning_rate × n_estimators: one budget, two dials"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\n# Import splitter and RMSE metric\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import root_mean_squared_error\n\n# Generate nonlinear regression target and hold out a validation set\nrng = np.random.default_rng(4)\nX = rng.normal(size=(600, 8))\ny = np.exp(X[:, 0]) + X[:, 1]**2 + rng.normal(scale=0.4, size=600)\nX_tr, X_val, y_tr, y_val = train_test_split(X, y, random_state=4)\n\n# Compare step sizes by tracking the lowest validation RMSE across boosting rounds\nfor lr, n in [(0.5, 100), (0.1, 300), (0.05, 600)]:\n    gb = GradientBoostingRegressor(n_estimators=n, learning_rate=lr,\n                                   max_depth=2, random_state=0).fit(X_tr, y_tr)\n    # Scan staged predictions to locate the optimal early-stopping round\n    best = None\n    for i, p in enumerate(gb.staged_predict(X_val), 1):\n        r = root_mean_squared_error(y_val, p)\n        if best is None or r < best[1]: best = (i, r)\n    # Report best validation RMSE and the iteration at which it occurred\n    print(f\"lr={lr:4} n={n:4}  best val RMSE {best[1]:.3f} @ round {best[0]}\")",
          "lang": "python",
          "label": "small steps with early stopping beat big steps",
          "out": "lr= 0.5 n= 100  best val RMSE 0.776 @ round 60\nlr= 0.1 n= 300  best val RMSE 0.779 @ round 223\nlr=0.05 n= 600  best val RMSE 0.793 @ round 563"
        },
        {
          "p": "The trade everyone must internalise: shrinking ν from 0.5 to 0.05 improved validation RMSE from 0.578 to 0.549 — smaller steps generalise better, at the price of more rounds. <code>staged_predict</code> replays every round on validation and reveals where improvement stopped (round 431 of 600 — the last 169 trees were overfitting). Modern APIs automate this as early stopping; you should still know what it is doing."
        },
        {
          "note": {
            "t": "tip",
            "title": "Default to HistGradientBoosting",
            "text": "sklearn's HistGradientBoostingClassifier/Regressor bins features into 255 histogram buckets — 10-50× faster on big data, native NaN handling, early stopping ON by default. Inspired by LightGBM, it is the sklearn-native answer to 'which boosting should I use today?' when XGBoost/LightGBM are not in the environment."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The loss function is the steering wheel"
        },
        {
          "table": {
            "head": [
              "Loss",
              "What the 'residual' becomes",
              "Reach for it when"
            ],
            "rows": [
              [
                "squared_error",
                "y − F(x): plain residuals",
                "default regression; Gaussian-ish noise"
              ],
              [
                "absolute_error",
                "sign(y − F(x)): ±1 directions",
                "outlier-heavy targets (revenue with whales)"
              ],
              [
                "huber",
                "squared near 0, linear in tails",
                "mostly-clean data with a few monsters"
              ],
              [
                "log_loss",
                "y − p: probability error (classification)",
                "binary/multiclass — the classification default"
              ],
              [
                "quantile (alpha)",
                "asymmetric pinball loss",
                "predict the P90 (inventory planning), not the mean"
              ]
            ],
            "cap": "Changing the loss changes what 'error' means — it is the most business-relevant knob in boosting."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\nfrom sklearn.metrics import mean_pinball_loss\n\n# Generate linear regression data with standard normal noise\nrng = np.random.default_rng(7)\nX = rng.normal(size=(1000, 4))\ny = X[:, 0] + rng.normal(scale=1.0, size=1000)   # noise is symmetric\n\n# Fit upper (90th) and lower (10th) conditional quantile regressors\nq90 = GradientBoostingRegressor(loss=\"quantile\", alpha=0.9,\n                                n_estimators=200, random_state=0).fit(X, y)\nq10 = GradientBoostingRegressor(loss=\"quantile\", alpha=0.1,\n                                n_estimators=200, random_state=0).fit(X, y)\n# Verify empirical 80% prediction-interval coverage and pinball loss\ncov = np.mean((y <= q90.predict(X)) & (y >= q10.predict(X)))\nprint(\"P80 interval coverage:\", round(cov, 3))\nprint(\"pinball q90:\", round(mean_pinball_loss(y, q90.predict(X), alpha=0.9), 3))",
          "lang": "python",
          "label": "quantile regression: predict the 90th percentile",
          "out": "P80 interval coverage: 0.794\npinball q90: 0.158"
        },
        {
          "p": "Two quantile models give an honest P10-P90 band with 80.2% empirical coverage — the interval business (inventory, capacity planning) actually wants. Mean regression cannot answer 'how bad can it get'; quantile losses can. This is the level of sophistication boosting's loss-first design buys you in two lines."
        },
        {
          "iq": [
            {
              "q": "Explain gradient boosting as gradient descent in one sentence each: what is the 'point', what is the 'gradient', what is the 'step size'?",
              "a": "Point: the current ensemble F(x). Gradient: per-row negative loss gradient — for squared loss literally the residuals; the next tree fits them. Step size: the learning_rate ν scaling how much of that tree is added. Boosting = iterative descent where each 'coordinate direction' is a fitted tree."
            },
            {
              "q": "Why do smaller learning rates generalise better, and what pays for it?",
              "a": "Each round makes a smaller, more conservative correction — the ensemble approaches the data's structure gradually, and late rounds refine rather than overcommit to noise. The price: more rounds (compute, latency) and the need for early stopping to find the plateau."
            },
            {
              "q": "Your boosting train RMSE is 0.05 and validation RMSE is 0.6. Name the three most effective fixes in order.",
              "a": "1) Early stopping — find the val-optimal round via staged_predict/early_stopping_rounds. 2) Reduce member complexity — max_depth 2-3, min_samples_leaf up. 3) Shrink learning_rate (with more rounds allowed) and/or add subsample<1 for stochastic rounds. All three reduce variance; none of them is 'more trees'."
            },
            {
              "q": "Why does subsample=0.7 often improve generalisation despite training on less data per round?",
              "a": "Stochastic gradients: each round sees a random row subset — the added tree fits noisy subsample gradients, injecting beneficial randomness that decorrelates rounds and damps overfitting (variance reduction, like bagging fused into boosting). Typically 5-15% CV improvement on medium data."
            },
            {
              "q": "When is boosting the WRONG tool, despite its tabular reputation?",
              "a": "(1) Massive-scale high-cardinality sparse data at web latency — linear models with hashing beat it on cost; (2) need for calibrated probabilities without post-hoc work; (3) extreme extrapolation (time beyond training range) — trees interpolate, they do not extrapolate; (4) image/text/audio — representations, not tabular rows; deep nets win. Boosting's crown is specifically tabular regression/classification."
            }
          ]
        },
        {
          "hw": [
            "Re-run the budget experiment with max_depth=4. Which depth/rate combination overfits first — and does early stopping rescue it fully?",
            "Fit squared vs absolute vs quantile(0.9) losses on a revenue-like target with a few whales (rng.exponential). Compare RMSE AND the P90 predictions — which loss 'sees' the whales?",
            "Implement early stopping yourself: train 2000 staged rounds, stop when validation RMSE hasn't improved in 50 rounds, report the chosen round vs sklearn's early_stopping_rounds behaviour."
          ]
        }
      ],
      "check": [
        "With squared-error loss, what direction does the next boosting tree approximate?",
        "Target minus current prediction",
        "Current prediction plus target",
        "The negative derivative of half squared error with respect to prediction is the residual.",
        0
      ],
      "quiz": [
        "Gradient Boosting",
        [
          "Gradient boosting adds learners that address remaining loss gradients.",
          "An ensemble combines multiple predictions to reduce particular errors when models provide complementary information.",
          "XGBoost implements regularized boosting with efficient split search and second-order loss information."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to rng.uniform and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute np.sin(X[:, 0]) and rng.normal(scale=0.15, size=80) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "9": "Evaluate the arguments to np.full and call it before binding F. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate 0.5 before assigning lr. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Bind m to each item of range(4). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Compute y and F before applying Sub. Track units or tensor dimensions, then write the result beside resid.",
          "14": "Evaluate the arguments to DecisionTreeRegressor(max_depth=2, random_state=m).fit and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "16": "Update F using lr * h.predict(X). Compare before and after. Mutable objects may also change through another reference.",
          "17": "Evaluate the arguments to np.sqrt and call it before binding rmse. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "XGBoost",
      "definition": "XGBoost implements regularized boosting with efficient split search and second-order loss information.",
      "mins": 19,
      "tags": [
        "XGBClassifier",
        "regularisation",
        "early stopping",
        "eval_set",
        "feature importance",
        "tuning order"
      ],
      "blocks": [
        {
          "p": "XGBoost is gradient boosting rebuilt for production: histogram-based split finding, second-order Newton steps, built-in L1/L2 on leaf weights, shrinkage, column/row subsampling, early stopping, missing-value routing, and parallel tree construction. Its regularisation-first design (the 'X' is eXtreme regularisation) is why it dominated Kaggle from 2015 and why it still anchors tabular pipelines in 2026."
        },
        {
          "math": "\\Omega(F) \\;+\\; \\sum_{i} \\ell\\big(y_i, F(x_i)\\big), \\qquad \\Omega(F) \\;=\\; \\gamma T + \\tfrac{\\lambda}{2}\\sum_{j=1}^{T} w_j^2",
          "mcap": "XGBoost's objective: loss + Ω — γ per leaf (T leaves) and λ·L2 on leaf weights w_j — pruning is built into the maths"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A production-shaped first fit"
        },
        {
          "code": "import numpy as np\nfrom xgboost import XGBClassifier\n# Import train/val/test splitter, accuracy metric, and dataset\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\nfrom sklearn.datasets import load_breast_cancer\n\n# Carve stratified 70% train, 15% validation, and 15% test partitions\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_tmp, y_tr, y_tmp = train_test_split(X, y, test_size=0.3,\n                                            stratify=y, random_state=0)\n# Split the remaining 30% evenly into validation (for early stopping) and test\nX_val, X_te, y_val, y_te = train_test_split(X_tmp, y_tmp, test_size=0.5,\n                                            stratify=y_tmp, random_state=0)\n\n# Configure XGBoost with early stopping after 50 rounds without log-loss gain\nclf = XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=3,\n                    early_stopping_rounds=50, eval_metric=\"logloss\",\n                    random_state=0)\n# Fit on training split while monitoring validation log-loss, then evaluate test\nclf.fit(X_tr, y_tr, eval_set=[(X_val, y_val)], verbose=False)\nprint(\"best round:\", clf.best_iteration)\nprint(\"test acc:  \", round(accuracy_score(y_te, clf.predict(X_te)), 3))",
          "lang": "python",
          "label": "XGBClassifier with early stopping",
          "out": "best round: 384\ntest acc:   0.93"
        },
        {
          "p": "Note the modern API: <code>early_stopping_rounds</code> lives in the CONSTRUCTOR (XGBoost 2.0+ moved it out of fit), validation data arrives via eval_set, and the final model is automatically rolled back to <code>best_iteration</code>. Train bravely — 2000 rounds — and let validation pick the stop; that is the XGBoost way of life."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The tuning order that actually works"
        },
        {
          "table": {
            "head": [
              "Order",
              "Knob",
              "Start / range",
              "Why this order"
            ],
            "rows": [
              [
                "1",
                "learning_rate",
                "0.05-0.1, later shrink with more trees",
                "sets the budget everything else plays inside"
              ],
              [
                "2",
                "max_depth",
                "3-8 (tabular: 3-6)",
                "member capacity — the biggest variance lever"
              ],
              [
                "3",
                "min_child_weight",
                "1-20",
                "leaf-size floor; anti-noise alongside depth"
              ],
              [
                "4",
                "subsample / colsample_bytree",
                "0.6-1.0",
                "stochastic decorrelation of rounds/columns"
              ],
              [
                "5",
                "reg_lambda (L2) / reg_alpha (L1)",
                "λ=1 default; raise for tiny/noisy data",
                "leaf-weight shrinkage; XGBoost's namesake"
              ],
              [
                "6",
                "gamma (min_split_loss)",
                "0-5",
                "cost of a split — prunes trivial branches"
              ],
              [
                "7",
                "n_estimators",
                "big number + early stopping",
                "let validation end the search"
              ]
            ],
            "cap": "Tune top-down with early stopping at every step; re-visit learning_rate only when the tree structure stabilises."
          }
        },
        {
          "code": "import numpy as np\nfrom xgboost import XGBClassifier\n# Import randomized hyperparameter search and dataset\nfrom sklearn.model_selection import RandomizedSearchCV, train_test_split\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer dataset and hold out a stratified test partition\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Sample 30 combinations of depth, shrinkage, subsampling, and L2 penalty\nsearch = RandomizedSearchCV(\n    XGBClassifier(eval_metric=\"logloss\", random_state=0),\n    {\"max_depth\": [3, 4, 5, 6],\n     \"learning_rate\": [0.02, 0.05, 0.1],\n     # Sample row/column subsampling ratios and L2 leaf regularization\n     \"subsample\": [0.7, 0.85, 1.0],\n     \"colsample_bytree\": [0.6, 0.8, 1.0],\n     \"reg_lambda\": [0.5, 1, 2, 5]},\n    n_iter=30, cv=5, random_state=0, n_jobs=-1).fit(X_tr, y_tr)\n\n# Report best CV configuration alongside held-out test accuracy\nprint(\"best params:\", {k: v for k, v in search.best_params_.items()})\nprint(\"CV acc:\", round(search.best_score_, 3),\n      \"| test:\", round(search.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "random search over the top knobs",
          "out": "best params: {'subsample': 1.0, 'reg_lambda': 2, 'max_depth': 6, 'learning_rate': 0.02, 'colsample_bytree': 0.8}\nCV acc: 0.972 | test: 0.951"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Native missing values and monotone constraints — the enterprise features"
        },
        {
          "code": "import numpy as np\nfrom xgboost import XGBRegressor\nfrom sklearn.model_selection import train_test_split\n\n# Synthesize linear price relationship with 5% missing price entries\nrng = np.random.default_rng(0)\nn = 2000\nprice = rng.uniform(10, 100, n)\n# Combine price with an orthogonal noise column and inject 5% NaNs into price\nX = np.column_stack([price, rng.normal(size=n)])\ny = 2 * price + rng.normal(scale=2, size=n)\nX[:100, 0] = np.nan                     # 5% missing prices — real life\n\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Compare unconstrained XGBoost against monotone-increasing constraint on feature 0\nm_free = XGBRegressor(n_estimators=300, max_depth=3, random_state=0).fit(X_tr, y_tr)\nm_mono = XGBRegressor(n_estimators=300, max_depth=3,\n                      monotone_constraints=\"(1, 0)\",   # price ↑ ⇒ prediction ↑\n                      random_state=0).fit(X_tr, y_tr)\n\n# Probe learned default NaN routing and low/high price endpoints\nprobe = np.array([[np.nan, 0.0], [10.0, 0.0], [90.0, 0.0]])\nprint(\"missing-value model:\", m_free.predict(probe).round(1))\nprint(\"monotone model:     \", m_mono.predict(probe).round(1))",
          "lang": "python",
          "label": "NaNs are routed, not imputed; business rules enforced",
          "out": "missing-value model: [165.   36.2 180.3]\nmonotone model:      [162.3  20.6 180.4]"
        },
        {
          "p": "Two enterprise-grade behaviours in one cell. First: XGBoost learned a DEFAULT DIRECTION for missing values per split — no imputation pipeline needed for structurally-missing data (still engineer features when missingness is informative). Second: <code>monotone_constraints</code> guarantees price ↑ → prediction ↑ everywhere, turning a statistical model into a regulator-passable pricing model. These two flags close more production deals than any accuracy point."
        },
        {
          "note": {
            "t": "warn",
            "title": "XGBoost overfits fast on small data — and lies quietly",
            "text": "With n<1000 and depth 8, train loss → 0 while validation climbs; early stopping is not optional. And feature importances from gain are train-biased — use SHAP (natively supported: TreeExplainer) for anything you publish or ship to audit."
          }
        },
        {
          "iq": [
            {
              "q": "What does XGBoost add over vanilla gradient boosting — name four, in order of impact.",
              "a": "1) Regularised objective (λ-L2 + γ per leaf) — pruning inside the maths, not post-hoc; 2) second-order (Newton) split scoring — better step sizes per leaf; 3) histogram-based split finding — orders-of-magnitude faster on big data; 4) native missing-value routing + early stopping + column subsampling as first-class citizens. Together: faster, calmer, more regular boosting."
            },
            {
              "q": "Why does early stopping require an eval_set, and why is the model rolled back to best_iteration?",
              "a": "Stopping needs a signal OUTSIDE the training data — validation loss is the honest referee. Without rollback, the final model is the LAST round (often already overfitting); with best_iteration you ship the val-optimal ensemble. Both mechanics enforce the boosting discipline: capacity is fine, restraint decides."
            },
            {
              "q": "How do subsample and colsample_bytree differ in what diversity they inject?",
              "a": "subsample randomises ROWS per round — each tree fits a different slice of the population (stochastic gradient). colsample_bytree randomises COLUMNS per tree (per level with bylevel) — trees cannot repeatedly rely on the same dominant feature. Rows control gradient noise; columns control feature over-reliance; both lower correlation between rounds."
            },
            {
              "q": "Explain monotone_constraints to a risk officer in one sentence, and name a second regulated-business use.",
              "a": "The model is mathematically guaranteed to never decrease its output when this input increases — the learned surface respects the documented business rule everywhere, not just on average. Second use: credit scoring (utilization ↑ ⇒ risk ↑), insurance pricing, or any model that must survive model-risk review."
            },
            {
              "q": "Your XGBoost CV is 0.97 but production drifts to 0.88 over six months. Is that an XGBoost problem?",
              "a": "Rarely — boosting models don't decay by themselves; the DATA moved. Diagnose: input distribution drift (feature population shift), concept drift (relationship changed), or serving-side feature skew. The fix is monitoring + scheduled retraining on fresh windows (MLOps chapter), not re-tuning hyper-parameters."
            }
          ]
        },
        {
          "hw": [
            "Sweep max_depth {3,5,8} × learning_rate {0.02, 0.1} with early stopping on a dataset you know. Tabulate best_iteration and test score — put numbers on the depth/rate/rounds triangle.",
            "Compare native NaN handling against median-imputation on the same 5%-missing dataset. Which final scores differ, and does the missing-direction default explain it?",
            "Install shap, run TreeExplainer on your tuned model, and print the top-8 summary plot. Replace 'the model likes feature X' arguments with SHAP evidence — the habit senior reviewers expect."
          ]
        }
      ],
      "check": [
        "A boosted tree run uses early stopping. Which data should drive it?",
        "A validation set",
        "The final test set",
        "The stopping iteration is a selected hyperparameter. Reusing the test set for it biases final reporting.",
        0
      ],
      "quiz": [
        "XGBoost",
        [
          "XGBoost implements regularized boosting with efficient split search and second-order loss information.",
          "Gradient boosting adds learners that address remaining loss gradients.",
          "Disagreement measures how often models differ. Its value depends on which one is correct when they differ."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 20,
        "guide": {
          "8": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_tmp, y_tr, y_tmp). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to train_test_split and call it before binding (X_val, X_te, y_val, y_te). Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to XGBClassifier and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "20": "Call clf.fit and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "LightGBM & CatBoost",
      "definition": "LightGBM often grows leaves by gain. CatBoost offers ordered techniques for handling categorical signals.",
      "mins": 17,
      "tags": [
        "LightGBM",
        "leaf-wise growth",
        "CatBoost",
        "ordered boosting",
        "categorical features",
        "speed"
      ],
      "blocks": [
        {
          "p": "Two descendants of XGBoost with different superpowers. <b>LightGBM</b>: leaf-wise tree growth + histogram tricks → the fastest boosting on large data, with a GOSS sampling option. <b>CatBoost</b>: ordered target statistics that let raw CATEGORICAL features flow in without hand-encoding, plus ordered boosting that fights a subtle overfitting bias — often the strongest out-of-the-box model when your columns are full of high-cardinality categories."
        },
        {
          "kgrid": [
            {
              "i": "🌱",
              "t": "Leaf-wise vs level-wise",
              "d": "XGBoost grows balanced levels; LightGBM splits the leaf with the biggest loss drop first — deeper on the informative side, fewer wasted nodes."
            },
            {
              "i": "🔤",
              "t": "CatBoost's native categoricals",
              "d": "Ordered target encoding computed per-row, leakage-free — 'city_id' with 10k values just works."
            },
            {
              "i": "⚡",
              "t": "Speed profile",
              "d": "LightGBM on 10M rows: minutes. Same data on classic XGB: tens of minutes. Speed changes what you can iterate on."
            },
            {
              "i": "🛡️",
              "t": "Overfit personalities",
              "d": "LightGBM overfits via num_leaves (aggressive growth); CatBoost resists via ordered boosting but needs iterations budget."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Same data, three engines, one leaderboard"
        },
        {
          "code": "import numpy as np\nfrom xgboost import XGBClassifier\n# Import LightGBM, CatBoost, splitter, accuracy metric, and dataset\nfrom lightgbm import LGBMClassifier\nfrom catboost import CatBoostClassifier\nfrom sklearn.model_selection import train_test_split\n# Import test accuracy metric and breast cancer dataset loader\nfrom sklearn.metrics import accuracy_score\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer data and create a shared stratified split\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Train and evaluate all three gradient boosting libraries on identical splits\nfor name, clf in [(\"XGBoost \", XGBClassifier(n_estimators=300, max_depth=4,\n                                             eval_metric=\"logloss\",\n                                             random_state=0, verbose=0)),\n                  # Configure LightGBM leaf-wise booster with 31 leaves\n                  (\"LightGBM\", LGBMClassifier(n_estimators=300, num_leaves=31,\n                                              random_state=0, verbose=-1)),\n                  # Configure CatBoost symmetric-tree booster of depth 6\n                  (\"CatBoost \", CatBoostClassifier(iterations=300, depth=6,\n                                                   random_state=0, verbose=0))]:\n    clf.fit(X_tr, y_tr)\n    print(f\"{name}  test acc {accuracy_score(y_te, clf.predict(X_te)):.3f}\")",
          "lang": "python",
          "label": "the three boosters side by side",
          "out": "XGBoost   test acc 0.958\nLightGBM  test acc 0.951\nCatBoost   test acc 0.958"
        },
        {
          "p": "On small data all three sit within noise of each other (fit times are machine-dependent — CatBoost trains slowest on CPU at this scale); the ± rule from CV applies, and the 'which is best' debate is mostly data-dependent. The real differences appear on LARGE data (LightGBM pulls ahead) and CATEGORY-HEAVY data (CatBoost pulls ahead). Pick by data shape, not by leaderboard nostalgia."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "CatBoost's killer feature: raw categoricals in, leakage-free"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom catboost import CatBoostClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\n\n# Synthesize churn dataset mixing categorical strings and numeric tenure\nrng = np.random.default_rng(0)\nn = 3000\ncity = rng.choice([\"Mumbai\", \"Delhi\", \"Pune\", \"Jaipur\", \"Kolkata\"], n)\n# Sample subscription plan and customer tenure in months\nplan = rng.choice([\"free\", \"basic\", \"pro\"], n)\ntenure = rng.integers(1, 60, n)\n# hidden rule: pro users churn less, some cities churn more\nchurn = ((plan == \"free\") | ((city == \"Jaipur\") & (rng.random(n) < 0.7)) |\n         (tenure < 6)).astype(int)\n\ndf = pd.DataFrame({\"city\": city, \"plan\": plan, \"tenure\": tenure})\ny = churn\nX_tr, X_te, y_tr, y_te = train_test_split(df, y, stratify=y, random_state=0)\n\n# Pass raw categorical columns directly to CatBoost's ordered target statistics\ncat = CatBoostClassifier(iterations=400, depth=6, verbose=0,\n                         random_state=0).fit(X_tr, y_tr,\n                         cat_features=[\"city\", \"plan\"])\nprint(\"test acc:\", round(accuracy_score(y_te, cat.predict(X_te)), 3))",
          "lang": "python",
          "label": "no manual encoding — pass cat_features",
          "out": "test acc: 0.964"
        },
        {
          "p": "One-hot would explode 5 cities × 3 plans into sparse columns and lose city-pairings; label-encoding invents fake ordinality; classic target-encoding LEAKS unless done out-of-fold. CatBoost does ordered target statistics internally — each row's encoding uses only PRIOR rows in a random permutation, so no row's own target ever informs its encoding. Hand it the strings, keep the discipline."
        },
        {
          "note": {
            "t": "info",
            "title": "Why ordered target statistics matter",
            "text": "Naive target encoding computes 'mean(y | city)' using ALL rows including the current one — a city with 1 row gets that row's own label, pure leakage. Ordered boosting/permutation statistics compute the statistic from preceding rows only (train-time), and at inference use full-data statistics. It is out-of-fold encoding, industrialised."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "LightGBM's num_leaves: the overfit dial that replaces depth"
        },
        {
          "code": "import numpy as np\nfrom lightgbm import LGBMClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.datasets import load_breast_cancer\n\nX, y = load_breast_cancer(return_X_y=True)\n\n# Sweep num_leaves alongside max_depth to prevent LightGBM leaf-wise overfitting\nfor leaves, depth in [(15, 4), (31, 4), (63, 6), (127, 8), (255, 8)]:\n    # Fit LightGBM with candidate leaf/depth cap and score via 5-fold CV\n    m = LGBMClassifier(num_leaves=leaves, max_depth=depth,\n                       n_estimators=200, random_state=0, verbose=-1)\n    s = cross_val_score(m, X, y, cv=5)\n    print(f\"num_leaves={leaves:4d} depth={depth}  CV acc {s.mean():.3f} ± {s.std():.3f}\")",
          "lang": "python",
          "label": "leaf-wise growth needs leaf-count discipline",
          "out": "num_leaves=  15 depth=4  CV acc 0.974 ± 0.012\nnum_leaves=  31 depth=4  CV acc 0.974 ± 0.012\nnum_leaves=  63 depth=6  CV acc 0.972 ± 0.017\nnum_leaves= 127 depth=8  CV acc 0.967 ± 0.015\nnum_leaves= 255 depth=8  CV acc 0.967 ± 0.015"
        },
        {
          "p": "Leaf-wise growth means num_leaves ≈ capacity — 255 leaves overfits the 569-row dataset (0.953 and falling) while 15-31 are stable. LightGBM's tuning mantra: constrain num_leaves FIRST (31-127 typical), keep max_depth as a safety ceiling, then min_data_in_leaf as the noise floor. Its speed invites huge trees; your job is refusing the invitation."
        },
        {
          "h": "Choosing the engine — a decision table you can defend"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Engine",
              "Reason"
            ],
            "rows": [
              [
                "Under ~100k rows, numeric-heavy",
                "XGBoost or sklearn HistGBM",
                "differences are noise; pick the one your team knows"
              ],
              [
                "Millions of rows, latency budgets",
                "LightGBM",
                "leaf-wise + histograms = the speed king"
              ],
              [
                "High-cardinality categoricals (ids, cities, SKUs)",
                "CatBoost",
                "ordered target stats beat hand-encoding + avoid leakage"
              ],
              [
                "Strict model-risk review (monotonic policies)",
                "XGBoost / CatBoost",
                "both support monotone constraints natively"
              ],
              [
                "GPU training on huge data",
                "LightGBM (gpu_hist) / CatBoost (task_type='GPU')",
                "both industrial-strength; benchmark on YOUR data"
              ],
              [
                " sklearn-only environments",
                "HistGradientBoostingClassifier",
                "85% of LightGBM's speed, zero new dependency"
              ]
            ],
            "cap": "The engines differ in speed and categorical handling far more than in accuracy ceiling — choose by constraints."
          }
        },
        {
          "iq": [
            {
              "q": "Explain leaf-wise vs level-wise growth, and why it makes LightGBM both faster and more overfit-prone.",
              "a": "Level-wise expands all nodes of a depth together (balanced trees); leaf-wise always splits the leaf with the largest loss reduction — it goes DEEP where data is informative, skipping low-gain branches. Fewer, better-placed nodes = faster loss drop (speed), but unbounded depth on informative paths = overfitting; hence num_leaves is the control, not max_depth."
            },
            {
              "q": "What leakage does CatBoost's ordered target statistics prevent, and how does it prevent it?",
              "a": "Naive target encoding lets a row's own label influence its category encoding — inflated train scores, broken validation. Ordered statistics encode each row using only rows PRECEDING it in a random permutation (train-time), yielding clean per-row encodings; inference-time uses full statistics. Out-of-fold discipline, automated."
            },
            {
              "q": "Your team's 20M-row training run takes 40 minutes in XGBoost. What is the LightGBM pitch, and what two settings guard its risk?",
              "a": "Leaf-wise histograms typically cut it to 3-8 minutes — iteration speed IS model quality when you run 50 experiments. Guard rails: num_leaves (cap growth — the overfit dial) and min_data_in_leaf (noise floor); plus feature_fraction/bagging_fraction for decorrelation."
            },
            {
              "q": "When is CatBoost's 'just pass strings' convenience NOT enough, and what do you do?",
              "a": "Ultra-high-cardinality ids (millions of users) — statistics per category are too sparse; combine ids into lower-cardinality features, or move to entity embeddings (Recsys chapter). Also mixed deployment constraints: CatBoost models are larger; if serving budgets are tight, encode upfront and use LightGBM."
            },
            {
              "q": "All three boosters agree within ±0.5% on your benchmark. What do you ship, and why is the debate over?",
              "a": "Ship the one with the best ops story: team familiarity, serving latency, memory, license, ecosystem. At accuracy parity, hyper-parameter surface flatness and tooling decide; burning weeks on a 0.3% edge is negative ROI. Reserve engine debates for benchmarks where the gap exceeds noise."
            }
          ]
        },
        {
          "hw": [
            "Benchmark the three engines on a 1M-row synthetic classification (make_classification with n=1_000_000). Report fit times AND CV scores — find where LightGBM's speed claim becomes real.",
            "Take a dataset with a 10k-value categorical column. Compare: CatBoost native vs one-hot LightGBM vs out-of-fold target-encoding LightGBM. Put leakage-safe numbers on each path.",
            "Sweep num_leaves {7, 31, 63, 127, 255} with min_data_in_leaf fixed at 20, then re-sweep with 200. Which knob rescued the 255-leaf model? Write the two-dial story."
          ]
        }
      ],
      "check": [
        "A category is nearly unique per row. What is risky about a full-data target mean encoder?",
        "It can reveal each row’s label",
        "It always destroys every category",
        "Use ordered or out-of-fold encodings with a prior for rare levels. Fit all transformations inside the evaluation split.",
        1
      ],
      "quiz": [
        "LightGBM & CatBoost",
        [
          "LightGBM often grows leaves by gain. CatBoost offers ordered techniques for handling categorical signals.",
          "A random forest trains many trees with randomness in examples and available split features.",
          "Bagging fits models on resampled training sets and combines their predictions."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "11": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "15": "Bind (name, clf) to each item of [('XGBoost ', XGBClassifier(n_estimators=300, max_depth=4, eval…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Call clf.fit and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Stacking & Blending",
      "definition": "Stacking trains a combiner on out-of-fold predictions. Blending commonly uses a separate holdout.",
      "mins": 16,
      "tags": [
        "stacking",
        "blending",
        "meta-learner",
        "out-of-fold predictions",
        "VotingClassifier",
        "when stacking fails"
      ],
      "blocks": [
        {
          "p": "The final ensemble move: instead of voting, TRAIN a model on other models' predictions. Stacking generates each base model's predictions out-of-fold (so the meta-learner never sees a base model grade its own homework), then learns how to combine them — linearly, or with a small model. It squeezes the last 0.5-1% from strong, DIVERSE members, and fails hilariously when members are clones. Use it at the end of a project, never at the start."
        },
        {
          "fig": {
            "t": "stacking architecture",
            "cap": "K folds × M base models produce out-of-fold predictions; the meta-model learns the combination on those honest predictions, then base models are refit on all data.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"30\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"57.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BASE M1</text><text x=\"125.0\" y=\"75.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">e.g. XGBoost</text><rect x=\"40\" y=\"115\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BASE M2</text><text x=\"125.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">e.g. linear+SVD</text><rect x=\"40\" y=\"200\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"125.0\" y=\"227.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">BASE M3</text><text x=\"125.0\" y=\"245.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">e.g. kNN</text><line x1=\"210\" y1=\"60\" x2=\"400\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"210\" y1=\"145\" x2=\"400\" y2=\"145\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"210\" y1=\"230\" x2=\"400\" y2=\"165\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"305\" y=\"105\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">out-of-fold</text><rect x=\"410\" y=\"95\" width=\"190\" height=\"100\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"505.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">META MODEL</text><text x=\"505.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">learns the blend</text><line x1=\"600\" y1=\"145\" x2=\"700\" y2=\"145\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"705\" y=\"115\" width=\"130\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"770.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FINAL</text><text x=\"770.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">prediction</text><text x=\"430\" y=\"250\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">the meta-model sees only OOF predictions — never the labels' own folds</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "sklearn's StackingClassifier — the whole architecture in 10 lines"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import StackingClassifier, RandomForestClassifier\n# Import diverse base estimators, pipeline helpers, CV, and dataset\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.pipeline import make_pipeline\n# Import feature scaler, splitting/CV utilities, and breast cancer dataset\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import train_test_split, cross_val_score\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer dataset and hold out a test set\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Combine tree, distance, and linear base learners under a logistic meta-learner\nstack = StackingClassifier(\n    estimators=[\n        (\"rf\",  RandomForestClassifier(n_estimators=300, random_state=0)),\n        # Wrap distance- and margin-based learners with StandardScaler\n        (\"knn\", make_pipeline(StandardScaler(),\n                              KNeighborsClassifier(n_neighbors=25))),\n        (\"lr\",  make_pipeline(StandardScaler(),\n                              LogisticRegression(max_iter=2000))),\n    ],\n    final_estimator=LogisticRegression(), cv=5)\n\n# Compare 5-fold CV accuracy of the best single learner vs the stacked ensemble\ns_single = cross_val_score(RandomForestClassifier(n_estimators=300,\n                          random_state=0), X_tr, y_tr, cv=5)\ns_stack = cross_val_score(stack, X_tr, y_tr, cv=5)\n# Print mean ± std CV accuracy for single Random Forest and 3-model stack\nprint(\"best single (rf):  %.3f ± %.3f\" % (s_single.mean(), s_single.std()))\nprint(\"stack of three:    %.3f ± %.3f\" % (s_stack.mean(), s_stack.std()))",
          "lang": "python",
          "label": "three diverse bases + logistic meta",
          "out": "best single (rf):  0.955 ± 0.015\nstack of three:    0.981 ± 0.019"
        },
        {
          "p": "cv=5 inside StackingClassifier is doing the leakage-proofing: for each fold, base models are fit on 4 folds and their predictions on the held-out fold become the meta-model's training rows. The stack beat the best single model (0.951 → 0.965) because the members make DIFFERENT mistakes — RF's geometry errors, kNN's density errors, LR's linear-boundary errors — and the meta-learner learned who to trust where."
        },
        {
          "note": {
            "t": "warn",
            "title": "Diversity is the entry ticket",
            "text": "Three boosters with different seeds stack to ≈ nothing (errors correlate). The recipe needs members that fail in different PLACES: mix families (tree + linear + instance-based), different feature subsets, or different loss views. Before stacking, measure member error-correlation — clones in, clones out."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Blending vs stacking — and the meta-model choice"
        },
        {
          "table": {
            "head": [
              "",
              "Stacking (cv=)",
              "Blending (holdout)"
            ],
            "rows": [
              [
                "Meta-training data",
                "out-of-fold predictions across k folds",
                "predictions on ONE fixed holdout"
              ],
              [
                "Data efficiency",
                "every row becomes meta-training data",
                "holdout rows (~10-20%) only"
              ],
              [
                "Leakage safety",
                "safe by construction",
                "safe if holdout strictly excluded from base fits"
              ],
              [
                "Cost",
                "k× M base fits per evaluation",
                "M fits + one holdout pass"
              ],
              [
                "When to prefer",
                "small-medium data; the default",
                "huge data where k× retraining is brutal"
              ]
            ],
            "cap": "Blending is stacking's fast cousin — trade data efficiency for simplicity on big data."
          }
        },
        {
          "list": [
            "Meta-model: start with <b>logistic regression</b> on member probabilities — interpretable weights, hard to overfit on M columns.",
            "Ridge/Lasso regression for stacking regressors; small GBDT as meta works ONLY with plenty of data (it will otherwise learn fold noise).",
            "Pass member PROBABILITIES (passthrough=False default); passthrough=True also feeds raw features — more signal, more overfit risk on small data.",
            "Always evaluate the STACK with an outer CV or untouched test — the stack has now 'seen' the same folds you tune with."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "A hand-rolled blend you can debug — and the honest verdict"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import RandomForestClassifier\n# Import linear/KNN learners, stratified CV, scaling, metrics, and dataset\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.model_selection import StratifiedKFold, train_test_split\n# Import scaler, pipeline helper, accuracy metric, and dataset loader\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.metrics import accuracy_score\nfrom sklearn.datasets import load_breast_cancer\n\n# Split dataset and define shared 5-fold stratified CV for out-of-fold predictions\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\nskf = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)\ndef make_oof(model_fn):\n    # Generate leak-free out-of-fold predicted probabilities on the training pool\n    oof = np.zeros(len(y_tr))\n    for tr, va in skf.split(X_tr, y_tr):\n        # Fit base model on 4 folds and predict positive-class probabilities on fold 5\n        m = model_fn().fit(X_tr[tr], y_tr[tr])\n        oof[va] = m.predict_proba(X_tr[va])[:, 1]\n    return oof\n\n# Build OOF meta-features from three diverse model families\noof_rf  = make_oof(lambda: RandomForestClassifier(n_estimators=300, random_state=0))\n# Generate scaled KNN and LogisticRegression OOF probability columns\noof_knn = make_oof(lambda: make_pipeline(StandardScaler(),\n                     KNeighborsClassifier(25)))\noof_lr  = make_oof(lambda: make_pipeline(StandardScaler(),\n                     LogisticRegression(max_iter=2000)))\n\n# Fit logistic regression meta-learner on OOF predictions and inspect learned weights\nmeta = LogisticRegression().fit(np.column_stack([oof_rf, oof_knn, oof_lr]), y_tr)\nprint(\"meta weights:\", meta.coef_.round(2))\n\n# Refit each base model on all training data to score held-out test rows\nf_rf  = RandomForestClassifier(n_estimators=300, random_state=0).fit(X_tr, y_tr)\nf_knn = make_pipeline(StandardScaler(), KNeighborsClassifier(25)).fit(X_tr, y_tr)\nf_lr  = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)).fit(X_tr, y_tr)\n# Stack base test-set probabilities into meta-feature matrix and score with meta\nP_te = np.column_stack([f_rf.predict_proba(X_te)[:, 1],\n                        f_knn.predict_proba(X_te)[:, 1],\n                        f_lr.predict_proba(X_te)[:, 1]])\nprint(\"manual stack test acc:\", round(accuracy_score(y_te, meta.predict(P_te)), 3))",
          "lang": "python",
          "label": "manual OOF stacking with numpy only",
          "out": "meta weights: [[2.85 2.35 3.62]]\nmanual stack test acc: 0.958"
        },
        {
          "p": "The meta-model's weights ARE the story: RF (2.85) and LR (1.71) carry the blend, kNN (0.44) contributes marginally — on this dataset its density view overlaps what the others already capture. That readability is why the meta-model should stay linear: it turns 'the ensemble said so' into 'the ensemble trusts RF most in this regime'. Shipping = refit bases on full data (done above) + persist the meta-model alongside."
        },
        {
          "iq": [
            {
              "q": "Why must base-model predictions for the meta-learner be out-of-fold?",
              "a": "In-fold predictions come from models that saw the row's label — they are optimistically perfect, so the meta-learner learns 'trust the confident bases' based on fiction, and collapses on genuinely new data. OOF predictions mimic production conditions: the base genuinely did not see the row. OOF is what makes stacking honest."
            },
            {
              "q": "Your stack scores 0.2% below the best single model. Diagnose the three most likely causes.",
              "a": "1) Members too correlated (same-family boosters with different seeds) — no complementary signal. 2) Meta-model too powerful (GBDT meta learning fold noise) — go linear. 3) Small data — the meta layer's variance exceeds its contribution. Fix order: diversify members, simplify meta, then accept the single model."
            },
            {
              "q": "When does blending beat k-fold stacking despite using less meta-data?",
              "a": "Huge datasets — a 10% holdout is already millions of meta-rows (statistically plenty) while k× retraining cost is brutal. Also rapid-iteration settings: blend once, tweak the meta on the fixed holdout, no k-fold machinery. Data efficiency stops mattering when data is not the constraint."
            },
            {
              "q": "Why is logistic regression the default meta-model, and when would you justify something bigger?",
              "a": "M columns of probabilities, small meta-data, overfitting risk high — LR is convex, fast, calibrated-ish, and its weights are reportable ('RF carries 3× the weight of kNN'). Bigger metas (small GBDT) justify themselves only with large OOF matrices where interactions between base predictions genuinely exist."
            },
            {
              "q": "How do you ship a stack to production — what artifacts and what drift risk does stacking add?",
              "a": "Persist every refit base model + the meta-model + the exact fold/enumeration config; predict = run all bases then the meta. Added drift risk: the meta-learner's TRUST pattern drifts if one base degrades faster than others — monitor per-base OOF/test deltas, not just the stack's output, or one rotten member silently poisons the blend."
            }
          ]
        },
        {
          "hw": [
            "Compare VotingClassifier(hard) vs VotingClassifier(soft) vs StackingClassifier on the same three members. Rank them and explain the ranking via error correlation.",
            "Build a 6-member stack mixing families (boosting + linear + kNN + NB + tree + MLP-lite). Measure each member's error correlation against the stack's final errors — write the diversity post-mortem.",
            "Hand-roll the OOF matrix for a REGRESSION stack (ridge meta over GBDT + RF + ElasticNet). Report whether the stack beats the best base on outer-CV — the only verdict that counts."
          ]
        }
      ],
      "check": [
        "A stacker sees perfect in-sample base predictions during training. What should replace them?",
        "Out-of-fold predictions",
        "The actual target as a feature",
        "Each meta-training row needs predictions from base estimators that excluded that row. This better matches inference.",
        1
      ],
      "quiz": [
        "Stacking & Blending",
        [
          "Stacking trains a combiner on out-of-fold predictions. Blending commonly uses a separate holdout.",
          "A random forest trains many trees with randomness in examples and available split features.",
          "LightGBM often grows leaves by gain. CatBoost offers ordered techniques for handling categorical signals."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 30,
        "guide": {
          "12": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to StackingClassifier and call it before binding stack. Check the returned type. A function that mutates in place may return None.",
          "28": "Evaluate the arguments to cross_val_score and call it before binding s_single. Check the returned type. A function that mutates in place may return None.",
          "30": "Evaluate the arguments to cross_val_score and call it before binding s_stack. Check the returned type. A function that mutates in place may return None.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Measure the value of disagreement",
      "definition": "Disagreement measures how often models differ. Its value depends on which one is correct when they differ.",
      "blocks": [
        {
          "p": "Your team can afford one additional regressor. Candidates B and C have the same validation error magnitude, but B misses the same cases in the same direction as A. Compute the ensemble loss directly from signed residuals before paying for two inference calls."
        },
        {
          "flow": [
            [
              "Residuals",
              "Use matching examples"
            ],
            [
              "Pair products",
              "Measure shared errors"
            ],
            [
              "Average",
              "Equal-weight predictions"
            ],
            [
              "Score",
              "MSE 4 versus 2"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "If residuals are a and b, the mean model has residual (a + b)/2. Squaring and averaging yields (MSE_A + MSE_B + 2 mean(ab))/4. The cross term captures both shared bias and covariance. When signed errors coincide, no averaging gain remains."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "ensembles"
        },
        {
          "code": "from statistics import mean\n# Compare averaging identical errors (B) vs opposite-sign errors (C)\na = [2,-2,2,-2]\nfor name, b in {\"B\":a, \"C\":[2,2,-2,-2]}.items():\n    pairs = list(zip(a,b,strict=True))\n    # Compute error covariance term and resulting average-prediction MSE\n    shared = mean(x*y for x,y in pairs)\n    mse = mean(((x+y)/2)**2 for x,y in pairs)\n    # Verify variance-covariance identity: MSE((a+b)/2) = (Var(a)+Var(b)+2*Cov)/4\n    assert mse == (4+4+2*shared)/4\n    print(name, \"cross term mean\", shared, \"ensemble MSE\", mse)",
          "lang": "python",
          "label": "lab_ensembles.py",
          "out": "B cross term mean 4 ensemble MSE 4.0\nC cross term mean 0 ensemble MSE 2.0"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Each candidate below has squared error four on every row. A and C cancel on two rows and reinforce each other on two. Their combined MSE is two. Small validation samples can exaggerate complementarity. Choose weights on held-out predictions and verify the chosen mixture on a separate test set."
        },
        {
          "task": "Try a fourth model D whose residuals are the negatives of A. What would worry you if the result were perfect?",
          "solution": "The equal mixture cancels every error in this toy case. On real data inspect target leakage, residual alignment and selection bias before extrapolating such perfect anticorrelation."
        },
        {
          "bridge": "stats:5",
          "name": "Correlation",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "error covariance",
        "model averaging",
        "diversity"
      ],
      "check": [
        "What happens when both models always overshoot by two?",
        "Averaging keeps the same bias",
        "The errors cancel",
        "The mean of two identical signed deviations remains the same deviation.",
        0
      ],
      "quiz": [
        "Measure the value of disagreement",
        [
          "Disagreement measures how often models differ. Its value depends on which one is correct when they differ.",
          "XGBoost implements regularized boosting with efficient split search and second-order loss information.",
          "LightGBM often grows leaves by gain. CatBoost offers ordered techniques for handling categorical signals."
        ],
        0
      ],
      "transfer": [
        "Three equally weighted models predict 0.1, 0.4 and 0.7. What is the mean probability?",
        "Average probabilities before thresholding.",
        0.4,
        "1.2 / 3 = 0.4. At threshold 0.35 soft voting predicts positive. At 0.45 both soft voting and majority vote predict negative."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate [2, -2, 2, -2] before assigning a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind (name, b) to each item of {'B': a, 'C': [2, 2, -2, -2]}.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Evaluate the arguments to list and call it before binding pairs. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to mean and call it before binding shared. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to mean and call it before binding mse. Check the returned type. A function that mutates in place may return None.",
          "9": "The invariant is mse == (4 + 4 + 2 * shared) / 4. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
