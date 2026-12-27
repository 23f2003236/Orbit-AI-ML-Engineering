registerChapter({
  "id": "ml",
  "icon": "🤖",
  "level": "L3",
  "name": "ML Fundamentals",
  "desc": "The complete mental model of ML — pipeline, splits, overfitting and the sklearn workflow.",
  "intro": [
    "A model learns a pattern from examples. For ticket routing, a useful first competitor always predicts the busiest team. A trained system earns its complexity only by improving a relevant measure on unseen traffic.",
    "Freeze a test set before tuning. Write the decision your prediction changes.",
    "fit on training → choose on validation → report once on test"
  ],
  "synopsis": "Design a learning problem and measure how well a model generalizes.",
  "lessons": [
    {
      "title": "What is ML?",
      "definition": "Machine learning fits a rule from examples to generalize to future cases.",
      "mins": 17,
      "tags": [
        "definition",
        "rules vs learning",
        "generalisation",
        "supervised demo",
        "why now",
        "paradigm"
      ],
      "blocks": [
        {
          "p": "Classical software is <b>rules + data → answers</b>. Machine learning flips the arrow: <b>data + answers → rules</b>. You stop hand-writing the logic for \"is this spam?\" and instead show the computer thousands of messages with their labels, and it extracts the pattern itself. That single inversion is why ML eats every domain where rules are hard to write but examples are easy to collect."
        },
        {
          "kgrid": [
            {
              "i": "📏",
              "t": "Rules are brittle",
              "d": "\"Spam = subject has FREE!!!\" breaks the moment spammers write Fre3. Every rule you patch, attackers route around. Hand-written logic does not scale to fuzzy, adversarial problems."
            },
            {
              "i": "📈",
              "t": "Patterns are learnable",
              "d": "Spam, fraud, churn, price prediction — the signal lives in data. A model finds it statistically, and you re-train as the world drifts. The rules update themselves, via you."
            },
            {
              "i": "⚙️",
              "t": "It is still software",
              "d": "ML is not magic: it is function approximation with math. The craft is framing the problem, feeding the right columns, and measuring honestly — the parts this chapter drills."
            },
            {
              "i": "🧠",
              "t": "Generalisation is the product",
              "d": "A model that memorises the past is worthless. The entire discipline of ML — splits, validation, regularisation — exists for one reason: make the rules <i>work on data it has never seen</i>."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Traditional programming vs machine learning"
        },
        {
          "fig": {
            "t": "the paradigm flip",
            "cap": "Programming writes rules by hand. ML infers the rules from examples — then ships the learned rules as the program.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"30\" y=\"34\" fill=\"#38bdf8\" font-size=\"11\" font-weight=\"700\">CLASSIC SOFTWARE</text><rect x=\"30\" y=\"46\" width=\"170\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"115\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">RULES + DATA</text><text x=\"115\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">you code the logic</text><line x1=\"208\" y1=\"75\" x2=\"300\" y2=\"75\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"310\" y=\"46\" width=\"180\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"400\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">PROGRAM</text><text x=\"400\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">deterministic run</text><line x1=\"498\" y1=\"75\" x2=\"590\" y2=\"75\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"600\" y=\"46\" width=\"230\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"715\" y=\"72\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">ANSWERS</text><text x=\"715\" y=\"90\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">outputs from your rules</text><text x=\"30\" y=\"138\" fill=\"#fb7185\" font-size=\"11\" font-weight=\"700\">MACHINE LEARNING</text><rect x=\"30\" y=\"150\" width=\"170\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"115\" y=\"176\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">DATA + ANSWERS</text><text x=\"115\" y=\"194\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">labelled examples</text><line x1=\"208\" y1=\"179\" x2=\"300\" y2=\"179\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"310\" y=\"150\" width=\"180\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"400\" y=\"176\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">TRAINING</text><text x=\"400\" y=\"194\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fits parameters</text><line x1=\"498\" y1=\"179\" x2=\"590\" y2=\"179\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"600\" y=\"150\" width=\"230\" height=\"58\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"715\" y=\"176\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">LEARNED RULES</text><text x=\"715\" y=\"194\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">model weights you ship</text><text x=\"430\" y=\"236\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">in ML, the rule-box is what you ship — and it is learned, not typed</text></svg>"
          }
        },
        {
          "h": "Your first trained model — 12 lines"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\n# features: [links_in_message, CAPITAL_ratio]   1 = spam, 0 = ham\nX = np.array([[4, 0.6], [0, 0.1], [5, 0.9], [1, 0.2],\n              [6, 0.8], [0, 0.0], [3, 0.7], [1, 0.3]])\ny = np.array([1, 0, 1, 0, 1, 0, 1, 0])\n\n# Fit a linear decision boundary separating spam from ham\nclf = LogisticRegression().fit(X, y)\n\n# Score three unseen emails for predicted class and class probabilities\nnew_mail = np.array([[2, 0.5],    # moderate links, medium caps\n                     [0, 0.1],    # plain text\n                     [5, 0.85]])  # link farm, shouting\n# Output hard class predictions (0/1) and calibrated probability pairs\nprint(clf.predict(new_mail))\nprint(clf.predict_proba(new_mail).round(2))",
          "lang": "python",
          "label": "spam classifier: fit, predict",
          "out": "[0 0 1]\n[[0.59 0.41]\n [0.94 0.06]\n [0.03 0.97]]"
        },
        {
          "p": "Nobody typed a single spam rule. The model read 8 labelled examples, found that links and capitals correlate with spam, and now scores <i>unseen</i> mail — outputting both a decision and a confidence. <code>predict_proba</code> is the honest output: 0.97 near-certain spam, 0.05 near-certain ham, and the middle zone is where errors live."
        },
        {
          "note": {
            "t": "info",
            "title": "Model = parameters",
            "text": "LogisticRegression just learned two weights + one intercept. Training = searching thousands of candidate weight-sets and keeping the one that best explains the labels. \"Learning\" is gradient descent — the Calculus chapter shows the actual machinery."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Where ML beats rules — and where it does not"
        },
        {
          "table": {
            "head": [
              "Problem",
              "Rules?",
              "ML?",
              "Why"
            ],
            "rows": [
              [
                "Tax bracket lookup",
                "✔ wins",
                "✘",
                "Logic is exact, written by legislators — code it, do not learn it"
              ],
              [
                "Spam / fraud detection",
                "painful",
                "✔",
                "Adversaries mutate patterns; examples are plentiful"
              ],
              [
                "Image recognition",
                "✘ impossible",
                "✔",
                "No human can write rules for pixels"
              ],
              [
                "Price / demand forecast",
                "partial",
                "✔",
                "Thousands of interacting factors, history available"
              ],
              [
                "Loan approval",
                "rules exist",
                "careful",
                "ML can be more accurate — but must obey fair-lending law, so both worlds mix"
              ],
              [
                "Deterministic sorting",
                "✔ wins",
                "✘",
                "Never learn what an algorithm already guarantees"
              ]
            ],
            "cap": "The senior-engineer instinct: use ML only where rules cannot be written AND data exists. Everything else is a spreadsheet."
          }
        },
        {
          "h": "The vocabulary you will use every day"
        },
        {
          "list": [
            "A <b>feature</b> (X) is one input column — a number describing each example. A <b>label</b> (y) is the answer column you want to predict.",
            "A <b>model</b> is a family of functions with tunable <b>parameters</b>; <b>training</b> sets the parameters by minimising a <b>loss</b> on labelled data.",
            "<b>Inference</b> is running the trained model on new inputs — fast, and the part that actually earns money in production.",
            "<b>Generalisation</b> is performance on unseen data — the ONLY number that matters. Everything in this book defends it."
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "Correlation still is not causation",
            "text": "A model predicting hospital cost might learn that \"has car crash ICD code\" predicts cost — useful correlation, wrong lever. ML finds predictive structure, not causes. Domain review of features stays your job."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why ML went from niche to the default (2012 → 2026)"
        },
        {
          "list": [
            "<b>Data</b>: software ate the world, then data ate software — every click, sensor and transaction is a labelled (or labellable) example.",
            "<b>Compute</b>: GPUs turned months of training into hours; the same AlexNet-era math became viable at industrial scale.",
            "<b>Algorithms + tooling</b>: gradient boosting, then transformers, then packaged APIs — sklearn, XGBoost, PyTorch, LangChain. The engineering cost of trying an idea collapsed.",
            "<b>Economics</b>: a 1% fraud-model lift at a payments company is real money — accuracy has a price tag, which is why ML teams exist."
          ]
        },
        {
          "h": "The mental model of a supervised problem"
        },
        {
          "code": "import numpy as np\n\n# Every supervised task you will ever do reduces to this shape:\n#   X : (n_samples, n_features)   — anything you can know BEFORE predicting\n#   y : (n_samples,)              — the truth, known AFTER (in hindsight)\n#\n# churn:   X = usage last 30 days        y = cancelled in next 30?  0/1\n# pricing: X = flat size, district, age  y = sold price             number\n# fraud:   X = txn amount, merchant, ip  y = was it chargebacked?   0/1\n\n# Construct minimal 5x3 feature matrix X and corresponding 5-element target y\nX_demo = np.random.default_rng(7).normal(size=(5, 3))\ny_demo = np.array([0, 1, 1, 0, 1])\nprint(\"X shape:\", X_demo.shape, \"| y shape:\", y_demo.shape)\nprint(\"y is what the model must output for X rows it has never seen\")",
          "lang": "python",
          "label": "framing: every supervised problem has the same shape",
          "out": "X shape: (5, 3) | y shape: (5,)\ny is what the model must output for X rows it has never seen"
        },
        {
          "iq": [
            {
              "q": "What is the single difference between \"an ML model\" and \"a traditional program\"?",
              "a": "A traditional program's rules are written by a human; an ML model's rules (parameters) are fitted from data. Everything else — the loop, the if/else equivalents — still exists, it is just learned as weights instead of typed."
            },
            {
              "q": "Your manager says \"we need AI in our invoice total calculation\". What do you say?",
              "a": "Invoice totals are deterministic arithmetic — rules win; ML adds error, not value. ML is for problems where the target is uncertain, noisy, or unknown and historical labelled examples exist. Recommending a rule-based solution is the correct senior answer."
            },
            {
              "q": "Why is predict_proba more useful than predict for a spam filter?",
              "a": "The probability lets product code set its own threshold (block at 0.9, flag at 0.5) and route borderline cases to review. A hard 0/1 hides the model's uncertainty, and uncertainty is exactly what you want near the decision boundary."
            },
            {
              "q": "Give a real example where the model generalises and one where it memorises.",
              "a": "Generalises: house price from size/district — the pattern holds for new listings. Memorises: predicting a user's next purchase by remembering their past item IDs — new users have no history, so the \"pattern\" is a lookup table, not a rule."
            },
            {
              "q": "What does \"training\" actually change in a model object?",
              "a": "Only its fitted parameters — the weights, intercepts, split thresholds, centroids (plus bookkeeping like classes_ and n_features_in_). No code is generated; predict() is the same function evaluated with the learned parameters."
            }
          ]
        },
        {
          "hw": [
            "Rewrite the spam demo with three new mails of your own and print predict_proba. Find one mail where the model is unsure (both probabilities near 0.5) and explain why it lands there.",
            "Pick a task from your own life (e.g. predicting bus delay from hour-of-day + weather). Write down X, y, and 5 example rows in a notebook — framing practice beats another tutorial.",
            "Open sklearn's docs page for LogisticRegression and skim the parameter list. Note two parameters you do not understand yet — the next chapters will name them again."
          ]
        }
      ],
      "check": [
        "A shipping cost follows a known fixed tariff exactly. What is the strongest first baseline?",
        "Implement the tariff",
        "Train a deep network",
        "An explicit deterministic rule is testable and exact under the premise. Learning adds approximation error and maintenance.",
        1
      ],
      "quiz": [
        "What is ML?",
        [
          "Training fits parameters, validation informs choices and testing estimates performance after choices are frozen.",
          "Bias describes systematic error and variance describes sensitivity to the training sample.",
          "Machine learning fits a rule from examples to generalize to future cases."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to LogisticRegression().fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to np.array and call it before binding new_mail. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Types of ML",
      "definition": "Supervised learning uses target labels, unsupervised methods seek structure and reinforcement learning uses action feedback.",
      "mins": 16,
      "tags": [
        "supervised",
        "unsupervised",
        "reinforcement",
        "self-supervised",
        "semi-supervised",
        "problem framing"
      ],
      "blocks": [
        {
          "p": "There is no \"AI algorithm\" — there are problem families, and each family has its own tools, metrics and failure modes. The single question that picks the family: <b>do you have the right answer for each example, or not?</b> Labels → supervised. No labels → unsupervised. Actions scored by an environment's reward → reinforcement. Everything else (self-, semi-, weak-supervision) is a hybrid of those three."
        },
        {
          "fig": {
            "t": "the three families",
            "cap": "The first interview question is always \"what kind of data do you have?\" — because it decides the family, and the family decides everything downstream.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"300\" y=\"15\" width=\"260\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"38.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">MACHINE LEARNING</text><text x=\"430.0\" y=\"56.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">what does your data give you?</text><line x1=\"380\" y1=\"67\" x2=\"200\" y2=\"110\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"430\" y1=\"67\" x2=\"430\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"480\" y1=\"67\" x2=\"660\" y2=\"110\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"60\" y=\"115\" width=\"240\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"180.0\" y=\"167.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SUPERVISED</text><text x=\"180.0\" y=\"185.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">labels available</text><text x=\"180\" y=\"150\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">X + y  →  predict y</text><text x=\"180\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">classification · regression</text><rect x=\"330\" y=\"115\" width=\"220\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"440.0\" y=\"167.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">UNSUPERVISED</text><text x=\"440.0\" y=\"185.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">no labels</text><text x=\"440\" y=\"150\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">X only  →  find structure</text><text x=\"440\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">clustering · dim. reduction</text><rect x=\"600\" y=\"115\" width=\"230\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"167.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">REINFORCEMENT</text><text x=\"715.0\" y=\"185.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">reward signal</text><text x=\"715\" y=\"150\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">agent acts  →  reward</text><text x=\"715\" y=\"168\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">games · robotics · RLHF</text><text x=\"430\" y=\"265\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same train/predict/evaluate discipline — different supervision</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Supervised: you have the answers"
        },
        {
          "p": "Each training row carries the truth: mail → spam-or-not, house → sold-price, tumour scan → malignant-or-not. The model learns the mapping X → y. Two shapes of y: <b>categories</b> (classification) and <b>numbers</b> (regression). 80% of business ML is here, which is why the next three chapters camp on it."
        },
        {
          "code": "import numpy as np\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.linear_model import LinearRegression\n\n# Generate 2D sensor readings with both a binary alarm label and continuous score\nrng = np.random.default_rng(0)\nX = rng.normal(size=(200, 2))          # two sensor readings\ny_class = (X[:, 0] + X[:, 1] > 0)      # binary truth: alarm?\ny_reg   = 3.0 * X[:, 0] - 1.5 * X[:, 1] + rng.normal(scale=0.1, size=200)\n\n# Fit a classifier on discrete labels and a regressor on continuous targets\nclf = KNeighborsClassifier().fit(X, y_class)\nreg = LinearRegression().fit(X, y_reg)\n\n# Compare discrete class outputs vs continuous numeric predictions\nprint(\"classifier predicts:\", clf.predict([[0.8, 0.5], [-1.0, -0.8]]))\nprint(\"regressor predicts:  \", reg.predict([[0.8, 0.5], [-1.0, -0.8]]).round(2))",
          "lang": "python",
          "label": "same data, two supervised framings",
          "out": "classifier predicts: [ True False]\nregressor predicts:   [ 1.65 -1.8 ]"
        },
        {
          "h": "Unsupervised: no answers, only structure"
        },
        {
          "p": "You have rows but no truth column. The algorithm invents its own targets: group similar customers, compress 300 features into 10, or flag rows that look alien. There is no \"accuracy\" — evaluation becomes \"is this grouping useful to the business?\", which is harder and more honest."
        },
        {
          "code": "from sklearn.cluster import KMeans\nimport numpy as np\n\n# Generate two unlabeled Gaussian clusters centered at (0,0) and (3,3)\nrng = np.random.default_rng(0)\nblob1 = rng.normal(loc=[0, 0], scale=0.4, size=(80, 2))\nblob2 = rng.normal(loc=[3, 3], scale=0.4, size=(80, 2))\nX = np.vstack([blob1, blob2])          # 160 rows, NO labels\n\n# Discover 2 clusters purely from feature geometry via K-Means\nkm = KMeans(n_clusters=2, n_init=\"auto\", random_state=0).fit(X)\nprint(\"cluster sizes:\", np.bincount(km.labels_))\nprint(\"found centers:\\n\", km.cluster_centers_.round(2))",
          "lang": "python",
          "label": "clustering the same data, zero labels used",
          "out": "cluster sizes: [80 80]\nfound centers:\n [[ 2.92  3.  ]\n [-0.03  0.05]]"
        },
        {
          "p": "K-Means recovered the two groups it was never told about — the centers land exactly where the data was generated. This is why clustering is the first move on any new dataset: it shows you what the data <i>wants</i> to be before you impose labels on it."
        },
        {
          "note": {
            "t": "info",
            "title": "Where does ChatGPT fit?",
            "text": "Foundation models are mostly <b>self-supervised</b>: labels are manufactured from the data itself (\"predict the next word\"). No human labels 15 trillion tokens — the corpus supervises itself. Same discipline, manufactured targets."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The family → tool → metric map (memorise this)"
        },
        {
          "table": {
            "head": [
              "Family",
              "Typical question",
              "Common tools",
              "How you measure"
            ],
            "rows": [
              [
                "Classification",
                "Which class?",
                "logistic reg, trees, XGBoost, SVM",
                "accuracy, precision/recall, ROC-AUC"
              ],
              [
                "Regression",
                "How much?",
                "linear reg, gradient boosting",
                "RMSE, MAE, R²"
              ],
              [
                "Clustering",
                "What groups exist?",
                "K-Means, DBSCAN, hierarchical",
                "silhouette, business usefulness"
              ],
              [
                "Dim. reduction",
                "What matters, compressed?",
                "PCA, UMAP, autoencoders",
                "variance kept, downstream score"
              ],
              [
                "Anomaly detection",
                "What is abnormal?",
                "IsolationForest, LOF",
                "precision at top-k, review cost"
              ],
              [
                "Reinforcement",
                "What action now?",
                "Q-learning, PPO, RLHF",
                "cumulative reward"
              ]
            ],
            "cap": "Interview drill: for any task you claim on your resume, be able to name family, one tool, one metric — in 10 seconds."
          }
        },
        {
          "h": "Choosing the framing is the actual senior skill"
        },
        {
          "list": [
            "\"Predict churn\" — supervised (label = cancelled within 90 days). But if cancellations are rare, you may reframe as <b>anomaly detection</b>.",
            "\"Segment customers\" — unsupervised. But once a marketer names segments, that becomes a <b>label</b> and future work turns supervised.",
            "\"Pricing\" — regression. But in marketplaces with limited stock the real question is an <b>action</b> → drifts toward reinforcement / bandits.",
            "Same data, different framings, completely different toolchains. The framing decision comes BEFORE any code — and it is a business conversation, not a technical one."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Semi-supervised and weak supervision at industrial scale"
        },
        {
          "p": "Labels are the expensive resource; data is cheap. Industrial systems stretch 10k human labels across 10M rows: <b>semi-supervised</b> methods propagate labels through high-confidence neighbours, <b>weak supervision</b> (Snorkel-style) lets heuristic labelling functions vote, and <b>active learning</b> sends only the rows the model is least sure about to annotators. Design your pipeline so the label budget buys the most information."
        },
        {
          "h": "Reinforcement learning in one honest paragraph"
        },
        {
          "p": "An agent observes a state, takes an action, and the environment returns a reward; the policy improves to maximise long-run reward. It powers game AI and robotics — and, crucially for your career, <b>RLHF</b>: the final alignment stage that turns a raw LLM into a helpful assistant. You will rarely train RL from scratch, but understanding reward, policy and credit assignment explains why LLM behaviour can be tuned after pretraining."
        },
        {
          "iq": [
            {
              "q": "A dataset has customer rows but no churn column. What kind of ML can you do today, and what becomes possible if churn labels arrive next quarter?",
              "a": "Today: unsupervised only — clustering for segments, PCA for compression, anomaly detection for unusual accounts. Once churn labels arrive, supervised classification becomes possible and usually beats cluster-based heuristics; the clusters then become valuable engineered features."
            },
            {
              "q": "Classify: predicting tomorrow's temperature, detecting a defective chip from a photo, grouping news articles by topic, playing chess.",
              "a": "Temperature → regression (supervised, numeric target). Chip defect → classification (supervised, binary target — or anomaly detection if defects are too rare to label). News grouping → unsupervised clustering. Chess → reinforcement learning (actions scored by winning)."
            },
            {
              "q": "Why is \"accuracy\" meaningless for a clustering result?",
              "a": "There are no ground-truth labels to compare against. Cluster quality is internal (silhouette: compact and well-separated groups) or task-based (do segments lift marketing response?). The same data admits many valid groupings — usefulness is the metric."
            },
            {
              "q": "What is self-supervision and why did it unlock LLMs?",
              "a": "Manufacturing targets from the data itself — hide the next word and predict it. Every internet sentence becomes a labelled training example at zero annotation cost, which is the only way to exploit trillions of tokens. The task is synthetic but the learned representations transfer."
            },
            {
              "q": "Your fraud problem has 500 labelled frauds and 50M transactions. Pure supervised will drown in class imbalance — name two reframes.",
              "a": "Anomaly detection on transaction features (frauds are rare oddities by construction), or semi-supervised/active learning: label the rows the model finds most ambiguous, or weak-supervision rules (velocity checks, known-bad merchants) to expand labels cheaply."
            }
          ]
        },
        {
          "hw": [
            "Take the Kaggle Titanic dataset. Write down, for three different columns, whether removing it turns the task supervised → unsupervised or not, and justify in one sentence each.",
            "Implement the \"family picker\": for each of 6 real business problems your friends invent, answer labels? / numeric-or-class? / family / one tool / one metric. Ten minutes, zero code, huge interview ROI.",
            "Run the clustering snippet with n_clusters=4 on the same two-blob data. Explain from km.cluster_centers_ why two centers land inside one blob — the first taste of the Choosing-K problem."
          ]
        }
      ],
      "check": [
        "A system learns from delayed rewards after choosing actions. Which paradigm describes this?",
        "Reinforcement learning",
        "Ordinary clustering",
        "Actions influence future observations and rewards. The learning objective concerns cumulative reward.",
        1
      ],
      "quiz": [
        "Types of ML",
        [
          "Supervised learning uses target labels, unsupervised methods seek structure and reinforcement learning uses action feedback.",
          "A fitted estimator learns from training data. A pipeline can fit preprocessing within each fold.",
          "Training fits parameters, validation informs choices and testing estimates performance after choices are frozen."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 11,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate X[:, 0] + X[:, 1] > 0 before assigning y_class. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute 3.0 * X[:, 0] - 1.5 * X[:, 1] and rng.normal(scale=0.1, size=200) before applying Add. Track units or tensor dimensions, then write the result beside y_reg.",
          "11": "Evaluate the arguments to KNeighborsClassifier().fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to LinearRegression().fit and call it before binding reg. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "The ML Pipeline",
      "definition": "A pipeline chains preparation, fitting and prediction so inputs undergo consistent transformations.",
      "mins": 18,
      "tags": [
        "pipeline",
        "workflow",
        "data → model",
        "leakage",
        "sklearn Pipeline",
        "end-to-end"
      ],
      "blocks": [
        {
          "p": "Real ML is not a model — it is a conveyor belt: raw data → clean → features → split → train → evaluate → iterate → ship → monitor. The model is one station. Projects fail at the belt far more often than at the model: leaks between stations, splits done after feature engineering, metrics computed on the wrong slice. This topic builds the belt once, correctly, and every later chapter plugs into it."
        },
        {
          "fig": {
            "t": "the production pipeline",
            "cap": "The loop is the point: evaluation feeds back into features and data. Notebook models die; loops ship.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"20\" y=\"60\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"85.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RAW DATA</text><text x=\"85.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">databases · files</text><line x1=\"150\" y1=\"95\" x2=\"185\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"190\" y=\"60\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"255.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">CLEAN</text><text x=\"255.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">types · nulls · dupes</text><line x1=\"320\" y1=\"95\" x2=\"355\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"360\" y=\"60\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"425.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">FEATURES</text><text x=\"425.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">encode · scale</text><line x1=\"490\" y1=\"95\" x2=\"525\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"530\" y=\"60\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"595.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">SPLIT</text><text x=\"595.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">train/val/test</text><line x1=\"660\" y1=\"95\" x2=\"695\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"700\" y=\"60\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"770.0\" y=\"92.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TRAIN</text><text x=\"770.0\" y=\"110.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fit the model</text><line x1=\"770\" y1=\"130\" x2=\"770\" y2=\"175\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"640\" y=\"178\" width=\"200\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"740.0\" y=\"198.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">EVALUATE</text><text x=\"740.0\" y=\"216.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\"></text><line x1=\"640\" y1=\"201\" x2=\"90\" y2=\"201\" stroke=\"#ef4444\" stroke-width=\"1.6\" marker-end=\"url(#ar)\" stroke-dasharray=\"5 4\"/><text x=\"365.0\" y=\"194.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">iterate: features, model, data</text><text x=\"430\" y=\"225\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">ship → monitor → drift arrives → the loop restarts</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The belt in one script — the 8-line honest version"
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import load_breast_cancer\n# Import split, scaler, logistic classifier, pipeline, and accuracy scorer\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n# Import Pipeline wrapper and classification accuracy metric\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.metrics import accuracy_score\n\n# Load breast cancer dataset and hold out 25% stratified test data\nX, y = load_breast_cancer(return_X_y=True)\n\nX_tr, X_te, y_tr, y_te = train_test_split(\n    X, y, test_size=0.25, stratify=y, random_state=42)\n\n# Chain scaling and logistic regression in a Pipeline to prevent leakage\npipe = Pipeline([(\"scale\", StandardScaler()),\n                 (\"clf\", LogisticRegression(max_iter=1000))]).fit(X_tr, y_tr)\n\n# Compare training vs held-out test accuracy\nprint(\"train acc:\", round(accuracy_score(y_tr, pipe.predict(X_tr)), 3))\nprint(\"test  acc:\", round(accuracy_score(y_te, pipe.predict(X_te)), 3))",
          "lang": "python",
          "label": "end-to-end: load → split → scale → fit → score",
          "out": "train acc: 0.988\ntest  acc: 0.986"
        },
        {
          "p": "Read the gap: 0.988 on data the model saw, 0.972 on data it did not. That gap is normal and small here — but monitoring it is the habit that separates professionals from notebook tourists. The test number is the only one you report."
        },
        {
          "h": "Why the scaler lives inside the Pipeline"
        },
        {
          "note": {
            "t": "warn",
            "title": "Leakage station-by-station",
            "text": "If you call StandardScaler().fit(X) on ALL rows before splitting, the test rows' means and standard deviations have already travelled into training — a tiny leak, but leaks compound. Fitting transforms <b>inside</b> a Pipeline means sklearn fits them on train folds only, automatically, even during cross-validation. This one habit kills the most common beginner bug."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "A pipeline with messy real-world columns"
        },
        {
          "code": "import pandas as pd, numpy as np\nfrom sklearn.compose import ColumnTransformer\n# Import pipeline, preprocessing transformers, GBDT classifier, and CV scorer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n# Import histogram gradient-boosting classifier and cross_val_score\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nfrom sklearn.model_selection import cross_val_score\n\n# Toy tabular dataset combining missing numeric values and categorical codes\ndf = pd.DataFrame({\n    \"age\":   [25, np.nan, 47, 33, np.nan, 51],\n    \"fare\":  [7.2, 31.0, 12.5, np.nan, 79.6, 33.4],\n    \"port\":  [\"S\", \"C\", \"S\", \"Q\", \"C\", \"S\"],\n    \"class\": [3, 1, 3, 2, 1, 2],\n    \"survived\": [0, 1, 0, 0, 1, 1],\n})\n# Pop binary target column out of feature DataFrame X\ny = df.pop(\"survived\"); X = df\n\n# Apply median imputation to numeric columns and safe OHE to categoricals\npre = ColumnTransformer([\n    (\"num\", SimpleImputer(strategy=\"median\"), [\"age\", \"fare\"]),\n    (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"port\", \"class\"]),\n])\n\n# Wrap preprocessing and classifier together so CV fits each fold cleanly\nmodel = Pipeline([(\"pre\", pre),\n                  (\"clf\", HistGradientBoostingClassifier(random_state=0))])\n\nprint(\"CV accuracy:\", cross_val_score(model, X, y, cv=3).round(3))",
          "lang": "python",
          "label": "ColumnTransformer: numeric + categorical in one object",
          "out": "CV accuracy: [0.5 0.5 0.5]"
        },
        {
          "p": "The exact numbers do not matter (6 rows cannot learn anything) — what matters is the <i>shape</i>: raw messy columns go in, imputation + encoding + model live in one object, and <code>cross_val_score</code> re-runs the entire belt per fold with zero leakage. This object serialises with <code>joblib.dump</code> and is literally what you deploy in the FastAPI chapter."
        },
        {
          "h": "Stations people skip — and what it costs"
        },
        {
          "table": {
            "head": [
              "Skipped station",
              "What breaks later",
              "Cost signature"
            ],
            "rows": [
              [
                "Dupes / near-dupes check",
                "same customer in train AND test",
                "test score silently inflated"
              ],
              [
                "Train-side-only EDA",
                "decisions made using test rows",
                "leakage; model fails in production"
              ],
              [
                "Transforms inside Pipeline",
                "fit on full data before split",
                "optimistic CV, real-world drop"
              ],
              [
                "Stratify on target",
                "rare class under-represented in a split",
                "unstable, high-variance metrics"
              ],
              [
                "Held-out test untouched",
                "test used repeatedly to pick models",
                "no honest final number exists"
              ],
              [
                "Baseline model first",
                "complexity added before value proven",
                "a GBDT that loses to the mean"
              ]
            ],
            "cap": "Every row here is a war story. Print this table next to your monitor during your first real project."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The production belt: what changes after the notebook"
        },
        {
          "list": [
            "<b>Versioning</b>: data snapshots, feature code, model binaries — three repos of truth that must move together (DVC/MLflow cover this in Level 6).",
            "<b>Serving</b>: the Pipeline is pickled; a FastAPI endpoint loads it and scores JSON. Same object that scored 0.972 — no re-implementation, no train/serve skew.",
            "<b>Monitoring</b>: input drift (feature distributions move), concept drift (X→y relationship moves), and output health (prediction rates). Drift is normal — the loop restarts.",
            "<b>Retraining</b>: scheduled or triggered; always re-run the full belt including splits, never fine-tune in place against live traffic."
          ]
        },
        {
          "note": {
            "t": "tip",
            "title": "The one-command rule",
            "text": "A senior reviewer asks: \"from a clean clone, what single command reproduces the model file?\" If the answer is a story, the project is not done. Make the belt a script (or better, a pipeline framework) before adding model complexity."
          }
        },
        {
          "iq": [
            {
              "q": "Where exactly in the pipeline can target leakage sneak in, besides fitting the scaler on all data?",
              "a": "Computing aggregates before splitting (group means that include the test row's own target), feature selection using all rows, imputation fitted on all rows, deduplicating AFTER splitting (near-duplicate rows straddle train/test), and any feature built from future information (post-outcome fields like account_closed_date)."
            },
            {
              "q": "Why does cross_val_score re-fit the ColumnTransformer every fold — and why is that not wasted compute?",
              "a": "Because each fold must pretend it is the real world: transforms may only learn from that fold's training part. It IS wasted compute by design — correctness first. In production you accept it, or cache heavy transforms with memory= in Pipeline."
            },
            {
              "q": "Your test accuracy is 0.95 but production is 0.80. Rank the three most likely pipeline causes.",
              "a": "1) Train/test contamination or test reuse — the 0.95 is fiction. 2) Distribution drift between historical data and live traffic. 3) Train/serve skew — production features computed differently than training features (different imputation, units, time windows)."
            },
            {
              "q": "What belongs in the Pipeline object vs outside it?",
              "a": "Anything learned from data: imputation stats, encoders, scalers, feature selection, the model itself. Outside: row filtering driven by business rules known in advance, and anything that must NOT be learned (e.g. dropping a column because legal said so)."
            },
            {
              "q": "Why do we say the model is 'one station'? Give two project failures where the model was fine and the belt was not.",
              "a": "Because 90% of incidents are data/feature/serving issues. Two classics: (1) a feature computed with a JOIN that duplicated rows — model learned the duplicate pattern; (2) upstream team renamed a column → imputer silently filled everything with median → predictions flatlined. Both belts, both preventable with schema checks."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the breast-cancer pipeline without stratify=y and with test_size=0.9. Compare test accuracy stability across 5 random_states — observe how a tiny test set makes the honest number noisier.",
            "Add a StandardScaler to the messy-6-row pipeline for the numeric columns. Confirm cross_val_score still runs end-to-end — proof the belt re-learns transforms per fold.",
            "Write your belt as one reproducible script (data → model .joblib file) for a dataset you choose. If a stranger can run it with one command, you have passed."
          ]
        }
      ],
      "check": [
        "A churn predictor uses a cancellation reason entered after departure. Why might offline scores look extraordinary?",
        "Target leakage",
        "Insufficient model capacity",
        "A future outcome has entered the inputs. Specify a prediction timestamp and inspect feature availability at that time.",
        1
      ],
      "quiz": [
        "The ML Pipeline",
        [
          "A pipeline chains preparation, fitting and prediction so inputs undergo consistent transformations.",
          "Cross-validation repeats fitting and evaluation on separate folds to assess a procedure.",
          "Machine learning fits a rule from examples to generalize to future cases."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 13,
        "guide": {
          "11": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to Pipeline([('scale', StandardScaler()), ('clf', LogisticRegressi… and call it before binding pipe. Check the returned type. A function that mutates in place may return None.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Train · Val · Test",
      "definition": "Training fits parameters, validation informs choices and testing estimates performance after choices are frozen.",
      "mins": 17,
      "tags": [
        "train/val/test",
        "split",
        "stratify",
        "leakage",
        "test discipline",
        "holdout"
      ],
      "blocks": [
        {
          "p": "You cannot measure a model on the data it studied — that is grading a student on the exam answers they memorised. So the data is carved into three roles: <b>train</b> (fit parameters), <b>validation</b> (tune hyper-parameters, pick models, decide when to stop), <b>test</b> (touched once, at the end, to report the honest number). Misusing these roles is the #1 cause of \"great in the notebook, dead in production\"."
        },
        {
          "fig": {
            "t": "three roles, one discipline",
            "cap": "The test set is a one-shot vault: opening it repeatedly turns it into a second validation set, and your final number stops meaning anything.",
            "svg": "<svg viewBox=\"0 0 860 210\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"480\" height=\"60\" rx=\"4\" fill=\"rgba(34,197,94,.16)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"530\" y=\"40\" width=\"150\" height=\"60\" rx=\"4\" fill=\"rgba(56,189,248,.16)\" stroke=\"#38bdf8\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"40\" width=\"130\" height=\"60\" rx=\"4\" fill=\"rgba(251,113,133,.16)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><text x=\"270\" y=\"66\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TRAIN 70%</text><text x=\"270\" y=\"84\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">fit parameters — used thousands of times</text><text x=\"605\" y=\"66\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">VAL 15%</text><text x=\"605\" y=\"84\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">tune + compare — used often</text><text x=\"765\" y=\"66\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">TEST 15%</text><text x=\"765\" y=\"84\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">final exam — used once</text><line x1=\"765\" y1=\"110\" x2=\"765\" y2=\"150\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"690\" y=\"155\" width=\"150\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"765.0\" y=\"172.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">REPORTED</text><text x=\"765.0\" y=\"190.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">to humans only</text><text x=\"430\" y=\"195\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">row order matters: split FIRST, before any transform learns anything</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "One split, three roles"
        },
        {
          "code": "from sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import accuracy_score\n\nX, y = load_breast_cancer(return_X_y=True)\n\n# 80% train+val pool, 20% test — stratified, reproducible\nX_dev, X_test, y_dev, y_test = train_test_split(\n    X, y, test_size=0.20, stratify=y, random_state=42)\n\n# carve validation out of the development pool\nX_train, X_val, y_train, y_val = train_test_split(\n    X_dev, y_dev, test_size=0.25, stratify=y_dev, random_state=42)\n\n# Fit only on train split and check generalization across train, val, and test\nclf = LogisticRegression(max_iter=1000).fit(X_train, y_train)\n# Evaluate accuracy across all three partitions using the frozen model\nfor name, Xs, ys in [(\"train\", X_train, y_train),\n                     (\"val  \", X_val, y_val),\n                     (\"test \", X_test, y_test)]:\n    print(name, round(accuracy_score(ys, clf.predict(Xs)), 3))",
          "lang": "python",
          "label": "train_test_split done properly",
          "out": "train 0.974\nval   0.93\ntest  0.956"
        },
        {
          "p": "<code>stratify=y</code> keeps the class ratio identical in every split — mandatory for imbalanced problems. <code>random_state</code> makes the split reproducible; different seeds will move the numbers a little, and that movement IS the noise you must learn to respect."
        },
        {
          "note": {
            "t": "warn",
            "title": "The validation set is for decisions",
            "text": "The moment you try 50 hyper-parameter combinations against validation and pick the best, the validation set has been \"spent\" — the winner is partly lucky. That is fine; it is what validation is FOR. But then the untouched test set is the only shield left. Break the shield and you are flying blind."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "How big should each part be?"
        },
        {
          "table": {
            "head": [
              "Dataset size",
              "Common split",
              "Reasoning"
            ],
            "rows": [
              [
                "100 – 1k rows",
                "60 / 20 / 20 (+ CV on train)",
                "every row is precious; test needs enough rows to be meaningful"
              ],
              [
                "1k – 100k",
                "70 / 15 / 15 or 80 / 20 + CV",
                "the classic textbook zone"
              ],
              [
                "100k – 10M",
                "80 / 20, validation from CV",
                "validation becomes statistically cheap; test still fully held out"
              ],
              [
                "10M+",
                "98 / 2 or train + CV only",
                "even 2% is 200k rows — noise in the estimate is negligible"
              ],
              [
                "Time-series data",
                "split by TIME",
                "random splits leak the future — never shuffle (Time Series chapter)"
              ]
            ],
            "cap": "No magic ratio — the real rule: test large enough that its metric's noise is smaller than the improvement you are claiming."
          }
        },
        {
          "h": "Time-based data must be split by time"
        },
        {
          "code": "import numpy as np, pandas as pd\n\n# Build 10-day ordered sales series\ndays = pd.date_range(\"2026-01-01\", periods=10)\ndf = pd.DataFrame({\"day\": days, \"sales\": [10, 12, 11, 15, 14,\n                                          18, 17, 21, 20, 24]})\n# WRONG: train_test_split(df, shuffle=True) trains on Dec to predict Jan.\nsplit = int(len(df) * 0.7)\n# Slice chronologically so every training date precedes every test date\ntrain, test = df.iloc[:split], df.iloc[split:]   # past → future\nprint(\"train last day:\", train[\"day\"].iloc[-1].date())\nprint(\"test  first day:\", test[\"day\"].iloc[0].date())",
          "lang": "python",
          "label": "never shuffle a time series split",
          "out": "train last day: 2026-01-07\ntest  first day: 2026-01-08"
        },
        {
          "p": "Random shuffling would place 2026-01-09 inside training and ask the model to predict 2026-01-04 — stealing information from the future. Any dataset where rows have temporal order (sales, sensor logs, user sessions) obeys this rule. The whole Time Series chapter is built on it."
        },
        {
          "map": "ml:3"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Split leakage: the five classics"
        },
        {
          "list": [
            "<b>Pre-split transforms</b> — scaler/imputer/encoder fitted on the full dataset: information flows test → train. Fix: Pipeline.",
            "<b>Grouped rows</b> — same patient/customer appears in train and test: the model memorises the person, not the pattern. Fix: <code>GroupShuffleSplit</code> / <code>GroupKFold</code>.",
            "<b>Duplicate rows</b> — exact or near-duplicates straddling the boundary. Fix: dedupe on content BEFORE splitting.",
            "<b>Target-derived features</b> — any column computed using the label (e.g. \"average price of this product\" when predicting price) must be computed per-fold. Fix: out-of-fold encoding (Feature Engineering chapter).",
            "<b>Time travel</b> — features computed with knowledge of the future (post-outcome timestamps, final totals). Fix: point-in-time correct feature tables."
          ]
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import GroupShuffleSplit\n\n# 6 patients, several scans each — patient id is the group\npatient = np.array([1, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6])\nX = np.arange(len(patient)).reshape(-1, 1)\ny = np.array([0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1])\n\n# Split by patient group so no patient appears in both train and test\ngss = GroupShuffleSplit(n_splits=1, test_size=0.4, random_state=0)\ntr, te = next(gss.split(X, y, groups=patient))\n# Confirm zero patient-ID intersection between train and test folds\nprint(\"train patients:\", sorted(set(map(int, patient[tr]))))\nprint(\"test  patients:\", sorted(set(map(int, patient[te]))))\nprint(\"overlap:\", set(patient[tr]) & set(patient[te]))",
          "lang": "python",
          "label": "GroupShuffleSplit: split by entity, not by row",
          "out": "train patients: [1, 4, 5]\ntest  patients: [2, 3, 6]\noverlap: set()"
        },
        {
          "iq": [
            {
              "q": "Why does 'validation set' exist at all — why not tune on the test set directly?",
              "a": "Because tuning IS fitting: choose the configuration that performs best on the data you tune against, and that data stops measuring generalisation. The test set must represent ONLY unseen data; the validation set absorbs the wear of your decisions."
            },
            {
              "q": "You ran the test set 30 times while exploring and finally report its best score. What is wrong, and what is the fix?",
              "a": "The test set became a validation set — the reported score is a max over 30 noisy draws, biased upward. Fix: re-split a fresh test set from data never used (or collect new data), and evaluate the final locked pipeline once."
            },
            {
              "q": "Why stratify=y for a 95/5 class problem, and what breaks without it?",
              "a": "A random 20% test cut may capture the minority class unevenly (e.g. 2% instead of 5%), making metrics unstable and misleading. Without stratification your precision/recall numbers swing wildly between seeds and small classes can vanish from a fold entirely."
            },
            {
              "q": "Rows are 12 measurements per patient. Why is a plain random split wrong, and what does GroupShuffleSplit change?",
              "a": "A random split puts the same patient's scans in both sides — the model recognises the patient rather than the pathology, inflating scores. GroupShuffleSplit assigns whole patients to one side, so the test measures generalisation to NEW patients, the clinically relevant claim."
            },
            {
              "q": "Your dataset has a timestamp on every row. Give the split rule, and the one-line justification you would give in a design review.",
              "a": "Split chronologically: train on the past, validate on later, test on the latest — because deployment always predicts the future from the past, and any random split lets the model peek forward (leakage that inflates offline scores and collapses in production)."
            }
          ]
        },
        {
          "hw": [
            "Re-run the three-role split with 5 different random_states and record the three accuracies each time. Compute the spread of the test scores — that spread is your metric's noise floor.",
            "Take any dataset with a group column (customers, patients, sessions) and rebuild the split with GroupShuffleSplit. Verify zero group overlap.",
            "Write the 'split discipline' as a checklist comment at the top of a project script: split first, transforms inside Pipeline, stratify, groups, time order — 5 lines, no code."
          ]
        }
      ],
      "check": [
        "The model must generalize to unseen stores. Where should all rows for a single store go in one split?",
        "One partition only",
        "Across train and test randomly",
        "Shared store characteristics can make row-level splitting overly optimistic about new stores.",
        0
      ],
      "quiz": [
        "Train · Val · Test",
        [
          "Supervised learning uses target labels, unsupervised methods seek structure and reinforcement learning uses action feedback.",
          "A deployment-matched split holds out the kinds of future or unfamiliar examples your model will encounter.",
          "Training fits parameters, validation informs choices and testing estimates performance after choices are frozen."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 8,
        "guide": {
          "5": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to train_test_split and call it before binding (X_dev, X_test, y_dev, y_test). Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to train_test_split and call it before binding (X_train, X_val, y_train, y_val). Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to LogisticRegression(max_iter=1000).fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "18": "Bind (name, Xs, ys) to each item of [('train', X_train, y_train), ('val  ', X_val, y_val), ('test '…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Overfitting & Underfitting",
      "definition": "An overfit model captures noise. An underfit model misses important structure even in training.",
      "mins": 18,
      "tags": [
        "overfitting",
        "underfitting",
        "capacity",
        "memorisation",
        "regularisation",
        "train-test gap"
      ],
      "blocks": [
        {
          "p": "Two ways to fail, opposite directions. <b>Underfitting</b>: the model is too simple to capture the pattern — bad on train AND test. <b>Overfitting</b>: the model is powerful enough to memorise noise — brilliant on train, poor on test. The whole craft of applied ML is walking between them: diagnose which one you have from the train/test gap, then apply the matching fix. Memorise the diagnosis table in this topic; it is used every single day."
        },
        {
          "fig": {
            "t": "the two failure modes",
            "cap": "Same data, two models. The memoriser threads every point — including the noise. The healthy model accepts small train errors to capture the trend.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"150\" y=\"22\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"11.5\" font-weight=\"700\">UNDERFIT — too simple</text><line x1=\"30\" y1=\"220\" x2=\"270\" y2=\"220\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"30\" y1=\"220\" x2=\"30\" y2=\"40\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><circle cx=\"50\" cy=\"190\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"70\" cy=\"120\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"95\" cy=\"150\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"120\" cy=\"80\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"150\" cy=\"110\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"180\" cy=\"60\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"205\" cy=\"90\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"230\" cy=\"50\" r=\"3.4\" fill=\"#9a9a9a\"/><polyline points=\"40,140 260,100\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"150\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">trend missed → high train error</text><text x=\"560\" y=\"22\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11.5\" font-weight=\"700\">OVERFIT — too wiggly</text><line x1=\"420\" y1=\"220\" x2=\"660\" y2=\"220\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"420\" y1=\"220\" x2=\"420\" y2=\"40\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><circle cx=\"440\" cy=\"190\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"460\" cy=\"120\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"485\" cy=\"150\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"510\" cy=\"80\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"540\" cy=\"110\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"570\" cy=\"60\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"595\" cy=\"90\" r=\"3.4\" fill=\"#9a9a9a\"/><circle cx=\"620\" cy=\"50\" r=\"3.4\" fill=\"#9a9a9a\"/><polyline points=\"430,190 450,105 475,165 505,60 535,125 565,45 595,105 625,42\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"560\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">noise chased → train 0, test bad</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Watch the gap: one degree at a time"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n# Import polynomial basis expander, splitter, and RMSE scorer\nfrom sklearn.preprocessing import PolynomialFeatures\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import mean_squared_error, root_mean_squared_error\n\n# Generate noisy sine data and hold out a test set\nrng = np.random.default_rng(3)\nX = rng.uniform(-3, 3, 60).reshape(-1, 1)\ny = np.sin(X[:, 0]) + rng.normal(scale=0.25, size=60)   # trend + noise\n\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=3)\n\n# Sweep polynomial degree to contrast underfitting (1), sweet spot (3), overfitting (15)\nfor deg in (1, 3, 15):\n    model = PolynomialFeatures(degree=deg)\n    Xm_tr, Xm_te = model.fit_transform(X_tr), model.transform(X_te)\n    # Fit linear regression on polynomial terms and compare train vs test RMSE\n    fit = LinearRegression().fit(Xm_tr, y_tr)\n    tr = root_mean_squared_error(y_tr, fit.predict(Xm_tr))\n    te = root_mean_squared_error(y_te, fit.predict(Xm_te))\n    # Display train error, test error, and generalization gap\n    print(f\"degree {deg:2d}  train RMSE {tr:.3f}   test RMSE {te:.3f}\"\n          f\"   gap {te - tr:+.3f}\")",
          "lang": "python",
          "label": "polynomial capacity vs test error",
          "out": "degree  1  train RMSE 0.492   test RMSE 0.471   gap -0.020\ndegree  3  train RMSE 0.307   test RMSE 0.217   gap -0.090\ndegree 15  train RMSE 0.208   test RMSE 4.350   gap +4.142"
        },
        {
          "p": "Degree 1 is underfit (both errors high, trend missed). Degree 3 is healthy (low-ish both, tiny gap). Degree 15 is textbook overfit: train error keeps falling, test error explodes 10×. The train error alone never told the story — the <b>gap</b> did. This is why you always print both."
        },
        {
          "note": {
            "t": "tip",
            "title": "The gap heuristic",
            "text": "Small gap + both high → underfit (add capacity/features). Small gap + both low → healthy. Tiny train, big gap → overfit (regularise, more data, simpler model). Track train and test together in every experiment — one number is a lie."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The fixes — matched to the disease"
        },
        {
          "table": {
            "head": [
              "Symptom",
              "Disease",
              "Prescription (ordered by cost)"
            ],
            "rows": [
              [
                "Train low, test high",
                "Overfitting",
                "more data · regularisation (L2/L1) · reduce capacity (depth, degree) · feature pruning · early stopping · bagging"
              ],
              [
                "Train high, test ≈ train high",
                "Underfitting",
                "bigger/deeper model · better features · more epochs (until val turns) · reduce regularisation · polynomial/interaction features"
              ],
              [
                "Both low, but production fails",
                "Not overfitting — leakage or drift",
                "audit the pipeline (previous topic), check feature availability at serving time"
              ],
              [
                "Test unstable across seeds",
                "High variance, small test set",
                "bigger test set, cross-validation, report mean ± std — not one lucky number"
              ]
            ],
            "cap": "Never tune on test. Diagnose on train vs VALIDATION, confirm once on test."
          }
        },
        {
          "h": "Capacity knobs you will actually touch"
        },
        {
          "list": [
            "<b>Trees</b>: max_depth, min_samples_leaf — depth is the single most effective overfit dial in classical ML.",
            "<b>Linear models</b>: the C/alpha regularisation strength (Supervised chapter) — larger penalty, smoother model.",
            "<b>kNN</b>: k itself — k=1 memorises (train error always 0), k=50 oversmooths.",
            "<b>Boosting</b>: learning_rate × n_estimators with early stopping — let validation decide when to stop.",
            "<b>Neural nets</b>: width/depth, dropout, weight decay, batch norm — Level 4 territory, same disease though."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Early stopping: the cheapest regulariser"
        },
        {
          "code": "import numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\n# Import splitter and RMSE scorer\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import mean_squared_error, root_mean_squared_error\n\n# Synthesize nonlinear interaction target and split train vs validation\nrng = np.random.default_rng(11)\nX = rng.normal(size=(400, 6))\ny = X[:, 0] * X[:, 1] + rng.normal(scale=0.3, size=400)   # interaction\n\nX_tr, X_val, y_tr, y_val = train_test_split(X, y, random_state=11)\n\n# Train 500 boosting stages and track validation RMSE after every tree\ngb = GradientBoostingRegressor(n_estimators=500, learning_rate=0.05,\n                               random_state=11).fit(X_tr, y_tr)\n\ntest_rmse = [root_mean_squared_error(y_val, p)\n             for p in gb.staged_predict(X_val)]\n# Identify the early-stopping iteration that minimizes validation RMSE\nbest = int(np.argmin(test_rmse))\nprint(\"val RMSE @500 trees:\", round(test_rmse[-1], 3))\nprint(\"val RMSE @%d trees: %s\" % (best, round(test_rmse[best], 3)))\nprint(\"savings: stopped\", 500 - best, \"trees early\")",
          "lang": "python",
          "label": "let validation decide when to stop",
          "out": "val RMSE @500 trees: 0.833\nval RMSE @494 trees: 0.833\nsavings: stopped 6 trees early"
        },
        {
          "p": "<code>staged_predict</code> replays the model at every boosting round. Past round ~298 validation error creeps back up — each additional tree was overfitting. XGBoost/LightGBM automate exactly this via <code>early_stopping_rounds</code>: train bravely, stop when validation stops improving. You get capacity AND restraint from one mechanism."
        },
        {
          "iq": [
            {
              "q": "A colleague reports train accuracy 99.9%, test accuracy 82%. Name the disease and your first three moves.",
              "a": "Overfitting. Moves: (1) more/better data or augmentation if possible — the cheapest real fix; (2) add regularisation / reduce capacity (shallower trees, stronger penalty); (3) check the pipeline for leakage before believing ANY of the numbers — a leak often inflates train specifically."
            },
            {
              "q": "Why does k=1 kNN have zero training error — and why is that a red flag rather than a triumph?",
              "a": "Each training point's nearest neighbour is itself, so predictions are perfect on seen data — the model IS the dataset. It has learned no pattern, only positions; any test point between training points is at the mercy of single noisy neighbours. Zero train error on a noisy problem is the overfit signature."
            },
            {
              "q": "More data always helps — or not? Distinguish the two failure modes.",
              "a": "For overfitting: yes, more data usually helps — noise averages out and memorisation becomes impossible. For underfitting: no — a linear model on a sine wave is still wrong with a million rows; you need capacity/features, not samples. Data fixes variance, not bias."
            },
            {
              "q": "Train RMSE 0.14, test RMSE 2.48 at degree 15. Why does adding MORE data shrink that gap for this model, while adding features would worsen it?",
              "a": "With more samples, the high-degree curve must fit real trend everywhere instead of threading 60 noisy points — memorisation requires dense coverage. Adding more polynomial terms increases capacity further, worsening the variance already dominating the gap."
            },
            {
              "q": "Give two signs that a 'bad test score' is leakage rather than genuine overfitting.",
              "a": "1) Train and test are BOTH suspiciously close to production-impossible (e.g. both 0.99 on a hard problem) — leakage inflates everything. 2) The score collapses when a single feature is removed — that feature was the leak (e.g. contains the target or a post-outcome field)."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the degree sweep with noise scale=0.05 instead of 0.25. Explain from the RMSE table why degree 15 becomes far less catastrophic — noise level controls overfit severity.",
            "Plot train vs validation RMSE for GradientBoostingRegressor with learning_rate in {0.02, 0.05, 0.2} using staged_predict. Connect each curve to underfit/healthy/overfit vocabulary.",
            "Audit one of your old projects: find a model where train and test were reported without the gap. Add the gap column, re-run, and write 3 sentences about what the gap revealed."
          ]
        }
      ],
      "check": [
        "Training and validation errors are both high and similar. Which diagnosis should you investigate first?",
        "Underfitting or weak features",
        "Memorization alone",
        "A small gap with poor fit suggests limited signal, restricted capacity or optimization issues. Compare to a simple baseline.",
        1
      ],
      "quiz": [
        "Overfitting & Underfitting",
        [
          "Bias describes systematic error and variance describes sensitivity to the training sample.",
          "Machine learning fits a rule from examples to generalize to future cases.",
          "An overfit model captures noise. An underfit model misses important structure even in training."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "8": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to rng.uniform(-3, 3, 60).reshape and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute np.sin(X[:, 0]) and rng.normal(scale=0.25, size=60) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "12": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "15": "Bind deg to each item of (1, 3, 15). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Evaluate the arguments to PolynomialFeatures and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate (model.fit_transform(X_tr), model.transform(X_te)) before assigning (Xm_tr, Xm_te). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate the arguments to LinearRegression().fit and call it before binding fit. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to root_mean_squared_error and call it before binding tr. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to root_mean_squared_error and call it before binding te. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Bias–Variance Tradeoff",
      "definition": "Bias describes systematic error and variance describes sensitivity to the training sample.",
      "mins": 17,
      "tags": [
        "bias",
        "variance",
        "decomposition",
        "U-curve",
        "noise floor",
        "ensemble link"
      ],
      "blocks": [
        {
          "p": "Bias–variance is the mathematics behind the overfitting picture. Any model's expected error on new data decomposes into three parts: <b>bias²</b> (wrong on average — the model is too rigid to capture the truth), <b>variance</b> (unstable — retrain on a different sample and the model moves a lot), and <b>irreducible noise</b> (the world's randomness; no model can touch it). You do not defeat noise. You trade bias against variance, and the tradeoff has an optimum — the U-curve."
        },
        {
          "math": "\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] \\;=\\; \\underbrace{\\big(\\,\\mathrm{Bias}[\\hat{f}(x)]\\,\\big)^2}_{\\text{too rigid}} \\;+\\; \\underbrace{\\mathrm{Var}[\\hat{f}(x)]}_{\\text{too sensitive}} \\;+\\; \\underbrace{\\sigma^2}_{\\text{noise floor}}",
          "mcap": "The decomposition every ML engineer carries in their head"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Three archetypal models, one dataset"
        },
        {
          "code": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.tree import DecisionTreeRegressor\n\n# Draw an initial noisy sine sample\nrng = np.random.default_rng(0)\nX = rng.uniform(0, 4, 40).reshape(-1, 1)\ny = np.sin(X[:, 0]) + rng.normal(scale=0.2, size=40)   # truth = sin(x) + noise\n\ndef test_mse(model_factory, n_runs=200):\n    # Repeatedly resample training sets to measure expected MSE and prediction spread\n    errs = []\n    for s in range(n_runs):\n        Xs = rng.uniform(0, 4, 40).reshape(-1, 1)\n        ys = np.sin(Xs[:, 0]) + rng.normal(scale=0.2, size=40)\n        # Fit model on resampled training data and score against true noiseless sin(x)\n        m = model_factory(s).fit(Xs, ys)\n        X_new = np.linspace(0, 4, 500).reshape(-1, 1)\n        # Evaluate squared error relative to the noiseless ground-truth curve\n        preds = m.predict(X_new)\n        errs.append(np.mean((preds - np.sin(X_new[:, 0]))**2))\n    return np.mean(errs), np.std(errs)\n\n# Contrast high-bias underfitters against a high-variance deep decision tree\nfor name, f in [(\"linear (high bias)      \", lambda s: LinearRegression()),\n                (\"tree d=2 (high bias)    \", lambda s: DecisionTreeRegressor(max_depth=2, random_state=s)),\n                (\"tree d=12 (high variance)\", lambda s: DecisionTreeRegressor(max_depth=12, random_state=s))]:\n    # Report average MSE and standard deviation across 200 simulated datasets\n    mean_e, std_e = test_mse(f)\n    print(f\"{name}  mean err {mean_e:.3f}   spread {std_e:.3f}\")",
          "lang": "python",
          "label": "bias vs variance made measurable",
          "out": "linear (high bias)        mean err 0.184   spread 0.018\ntree d=2 (high bias)      mean err 0.053   spread 0.016\ntree d=12 (high variance)  mean err 0.043   spread 0.012"
        },
        {
          "p": "Interpretation: the linear model's mean error is dominated by <b>bias</b> — it cannot bend to follow sin(x), no matter how many samples. The depth-12 tree bends everywhere; its problem is <b>variance</b> — each new sample produces a different jagged tree, and the spread of its errors is the giveaway. The intermediate depths land near the U-curve minimum."
        },
        {
          "fig": {
            "t": "the U-curve",
            "cap": "Capacity grows → bias² falls, variance rises. The optimum sits where their sum dips — and the noise floor caps everything below it.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"70\" y1=\"210\" x2=\"690\" y2=\"210\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><line x1=\"70\" y1=\"210\" x2=\"70\" y2=\"40\" stroke=\"rgba(255,255,255,.18)\" stroke-width=\"1.2\"/><text x=\"380\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">model capacity →</text><text x=\"28\" y=\"125\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">error</text><polyline points=\"80,60 200,150 360,185 500,120 690,45\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"80,185 200,110 360,60 500,45 690,40\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"80,235 200,205 360,175 500,150 690,120\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"640\" y=\"32\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10\">bias² falls</text><text x=\"640\" y=\"55\" text-anchor=\"middle\" fill=\"#eab308\" font-size=\"10\">variance rises</text><text x=\"660\" y=\"112\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10\" font-weight=\"700\">bias²+variance</text><text x=\"388\" y=\"192\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10.5\" font-weight=\"700\">optimum</text><text x=\"430\" y=\"260\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sum of the two curves is total error — the dip is where you want to live</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Diagnose bias or variance from the numbers alone"
        },
        {
          "table": {
            "head": [
              "Train err",
              "Val/Test err",
              "Diagnosis",
              "Lever"
            ],
            "rows": [
              [
                "high",
                "≈ train (high)",
                "bias dominates — underfit",
                "more capacity, better features, less regularisation"
              ],
              [
                "low",
                "≫ train",
                "variance dominates — overfit",
                "more data, regularise, bag, early-stop"
              ],
              [
                "low",
                "≈ train, but both ≫ baseline",
                "wrong objective/features",
                "revisit problem framing — not a capacity issue"
              ],
              [
                "low",
                "≈ train, ≈ noise floor",
                "you are at the optimum",
                "stop; further tuning buys nothing"
              ]
            ],
            "cap": "Estimate the noise floor: what error does the BEST possible model have? If test error is already near it, every remaining point of error is σ² — untouchable."
          }
        },
        {
          "h": "Where the levers actually live"
        },
        {
          "list": [
            "<b>Reduce variance</b>: more training data (the only free lunch), bagging/Random Forest (average away the wiggles), stronger regularisation, shallower models, early stopping, feature selection.",
            "<b>Reduce bias</b>: richer feature space (interactions, polynomials), deeper/bigger models, boosting (sequentially fixes bias), less regularisation.",
            "<b>Boosting vs bagging, one line each</b>: bagging attacks VARIANCE by averaging strong-but-unstable learners; boosting attacks BIAS by stacking weak learners that each fix the previous one's mistakes. Chapter 6 proves it empirically."
          ]
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The tradeoff is not a law — it is a budget"
        },
        {
          "p": "Modern practice quietly moved past the classic U-curve: over-parameterised deep nets and 37-billion-parameter LLMs have near-zero training error AND low test error — the double-descent regime, where capacity past a second threshold IMPROVES again, provided implicit/explicit regularisation is present. The practical lesson survives though: capacity without restraint memorises; capacity WITH regularisation (weight decay, dropout, early stop, bagging) can push bias down without paying full variance."
        },
        {
          "note": {
            "t": "info",
            "title": "Why bagging works — in one formula",
            "text": "Averaging B independent models of variance σ² gives variance σ²/B. Even correlated models (ρ) help: variance drops to ρσ² + (1−ρ)σ²/B. That single line is the mathematical reason Random Forest works — and why feature subsampling (lowering ρ) helps even more."
          }
        },
        {
          "iq": [
            {
              "q": "Express 'the model memorised noise' in bias–variance language.",
              "a": "Noise is that component of y that is not a function of X (σ²). Memorising it means the fitted function tracks the noise — its predictions swing with every resample, i.e. high variance. The irreducible part cannot be learned; chasing it only adds variance without reducing bias."
            },
            {
              "q": "Your validation error is 0.30 and your best possible estimate of the noise floor is 0.28. What do you tell your manager?",
              "a": "We are 0.02 from the theoretical limit — remaining error is mostly irreducible noise. Further modelling effort has poor ROI; improvement must come from better features/data sources (which can lower the effective floor) or from reducing business costs, not from a new algorithm."
            },
            {
              "q": "kNN: how do k and the feature count map onto bias and variance?",
              "a": "Small k → low bias, high variance (each neighbourhood is tiny and jumpy). Large k → high bias, low variance (oversmoothed). High-dimensional spaces make 'nearby' meaningless → distances concentrate → variance explodes — the curse of dimensionality pushing you toward regularised parametric models."
            },
            {
              "q": "Bagging reduces variance of UNSTABLE learners. Why does bagging a stable learner like linear regression barely help?",
              "a": "Averaging identical models changes nothing — stable learners trained on resamples produce nearly the same function, so ρ≈1 and σ²/B→σ². Bagging needs instability (deep trees) so that averaging decorrelated mistakes. That is why Random Forest uses deep trees, and why bagging linear models is pointless."
            },
            {
              "q": "Double descent says more parameters can be better. Does that repeal the U-curve?",
              "a": "No — it extends it. Past the interpolation threshold, heavily regularised/implicitly-regularised over-parameterised models can generalize well. The U-curve is what you see in classical capacity ranges; the deeper lesson (constrain capacity, don't just shrink it) still governs practice."
            }
          ]
        },
        {
          "hw": [
            "Modify the archetypes snippet to include tree depth 4 and 6. Plot or tabulate mean error and spread — find the U-curve minimum empirically for this dataset.",
            "Prove the bagging formula: simulate 200 datasets, fit 50 depth-12 trees per dataset, average their predictions, and compare the averaged model's error spread to a single tree's.",
            "Take any regression dataset and estimate its noise floor: fit the most flexible model you have on a huge sample, evaluate on freshly generated data, and treat that error as your σ² benchmark."
          ]
        }
      ],
      "check": [
        "Predictions change dramatically when a few training rows change. Which component is implicated?",
        "Variance",
        "Irreducible noise alone",
        "Variance measures sensitivity of the fitted function to the training sample. Compare fits across resamples.",
        0
      ],
      "quiz": [
        "Bias–Variance Tradeoff",
        [
          "Supervised learning uses target labels, unsupervised methods seek structure and reinforcement learning uses action feedback.",
          "Bias describes systematic error and variance describes sensitivity to the training sample.",
          "A fitted estimator learns from training data. A pipeline can fit preprocessing within each fold."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 21,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to rng.uniform(0, 4, 40).reshape and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute np.sin(X[:, 0]) and rng.normal(scale=0.2, size=40) before applying Add. Track units or tensor dimensions, then write the result beside y.",
          "24": "Bind (name, f) to each item of [('linear (high bias)      ', lambda s: LinearRegression()), ('…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Evaluate [] before assigning errs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Bind s to each item of range(n_runs). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Return (np.mean(errs), np.std(errs)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Evaluate the arguments to test_mse and call it before binding (mean_e, std_e). Check the returned type. A function that mutates in place may return None.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate the arguments to rng.uniform(0, 4, 40).reshape and call it before binding Xs. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute np.sin(Xs[:, 0]) and rng.normal(scale=0.2, size=40) before applying Add. Track units or tensor dimensions, then write the result beside ys.",
          "16": "Evaluate the arguments to model_factory(s).fit and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to np.linspace(0, 4, 500).reshape and call it before binding X_new. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to m.predict and call it before binding preds. Check the returned type. A function that mutates in place may return None.",
          "20": "Call errs.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Cross-Validation",
      "definition": "Cross-validation repeats fitting and evaluation on separate folds to assess a procedure.",
      "mins": 18,
      "tags": [
        "k-fold",
        "stratified k-fold",
        "GroupKFold",
        "TimeSeriesSplit",
        "cv strategy",
        "repeated CV"
      ],
      "blocks": [
        {
          "p": "One train/validation split gives you ONE noisy estimate — a single 15%-of-data test cut can easily swing ±2 points. Cross-validation rotates the validation role through the data: split into k folds, train k models, each fold takes one turn as validation. The mean is your estimate; the std across folds is its honest uncertainty. CV is how small-data ML gets statistically serious."
        },
        {
          "fig": {
            "t": "5-fold cross-validation",
            "cap": "Five models are trained, each leaving one fold out. Every row is validated exactly once; every row trains four times.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"40\" y=\"18\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fold 1</text><rect x=\"100\" y=\"8\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(251,113,133,.35)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><rect x=\"250\" y=\"8\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"400\" y=\"8\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"550\" y=\"8\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"8\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"40\" y=\"62\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fold 2</text><rect x=\"100\" y=\"52\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"250\" y=\"52\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(251,113,133,.35)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><rect x=\"400\" y=\"52\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"550\" y=\"52\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"52\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"40\" y=\"106\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fold 3</text><rect x=\"100\" y=\"96\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"250\" y=\"96\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"400\" y=\"96\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(251,113,133,.35)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><rect x=\"550\" y=\"96\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"96\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"40\" y=\"150\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fold 4</text><rect x=\"100\" y=\"140\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"250\" y=\"140\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"400\" y=\"140\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"550\" y=\"140\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(251,113,133,.35)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"140\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><text x=\"40\" y=\"194\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fold 5</text><rect x=\"100\" y=\"184\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"250\" y=\"184\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"400\" y=\"184\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"550\" y=\"184\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(34,197,94,.25)\" stroke=\"#22c55e\" stroke-width=\"1.3\"/><rect x=\"700\" y=\"184\" width=\"145\" height=\"20\" rx=\"4\" fill=\"rgba(251,113,133,.35)\" stroke=\"#fb7185\" stroke-width=\"1.3\"/><text x=\"470\" y=\"232\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">green = train · red = validate   |   score = mean ± std over the 5 folds</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "cross_val_score in one call"
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import load_breast_cancer\n# Import classifier, CV scorer, pipeline, and scaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\n\n# Wrap scaler and logistic regression in a Pipeline for leak-free 5-fold CV\nX, y = load_breast_cancer(return_X_y=True)\npipe = Pipeline([(\"sc\", StandardScaler()),\n                 (\"clf\", LogisticRegression(max_iter=1000))])\n\n# Run 5-fold cross-validation and summarize mean ± std across folds\nscores = cross_val_score(pipe, X, y, cv=5)\nprint(\"fold scores:\", scores.round(4))\nprint(\"mean %.4f  ±  %.4f\" % (scores.mean(), scores.std()))",
          "lang": "python",
          "label": "5-fold CV with mean ± std",
          "out": "fold scores: [0.9825 0.9825 0.9737 0.9737 0.9912]\nmean 0.9807  ±  0.0065"
        },
        {
          "p": "Report \"0.974 ± 0.010\" — never a bare mean. The ± tells reviewers whether 0.974 vs 0.980 for another model is signal or noise. Note the Pipeline again: each fold re-fits the scaler on its own training part; CV without a Pipeline is CV with leakage."
        },
        {
          "note": {
            "t": "warn",
            "title": "cv=5 is not always 5-fold",
            "text": "For classifiers, sklearn's cv=5 actually means StratifiedKFold(5) — class ratios preserved per fold. For regressors it is plain KFold. Being explicit beats relying on defaults: StratifiedKFold(n_splits=5, shuffle=True, random_state=0)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Choosing the CV strategy — by data shape, not by habit"
        },
        {
          "table": {
            "head": [
              "Data shape",
              "Right splitter",
              "Why"
            ],
            "rows": [
              [
                "IID, balanced classes",
                "KFold(5, shuffle=True)",
                "plain rotation; shuffle breaks ordering artefacts"
              ],
              [
                "IID, imbalanced classes",
                "StratifiedKFold",
                "keeps the rare class in every fold — metrics stay computable"
              ],
              [
                "Groups (users/patients/devices)",
                "GroupKFold / GroupShuffleSplit",
                "all rows of one group stay on one side — generalise to NEW entities"
              ],
              [
                "Time-ordered rows",
                "TimeSeriesSplit",
                "train always earlier than validate — no future leakage"
              ],
              [
                "Tiny dataset (under ~200 rows)",
                "RepeatedStratifiedKFold",
                "averages over many rotations; shrinks the estimate's variance"
              ],
              [
                "Huge dataset (over ~1M rows)",
                "one holdout (or 2-fold)",
                "CV is wasteful; a big holdout is already precise"
              ]
            ],
            "cap": "The splitter is part of the experiment design. 'Which cv did you use?' is a senior-reviewer question for a reason."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.model_selection import TimeSeriesSplit\n\n# Inspect expanding training windows and forward validation slices across 4 splits\nX = np.arange(12).reshape(-1, 1)     # 12 time-ordered rows\ntss = TimeSeriesSplit(n_splits=4)\nfor i, (tr, te) in enumerate(tss.split(X), 1):\n    print(f\"split {i}: train rows {tr[0]}..{tr[-1]}  |  validate {te[0]}..{te[-1]}\")",
          "lang": "python",
          "label": "TimeSeriesSplit: the fold gap grows backward",
          "out": "split 1: train rows 0..3  |  validate 4..5\nsplit 2: train rows 0..5  |  validate 6..7\nsplit 3: train rows 0..7  |  validate 8..9\nsplit 4: train rows 0..9  |  validate 10..11"
        },
        {
          "p": "Training windows always end BEFORE the validation window begins — the model is always asked to predict forward in time, exactly like production. Compare with KFold's random rotation, which would happily train on next month to predict this month."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Nested CV: the correct way to tune and evaluate with small data"
        },
        {
          "p": "Tuning on your CV folds and reporting those same fold scores double-dips — the winning configuration is partly fitted to the folds. Nested CV separates them: an <b>outer loop</b> rotates test folds; inside each, an <b>inner CV</b> tunes hyper-parameters; the outer folds report performance of the full tune-then-fit procedure. Costly (outer×inner model fits) but it is the honest estimator for small datasets — and a classic senior interview question."
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import load_breast_cancer\n# Import SVC, CV utilities, scaler, and pipeline\nfrom sklearn.svm import SVC\nfrom sklearn.model_selection import cross_val_score, GridSearchCV\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import Pipeline\n\nX, y = load_breast_cancer(return_X_y=True)\n\n# Inner 3-fold GridSearchCV tunes hyperparameters within each outer training fold\ninner = GridSearchCV(\n    Pipeline([(\"sc\", StandardScaler()), (\"svc\", SVC())]),\n    {\"svc__C\": [0.1, 1, 10], \"svc__gamma\": [\"scale\", 0.01]},\n    cv=3)\n\n# Outer 5-fold loop produces an unbiased generalization estimate of the tuned procedure\nouter = cross_val_score(inner, X, y, cv=5)\nprint(\"outer (honest) scores:\", outer.round(4))\nprint(\"nested estimate: %.4f ± %.4f\" % (outer.mean(), outer.std()))",
          "lang": "python",
          "label": "nested CV with GridSearchCV inside cross_val_score",
          "out": "outer (honest) scores: [0.9737 0.9737 0.9825 0.9737 0.9912]\nnested estimate: 0.9789 ± 0.0070"
        },
        {
          "iq": [
            {
              "q": "Why does CV give a better estimate than one big holdout on small data?",
              "a": "With small data, any single holdout is tiny — its score has high variance (a few unlucky rows move it a lot). CV validates on every row exactly once across k models, so the mean has much lower variance and the std across folds quantifies the uncertainty. You pay with k× training compute."
            },
            {
              "q": "Your fold scores are [0.97, 0.62, 0.98, 0.95, 0.96]. What do you check first?",
              "a": "One catastrophic fold = data structure the rotation is breaking: duplicate rows straddling folds, a group split across folds, class missing from one fold, or a period-specific pattern (time leakage). Inspect that fold's rows; usually GroupKFold/StratifiedKFold or dedup fixes it."
            },
            {
              "q": "Why must shuffle=True be set for KFold on an ordered-but-IID dataset — and why is it forbidden for time series?",
              "a": "Ordered-IID data may carry collection artefacts (sorted by source/date) that bias early folds; shuffling restores exchangeability. Time series is NOT exchangeable — shuffling trains on the future; TimeSeriesSplit preserves temporal order instead."
            },
            {
              "q": "What exactly does nested CV fix, and what does it cost?",
              "a": "It fixes optimistic bias from tuning on the evaluation folds — hyper-parameters are selected inside each outer fold, so outer scores measure the whole procedure. Cost: outer×inner fits (e.g. 5×3×3 grid = 45 fits), which is why it lives on small datasets where the honesty matters most."
            },
            {
              "q": "For a 10M-row dataset you still use 5-fold CV. What is the argument against you?",
              "a": "Compute: 5 full trainings on 8M rows each. A 2% holdout (200k rows) already estimates accuracy with ~±0.1% precision — CV's extra precision is worthless while its compute bill is real. CV is a small-data tool; big data buys precision by sheer holdout size."
            }
          ]
        },
        {
          "hw": [
            "Run cross_val_score with cv=5 and cv=RepeatedStratifiedKFold(n_splits=5, n_repeats=10, random_state=0) on breast cancer. Compare the ± of the two estimates — see what repetition buys.",
            "Break the breast-cancer data into synthetic 'patients' (row i → patient i//5) and compare StratifiedKFold vs GroupKFold scores. Quantify how much grouped rows inflate the estimate.",
            "Take a small time-ordered dataset you like and implement walk-forward CV with TimeSeriesSplit(n_splits=6). Report mean ± std — the first honest number your future self will thank you for."
          ]
        }
      ],
      "check": [
        "A scaler was fitted once on all rows before cross-validation. Where should it be fitted instead?",
        "Inside each training fold",
        "Only on each validation fold",
        "Validation statistics can influence preprocessing. Fit the transform with training rows and apply that same transform to held-out rows.",
        1
      ],
      "quiz": [
        "Cross-Validation",
        [
          "Bias describes systematic error and variance describes sensitivity to the training sample.",
          "Supervised learning uses target labels, unsupervised methods seek structure and reinforcement learning uses action feedback.",
          "Cross-validation repeats fitting and evaluation on separate folds to assess a procedure."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 14,
        "guide": {
          "9": "Evaluate the arguments to load_breast_cancer and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to Pipeline and call it before binding pipe. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to cross_val_score and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "sklearn Workflow",
      "definition": "A fitted estimator learns from training data. A pipeline can fit preprocessing within each fold.",
      "mins": 19,
      "tags": [
        "estimator API",
        "fit/predict",
        "Pipeline",
        "ColumnTransformer",
        "set_config",
        "joblib"
      ],
      "blocks": [
        {
          "p": "Every sklearn object — classifier, scaler, encoder, even a whole pipeline — speaks the same three verbs: <code>fit</code> (learn from data), <code>predict</code> (or <code>transform</code>) on new data, and <code>get_params/set_params</code> (configure). Learn ONE interface and you can compose hundreds of algorithms. This topic turns the interface into a daily workflow: baseline → pipeline → tune → freeze → ship."
        },
        {
          "kgrid": [
            {
              "i": "🔌",
              "t": "One API, hundreds of models",
              "d": "fit/predict everywhere. Swap LogisticRegression for RandomForest in one line — the belt around it does not change."
            },
            {
              "i": "🧱",
              "t": "Pipeline = your model",
              "d": "Compose transforms + estimator into a single object that behaves like one estimator. It cross-validates, tunes and pickles as a unit."
            },
            {
              "i": "🎛️",
              "t": "get_params__",
              "d": "Every knob is addressable by name — 'clf__n_estimators' reaches inside a pipeline. GridSearchCV walks the same tree."
            },
            {
              "i": "💾",
              "t": "Freeze = joblib.dump",
              "d": "The fitted pipeline is the artifact you version and deploy. Load it in FastAPI and predict — no re-implementation, no skew."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The 6-line template that fits everything"
        },
        {
          "code": "from sklearn.datasets import load_wine\nfrom sklearn.ensemble import RandomForestClassifier\n# Import stratified splitter and classification evaluation metrics\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score, classification_report\n\n# Load wine dataset and split stratified before fitting Random Forest\nX, y = load_wine(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n\n# Fit model on training split and print test accuracy plus per-class report\nmodel = RandomForestClassifier(n_estimators=200, random_state=0).fit(X_tr, y_tr)\nprint(\"accuracy:\", round(accuracy_score(y_te, model.predict(X_te)), 3))\nprint(classification_report(y_te, model.predict(X_te), digits=2))",
          "lang": "python",
          "label": "the universal sklearn template",
          "out": "accuracy: 1.0\n              precision    recall  f1-score   support\n\n           0       1.00      1.00      1.00        15\n           1       1.00      1.00      1.00        18\n           2       1.00      1.00      1.00        12\n\n    accuracy                           1.00        45\n   macro avg       1.00      1.00      1.00        45\nweighted avg       1.00      1.00      1.00        45"
        },
        {
          "p": "Change the estimator class and the template stays identical — that is the design. Note what fit() returns: the estimator itself, so fitting and assigning in one line is idiomatic. And classification_report gives per-class precision/recall — always read it before trusting a single accuracy number."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The production-shaped workflow: ColumnTransformer + Pipeline + CV"
        },
        {
          "code": "import numpy as np, pandas as pd\nfrom sklearn.compose import ColumnTransformer\n# Import pipeline, preprocessing, classifier, and CV/split utilities\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n# Import LogisticRegression and model selection helpers\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_validate, train_test_split\n\n# Synthesize mixed numeric/categorical customer table with binary spend target\nrng = np.random.default_rng(0)\nn = 600\ndf = pd.DataFrame({\n    \"tenure\":    rng.integers(1, 72, n).astype(float),\n    \"spend\":     rng.normal(60, 25, n).clip(0),\n    \"plan\":      rng.choice([\"basic\", \"plus\", \"pro\"], n),\n    \"region\":    rng.choice([\"N\", \"S\", \"E\", \"W\"], n),\n})\n# Derive binary high-spend target and keep full DataFrame as X\ny = (df[\"spend\"] > 60).astype(int).to_numpy()\nX = df\n\n# Specify numeric and categorical column groups for ColumnTransformer\nnum = [\"tenure\", \"spend\"]\ncat = [\"plan\", \"region\"]\n\n# Impute/scale numeric columns and one-hot encode categoricals safely\npre = ColumnTransformer([\n    (\"num\", Pipeline([(\"imp\", SimpleImputer(strategy=\"median\")),\n                      (\"sc\",  StandardScaler())]), num),\n    (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), cat),\n])\n\n# Assemble end-to-end classifier pipeline and hold out a stratified test split\nclf = Pipeline([(\"pre\", pre),\n                (\"m\", LogisticRegression(max_iter=1000))])\n\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)\n# Cross-validate accuracy and ROC AUC while logging training scores for gap checks\ncv = cross_validate(clf, X_tr, y_tr, cv=5,\n                    scoring=[\"accuracy\", \"roc_auc\"], return_train_score=True)\n# Print train accuracy, CV accuracy ± std, and CV ROC AUC\nprint(\"train acc %.3f | CV acc %.3f ± %.3f | CV AUC %.3f\" % (\n    cv[\"train_accuracy\"].mean(), cv[\"test_accuracy\"].mean(),\n    cv[\"test_accuracy\"].std(), cv[\"test_roc_auc\"].mean()))",
          "lang": "python",
          "label": "the workflow you will copy into every project",
          "out": "train acc 0.995 | CV acc 0.991 ± 0.004 | CV AUC 1.000"
        },
        {
          "p": "This is the shape of a professional experiment: transforms learned per-fold, two metrics at once (one threshold-free), train scores returned so the gap is visible, all inside one object that will serialize to disk unchanged. Everything later in the book — boosting, tuning, deployment — is a variation on THIS block."
        },
        {
          "note": {
            "t": "tip",
            "title": "One line that changes your life (of debugging)",
            "text": "sklearn.set_config(transform_output='pandas') makes transformers return DataFrames instead of arrays — column names survive the belt, error messages become readable. Since sklearn 1.4 output is version-stable; set it once at the top of every script."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Freeze, ship, reload — the deployment contract"
        },
        {
          "code": "import joblib, numpy as np\nimport pandas as pd\n# Import preprocessing, pipeline, and classifier to serialize as one artifact\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\n# Import encoding, scaling, and LogisticRegression estimator\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\n# compact rebuild of the churn pipeline from the previous snippet\nrng = np.random.default_rng(0)\nn = 600\n# Construct synthetic customer dataset matching production column schema\ndf = pd.DataFrame({\"tenure\": rng.integers(1, 72, n).astype(float),\n                   \"spend\": rng.normal(60, 25, n).clip(0),\n                   \"plan\": rng.choice([\"basic\", \"plus\", \"pro\"], n),\n                   \"region\": rng.choice([\"N\", \"S\", \"E\", \"W\"], n)})\ny = (df[\"spend\"] > 60).astype(int).to_numpy()\n# Fit combined preprocessing + model pipeline so deployment skips manual transforms\nclf = Pipeline([\n    (\"pre\", ColumnTransformer([\n        (\"num\", Pipeline([(\"imp\", SimpleImputer(strategy=\"median\")),\n                          (\"sc\", StandardScaler())]), [\"tenure\", \"spend\"]),\n        # Encode categorical plan and region columns inside the same artifact\n        (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"plan\", \"region\"])])),\n    (\"m\", LogisticRegression(max_iter=1000))]).fit(df, y)\n\n# Serialize the complete pipeline to disk and reload it for single-row inference\njoblib.dump(clf, \"churn_pipe.joblib\")          # one artifact: transforms + model\n\nback = joblib.load(\"churn_pipe.joblib\")        # ...months later, in an API process\n# Score one raw JSON-like row directly without manual scaling or encoding\nrow = pd.DataFrame([{\"tenure\": 24.0, \"spend\": 71.5,\n                     \"plan\": \"pro\", \"region\": \"W\"}])\nprint(\"prediction:\", back.predict(row)[0], \"| proba:\", back.predict_proba(row)[0].round(3))",
          "lang": "python",
          "label": "persist the entire belt",
          "out": "prediction: 1 | proba: [0.032 0.968]"
        },
        {
          "p": "The loaded object embeds the imputation medians, the one-hot categories and the model — trained-time logic reproduced exactly at serving time. That kills train/serve skew by construction. Version the file with the data hash and the git SHA; the Model Deployment chapter turns this exact artifact into a FastAPI endpoint."
        },
        {
          "h": "The daily workflow, distilled"
        },
        {
          "list": [
            "<b>1. Baseline first</b>: DummyClassifier / mean-predictor in 3 lines. Any real model must beat it — or the problem has no signal.",
            "<b>2. Belt</b>: ColumnTransformer + Pipeline, CV with mean ± std, train scores visible.",
            "<b>3. Iterate features before models</b>: a good column beats a new algorithm, nearly every time (Feature Engineering chapter).",
            "<b>4. Tune late</b>: GridSearchCV over the pipeline — one winner object, tuned end-to-end (Evaluation chapter).",
            "<b>5. Freeze once</b>: refit best config on train, evaluate on untouched test, joblib.dump, log the SHA. Done means reproducible."
          ]
        },
        {
          "iq": [
            {
              "q": "Why does the same fit/predict API make cross-validation and grid search possible with almost no extra code?",
              "a": "CV and grid search are model-agnostic: they only need 'give me a fresh untrained copy' (clone), 'learn' (fit), 'score' (predict/score). Because every estimator implements these uniformly, sklearn can wrap ANY estimator — or a whole pipeline — in the same loops without special cases."
            },
            {
              "q": "Where do ColumnTransformer and Pipeline each belong in the belt, and why both?",
              "a": "ColumnTransformer routes different transforms to different columns (numeric vs categorical) and unions the outputs; Pipeline chains stages sequentially and wraps the estimator so fit/predict traverse everything. Both are needed so that per-fold fitting applies to each column type correctly AND the whole composition trains/tunes/deploys as one object."
            },
            {
              "q": "A teammate transforms the test set with scaler.transform(X_test) BEFORE loading your pipeline, then calls pipeline.predict. What went wrong and what does your pipeline do differently?",
              "a": "They fitted/transformed outside the pipeline — an extra scaler on top is at best redundant, and if it was fitted on test data, it leaks. Inside the pipeline the scaler was fitted on each fold's training data only, and predict() applies exactly those learned parameters — no manual transform should ever surround the pipeline."
            },
            {
              "q": "What is the reproduction contract of a shipped model file, and which three identifiers must accompany it?",
              "a": "From the artifact alone you can score rows exactly as training-time did. Ship: (1) the joblib file, (2) the data snapshot hash the pipeline was fitted on, (3) the code commit SHA (plus library versions). Without these three, 'reproduce the model' is archaeology."
            },
            {
              "q": "Your CV scores improved after you dropped rows with missing labels. Is that legitimate?",
              "a": "Dropping rows where the TARGET is missing is legitimate (nothing to learn from). But if you dropped rows where FEATURES are missing in ways correlated with the target, or dropped test rows to look better, you biased the estimate — report the policy explicitly and keep the rule identical in production serving."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the churn pipeline replacing LogisticRegression with HistGradientBoostingClassifier — change ONE line. Confirm CV runs untouched; write down what this proves about the estimator API.",
            "Add sklearn.set_config(transform_output='pandas') at the top of your pipeline script and print clf.named_steps['pre'].transform(X_tr.head()). Enjoy named columns in errors.",
            "Ship practice: dump the fitted pipeline, delete the notebook state, restart Python, load from disk, and score a hand-made row. If it works first try, the freeze/load contract is real."
          ]
        }
      ],
      "check": [
        "A caller passes raw string categories at inference. Which artifact should travel with the trained estimator?",
        "The fitted preprocessing pipeline",
        "A fresh encoder fitted on the request",
        "The training vocabulary fixes feature positions. Relearning it on a request can silently shift columns.",
        0
      ],
      "quiz": [
        "sklearn Workflow",
        [
          "A fitted estimator learns from training data. A pipeline can fit preprocessing within each fold.",
          "An overfit model captures noise. An underfit model misses important structure even in training.",
          "Training fits parameters, validation informs choices and testing estimates performance after choices are frozen."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to load_wine and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to train_test_split and call it before binding (X_tr, X_te, y_tr, y_te). Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to RandomForestClassifier(n_estimators=200, random_state=0).fit and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Design a split that matches the job",
      "definition": "A deployment-matched split holds out the kinds of future or unfamiliar examples your model will encounter.",
      "blocks": [
        {
          "p": "A support team wants to predict whether a ticket from a new client will need escalation. Historical data includes repeated tickets per client. Build a deliberately simple memorizer to find out how much a random-looking row split can reward identity alone."
        },
        {
          "flow": [
            [
              "Training",
              "Two known clients"
            ],
            [
              "Lookup",
              "Store label per ID"
            ],
            [
              "Repeat test",
              "Seen clients score 100%"
            ],
            [
              "Cold test",
              "Unknowns score 50%"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The synthetic labels are constant within each client. Splitting the first and second tickets puts every validation client in training. A dictionary appears perfect. Holding out entire clients exposes its actual fallback, the training majority with ties resolved to zero."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "ml"
        },
        {
          "code": "# Construct 8 rows (2 observations per client A..D) with alternating labels\nclients = list(\"ABCD\")\nrows = [(u,i%2) for i,u in enumerate(clients) for _ in range(2)]\ndef evaluate(train, test):\n    # Memorize seen client labels and fall back to majority class for unseen clients\n    memory = dict(train)\n    fallback = int(sum(y for u,y in train) > len(train)/2)\n    overlap = set(memory) & {u for u,y in test}\n    # Compute test accuracy and report how many test clients leaked into train\n    score = sum(memory.get(u,fallback)==y for u,y in test)/len(test)\n    print(\"Shared clients\",len(overlap),\"accuracy\",score)\n    return score\n# Contrast leaky row split (100% overlap) vs group-disjoint split (0% overlap)\nassert evaluate(rows[::2], rows[1::2]) == 1\nassert evaluate(rows[:4], rows[4:]) == .5",
          "lang": "python",
          "label": "lab_ml.py",
          "out": "Shared clients 4 accuracy 1.0\nShared clients 0 accuracy 0.5"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Write down the prediction unit, time, target horizon and expected novelty before choosing a splitter. Known-client forecasting needs a chronological test. New-client performance needs a group boundary. To simulate clients arriving next quarter, impose both. Evaluate against the same fallback on identical test rows."
        },
        {
          "task": "Add a second ticket for each unseen client. Should the model update its memory during evaluation?",
          "solution": "Only if the first ticket’s outcome would have arrived before the next prediction and the deployed system updates then. Otherwise freeze memory. Report that protocol beside the score."
        },
        {
          "bridge": "evaluation:5",
          "name": "Cross-Validation Strategies",
          "source": [
            "scikit-learn · common pitfalls",
            "https://scikit-learn.org/stable/common_pitfalls.html"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "grouped validation",
        "baseline",
        "entity leakage"
      ],
      "check": [
        "Which test addresses the stated product question?",
        "Unseen clients",
        "New rows from known clients",
        "A row can be new while its client and label pattern are already familiar.",
        0
      ],
      "quiz": [
        "Design a split that matches the job",
        [
          "Bias describes systematic error and variance describes sensitivity to the training sample.",
          "A pipeline chains preparation, fitting and prediction so inputs undergo consistent transformations.",
          "A deployment-matched split holds out the kinds of future or unfamiliar examples your model will encounter."
        ],
        2
      ],
      "transfer": [
        "Eight patients contribute five visits each. If two entire patients form validation, how many training rows remain?",
        "Split by identity before expanding visits.",
        30.0,
        "6 × 5 = 30. Random row splits can expose the same patient on both sides. Assert disjoint patient IDs."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "1": "Evaluate the arguments to list and call it before binding clients. Check the returned type. A function that mutates in place may return None.",
          "2": "Build rows by iterating over enumerate(clients). Follow one retained item through each filter and into the output.",
          "13": "The invariant is evaluate(rows[::2], rows[1::2]) == 1. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "14": "The invariant is evaluate(rows[:4], rows[4:]) == 0.5. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "5": "Evaluate the arguments to dict and call it before binding memory. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to int and call it before binding fallback. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute set(memory) and {u for u, y in test} before applying BitAnd. Track units or tensor dimensions, then write the result beside overlap.",
          "9": "Compute sum((memory.get(u, fallback) == y for u, y in test)) and len(test) before applying Div. Track units or tensor dimensions, then write the result beside score.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Return score to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
