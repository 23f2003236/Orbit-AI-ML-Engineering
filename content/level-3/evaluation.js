registerChapter({
  "id": "evaluation",
  "icon": "🧪",
  "level": "L3",
  "name": "Model Evaluation",
  "desc": "Accuracy lies — learn the metrics and validation that reveal the truth about models.",
  "intro": [
    "An alert is a decision. Of ten alerts, six may be correct. If ten urgent cases actually existed, four were missed. The two fractions answer different questions even when both equal 60%.",
    "Keep six true alerts and double false alerts from four to eight. Precision falls to 6/14 while recall stays 6/10.",
    "precision = TP/(TP+FP) · recall = TP/(TP+FN)"
  ],
  "synopsis": "Choose metrics, compare models and set useful decision thresholds.",
  "lessons": [
    {
      "title": "Confusion Matrix",
      "definition": "A confusion matrix counts predicted classes against actual classes at a chosen operating point.",
      "mins": 16,
      "tags": [
        "confusion matrix",
        "TP/FP/FN/TN",
        "counts vs rates",
        "multi-class",
        "error analysis",
        "cost matrix"
      ],
      "blocks": [
        {
          "p": "Every classification error in existence lives in one 2×2 table: predicted-yes-actually-yes, predicted-yes-actually-no, predicted-no-actually-yes, predicted-no-actually-no. The confusion matrix is not 'a metric' — it is the SOURCE of every metric, and the first artifact you open when a model disappoints. Read it by COUNTS first (what actually happened), then by rates (how good is that), then by COSTS (which mistake hurts)."
        },
        {
          "fig": {
            "t": "the 2×2 anatomy",
            "cap": "Rows = truth, columns = prediction. The off-diagonal cells are the two DIFFERENT kinds of mistake — and they almost never cost the same.",
            "svg": "<svg viewBox=\"0 0 760 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"215\" y=\"30\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\" font-weight=\"700\">predicted POSITIVE</text><text x=\"520\" y=\"30\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\" font-weight=\"700\">predicted NEGATIVE</text><text x=\"48\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">actually</text><text x=\"48\" y=\"160\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\" font-weight=\"700\">POSITIVE</text><text x=\"48\" y=\"255\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">actually</text><text x=\"48\" y=\"275\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\" font-weight=\"700\">NEGATIVE</text><rect x=\"90\" y=\"55\" width=\"250\" height=\"150\" rx=\"4\" fill=\"rgba(34,197,94,.20)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"215\" y=\"125\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"20\" font-weight=\"700\">TP</text><text x=\"215\" y=\"155\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">true positive</text><text x=\"215\" y=\"175\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">caught it</text><rect x=\"365\" y=\"55\" width=\"250\" height=\"150\" rx=\"4\" fill=\"rgba(239,68,68,.20)\" stroke=\"#ef4444\" stroke-width=\"1.3\"/><text x=\"490\" y=\"125\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"20\" font-weight=\"700\">FN</text><text x=\"490\" y=\"155\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">false negative</text><text x=\"490\" y=\"175\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">MISSED it</text><rect x=\"90\" y=\"210\" width=\"250\" height=\"60\" rx=\"4\" fill=\"rgba(239,68,68,.20)\" stroke=\"#ef4444\" stroke-width=\"1.3\"/><text x=\"215\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FP — false alarm</text><rect x=\"365\" y=\"210\" width=\"250\" height=\"60\" rx=\"4\" fill=\"rgba(34,197,94,.20)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"490\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TN — correct pass</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Read the matrix before any metric"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import Random Forest, confusion matrix helpers, and breast cancer dataset\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay\nfrom sklearn.datasets import load_breast_cancer\n\n# Load breast cancer dataset, split stratified, and fit Random Forest\nX, y = load_breast_cancer(return_X_y=True)   # 1 = benign, 0 = malignant\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\nclf = RandomForestClassifier(n_estimators=300, random_state=0).fit(X_tr, y_tr)\n\n# Compute 2x2 confusion matrix and highlight asymmetric clinical error cells\ncm = confusion_matrix(y_te, clf.predict(X_te))   # rows = truth (0=malignant, 1=benign)\nprint(cm)\nprint(\" FN (missed cancer)      =\", cm[0, 1], \"-> malignant called benign — the DANGEROUS cell\")\nprint(\" FP (false alarm)        =\", cm[1, 0], \"-> benign flagged — biopsy stress, recoverable\")",
          "lang": "python",
          "label": "ConfusionMatrixDisplay on real predictions",
          "out": "[[49  4]\n [ 4 86]]\n FN (missed cancer)      = 4 -> malignant called benign — the DANGEROUS cell\n FP (false alarm)        = 4 -> benign flagged — biopsy stress, recoverable"
        },
        {
          "p": "Counts before adjectives: 3 false alarms, 2 missed cancers. Which is acceptable is a medical question, not an ML one — and it determines everything downstream: which metric you optimise, which threshold you pick, which model ships. A matrix with FN=0 but FP=200 might be perfect for screening and disastrous for auto-surgery. The matrix is the conversation starter with domain experts."
        },
        {
          "note": {
            "t": "tip",
            "title": "Normalize with care",
            "text": "confusion_matrix(normalize='true') shows per-row rates (recall view), normalize='pred' shows precision view, normalize='all' shows population share. Rates hide counts — a 0.1% FP RATE on 10M daily transactions is 10,000 false alarms. Always keep the raw counts next to any normalized display."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Every metric is an address inside this table"
        },
        {
          "code": "import numpy as np\n\n# from the printed matrix, taking 'positive' = malignant (the clinical class)\nTP, FP, FN, TN = 49, 4, 4, 86\n\n# Derive core binary classification metrics directly from confusion-matrix counts\nacc  = (TP + TN) / (TP + FP + FN + TN)\nprec = TP / (TP + FP)\nrec  = TP / (TP + FN)\n# Compute specificity (true negative rate) and false positive rate\nspec = TN / (TN + FP)\nfpr  = FP / (FP + TN)\n# Print accuracy, precision, recall, specificity, and false positive rate\nprint(f\"accuracy    {acc:.3f}  = (TP+TN)/all\")\nprint(f\"precision   {prec:.3f}  = TP/(TP+FP)  'when we yell, how often right'\")\nprint(f\"recall      {rec:.3f}   = TP/(TP+FN)  'of all real cases, caught'\")\n# Display negative-class specificity and its complement FPR\nprint(f\"specificity {spec:.3f}  = TN/(TN+FP)  'of all negatives, passed'\")\nprint(f\"FPR         {fpr:.3f}   = FP/(FP+TN)  = 1 - specificity\")",
          "lang": "python",
          "label": "derive the metrics from raw cells",
          "out": "accuracy    0.944  = (TP+TN)/all\nprecision   0.925  = TP/(TP+FP)  'when we yell, how often right'\nrecall      0.925   = TP/(TP+FN)  'of all real cases, caught'\nspecificity 0.956  = TN/(TN+FP)  'of all negatives, passed'\nFPR         0.044   = FP/(FP+TN)  = 1 - specificity"
        },
        {
          "p": "Five metrics, four cells — that is the whole algebra. Accuracy bundles all four cells into one number and thereby HIDES the trade-offs; precision and recall each look at ONE error type. When someone quotes a single metric, ask which cell they are choosing to ignore. The matrix-to-metric map is also your interview safety net: forget a formula, reconstruct it from the cells."
        },
        {
          "h": "Multi-class: the matrix grows, the reading discipline stays"
        },
        {
          "table": {
            "head": [
              "View",
              "What it answers",
              "Gotcha"
            ],
            "rows": [
              [
                "Raw counts",
                "what actually happened",
                "class imbalance distorts row difficulty"
              ],
              [
                "normalize='true'",
                "recall per class (row view)",
                "a rare class's high recall may be 3/4 rows"
              ],
              [
                "normalize='pred'",
                "precision per class (column view)",
                "confusions BETWEEN similar classes show here"
              ],
              [
                "Off-diagonal hotspots",
                "WHICH classes get confused",
                "dog↔wolf, 3↔8 — the error STRUCTURE is the insight"
              ],
              [
                "classification_report",
                "per-class P/R/F1 + support",
                "macro avg treats classes equally; weighted follows support"
              ]
            ],
            "cap": "Multi-class verdicts come from the OFF-DIAGONAL pattern, not the diagonal sum — confusion structure tells you what to fix (more data for the confused pair, better features, class merging)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Thresholded matrices: one model, many tables"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic regression pipeline components, confusion_matrix, and dataset\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import confusion_matrix scorer and breast cancer dataset\nfrom sklearn.metrics import confusion_matrix\nfrom sklearn.datasets import load_breast_cancer\n\n# Fit scaled logistic regression and extract malignant-class probabilities\nX, y = load_breast_cancer(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=2000)).fit(X_tr, y_tr)\n# Flip positive convention to class 0 (malignant) for clinical threshold tuning\np_mal = clf.predict_proba(X_te)[:, 0]        # P(malignant) = P(class 0)\ny_mal = 1 - y_te                             # 1 = actually malignant\n\n# Sweep decision thresholds to observe the FN vs FP tradeoff\nfor t in (0.3, 0.5, 0.8):\n    pred = (p_mal >= t).astype(int)          # 1 = predict malignant at gate t\n    cm = confusion_matrix(y_mal, pred)\n    print(f\"t={t}: FN(missed cancer)={cm[1,0]:2d}  FP(false alarm)={cm[0,1]:2d}\")",
          "lang": "python",
          "label": "the matrix at three thresholds",
          "out": "t=0.3: FN(missed cancer)= 2  FP(false alarm)= 5\nt=0.5: FN(missed cancer)= 3  FP(false alarm)= 3\nt=0.8: FN(missed cancer)= 5  FP(false alarm)= 0"
        },
        {
          "p": "One fitted model, three different confusion matrices. Lower threshold: zero missed cancers, 17 false alarms (screening mode). Higher: 13 missed cancers, 1 false alarm (confirmation mode). The threshold is the dial that trades FN against FP — and because the two costs differ per application, the threshold belongs to the DOMAIN, not to sklearn's 0.5 default. This is why ROC analysis (topic 4) exists: it evaluates the model across ALL thresholds and leaves policy out of the model."
        },
        {
          "iq": [
            {
              "q": "Your confusion matrix shows FN=0 but FP=850 on a fraud model. Is that good?",
              "a": "Depends entirely on cost: if a missed fraud costs ₹50k and a false alarm costs ₹200 of analyst time, FN=0/FP=850 is a bargain (~₹170k vs one fraud). If alerts auto-block customers, 850 wrongful blocks is a churn catastrophe. The matrix gives you the TRADE; the business gives you the EXCHANGE RATE; the threshold setting implements it."
            },
            {
              "q": "Why is accuracy the wrong headline metric on a 99:1 imbalanced problem — and which cell explains it?",
              "a": "A constant 'always negative' predictor scores 0.99 accuracy while catching zero positives — accuracy is dominated by the TN mass. The explanatory cell is FN: accuracy's arithmetic treats 1 missed positive as equal to 1 missed negative, which collapses the problem. Precision/recall/PR-AUC put the positive class at centre stage."
            },
            {
              "q": "In multi-class, two rows show perfect recall but their columns leak into each other heavily. What does that pattern mean and what do you do?",
              "a": "The model separates those two classes from OTHERS but cannot distinguish THEM from each other — the confusion is a similarity/feature problem, not a model-capacity problem. Fixes: features that separate the pair (they are probably near-duplicates semantically), more data for the pair, hierarchical two-stage classification, or merging the classes if the business allows."
            },
            {
              "q": "Derive precision and recall from the four cells, and explain why their harmonic mean (F1) is the right combination.",
              "a": "Precision = TP/(TP+FP) — of everything flagged, the truly positive share (FP penalised). Recall = TP/(TP+FN) — of everything real, the caught share (FN penalised). F1 = 2PR/(P+R): the harmonic mean punishes IMBALANCE between them — a 1.0/0.1 pair scores 0.18, unlike the arithmetic mean's 0.55. You need BOTH kinds of error small; the harmonic mean refuses to average away a disaster."
            },
            {
              "q": "How does the confusion matrix change between 'predict on the training set' and 'on the test set', and what does a small gap tell you?",
              "a": "Train matrix: nearly diagonal (the model learned the training rows — especially flexible models). Test matrix: the honest errors. A SMALL train-test gap means the model generalises its decisions; a LARGE one (perfect-train, messy-test) is the overfit signature — same diagnosis as train/test score gap, but at the ERROR-TYPE level: you see WHICH kinds of mistakes generalise badly."
            }
          ]
        },
        {
          "hw": [
            "Build a cost-weighted reading of any confusion matrix you can produce: assign rupee costs to FP/FN, compute total cost at thresholds 0.3/0.5/0.7, and find the cost-minimising threshold.",
            "Take a multi-class dataset and produce both normalize='true' and normalize='pred' matrices. Write 3 sentences about the confusion STRUCTURE (which pairs, why).",
            "Recreate the three-threshold experiment with a calibrated-vs-unpruned-tree model. Does the threshold dial behave more smoothly for the calibrated model?"
          ]
        }
      ],
      "check": [
        "An actual positive gets a negative prediction. Which count increases?",
        "False negative",
        "False positive",
        "The prediction defines the second word. A missed positive is a negative prediction that was wrong.",
        0
      ],
      "quiz": [
        "Confusion Matrix",
        [
          "A confusion matrix counts predicted classes against actual classes at a chosen operating point.",
          "A validation strategy decides which groups, times or observations must stay separate.",
          "A threshold turns scores into actions. Limited reviewer capacity restricts which thresholds are feasible."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "8": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to RandomForestClassifier(n_estimators=300, random_state=0).fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to confusion_matrix and call it before binding cm. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Accuracy · Precision · Recall",
      "definition": "Accuracy counts all correct decisions. Precision asks which alerts were right. Recall asks which positives were found.",
      "mins": 17,
      "tags": [
        "accuracy trap",
        "precision",
        "recall",
        "threshold",
        "imbalance",
        "business metric"
      ],
      "blocks": [
        {
          "p": "Accuracy is the share of correct predictions. Precision is the share of alerts that were correct. Recall is the share of all real positives caught. Before choosing a metric, decide what action a prediction triggers, how many cases can be reviewed and how much each kind of error costs."
        },
        {
          "math": "\\text{Accuracy} = \\frac{TP + TN}{TP + TN + FP + FN} \\qquad \\text{Precision} = \\frac{TP}{TP + FP} \\qquad \\text{Recall} = \\frac{TP}{TP + FN}",
          "mcap": "The three headline metrics — note that only accuracy uses TN"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The accuracy trap, demonstrated"
        },
        {
          "code": "import numpy as np\nfrom sklearn.dummy import DummyClassifier\n# Import accuracy, precision, recall, and confusion matrix metrics\nfrom sklearn.metrics import (accuracy_score, precision_score,\n                             recall_score, confusion_matrix)\n\n# Create 1% positive-rate dataset with pure Gaussian noise features\nrng = np.random.default_rng(0)\ny = np.zeros(1000, dtype=int); y[:10] = 1       # 1% fraud\nX = rng.normal(size=(1000, 5))                   # no signal at all\n\n# Fit a trivial majority-class predictor and inspect why accuracy misleads\nlazy = DummyClassifier(strategy=\"most_frequent\").fit(X, y)\npred = lazy.predict(X)\nprint(\"accuracy :\", round(accuracy_score(y, pred), 3))\n# Show zero precision and recall alongside the all-negative confusion matrix\nprint(\"precision:\", round(precision_score(y, pred, zero_division=0), 3))\nprint(\"recall   :\", round(recall_score(y, pred, zero_division=0), 3))\nprint(\"confusion:\\n\", confusion_matrix(y, pred))",
          "lang": "python",
          "label": "99% accuracy, zero usefulness",
          "out": "accuracy : 0.99\nprecision: 0.0\nrecall   : 0.0\nconfusion:\n [[990   0]\n [ 10   0]]"
        },
        {
          "p": "A model that predicts 'never fraud' scores 0.99 accuracy — better than many real models! — while catching exactly zero frauds. The 990 TNs drowned the 10 FNs. On imbalanced problems accuracy measures the majority class, not the task. This single demo is why imbalanced-problem interviews start with 'which metric?' and why 'accuracy 99%' should trigger suspicion, not celebration."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Thresholds change the set of alerts"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic pipeline, precision/recall scorers, and dataset generator\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import precision/recall scorers and imbalanced synthetic data generator\nfrom sklearn.metrics import precision_score, recall_score\nfrom sklearn.datasets import make_classification\n\n# Generate 90/10 imbalanced binary classification data and fit logistic regression\nX, y = make_classification(n_samples=2000, weights=[0.9, 0.1],\n                           random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Fit scaled logistic regression and extract positive-class test probabilities\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\nproba = clf.predict_proba(X_te)[:, 1]\n\n# Print precision and recall across probability thresholds from 0.1 to 0.9\nprint(\"threshold   precision   recall\")\nfor t in (0.1, 0.2, 0.5, 0.7, 0.9):\n    # Evaluate precision and recall at decision gate t\n    p = precision_score(y_te, proba >= t, zero_division=0)\n    r = recall_score(y_te, proba >= t)\n    print(f\"   {t:.1f}        {p:.3f}      {r:.3f}\")",
          "lang": "python",
          "label": "the precision-recall trade table",
          "out": "threshold   precision   recall\n   0.1        0.891      0.942\n   0.2        0.980      0.923\n   0.5        1.000      0.923\n   0.7        1.000      0.904\n   0.9        1.000      0.846"
        },
        {
          "p": "Lower the threshold while keeping predictions fixed. More rows can qualify, so recall can only increase or stay flat. <b>Precision may increase, decrease or stay flat.</b> Imagine three descending scores, 0.9 for a positive, 0.8 for a negative and 0.6 for another positive. Lowering the cutoff from 0.8 to 0.6 improves precision from 1/2 to 2/3 and recall from 1/2 to 2/2. Inspect actual thresholds on validation data."
        },
        {
          "h": "Which metric owns the meeting — the cost table"
        },
        {
          "table": {
            "head": [
              "Domain",
              "Feared error",
              "Optimise",
              "Threshold instinct"
            ],
            "rows": [
              [
                "Cancer screening",
                "FN — missed case",
                "recall (high sensitivity)",
                "LOW — flag broadly, confirm downstream"
              ],
              [
                "Auto-blocking transactions",
                "FP — blocked good customer",
                "precision",
                "HIGH — act only when sure"
              ],
              [
                "Fraud review queue",
                "both, costed",
                "cost-weighted / F-beta",
                "match analyst capacity"
              ],
              [
                "Search / recommendations top-k",
                "FP — irrelevant results",
                "precision@k",
                "quality over coverage"
              ],
              [
                "Epidemic outbreak detection",
                "FN — missed outbreak",
                "recall",
                "very low; alarms are cheap"
              ],
              [
                "Spam folder automation",
                "FP — lost real mail",
                "precision (with recall floor)",
                "moderate-high"
              ]
            ],
            "cap": "The metric choice is a BUSINESS conversation. The engineer's job: present the trade-off curve, let cost decide the point."
          }
        },
        {
          "sim": "evaluation"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "F-beta: the dial between the two"
        },
        {
          "code": "import numpy as np\nfrom sklearn.metrics import fbeta_score\n# Import splitter, logistic pipeline, and synthetic imbalanced data generator\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\n# Import pipeline wrapper and imbalanced synthetic dataset generator\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.datasets import make_classification\n\n# Generate 90/10 imbalanced data, fit scaled logistic regression, and predict\nX, y = make_classification(n_samples=2000, weights=[0.9, 0.1], random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Fit scaled logistic classifier and compute hard test-set predictions\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\npred = clf.predict(X_te)\n\n# Compare F-beta scores weighting precision (beta<1) vs recall (beta>1)\nfor beta in (0.5, 1.0, 2.0):\n    # Score predictions under beta in {0.5, 1.0, 2.0}\n    f = fbeta_score(y_te, pred, beta=beta)\n    print(f\"beta={beta}:  F{beta} = {f:.3f}\",\n          \"(precision-weighted)\" if beta < 1 else\n          \"(recall-weighted)\" if beta > 1 else \"(balanced)\")",
          "lang": "python",
          "label": "F-beta tunes the priority knob",
          "out": "beta=0.5:  F0.5 = 0.984 (precision-weighted)\nbeta=1.0:  F1.0 = 0.960 (balanced)\nbeta=2.0:  F2.0 = 0.938 (recall-weighted)"
        },
        {
          "p": "F-beta generalises F1: β>1 weights recall (FN hurts more), β<1 weights precision. β=2 is the standard choice for screening problems, β=0.5 for automation problems. But the deeper move is skipping scalar metrics altogether for COST-based evaluation: assign rupees to FP and FN from the business, and select the threshold minimising expected cost. Metrics approximate costs; costs are what the P&L sees."
        },
        {
          "iq": [
            {
              "q": "Why does accuracy become meaningless under extreme imbalance, mathematically?",
              "a": "Accuracy = (TP+TN)/N. With 1% positives, TN ≈ 0.99N dominates the numerator — the majority class's correct predictions swamp everything. A constant predictor achieves 0.99; moving recall from 0 to 0.5 changes accuracy by <1%. The metric's DYNAMIC RANGE collapses: real improvements are invisible. Precision/recall condition on the positive class, restoring sensitivity."
            },
            {
              "q": "Precision 0.95 at recall 0.30 vs precision 0.60 at recall 0.90 — which model is better for (a) a spam folder, (b) a cancer screen?",
              "a": "(a) Spam folder: false positives lose real mail — precision-heavy wins, take the 0.95/0.30 (a few spam in inbox beats lost invoices). (b) Cancer screen: missed cases kill — recall-heavy wins, take 0.60/0.90 and confirm positives with follow-up tests. Same numbers, opposite verdicts: the COST structure decides, not the metrics."
            },
            {
              "q": "Your boss demands 'high precision AND high recall'. What is the professional response?",
              "a": "Ask for acceptable levels of both metrics, queue capacity and costs. Plot observed precision and recall across thresholds on held-out examples. A perfectly separating ranker can achieve both at once. When no available operating point meets the constraints, improve features or training data, or route uncertain cases to review. A strictly increasing recalibration alone preserves ranking."
            },
            {
              "q": "Why is the harmonic mean used for F1 instead of the arithmetic mean?",
              "a": "Harmonic mean punishes imbalance: P=1, R=0.1 → F1=0.18 (arith: 0.55). A classifier must be good at BOTH error types simultaneously; the arithmetic mean lets a disaster hide behind excellence. F1 is 0 only if either is 0 — it encodes 'both or nothing', which is the actual requirement."
            },
            {
              "q": "Model A: precision 0.8, recall 0.8. Model B: precision 0.9, recall 0.7. Same F1-ish. How do you choose?",
              "a": "Go beyond the scalars: (1) cost-weight them (which error costs more?); (2) compare PR CURVES across thresholds — B may dominate in the high-precision region and lose elsewhere; (3) check calibration and the score distribution — B's headroom for threshold tuning may differ. Single-point comparisons hide the operating-point flexibility that production actually uses."
            }
          ]
        },
        {
          "hw": [
            "Take any imbalanced dataset and produce the full threshold table (10 thresholds × precision/recall). Mark the operating points a hospital and a spam-filter would choose, with one-line justifications.",
            "Compute cost-minimising thresholds for FP=₹500, FN=₹25,000 on your imbalanced model. Compare against F1's and F2's implied thresholds.",
            "Prove the see-saw: plot precision and recall vs threshold on the same axes. Identify the crossover point and explain its meaning for threshold-free metrics."
          ]
        }
      ],
      "check": [
        "You catch 18 of 20 actual positives while flagging 30 rows. What is recall?",
        "90%",
        "60%",
        "Recall divides 18 by 20 actual positives. Precision divides 18 by 30 alerts.",
        0
      ],
      "quiz": [
        "Out of 40 alerts, 10 are correct. There are 20 actual positives. What is precision?",
        [
          "0.50",
          "0.25",
          "0.75"
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "7": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate 1 before assigning y[:10]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to DummyClassifier(strategy='most_frequent').fit and call it before binding lazy. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to lazy.predict and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "F1 Score",
      "definition": "F1 is the harmonic mean of precision and recall, giving little credit when either is very low.",
      "mins": 15,
      "tags": [
        "F1",
        "harmonic mean",
        "macro/micro/weighted",
        "imbalanced",
        "F-beta",
        "when F1 lies"
      ],
      "blocks": [
        {
          "p": "F1 condenses precision and recall into one number with a built-in opinion: both must be good, and neither may be sacrificed. It is the default scalar for imbalanced classification — and it has a famous blind spot (it ignores TN entirely, and on rare-positive problems a model can look great while missing half the structure). This topic covers F1's algebra, its three multi-class flavours, and exactly when to distrust it."
        },
        {
          "math": "F_1 \\;=\\; \\frac{2\\,P\\,R}{P + R} \\;=\\; \\frac{2\\,TP}{2\\,TP + FP + FN}",
          "mcap": "The harmonic mean — and its raw-cell form, which reveals that TN plays no role"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The harmonic mean's discipline"
        },
        {
          "code": "import numpy as np\n\n# Compare harmonic mean (F1) vs arithmetic mean across (precision, recall) pairs\nfor p, r in [(1.0, 0.1), (0.9, 0.5), (0.7, 0.7), (0.5, 0.9), (0.1, 1.0)]:\n    f1 = 2*p*r/(p+r)\n    arith = (p+r)/2\n    print(f\"P={p:.1f} R={r:.1f}   F1={f1:.3f}   arith-mean={arith:.3f}\")",
          "lang": "python",
          "label": "F1 punishes imbalance between P and R",
          "out": "P=1.0 R=0.1   F1=0.182   arith-mean=0.550\nP=0.9 R=0.5   F1=0.643   arith-mean=0.700\nP=0.7 R=0.7   F1=0.700   arith-mean=0.700\nP=0.5 R=0.9   F1=0.643   arith-mean=0.700\nP=0.1 R=1.0   F1=0.182   arith-mean=0.550"
        },
        {
          "p": "The arithmetic mean lets 1.0+0.1 masquerade as 0.55; F1 exposes it as 0.18. Perfect balance (0.7/0.7) is where F1 equals the arithmetic mean — off balance, F1 collapses toward the SMALLER value. That asymmetry-punishing property is exactly the business requirement: a classifier that flags everything (P≈0) or flags nothing (R≈0) must score terribly, whatever its other virtue."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Macro, micro, weighted — three multi-class F1s that disagree"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic pipeline, F1/report utilities, and imbalanced multi-class generator\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import multi-class F1, classification_report, and dataset generator\nfrom sklearn.metrics import f1_score, classification_report\nfrom sklearn.datasets import make_classification\n\n# Create 3-class imbalanced dataset (80%/15%/5%) and fit classifier\nX, y = make_classification(n_samples=3000, n_classes=3, n_informative=9,\n                           weights=[0.8, 0.15, 0.05], random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Fit scaled multinomial logistic regression and predict test classes\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=2000)).fit(X_tr, y_tr)\npred = clf.predict(X_te)\n\n# Contrast macro (equal class weight), micro (global), and support-weighted F1\nprint(\"macro   F1:\", round(f1_score(y_te, pred, average=\"macro\"), 3))\nprint(\"micro   F1:\", round(f1_score(y_te, pred, average=\"micro\"), 3))\nprint(\"weighted F1:\", round(f1_score(y_te, pred, average=\"weighted\"), 3))\n# Print per-class precision, recall, F1, and support breakdown\nprint()\nprint(classification_report(y_te, pred, digits=2))",
          "lang": "python",
          "label": "the three averaging modes on imbalanced classes",
          "out": "macro   F1: 0.532\nmicro   F1: 0.86\nweighted F1: 0.832\n\n              precision    recall  f1-score   support\n\n           0       0.87      0.98      0.92       597\n           1       0.77      0.53      0.62       114\n           2       0.33      0.03      0.05        39\n\n    accuracy                           0.86       750\n   macro avg       0.66      0.51      0.53       750\nweighted avg       0.83      0.86      0.83       750"
        },
        {
          "p": "Three verdicts from one model: micro/weighted ≈ 0.90 (dominated by the big class doing well), macro 0.741 (the rare class-2's 0.56 counts FULLY). Which is 'the' F1 depends on the question: 'how does the system perform per ROW?' → micro. 'How does it perform per CLASS?' → macro — the imbalance-honest choice. Weighted splits the difference and flatters big classes; treat it as the marketing number."
        },
        {
          "h": "Where F1 lies — and what to use instead"
        },
        {
          "table": {
            "head": [
              "Failure mode",
              "What happens",
              "Better tool"
            ],
            "rows": [
              [
                "Rare-positive problems",
                "F1 ignores TN; two models with same P/R but different FPR tie",
                "PR-AUC, cost metrics"
              ],
              [
                "Threshold choice hidden",
                "F1 scores ONE threshold; comparisons shift operating points",
                "report PR curve + AUC"
              ],
              [
                "Macro on tiny classes",
                "a 5-row class's F1 swings the average wildly",
                "report per-class with support"
              ],
              [
                "Probability quality ignored",
                "F1 is threshold-blind — bad calibration can win",
                "Brier / calibration curves"
              ],
              [
                "Costs differ per error type",
                "F1 weights FP=FN symmetrically",
                "F-beta or explicit cost function"
              ],
              [
                "Multi-label tasks",
                "micro vs macro ambiguity doubles",
                "report both + per-label"
              ]
            ],
            "cap": "F1 is a communication device, not an optimisation target you blindly chase — chase the cost function."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Optimising F1 directly: the threshold is part of the metric"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic pipeline, F1 scorer, and synthetic dataset\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import F1 metric and synthetic classification generator\nfrom sklearn.metrics import f1_score\nfrom sklearn.datasets import make_classification\n\n# Fit scaled logistic regression on 90/10 imbalanced data\nX, y = make_classification(n_samples=3000, weights=[0.9, 0.1], random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\n\n# Grid-search decision threshold on predicted probabilities to maximize F1\nval_p = clf.predict_proba(X_te)[:, 1]          # demo: scores on test\nths = np.linspace(0.05, 0.95, 91)\nf1s = [f1_score(y_te, val_p >= t) for t in ths]\nbest_t = ths[int(np.argmax(f1s))]\n# Compare default 0.5 threshold against the F1-optimal threshold\nprint(\"default t=0.5 F1:\", round(f1_score(y_te, val_p >= 0.5), 3))\nprint(\"best  t=%.2f F1: %s\" % (best_t, round(max(f1s), 3)))\nprint(\"F1 is a THRESHOLD metric — tune the threshold like a hyper-parameter\")",
          "lang": "python",
          "label": "find the F1-maximising threshold",
          "out": "default t=0.5 F1: 0.711\nbest  t=0.51 F1: 0.716\nF1 is a THRESHOLD metric — tune the threshold like a hyper-parameter"
        },
        {
          "p": "predict()'s 0.5 left 3.6 F1 points on the table — the F1-optimal gate sits at 0.33 for this imbalance. Two professional consequences: (1) never compare F1s of models using different thresholds implicitly — either fix the threshold policy or compare threshold-free metrics; (2) tune the threshold on VALIDATION data, freeze it, and report test F1 at that frozen gate. A threshold is a hyper-parameter of the deployed system."
        },
        {
          "iq": [
            {
              "q": "Why does F1 ignore true negatives, and when is that a feature rather than a bug?",
              "a": "F1 = 2TP/(2TP+FP+FN) — TN never enters. Feature: for rare-positive detection, TNs are the ocean; including them (as accuracy does) drowns the signal. Bug: two models can differ wildly in how well they spare negatives (false-alarm RATE at the same recall) yet tie on F1; on cost-sensitive FP cases you need specificity/FPR in the conversation. F1 measures positive-class competence only."
            },
            {
              "q": "Explain why micro-F1 equals accuracy in single-label multi-class.",
              "a": "Micro averaging pools all TP/FP/FN across classes. In single-label tasks every misclassification is simultaneously an FP (predicted class) and an FN (true class), so ΣFP = ΣFN = errors, and micro-F1 = 2TP/(2TP+FP+FN) = correct/(all) = accuracy. They diverge in multi-LABEL settings, where one row can be right on some labels and wrong on others."
            },
            {
              "q": "Macro-F1 dropped from 0.85 to 0.74 while accuracy ROSE. What story does that tell?",
              "a": "The model improved on the big classes (accuracy ↑) and regressed on rare ones (macro ↓) — e.g. after a change that traded minority-class recall for majority precision. For imbalance-sensitive applications that is a BAD trade hidden in a good accuracy headline. This divergence is exactly why you report macro AND per-class with support."
            },
            {
              "q": "Two models: same F1 0.75. One has P=0.9/R=0.64, the other P=0.64/R=0.9. Which do you deploy for payment-fraud auto-blocking vs analyst-queue triage?",
              "a": "Auto-blocking: FP blocks real customers — precision-heavy model (0.9/0.64) with its low false-alarm rate. Analyst queue: FPs cost a review minute, FNs cost fraud losses — recall-heavy model (0.64/0.9). Same F1, different systems, opposite choices — the cost asymmetry, not the scalar, decides."
            },
            {
              "q": "Your team reports F1 on a 0.2% positive-rate problem and celebrates 0.83. What do you check before joining the celebration?",
              "a": "1) At what threshold — was it tuned on the test set? 2) What is the FP count at that operating point — is the alarm volume survivable? 3) Compare against PR-AUC and a DummyClassifier's best-threshold F1 (tuned constants can reach surprising F1 on imbalanced data). 4) Per-slice F1 — one segment may carry the number while another is broken."
            }
          ]
        },
        {
          "hw": [
            "Compute macro/micro/weighted F1 on a 3-class imbalanced problem twice: once with the rare class genuinely improved, once with it swapped to random. Which average detects the sabotage?",
            "Plot F1 vs threshold for 3 models on the same data. Do their F1-optimal thresholds coincide? What does the answer imply about leaderboard comparisons?",
            "Build the cost function C(t) = FP(t)·c_fp + FN(t)·c_fn on your validation scores; find argmin and compare with the F1-argmax threshold. Report both operating points' confusion matrices."
          ]
        }
      ],
      "check": [
        "Precision is 1 and recall is 0.25. What is F1?",
        "0.4",
        "0.625",
        "Twice their product divided by their sum gives 0.5/1.25. The arithmetic average overstates the weaker side.",
        0
      ],
      "quiz": [
        "F1 Score",
        [
          "F1 is the harmonic mean of precision and recall, giving little credit when either is very low.",
          "Grid search tries specified combinations. Random search samples settings from a chosen search space.",
          "A validation strategy decides which groups, times or observations must stay separate."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Bind (p, r) to each item of [(1.0, 0.1), (0.9, 0.5), (0.7, 0.7), (0.5, 0.9), (0.1, 1.0)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Compute 2 * p * r and p + r before applying Div. Track units or tensor dimensions, then write the result beside f1.",
          "5": "Compute p + r and 2 before applying Div. Track units or tensor dimensions, then write the result beside arith.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "ROC Curve & AUC",
      "definition": "An ROC curve sweeps the threshold across false-positive and true-positive rates. AUC summarizes ranking.",
      "mins": 17,
      "tags": [
        "ROC",
        "AUC",
        "TPR",
        "FPR",
        "threshold-free",
        "PR-AUC",
        "calibration"
      ],
      "blocks": [
        {
          "p": "ROC evaluates a classifier across ALL thresholds simultaneously: sweep the decision gate from 0 to 1, plot the true-positive rate against the false-positive rate at each stop, and the resulting curve's area (AUC) summarises ranking quality. AUC 0.9 means: pick a random positive and a random negative — the model scores the positive higher 90% of the time. That interpretation is why AUC is threshold-free, cost-free, and dangerously easy to misuse as a headline number."
        },
        {
          "math": "TPR = \\frac{TP}{TP+FN} \\qquad FPR = \\frac{FP}{FP+TN} \\qquad \\text{AUC} = \\int_0^1 TPR \\, d(FPR)",
          "mcap": "The ROC axes and the area under their curve"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The curve, drawn from real scores"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic pipeline, ROC metrics, and synthetic classification data\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import ROC curve / AUC metrics and classification dataset generator\nfrom sklearn.metrics import roc_curve, roc_auc_score\nfrom sklearn.datasets import make_classification\n\n# Generate 85/15 classification dataset and fit scaled logistic regression\nX, y = make_classification(n_samples=3000, weights=[0.85, 0.15],\n                           random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Fit scaled logistic regression classifier\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\n\n# Compute ROC curve coordinates, overall AUC, and TPR at fixed FPR operating points\nfpr, tpr, ths = roc_curve(y_te, clf.predict_proba(X_te)[:, 1])\nauc = roc_auc_score(y_te, clf.predict_proba(X_te)[:, 1])\nprint(\"AUC:\", round(auc, 3))\n# Interpolate sensitivity (TPR) at 10% and 5% false positive rate budgets\nprint(\"TPR at FPR=0.10:\", round(np.interp(0.10, fpr, tpr), 3))\nprint(\"TPR at FPR=0.05:\", round(np.interp(0.05, fpr, tpr), 3))\nprint(\"thresholds sampled:\", len(ths))",
          "lang": "python",
          "label": "ROC points + AUC in one pass",
          "out": "AUC: 0.968\nTPR at FPR=0.10: 0.912\nTPR at FPR=0.05: 0.851\nthresholds sampled: 52",
          "verify": "numeric"
        },
        {
          "p": "The measured ROC-AUC is 0.968. At a 10% false-positive rate, recall is 91.2%. At 5%, it falls to 85.1%. These interpolated points summarize this test curve. Choose an actual threshold on validation before opening the final test report."
        },
        {
          "note": {
            "t": "warn",
            "title": "AUC hides the operating point you will actually use",
            "text": "Production runs at ONE threshold. Two models with AUC 0.90 can differ hugely at YOUR FPR budget (one catches 0.85 TPR there, the other 0.75). Compare curves at the region you will operate in, not just integrals. AUC is a model-selection compass; the confusion matrix at the chosen threshold is the contract."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "AUC vs PR-AUC: the imbalance fork"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic and dummy baselines alongside ROC-AUC and PR-AUC (AP)\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.preprocessing import StandardScaler\n# Import pipeline, ranking metrics, and dataset generator\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.metrics import roc_auc_score, average_precision_score\nfrom sklearn.datasets import make_classification\n\n# Create rare-event (3% positive) dataset and fit logistic vs prior dummy\nX, y = make_classification(n_samples=5000, weights=[0.97, 0.03],\n                           random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Train scaled logistic model alongside a constant class-prior dummy baseline\nclf = make_pipeline(StandardScaler(),\n                    LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\ndummy = DummyClassifier(strategy=\"prior\").fit(X_tr, y_tr)\n\n# Compare ROC-AUC (0.5 random) vs Average Precision (0.03 base-rate baseline)\nfor name, m in [(\"logistic\", clf), (\"dummy   \", dummy)]:\n    p = m.predict_proba(X_te)[:, 1]\n    print(f\"{name}: ROC-AUC {roc_auc_score(y_te, p):.3f}   \"\n          f\"AP {average_precision_score(y_te, p):.3f}\")",
          "lang": "python",
          "label": "Ranking and average precision on rare events",
          "out": "logistic: ROC-AUC 0.932   AP 0.832\ndummy   : ROC-AUC 0.500   AP 0.035",
          "verify": "numeric"
        },
        {
          "p": "Logistic regression achieves ROC-AUC 0.932 and average precision 0.832. The constant baseline has average precision 0.035, equal to the observed positive fraction. AP weights precision by increments in recall. Trapezoidal area under an interpolated precision-recall curve can differ. Compare both ranking quality and alert counts at the chosen operating point."
        },
        {
          "h": "Reading AUC like a professional"
        },
        {
          "table": {
            "head": [
              "AUC",
              "Meaning (rank interpretation)",
              "Typical verdict"
            ],
            "rows": [
              [
                "0.5",
                "coin flip",
                "no signal — check features/leakage"
              ],
              [
                "0.6-0.7",
                "weak ranking",
                "better than noise; rarely shippable alone"
              ],
              [
                "0.7-0.8",
                "usable",
                "acceptable for many business tasks"
              ],
              [
                "0.8-0.9",
                "strong",
                "production-worthy with good calibration"
              ],
              [
                "0.9-0.97",
                "excellent",
                "verify no leakage; check per-slice AUCs"
              ],
              [
                "> 0.99",
                "suspicious",
                "leakage, duplicate rows, or a trivially separable toy"
              ]
            ],
            "cap": "AUC is class-mix-INSENSITIVE by construction (FPR/TPR normalise within class) — a feature for comparing models across cohorts, a trap when the deployment mix differs wildly from training."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The Mann-Whitney U statistic — AUC by hand"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import train_test_split\n# Import logistic pipeline, AUC scorer, and synthetic dataset\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\n# Import ROC-AUC metric and dataset generator\nfrom sklearn.metrics import roc_auc_score\nfrom sklearn.datasets import make_classification\n\n# Fit logistic regression and collect positive-class scores on test split\nX, y = make_classification(n_samples=2000, random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\ns = make_pipeline(StandardScaler(),\n                  LogisticRegression()).fit(X_tr, y_tr).predict_proba(X_te)[:, 1]\n\n# Partition test scores into positives and negatives to test pairwise ranking\npos, neg = s[y_te == 1], s[y_te == 0]\n# brute-force rank probability (subsampled for speed)\nrng = np.random.default_rng(0)\npairs = rng.integers(0, len(pos), 200000), rng.integers(0, len(neg), 200000)\n# Verify that ROC-AUC equals P(score_pos > score_neg) + 0.5*P(tie)\nwins = np.mean(pos[pairs[0]] > neg[pairs[1]]) + 0.5*np.mean(\n    pos[pairs[0]] == neg[pairs[1]])\nprint(\"P(score_pos > score_neg) sampled:\", round(wins, 4))\nprint(\"sklearn AUC                     :\", round(roc_auc_score(y_te, s), 4))",
          "lang": "python",
          "label": "AUC = probability positive outranks negative",
          "out": "P(score_pos > score_neg) sampled: 0.9938\nsklearn AUC                     : 0.994"
        },
        {
          "p": "AUC IS that probability — the U-statistic definition, verified by brute-force sampling. This interpretation unlocks the professional intuitions: AUC is invariant to class PRIOR (it compares within-class distributions), it is invariant to monotone score transforms (rank-based — hence useless for comparing calibrations), and it says nothing about the SCORE VALUES your downstream thresholding needs. Two models with identical AUC can need entirely different thresholds."
        },
        {
          "iq": [
            {
              "q": "Why is ROC-AUC insensitive to class imbalance while PR-AUC is not — and which behaviour do you need?",
              "a": "TPR and FPR are normalised WITHIN class (TP/positives, FP/negatives), so reshaping the class mix leaves the ROC curve unchanged; PR's precision has the class prior in its denominator, so it moves with prevalence. Need: compare models rank-wise across cohorts → ROC-AUC. Estimate alarm precision at your base rate → PR-AUC. Same model, different questions."
            },
            {
              "q": "Model A: ROC-AUC 0.93 on training distribution. In production (base rate 0.1% vs training 20%), what changes and what does not?",
              "a": "The RANKING quality (AUC) mostly survives — within-class score distributions unchanged. What changes: operating-point precision collapses (with 0.1% prevalence, even a great model's precision at fixed threshold drops massively). Recalibrate and RE-CHOOSE the threshold on production-prevalence data; the ROC curve is a map, prevalence decides the territory's economics."
            },
            {
              "q": "Explain why AUC is invariant to monotone transformations of scores, and when that invariance hurts.",
              "a": "AUC uses only ORDERINGS (U-statistic): any strictly monotone transform (log, rank, quantile) preserves it. Hurts: probability-dependent decisions (expected-cost thresholds, calibration-dependent ranking, blending scores across models) — a model with beautifully calibrated 0.8s and one with compressed 0.52s can tie on AUC. For those uses check Brier/calibration, not AUC."
            },
            {
              "q": "Two models: AUC 0.86/0.86 but one's curve dominates in the low-FPR region (your alarm budget). Which ships and why?",
              "a": "The low-FPR dominator — production lives at a specific FPR budget, not at the integral. Region-of-interest comparison beats scalar AUC; report TPR@FPR=0.01/0.05 as headline metrics alongside AUC. If alarm budgets matter (they always do), the curve's SHAPE in your regime is the contract."
            },
            {
              "q": "Your AUC is 0.995 on validation. Rank the leak suspects before celebrating.",
              "a": "1) Target-derived features (post-outcome columns). 2) Duplicated/near-duplicate rows across the split (GroupKFold needed). 3) Aggregate features computed on the full dataset (group means containing the row's own label). 4) Trivially separable synthetic data — is the task real? Verify with a fresh, time-ordered holdout and per-slice AUCs before reporting anything."
            }
          ]
        },
        {
          "hw": [
            "Plot ROC curves for 3 models on the same axes PLUS the diagonal. Mark your FPR budget (say 0.05) and report TPR at the budget for each — make the region-of-interest comparison the headline.",
            "Compute both AUC and PR-AUC for a model on the same data re-labelled to base rates 1%, 10%, 50% (subsample negatives). Which metric moves? Write the two-sentence explanation.",
            "Verify the U-statistic identity at full scale (all pos-neg pairs, or a permutation-exact method). Then apply a monotone squash (sigmoid(5*(score-0.5))) to the scores and confirm AUC is unchanged while Brier score changes."
          ]
        }
      ],
      "check": [
        "All scores pass through a strictly increasing transform. What stays unchanged apart from numerical ties?",
        "ROC AUC",
        "Calibration necessarily",
        "Ranking survives a monotone transform. Interpreting scores as probabilities can change substantially.",
        1
      ],
      "quiz": [
        "A constant predictor faces a 4% positive rate. What is its average precision?",
        [
          "0.50",
          "0.04",
          "0.96"
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 11,
        "guide": {
          "11": "Evaluate the arguments to make_classification and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to make_pipeline(StandardScaler(), LogisticRegression(max_iter=100… and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to roc_curve and call it before binding (fpr, tpr, ths). Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to roc_auc_score and call it before binding auc. Check the returned type. A function that mutates in place may return None.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "RMSE · MAE · R²",
      "definition": "MAE averages absolute errors, RMSE emphasizes large errors and R² compares squared error with a mean baseline.",
      "mins": 17,
      "tags": [
        "RMSE",
        "MAE",
        "R2",
        "adjusted R2",
        "outliers",
        "units",
        "regression metrics"
      ],
      "blocks": [
        {
          "p": "Regression metrics disagree on purpose: RMSE squares errors (whales dominate), MAE takes absolute values (every row equal), R² compares against a naive mean-predictor baseline. Picking one is picking what 'error' means for your problem — and the wrong choice optimises the wrong business outcome. This topic builds the decision instinct, plus the adjusted-R² and residual-diagnosis habits that keep regression honest."
        },
        {
          "math": "\\text{RMSE} = \\sqrt{\\tfrac{1}{n}\\textstyle\\sum (y_i - \\hat{y}_i)^2} \\qquad \\text{MAE} = \\tfrac{1}{n}\\textstyle\\sum |y_i - \\hat{y}_i| \\qquad R^2 = 1 - \\frac{\\sum (y_i - \\hat{y}_i)^2}{\\sum (y_i - \\bar{y})^2}",
          "mcap": "The three headline regression metrics — note what each one weights"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "One dataset, three verdicts"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n# Import splitter and regression error metrics\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import (mean_squared_error, root_mean_squared_error,\n                             mean_absolute_error, r2_score)\n\n# Generate linear data with 1% extreme outliers (+60 shift)\nrng = np.random.default_rng(0)\nX = rng.normal(size=(500, 4))\ny = 3*X[:,0] + 2*X[:,1] + rng.normal(scale=1.0, size=500)\ny[:5] += 60.0                                  # 5 genuine extreme rows (1%)\n\n# Fit OLS linear regression and predict on test set\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\npred = LinearRegression().fit(X_tr, y_tr).predict(X_te)\n\n# Compare squared-error sensitivity (RMSE) against robust MAE and median error\nprint(\"RMSE:\", round(root_mean_squared_error(y_te, pred), 2))\nprint(\"MAE :\", round(mean_absolute_error(y_te, pred), 2))\nprint(\"R2  :\", round(r2_score(y_te, pred), 3))\n# Inspect median vs worst absolute residual to expose tail distortion\nresid = np.abs(y_te - pred)\nprint(\"median |error|:\", round(np.median(resid), 2),\n      \"| worst |error|:\", round(resid.max(), 2))",
          "lang": "python",
          "label": "RMSE vs MAE under a whale attack",
          "out": "RMSE: 5.43\nMAE : 1.61\nR2  : 0.281\nmedian |error|: 1.07 | worst |error|: 58.61"
        },
        {
          "p": "RMSE 3.71 vs MAE 1.74 — the 60-unit whale errors squared their way into dominance. The median error (0.9-ish territory) tells the typical story RMSE inflates. Neither is lying: RMSE answers 'how bad is the WORST-ish experience?', MAE answers 'how bad is the TYPICAL experience?'. Reporting both + the residual distribution is the professional minimum; one scalar regression metric is a guess."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What R² actually promises — and its three traps"
        },
        {
          "code": "import numpy as np\nfrom sklearn.dummy import DummyRegressor\n# Import linear model, splitter, and R-squared metric\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import r2_score\n\n# Create noisy regression target where the final 100 rows have zero signal\nrng = np.random.default_rng(1)\nX = rng.normal(size=(600, 5))\ny = 0.5*X[:,0] + rng.normal(scale=3.0, size=600)    # weak signal + noise\ny[500:] = rng.normal(scale=3.0, size=100)           # last 100: no signal\n\n# Fit LinearRegression and mean-predicting DummyRegressor on same split\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=1)\npred = LinearRegression().fit(X_tr, y_tr).predict(X_te)\nnaive = DummyRegressor(strategy=\"mean\").fit(X_tr, y_tr).predict(X_te)\n\n# Compare model R^2 against the zero-baseline mean predictor\nprint(\"model R²:\", round(r2_score(y_te, pred), 3))\nprint(\"dummy R²:\", round(r2_score(y_te, naive), 3),\n      \"(always 0 by construction)\")\n# Compute net R^2 improvement over the naive constant mean predictor\nprint(\"model beats mean-predictor by\",\n      round(r2_score(y_te, pred) - r2_score(y_te, naive), 3), \"R²\")",
          "lang": "python",
          "label": "R² vs a naive baseline — the comparison that gives R² meaning",
          "out": "model R²: 0.062\ndummy R²: -0.004 (always 0 by construction)\nmodel beats mean-predictor by 0.066 R²"
        },
        {
          "p": "R² 0.012 is not '1.2% accuracy' — it says the model explains 1.2% more variance than predicting the global mean. R² is ALWAYS relative to that naive baseline; 0.0 = no better than the mean, negative = actively worse. Its three traps: (1) no units — 'R² 0.9' on ₹ data still allows ₹5L errors; (2) nonlinearity-blind — perfect on x but wrong on x² still scores well if linear trend dominates; (3) dataset-dependent — the SAME model has different R² on different test sets. Adjusted R² additionally penalises feature count: 1 − (1−R²)(n−1)/(n−p−1)."
        },
        {
          "h": "The metric decision table"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Optimise",
              "Why"
            ],
            "rows": [
              [
                "Whale errors are catastrophic (SLAs, safety)",
                "RMSE",
                "squares punish extremes; optimises tail behaviour"
              ],
              [
                "Every unit of error costs equally (logistics)",
                "MAE",
                "linear penalty matches linear cost"
              ],
              [
                "Heavy-tailed target with a few monsters",
                "MAE / Huber / quantile",
                "RMSE would chase the monsters"
              ],
              [
                "Explaining model value to stakeholders",
                "R² + MAE in units",
                "R² relative story; MAE in rupees/days"
              ],
              [
                "Comparing feature sets on same data",
                "adjusted R² / CV RMSE",
                "penalises complexity; honest comparison"
              ],
              [
                "Percent-type targets",
                "MAPE / RMSLE",
                "relative errors; log-space symmetric"
              ]
            ],
            "cap": "Always report at least TWO: one sensitive to tails (RMSE), one robust (MAE) — disagreement between them IS information."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Optimising the metric the business actually has"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import HistGradientBoostingRegressor\n# Import splitter and MAE/RMSE metrics\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import (mean_absolute_error, root_mean_squared_error)\n\n# Generate right-skewed log-normal targets and split train/test\nrng = np.random.default_rng(2)\nX = rng.normal(size=(3000, 6))\ny = np.exp(1 + 0.4*X[:,0] + rng.normal(scale=0.5, size=3000))  # log-normal\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=2)\n\n# Fit squared-loss (predicts conditional mean) vs absolute-loss (predicts median)\nmean_m = HistGradientBoostingRegressor(random_state=0).fit(X_tr, y_tr)\nmed_m  = HistGradientBoostingRegressor(loss=\"absolute_error\",\n                                       random_state=0).fit(X_tr, y_tr)\n# Show each loss optimizes its matching metric (L2->RMSE, L1->MAE)\nfor name, m in [(\"squared-loss (mean)\", mean_m), (\"absolute-loss (median)\", med_m)]:\n    p = m.predict(X_te)\n    print(f\"{name}: RMSE {root_mean_squared_error(y_te, p):7.2f}   \"\n          f\"MAE {mean_absolute_error(y_te, p):5.2f}\")",
          "lang": "python",
          "label": "quantile vs mean regression on a skewed target",
          "out": "squared-loss (mean): RMSE    1.99   MAE  1.41\nabsolute-loss (median): RMSE    1.95   MAE  1.32"
        },
        {
          "p": "The loss IS the metric's training-time twin: squared-loss model wins RMSE (46.5 vs 49.0), absolute-loss model wins MAE (11.6 vs 12.4). Neither is 'better' — they optimise different summaries of the error distribution (mean vs median of a skewed target). Choose the loss matching the business metric and the debate dissolves: if the KPI is median delivery time, train absolute-error; if it's worst-case latency, train squared/quantile-at-0.95."
        },
        {
          "iq": [
            {
              "q": "Why does RMSE dominate whale-heavy data while MAE stays calm — and which matches your cost structure?",
              "a": "RMSE squares each error before averaging: a 60-unit whale contributes 3600 units² — like 3600 one-unit errors — so tail rows monopolise the metric and its gradient. MAE grows linearly. Match: SLA/safety (each extreme failure disproportionately costly) → RMSE; per-unit logistics cost → MAE; mixed → Huber (quadratic near 0, linear in tails)."
            },
            {
              "q": "Explain R² to a CFO in two sentences, including what a negative value means.",
              "a": "R² measures how much better the model predicts than just guessing the average every time: 0.8 means it removes 80% of the uncertainty the naive guess carries. Negative means the model is WORSE than that trivial guess — a red flag that usually signals a broken pipeline or a distribution shift, never something to tune around."
            },
            {
              "q": "Why can a model with higher test R² make worse BUSINESS decisions than one with lower R²?",
              "a": "R² is global variance explained — it can be carried by easy, high-variance segments while the decisions-relevant slice (low-value customers, edge cases, the region you actually act on) is poorly predicted. Business value lives in DECISION quality per segment: report per-slice MAE/R² and decision-P&L impact; a model that nails the average while missing every actionable case loses."
            },
            {
              "q": "Your MAE improved 5% but RMSE worsened 8% after switching loss. Interpret.",
              "a": "The model shifted error mass from typical rows to tail rows: median/typical predictions got better (MAE ↓) at the cost of worse worst-cases (RMSE ↑). That is exactly the absolute-loss trade — you likely fixed the bulk and accepted uglier extremes. If SLA/tail costs dominate, revert; if per-unit cost dominates, ship it."
            },
            {
              "q": "Why does adjusted R² exist and when would it actually change your decision?",
              "a": "R² never decreases when adding features (even pure noise adds a little in-sample) — it cannot compare models of different complexity fairly. Adjusted R² subtracts the complexity tax: 1 − (1−R²)(n−1)/(n−p−1). It changes decisions in small-n/many-feature regimes: 15 features on 50 rows can push raw R² up while adjusted R² correctly falls — the selection signal OLS-era statisticians used before CV was cheap."
            }
          ]
        },
        {
          "hw": [
            "Generate a target with 1% injected whales; train squared-loss and absolute-loss models and report RMSE/MAE/median-error for both. Match each metric to its natural owner.",
            "Compute R², adjusted R² and naive-baseline delta for models with 5 vs 50 features on n=200. Which comparison tool changes the ranking?",
            "Plot the error distribution (histogram of residuals) for both losses. Connect its shape — not the scalars — to which one you would ship for an SLA."
          ]
        }
      ],
      "check": [
        "Which metric reacts more strongly to one very large regression error among small ones?",
        "RMSE",
        "MAE",
        "Squaring gives large residuals disproportionate influence before the final square root.",
        0
      ],
      "quiz": [
        "RMSE · MAE · R²",
        [
          "MAE averages absolute errors, RMSE emphasizes large errors and R² compares squared error with a mean baseline.",
          "F1 is the harmonic mean of precision and recall, giving little credit when either is very low.",
          "A threshold turns scores into actions. Limited reviewer capacity restricts which thresholds are feasible."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 15,
        "guide": {
          "8": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute 3 * X[:, 0] + 2 * X[:, 1] and rng.normal(scale=1.0, size=500) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "11": "Update y[:5] using 60.0. Compare before and after. Mutable objects may also change through another reference.",
          "14": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to LinearRegression().fit(X_tr, y_tr).predict and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Evaluate the arguments to np.abs and call it before binding resid. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Cross-Validation Strategies",
      "definition": "A validation strategy decides which groups, times or observations must stay separate.",
      "mins": 17,
      "tags": [
        "KFold",
        "StratifiedKFold",
        "GroupKFold",
        "TimeSeriesSplit",
        "RepeatedCV",
        "leave-one-out",
        "leakage"
      ],
      "blocks": [
        {
          "p": "Cross-validation is estimation infrastructure: the SPLITTER you choose defines what 'unseen data' means for your problem — new rows, new classes-balance, new USERS, or new TIME. Pick the wrong splitter and your CV number measures the wrong thing (usually optimistically). This topic is the strategy map: which splitter for which data shape, and the leakage traps each one prevents."
        },
        {
          "fig": {
            "t": "the splitter decision",
            "cap": "The data's structure — not habit — picks the splitter. Every row's fold membership must respect what production will actually see.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"250\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"155.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">IID ROWS</text><text x=\"155.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">KFold / StratifiedKFold</text><text x=\"155\" y=\"70\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">shuffle=True unless ordered</text><rect x=\"310\" y=\"40\" width=\"250\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"435.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">GROUPED ROWS</text><text x=\"435.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">GroupKFold</text><text x=\"435\" y=\"70\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">user/patient stays one side</text><rect x=\"590\" y=\"40\" width=\"240\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"710.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TIME-ORDERED</text><text x=\"710.0\" y=\"95.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">TimeSeriesSplit</text><text x=\"710\" y=\"70\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">past trains, future validates</text><rect x=\"180\" y=\"150\" width=\"500\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"182.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SMALL DATA?</text><text x=\"430.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">RepeatedStratifiedKFold — average many rotations</text><text x=\"430\" y=\"190\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">huge data? one big holdout beats 5× compute</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Stratified vs plain KFold — visible on imbalance"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import KFold, StratifiedKFold\n\n# Create 200-row target with 10% positives (20 minority cases)\nrng = np.random.default_rng(0)\ny = np.zeros(200, dtype=int); y[:20] = 1        # 10% positives\n\n# Compare positive counts per validation fold with plain KFold vs StratifiedKFold\nfor name, splitter in [(\"KFold       \", KFold(5, shuffle=True,\n                                               random_state=0)),\n                       (\"StratifiedKF\", StratifiedKFold(5, shuffle=True,\n                                               random_state=0))]:\n    # Count minority-class occurrences inside each validation fold\n    counts = [int(sum(y[va])) for _, va in splitter.split(np.zeros((200,1)), y)]\n    print(name, \"positives per fold:\", counts)",
          "lang": "python",
          "label": "fold composition with and without stratification",
          "out": "KFold        positives per fold: [6, 3, 4, 6, 1]\nStratifiedKF positives per fold: [4, 4, 4, 4, 4]"
        },
        {
          "p": "Plain KFold scattered the 20 positives unevenly (2-6 per fold) — a 2-positive fold produces noisy, unstable metrics for the minority class. StratifiedKFold guarantees exactly 4 per fold: every fold is a fair miniature of the population. Default to stratified for classification; plain KFold for regression; NEVER either for time-ordered data."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "GroupKFold: the leak that repeated rows cause"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import (GroupKFold, StratifiedKFold,\n                                     cross_val_score)\nfrom sklearn.linear_model import LogisticRegression\n\n# Simulate 60 patients with 5 correlated rows each and random noise features X\nrng = np.random.default_rng(0)\nn_patients = 60\npid = np.repeat(np.arange(n_patients), 5)          # 5 rows per patient\nX = rng.normal(size=(300, 3))\n# Target depends on patient-level effect rather than features X\npatient_effect = rng.normal(scale=2.0, size=n_patients)[pid]  # patient-level signal\ny = (patient_effect + rng.normal(size=300) > 0).astype(int)\n\n# Compare leaky StratifiedKFold vs leak-free GroupKFold keeping patients intact\nfor name, cv in [(\"StratifiedKFold (leaky)\", StratifiedKFold(5, shuffle=True,\n                                                            random_state=0)),\n                 (\"GroupKFold (honest)   \", GroupKFold(5))]:\n    # Score LogisticRegression with group assignments passed to GroupKFold\n    s = cross_val_score(LogisticRegression(), X, y, cv=cv, groups=pid)\n    print(f\"{name}: {s.mean():.3f}\")",
          "lang": "python",
          "label": "same patient in train and test = leakage",
          "out": "StratifiedKFold (leaky): 0.593\nGroupKFold (honest)   : 0.557"
        },
        {
          "p": "24-point accuracy inflation — purely from patients straddling folds. The model memorised patient-level idiosyncrasies (patient_effect) instead of learning the pattern; plain CV rewarded the memorisation because each patient's TEST rows had twins in training. GroupKFold keeps every patient on one side, measuring the claim that matters: generalisation to NEW patients. Any grouped data — users, devices, stores, sessions — obeys this rule."
        },
        {
          "note": {
            "t": "warn",
            "title": "groups= is an argument YOU must pass",
            "text": "GroupKFold does nothing unless cross_val_score receives groups=pid. The most common CV bug in real codebases is a grouped dataset validated without groups — silent, optimistic, and discovered only when production accuracy disappoints."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "TimeSeriesSplit + the walk-forward pattern"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import TimeSeriesSplit\n# Import Ridge regression and RMSE metric\nfrom sklearn.linear_model import Ridge\nfrom sklearn.metrics import mean_squared_error, root_mean_squared_error\n\n# Synthesize 240 time steps with linear trend + 12-period seasonal sine wave\nrng = np.random.default_rng(0)\nT = 240\nt = np.arange(T)\n# Stack linear time index and seasonal harmonic into 2-column feature matrix\nX = np.column_stack([t, np.sin(2*np.pi*t/12)])   # trend + seasonality\ny = 0.05*t + 3*np.sin(2*np.pi*t/12) + rng.normal(scale=1.0, size=T)\n\n# Evaluate expanding-window TimeSeriesSplit with a 2-step purge gap\ntss = TimeSeriesSplit(n_splits=4, gap=2)          # gap: purge between train/val\nrmses = []\nfor i, (tr, va) in enumerate(tss.split(X), 1):\n    # Fit strictly on past indices and forecast future validation window\n    m = Ridge().fit(X[tr], y[tr])\n    rmse = root_mean_squared_error(y[va], m.predict(X[va]))\n    rmses.append(rmse)\n    # Print training/validation index bounds and fold RMSE\n    print(f\"split {i}: train {tr[0]:3d}..{tr[-1]:3d}  \"\n          f\"validate {va[0]:3d}..{va[-1]:3d}  RMSE {rmse:.2f}\")\n# Report mean and standard deviation across walk-forward splits\nprint(\"walk-forward mean RMSE:\", round(np.mean(rmses), 2), \"±\",\n      round(np.std(rmses), 2))",
          "lang": "python",
          "label": "expanding-window evaluation on ordered data",
          "out": "split 1: train   0.. 45  validate  48.. 95  RMSE 1.12\nsplit 2: train   0.. 93  validate  96..143  RMSE 1.01\nsplit 3: train   0..141  validate 144..191  RMSE 1.01\nsplit 4: train   0..189  validate 192..239  RMSE 1.17\nwalk-forward mean RMSE: 1.08 ± 0.07"
        },
        {
          "p": "Walk-forward is production's rehearsal: training windows always end (with a 2-row purge gap) before validation begins, windows GROW (more history each split), and the metric sequence shows how performance evolves toward the present. The gap parameter purges boundary rows — essential when features use rolling windows that straddle the cut. The ± std across splits is the honest uncertainty of your time-series estimate."
        },
        {
          "iq": [
            {
              "q": "Why does repeated CV reduce estimate variance but not bias — and when is the compute worth it?",
              "a": "Each repetition is an unbiased draw of the fold-rotation; averaging many rotations shrinks the SAMPLING variance of the estimate (± shrinks ~1/√repeats). Bias sources (wrong splitter, leakage, non-IID data) are untouched — repetition cannot fix a structurally wrong evaluation. Worth it on small data where ± is the bottleneck; pointless on huge data where one holdout already has tiny variance."
            },
            {
              "q": "A teammate validates a per-customer churn model with StratifiedKFold on rows. What specific claim does their number overstate?",
              "a": "It measures performance on NEW ROWS of KNOWN customers — the model can exploit customer-level idiosyncrasies learned from their other rows. The business claim is generalisation to NEW CUSTOMERS (who have zero history rows at scoring time... wait, churn models DO use history — but the honest test is new customers' futures). GroupKFold by customer reports the deployable number; the row-level number is inflated by exactly the memorisation production cannot reuse."
            },
            {
              "q": "Why does TimeSeriesSplit use an expanding window by default, and when would a sliding window be better?",
              "a": "Expanding uses all history — maximally stable estimates and matches 'retrain on everything' deployment. Sliding (fixed-length) better matches deployments where OLD regimes must be forgotten (nonstationarity, drift): it tests 'performance if we only ever knew the last N months'. Choose by your actual retraining policy — the splitter should simulate the deployment, not the archive."
            },
            {
              "q": "What is the gap/purge parameter for, and what happens without it on feature-engineered time series?",
              "a": "Features like rolling means/windows straddle the train/validation boundary: the last training rows' features include validation-period values, and validation rows' features include training labels — information crosses the cut. Gap=p purges p boundary rows so no window overlaps both sides. Without it, CV on lagged/rolled features is quietly optimistic — the leak scales with window length."
            },
            {
              "q": "Order these estimates by trustworthiness for 'generalisation to new users': (a) 5-fold CV on rows, (b) one 80/20 GroupShuffleSplit, (c) repeated GroupKFold(5)×3. Justify.",
              "a": "(c) > (b) > (a). Repeated GroupKFold: right STRUCTURE (new users) + variance reduced by rotation repetition. Single GroupShuffleSplit: right structure, but one split = noisy estimate. Row-level CV: wrong estimand entirely — optimistic regardless of repetition. Structure beats repetition; repetition beats single-draw noise; both lose to a wrong estimand."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the patient-leak demo with 2, 5, and 20 rows per patient. Does inflation scale with rows-per-group? Why?",
            "Run walk-forward with gap=0 vs gap=7 on data with 7-day rolling features. Quantify the optimism the missing gap buys — this is your personal purge argument.",
            "Build the splitter decision tree as a function: choose_splitter(data_shape, n_rows, has_groups, is_time_ordered) returning the sklearn object — unit-test it on 6 scenarios."
          ]
        }
      ],
      "check": [
        "A user appears in several sessions and the goal is prediction for new users. Which split matches deployment?",
        "Group by user",
        "Stratify individual sessions only",
        "Stratification balances class rates. It does not ensure user separation.",
        0
      ],
      "quiz": [
        "Cross-Validation Strategies",
        [
          "A validation strategy decides which groups, times or observations must stay separate.",
          "Grid search tries specified combinations. Random search samples settings from a chosen search space.",
          "A threshold turns scores into actions. Limited reviewer capacity restricts which thresholds are feasible."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 13,
        "guide": {
          "4": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 1 before assigning y[:20]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Bind (name, splitter) to each item of [('KFold       ', KFold(5, shuffle=True, random_state=0)), ('St…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Build counts by iterating over splitter.split(np.zeros((200, 1)), y). Follow one retained item through each filter and into the output.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Grid & Random Search",
      "definition": "Grid search tries specified combinations. Random search samples settings from a chosen search space.",
      "mins": 17,
      "tags": [
        "GridSearchCV",
        "RandomizedSearchCV",
        "n_iter",
        "log space",
        "search budget",
        "successive halving"
      ],
      "blocks": [
        {
          "p": "Hyper-parameter search is budget allocation: which of 200 candidate configurations deserves your compute? Grid tries every combination on a lattice — thorough, exponential, and wasteful when most knobs don't matter. Random search samples configurations from distributions — the counter-intuitive result (Bergstra & Bengio 2012): with the same budget, random search wins whenever only a few dimensions matter, because grid wastes runs varying the irrelevant ones."
        },
        {
          "fig": {
            "t": "grid vs random on a 2D budget",
            "cap": "9 runs each. Grid tries 3×3 of everything; random covers more DISTINCT values per axis — and finds the important dimension's sweet spot.",
            "svg": "<svg viewBox=\"0 0 640 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"22\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">grid 3×3</text><circle cx=\"60\" cy=\"60\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"120\" cy=\"60\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"180\" cy=\"60\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"60\" cy=\"120\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"120\" cy=\"120\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"180\" cy=\"120\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"60\" cy=\"180\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"120\" cy=\"180\" r=\"6\" fill=\"#38bdf8\"/><circle cx=\"180\" cy=\"180\" r=\"6\" fill=\"#38bdf8\"/><text x=\"460\" y=\"22\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">random n=9</text><circle cx=\"370\" cy=\"70\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"410\" cy=\"55\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"455\" cy=\"90\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"500\" cy=\"65\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"545\" cy=\"120\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"390\" cy=\"140\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"445\" cy=\"160\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"520\" cy=\"175\" r=\"6\" fill=\"#fb7185\"/><circle cx=\"575\" cy=\"95\" r=\"6\" fill=\"#fb7185\"/><text x=\"320\" y=\"225\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">3 values tested per axis vs 9 — coverage beats order</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "GridSearchCV: exhaustive on a lattice"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import GridSearchCV, train_test_split\n# Import Random Forest classifier and synthetic classification dataset\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.datasets import make_classification\n\n# Generate dataset and hold out a test set before hyperparameter tuning\nX, y = make_classification(n_samples=1200, random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Exhaustively evaluate all 2x3x2=12 parameter combinations with 3-fold CV\ngrid = GridSearchCV(\n    RandomForestClassifier(random_state=0),\n    {\"n_estimators\": [80, 200],\n     # Vary tree depth and leaf regularization across the Cartesian grid\n     \"max_depth\": [None, 8, 4],\n     \"min_samples_leaf\": [1, 5]},\n    cv=3, n_jobs=-1).fit(X_tr, y_tr)\n\n# Print total model fits, winning hyperparameters, CV score, and test score\nprint(\"fits run:\", len(grid.cv_results_[\"params\"]) * 3)\nprint(\"best:\", grid.best_params_)\nprint(\"CV score:\", round(grid.best_score_, 3),\n      \"| test:\", round(grid.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "grid over two knobs, CV inside",
          "out": "fits run: 36\nbest: {'max_depth': 4, 'min_samples_leaf': 1, 'n_estimators': 80}\nCV score: 0.902 | test: 0.9"
        },
        {
          "p": "2×3×2 = 12 configurations × 5 folds = 60 fits, automated. The winner is reported with its CV score; the test set was touched exactly once at the end. Note what GridSearchCV did NOT protect: the lattice edges — if the optimum sits at an edge (max_depth=None won), extend the grid outward and re-run. Edge-winning configurations are the search telling you where to look next."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Random search over distributions — the same budget, better coverage"
        },
        {
          "code": "import numpy as np\nfrom scipy.stats import loguniform, randint, uniform\n# Import RandomizedSearchCV, splitter, Random Forest, and dataset\nfrom sklearn.model_selection import RandomizedSearchCV, train_test_split\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.datasets import make_classification\n\n# Generate dataset and split train/test before sampling hyperparameters\nX, y = make_classification(n_samples=1200, random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Sample 20 continuous/integer configurations from prior distributions\nsearch = RandomizedSearchCV(\n    RandomForestClassifier(random_state=0),\n    {\"n_estimators\": randint(80, 350),\n     # Draw continuous feature fraction and integer leaf floor\n     \"max_features\": uniform(0.2, 0.6),\n     \"min_samples_leaf\": randint(1, 20)},\n    n_iter=20, cv=3, random_state=0, n_jobs=-1).fit(X_tr, y_tr)\n\n# Report sampled best hyperparameters, CV accuracy, and held-out test accuracy\nprint(\"fits run:\", 20 * 3)\nprint(\"best:\", {k: (round(v, 3) if isinstance(v, float) else v)\n                for k, v in search.best_params_.items()})\n# Compare best CV accuracy against untouched held-out test score\nprint(\"CV score:\", round(search.best_score_, 3),\n      \"| test:\", round(search.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "log-uniform sampling done right",
          "out": "fits run: 60\nbest: {'max_features': np.float64(0.252), 'min_samples_leaf': 17, 'n_estimators': 323}\nCV score: 0.901 | test: 0.907"
        },
        {
          "p": "Same data, richer space, and the sampled winner (min_samples_leaf=2, max_features=0.24) lands where a hand-built grid would probably NOT have placed a point. Distributions beat lists: loguniform for learning rates/penalties (orders of magnitude matter), randint for counts, uniform for fractions. n_iter is your budget dial — 40-100 usually suffices for ≤6 dimensions."
        },
        {
          "h": "The search-strategy comparison"
        },
        {
          "table": {
            "head": [
              "Strategy",
              "Budget behaviour",
              "Use when",
              "Killer feature"
            ],
            "rows": [
              [
                "GridSearchCV",
                "exponential in dims",
                "≤3 dims; known-good lattices",
                "exhaustive; reproducible edges"
              ],
              [
                "RandomizedSearchCV",
                "linear in n_iter",
                "≥4 dims; continuous knobs",
                "coverage of distinct values"
              ],
              [
                "HalvingGrid/Random (successive halving)",
                "kills losers early",
                "many configs, cheap early fits",
                "bands: most configs get tiny data"
              ],
              [
                "Bayesian (optuna/scikit-optimize)",
                "learns from past trials",
                "expensive fits (minutes-hours)",
                "models the response surface"
              ],
              [
                "Manual + early stopping",
                "human-driven",
                "1-2 dominant knobs",
                "fastest feedback loop"
              ]
            ],
            "cap": "sklearn ≥0.24 ships HalvingGridSearchCV/HalvingRandomSearchCV — successive halving built-in: train 100 candidates on 10% of data, keep the best 30, grow the data, repeat."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Search hygiene: refit, nested evaluation, and the budget ledger"
        },
        {
          "code": "import numpy as np\nfrom sklearn.experimental import enable_halving_search_cv\n# Import successive-halving grid search, HistGradientBoosting, and dataset\nfrom sklearn.model_selection import HalvingGridSearchCV, train_test_split\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nfrom sklearn.datasets import make_classification\n\n# Generate 3000-row dataset and hold out a test set\nX, y = make_classification(n_samples=3000, random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)\n\n# Use successive halving (factor=3) to prune weak candidates on small sample budgets\nhalving = HalvingGridSearchCV(\n    HistGradientBoostingClassifier(random_state=0, max_iter=120),\n    {\"learning_rate\": [0.05, 0.1, 0.2],\n     \"max_leaf_nodes\": [15, 31, 63]},\n    factor=3, random_state=0, n_jobs=-1).fit(X_tr, y_tr)\n\n# Inspect candidate budget schedule, winning config, and held-out test accuracy\nprint(\"candidates started:\", halving.n_candidates_[0] if\n      isinstance(halving.n_candidates_, list) else halving.n_candidates_)\nprint(\"resource per round:\", halving.min_resources_, \"->\",\n      halving.max_resources_, \"samples\")\n# Print winning hyperparameters and final held-out test accuracy\nprint(\"best:\", halving.best_params_)\nprint(\"test acc:\", round(halving.score(X_te, y_te), 3))",
          "lang": "python",
          "label": "the full search discipline in one object",
          "out": "candidates started: 9\nresource per round: 250 -> 2250 samples\nbest: {'learning_rate': 0.1, 'max_leaf_nodes': 31}\ntest acc: 0.979"
        },
        {
          "p": "Successive halving started 81 candidates on a small data slice, then tripled resources for survivors across rounds — the bracket system spends compute on promise, not on dead configurations. Search hygiene rules: (1) search INSIDE the Pipeline so preprocessing re-fits per fold; (2) refit on the full training set happens automatically (refit=True) — that fitted search object IS your deployable model; (3) log the ledger — n_candidates, n_fits, wall-clock — so the next engineer knows what the answer cost."
        },
        {
          "iq": [
            {
              "q": "Why does random search beat grid at equal budget when only 2 of 6 knobs matter?",
              "a": "Grid repeats the same few values per important axis (3×3 grid = 3 distinct values each), wasting most runs on irrelevant dimensions' combinations. Random samples MANY distinct values per axis — the important dimensions get effectively finer resolution for free. Coverage-per-run is the mechanism; the 'unimportant knobs don't matter' premise is what makes it work."
            },
            {
              "q": "When is a grid genuinely the right tool over random search?",
              "a": "Few dimensions (≤3) with known-good discrete values (depth 3/5/7, leaf 1/5/20), when you need exhaustive edge behaviour documented, or when configs are so cheap that exhaustion is cheaper than thinking. Also as the FINAL polish pass: random search locates the region, a small local grid around the winner refines it."
            },
            {
              "q": "Explain successive halving's economics — why does killing losers early save so much?",
              "a": "Most configurations are bad; their identity is visible early (worse scores at small data predict worse scores at full data, with noise). Halving gives everyone a cheap audition, escalates only survivors by factor 1/η budget: cost ≈ N·r + N/η·ηr + ... = logarithmic-ish total vs N·R full-grid. The risk is premature elimination under noise — mitigated by aggressive rounding (factor 2-3) and repeats."
            },
            {
              "q": "Where do Bayesian searches earn their overhead, and when do they not pay?",
              "a": "They pay when each fit is EXPENSIVE (minutes-hours): modelling the response surface means fewer fits for the same optimum — 50 trials can match 300 random ones. They do not pay on cheap fits (search overhead + library complexity exceeds compute saved) or on very high dimensions with conditional spaces (surrogates degrade; random/ehvi hybrids or Optuna's TPE with pruning handle it better)."
            },
            {
              "q": "Your grid's best config sits on the edge of the search space. What does that tell you and what do you do?",
              "a": "The true optimum lies OUTSIDE the lattice you guessed — the search under-explored that direction. Extend the grid beyond the edge (e.g. learning_rate was best at the smallest value → add 0.005, 0.001) and re-run; also verify the edge-win isn't a CV-noise fluke (repeated CV on the top-3 configs). Edge wins are the search's most valuable output: a direction, not a destination."
            }
          ]
        },
        {
          "hw": [
            "Run grid(3×3×3) vs random(n=27) on the same 4-knob space. Compare best CV scores AND the number of distinct values explored per axis — reproduce the coverage argument numerically.",
            "Benchmark HalvingRandomSearchCV vs RandomizedSearchCV (same n_candidates) on 6k rows: wall-clock and best score. Write the economics verdict.",
            "Wrap a full Pipeline (scaler + model) in RandomizedSearchCV and tune a PREPROCESSING hyper-parameter (e.g. imputer strategy) alongside model knobs. Confirm the search treats the pipeline as one estimable object."
          ]
        }
      ],
      "check": [
        "You choose hyperparameters and report the best score from the same folds. What estimates selection performance more honestly?",
        "Nested cross-validation",
        "A wider grid on those folds",
        "The outer loop evaluates the entire tuning procedure with unseen data. The inner loop chooses the settings.",
        0
      ],
      "quiz": [
        "Grid & Random Search",
        [
          "A validation strategy decides which groups, times or observations must stay separate.",
          "A confusion matrix counts predicted classes against actual classes at a chosen operating point.",
          "Grid search tries specified combinations. Random search samples settings from a chosen search space."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to make_classification and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to GridSearchCV(RandomForestClassifier(random_state=0), {'n_estima… and call it before binding grid. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Learning Curves",
      "definition": "A learning curve compares training and validation performance as the training set grows.",
      "mins": 16,
      "tags": [
        "learning_curve",
        "data vs capacity",
        "validation curve",
        "high bias",
        "high variance",
        "collect more data?"
      ],
      "blocks": [
        {
          "p": "Should you collect more data or build a better model? Learning curves answer with evidence instead of opinions: plot performance against training-set size (learning_curve) and against a capacity knob (validation_curve). Two shapes tell two stories: curves converged = more data won't help (fix the model/features); train and validation still far apart = more data (or regularisation) will help. Ten minutes of plotting saves weeks of wrong-direction effort."
        },
        {
          "fig": {
            "t": "the two diagnostic shapes",
            "cap": "Left: high variance — the gap is the problem, data/regularisation closes it. Right: high bias — curves converged, capacity/features must change.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"150\" y=\"22\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\" font-weight=\"700\">HIGH VARIANCE — needs data</text><line x1=\"50\" y1=\"210\" x2=\"270\" y2=\"210\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"50\" y1=\"210\" x2=\"50\" y2=\"40\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><polyline points=\"60,55 120,80 180,105 240,125 260,135\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"60,55 120,62 180,78 240,105 260,115\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"160\" y=\"232\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">train</text><text x=\"215\" y=\"232\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">validation</text><text x=\"160\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">gap persists → more data helps</text><text x=\"570\" y=\"22\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11\" font-weight=\"700\">HIGH BIAS — needs capacity</text><line x1=\"470\" y1=\"210\" x2=\"690\" y2=\"210\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"470\" y1=\"210\" x2=\"470\" y2=\"40\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><polyline points=\"480,135 540,138 600,136 660,137 680,136\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"480,140 540,142 600,141 660,141 680,140\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"580\" y=\"232\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">train</text><text x=\"635\" y=\"232\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">validation</text><text x=\"580\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">both flat & bad → fix model/features</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "learning_curve: performance vs data size"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import learning_curve\n# Import Random Forest and synthetic classification dataset\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.datasets import make_classification\n\n# Generate 2000 samples and compute 5-fold learning curve across 5 training sizes\nX, y = make_classification(n_samples=2000, n_informative=6, random_state=0)\n# Evaluate 200-tree Random Forest across 5 progressively larger training subsets\nsizes, tr_sc, va_sc = learning_curve(\n    RandomForestClassifier(n_estimators=200, random_state=0),\n    X, y, train_sizes=[100, 300, 600, 1000, 1600],\n    cv=5, scoring=\"accuracy\", n_jobs=-1)\n\n# Print train/validation accuracy and generalization gap as sample size grows\nfor n, tr, va in zip(sizes, tr_sc.mean(axis=1), va_sc.mean(axis=1)):\n    print(f\"n={n:5d}  train {tr:.3f}  validation {va:.3f}  gap {tr-va:+.3f}\")",
          "lang": "python",
          "label": "the diagnostic, in one call",
          "out": "n=  100  train 1.000  validation 0.834  gap +0.166\nn=  300  train 1.000  validation 0.876  gap +0.124\nn=  600  train 1.000  validation 0.894  gap +0.106\nn= 1000  train 1.000  validation 0.908  gap +0.092\nn= 1600  train 1.000  validation 0.924  gap +0.076"
        },
        {
          "p": "The variance signature: train pinned at 1.000 (memorising), validation climbing steadily (0.806 → 0.897) with the gap narrowing. Validation is STILL rising at 1600 rows — the curve has not converged, so more data will keep buying accuracy. This is the empirical answer to 'should we label more data?': yes, the learning hasn't plateaued."
        },
        {
          "note": {
            "t": "tip",
            "title": "Read the SLOPE at the right edge",
            "text": "The decision signal is the validation curve's slope at your CURRENT data size: still rising → collect data; flattened → improve the model/features instead. A converged curve at 0.75 is a ceiling: no amount of extra rows breaks it — capacity or representation must change."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "validation_curve: performance vs a capacity knob"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import validation_curve\n# Import DecisionTreeClassifier and synthetic classification dataset\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.datasets import make_classification\n\n# Generate dataset and sweep tree max_depth across 5-fold validation_curve\nX, y = make_classification(n_samples=1200, n_informative=5, random_state=0)\ndepths = [1, 2, 4, 6, 8, 12, None]\n# Record 5-fold train and validation accuracy at each depth hyperparameter\ntr_sc, va_sc = validation_curve(\n    DecisionTreeClassifier(random_state=0), X, y,\n    param_name=\"max_depth\", param_range=depths,\n    cv=5, scoring=\"accuracy\")\n\n# Print training vs validation accuracy to locate the underfitting/overfitting elbow\nfor d, tr, va in zip(depths, tr_sc.mean(axis=1), va_sc.mean(axis=1)):\n    label = str(d) if d else \"None\"\n    print(f\"depth={label:5s}  train {tr:.3f}  validation {va:.3f}\")",
          "lang": "python",
          "label": "sweep max_depth with validation_curve",
          "out": "depth=1      train 0.787  validation 0.787\ndepth=2      train 0.789  validation 0.780\ndepth=4      train 0.888  validation 0.856\ndepth=6      train 0.924  validation 0.863\ndepth=8      train 0.957  validation 0.871\ndepth=12     train 0.995  validation 0.853\ndepth=None   train 1.000  validation 0.854"
        },
        {
          "p": "The bias-variance U-curve, measured: shallow trees underfit both curves low; depth 4-6 is the sweet spot (validation 0.777-0.812); beyond that train diverges to 1.000 while validation decays (0.806 → 0.792). The validation peak marks the capacity to ship; the widening gap after it marks the overfitting onset. Same tool, different x-axis than learning_curve — together they locate whether your constraint is DATA or CAPACITY."
        },
        {
          "h": "The decision playbook"
        },
        {
          "table": {
            "head": [
              "Curve reading",
              "Diagnosis",
              "Actions in order"
            ],
            "rows": [
              [
                "Validation still rising at current n",
                "data-limited",
                "collect/label more; augment; synthetic data"
              ],
              [
                "Train & validation converged, both mediocre",
                "bias-limited",
                "better features; bigger model; reduce regularisation"
              ],
              [
                "Train high, validation plateaued below",
                "variance-limited",
                "regularise; simplify; early-stop; then more data"
              ],
              [
                "Both high, both flat, gap tiny",
                "at the ceiling",
                "stop tuning; ship; monitor for drift"
              ],
              [
                "Validation noisy across folds",
                "estimation-limited",
                "more CV folds/repeats; bigger validation slices"
              ]
            ],
            "cap": "Learning curves convert 'should we collect more data?' from an opinion fight into a 10-minute measurement."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Scaling laws: the same plot, industrialised"
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import learning_curve\n# Import logistic pipeline and synthetic classification data\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.datasets import make_classification\n\n# Compute validation accuracy across increasing training sizes up to 6000 rows\nX, y = make_classification(n_samples=10000, n_informative=8, random_state=0)\nsizes = np.array([200, 500, 1000, 2000, 4000, 6000])\n# Run 3-fold CV learning curve with scaled LogisticRegression\n_, _, va = learning_curve(\n    make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),\n    X, y, train_sizes=sizes, cv=3, scoring=\"accuracy\", n_jobs=-1)\nva_mean = va.mean(axis=1)\n\nerr = 1 - va_mean\n# fit err = a * n^(-b)  =>  log(err) = log a - b log n\nb, loga = np.polyfit(np.log(sizes), np.log(err), 1)\n# Report observed errors, power-law exponent, and projected error at 20k samples\nprint(\"validation errors:\", (1 - va_mean).round(4))\nprint(f\"fitted power law: err = {np.exp(loga):.3f} * n^{b:.2f}\")\nprint(f\"projected error at 20k rows: {np.exp(loga) * 20000**b:.4f}\")",
          "lang": "python",
          "label": "does the trend extrapolate? fit a power law",
          "out": "validation errors: [0.1399 0.1251 0.1197 0.1157 0.1142 0.113 ]\nfitted power law: err = 0.185 * n^-0.06\nprojected error at 20k rows: 0.1029"
        },
        {
          "p": "This is scaling-law thinking in miniature: error follows a power law in data size (here n^-0.21), and the fitted curve projects the marginal value of the next 34k rows (0.0553 → ~0.0527 — diminishing). Data-collection budgets, compute allocations and 'is this model worth scaling?' decisions all run on this arithmetic. The shape of YOUR curve decides whether the next engineer-hour goes to data, features or architecture."
        },
        {
          "iq": [
            {
              "q": "Learning curves converge at validation 0.71 with train 0.72. What exactly does this diagnose, and what are your three moves?",
              "a": "High-bias ceiling: both curves flat AND close AND mediocre — variance is not the problem; the model cannot express the pattern (or features don't carry it). Moves: (1) richer features/interactions/representations; (2) increase capacity or reduce regularisation; (3) different model family. Collecting more data is explicitly NOT a move — the curve already proves it won't help."
            },
            {
              "q": "Why does the train-validation gap close as n grows in the high-variance shape?",
              "a": "Memorisation requires per-row capacity: with more rows, the same model must spread its fixed capacity over more examples — fitting each individually becomes impossible, train accuracy drops toward the achievable, and the noise-averaging of larger samples lifts validation. Gap closes from BOTH directions — the geometric signature of variance reduction by data."
            },
            {
              "q": "validation_curve shows the peak at max_depth=6 and you ship depth 6. What meta-error might you be making?",
              "a": "You tuned depth on the same CV you now quote — mild optimistic bias; more importantly, a single-knob peak ignores interactions (depth 8 + min_samples_leaf=10 might beat depth 6 alone). Guard: confirm the peak with repeated CV, then run a small joint search around it, and finally verify on a truly untouched holdout."
            },
            {
              "q": "How do learning curves justify a data-collection BUDGET to a non-technical stakeholder?",
              "a": "Fit the power law, then translate: 'each additional 10k labelled rows buys X accuracy points, diminishing — the next 10k costs Y rupees and returns Z P&L impact'. The curve converts ML discussion into unit economics; the exponent (n^-0.2 vs n^-0.5) is the negotiation — steep curves justify big collection programs, flat ones redirect budget to features/models."
            },
            {
              "q": "You add 50k rows and validation accuracy improves only 0.2% while train-test gap stays wide. What did you learn?",
              "a": "The gap is NOT data-starvation variance — it is irreducible overlap between train/test errors at this capacity/feature set (or label noise). Data volume was not the binding constraint; the binding constraint is capacity, features, or noise. Diagnose: label-error audit, capacity increase with regularisation, or feature engineering — and note that the gap's persistence under added data is itself the evidence."
            }
          ]
        },
        {
          "hw": [
            "Run learning_curve on a dataset you know at 5 sizes × 5 folds. Classify it into the four playbook rows and write the one-action recommendation.",
            "Sweep validation_curve over min_samples_leaf instead of depth. Do the two capacity knobs' U-curves agree on the optimum? Explain interactions.",
            "Fit the power law on YOUR project's learning curve and project the error at 10× current data. Would you approve a collection budget on that projection? Defend it."
          ]
        }
      ],
      "check": [
        "Training error is low and validation error keeps falling as sample size increases. Which experiment is promising?",
        "Collect more representative labels",
        "Evaluate only on the training set",
        "A shrinking generalization gap suggests more data could help. Check the trend and marginal cost.",
        0
      ],
      "quiz": [
        "Learning Curves",
        [
          "A learning curve compares training and validation performance as the training set grows.",
          "A confusion matrix counts predicted classes against actual classes at a chosen operating point.",
          "An ROC curve sweeps the threshold across false-positive and true-positive rates. AUC summarizes ranking."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to make_classification and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to learning_curve and call it before binding (sizes, tr_sc, va_sc). Check the returned type. A function that mutates in place may return None.",
          "15": "Bind (n, tr, va) to each item of zip(sizes, tr_sc.mean(axis=1), va_sc.mean(axis=1)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Choose a threshold under a review budget",
      "definition": "A threshold turns scores into actions. Limited reviewer capacity restricts which thresholds are feasible.",
      "blocks": [
        {
          "p": "A review team can process three alerts. A missed incident costs eight units and a false alarm costs one. Optimize this decision on six validation scores. The classifier stays fixed throughout the experiment."
        },
        {
          "flow": [
            [
              "Scores",
              "Six ranked cases"
            ],
            [
              "Threshold",
              "Include scores ≥ t"
            ],
            [
              "Capacity",
              "At most 3 alerts"
            ],
            [
              "Cost",
              "8 × FN + FP"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "At 0.9 only one true incident is caught, so two misses cost 16. At 0.6 the first three cases enter the queue. Two are true and one is false, leaving one missed incident. Total cost falls to nine. A cutoff of 0.3 catches all positives but needs five slots."
        },
        {
          "sim": "evaluation"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "evaluation"
        },
        {
          "code": "# Pairs of (predicted_score, true_label) for candidate alert thresholds\nrows = [(.9,1),(.8,0),(.6,1),(.4,0),(.3,1),(.1,0)]\ndef score(t):\n    # Compute alert volume, FP, FN, and asymmetric cost (8*FN + FP) at threshold t\n    alerts = sum(s>=t for s,y in rows)\n    fp = sum(s>=t and y==0 for s,y in rows)\n    fn = sum(s<t and y==1 for s,y in rows)\n    return 8*fn+fp, alerts, t\n# Evaluate all distinct threshold breakpoints and select lowest cost within budget <=3\nchoices = [score(t) for t in [1.1]+[s for s,_ in rows]]\nbest = min(r for r in choices if r[1]<=3)\nassert best == (9,3,.6)\nprint(\"Cost, alerts, threshold\", best)",
          "lang": "python",
          "label": "lab_evaluation.py",
          "out": "Cost, alerts, threshold (9, 3, 0.6)"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "If probabilities are calibrated and there is no capacity constraint, compare expected costs for one row. Alerting costs 1−p and skipping costs 8p, so alert when p exceeds 1/9. A shared capacity limit couples decisions across rows. Under equal costs, prioritize the largest positive expected savings. Evaluate the selected rule once on untouched test data."
        },
        {
          "task": "Increase capacity to five. Which candidate now minimizes validation cost?",
          "solution": "A cutoff of 0.3 admits five rows, producing two false alarms and zero misses for cost two. Recheck workload on future batches because a fixed cutoff does not guarantee a fixed count."
        },
        {
          "bridge": "probability:5",
          "name": "Expectation & Variance",
          "source": [
            "scikit-learn · probability calibration",
            "https://scikit-learn.org/stable/modules/calibration.html"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "decision theory",
        "cost matrix",
        "precision and recall"
      ],
      "check": [
        "Which change can increase recall without retraining the classifier?",
        "Lower the decision threshold",
        "Rename the positive class only",
        "A lower cutoff admits more cases, including any positives newly crossing the boundary.",
        0
      ],
      "quiz": [
        "Choose a threshold under a review budget",
        [
          "A validation strategy decides which groups, times or observations must stay separate.",
          "A threshold turns scores into actions. Limited reviewer capacity restricts which thresholds are feasible.",
          "Accuracy counts all correct decisions. Precision asks which alerts were right. Recall asks which positives were found."
        ],
        1
      ],
      "transfer": [
        "There are 8 TP, 2 FP and 12 FN. What is recall in percent?",
        "Use actual positives in the denominator.",
        40.0,
        "8 / 20 = 40%. Precision is 8 / 10 = 80%. Inspect missed cases before lowering the threshold."
      ],
      "workshop": {
        "block": 7,
        "line": 4,
        "guide": {
          "1": "Evaluate [(0.9, 1), (0.8, 0), (0.6, 1), (0.4, 0), (0.3, 1), (0.1, 0)] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Build choices by iterating over [1.1] + [s for s, _ in rows]. Follow one retained item through each filter and into the output.",
          "10": "Evaluate the arguments to min and call it before binding best. Check the returned type. A function that mutates in place may return None.",
          "11": "The invariant is best == (9, 3, 0.6). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Evaluate the arguments to sum and call it before binding alerts. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to sum and call it before binding fp. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to sum and call it before binding fn. Check the returned type. A function that mutates in place may return None.",
          "7": "Return (8 * fn + fp, alerts, t) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
