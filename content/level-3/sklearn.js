registerChapter({
  "id": "sklearn",
  "icon": "🔧",
  "level": "L3",
  "name": "Scikit-Learn Pipelines",
  "desc": "Build leakage-proof Pipelines, custom transformers, calibrated classifiers, imbalance tuning and safe serialization.",
  "intro": [
    "Writing preprocessing outside a scikit-learn Pipeline almost always leaks validation statistics into training and breaks at serving time. Wrap imputation, encoding, scaling and modeling into a single reproducible estimator.",
    "Split first, wrap preprocessing in ColumnTransformer + Pipeline, evaluate under StratifiedKFold and inspect probability calibration.",
    "split -> ColumnTransformer -> Pipeline -> calibrate -> evaluate"
  ],
  "synopsis": "Prevent leakage, build custom transformers, tune with Optuna, calibrate probabilities and ship safely.",
  "lessons": [
    {
      "title": "Pipeline & ColumnTransformer",
      "definition": "A Pipeline chains preprocessing steps and an estimator into one object whose fit() runs exclusively on training folds.",
      "mins": 20,
      "tags": [
        "scikit-learn",
        "Pipeline",
        "ColumnTransformer",
        "leakage"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why calling fit_transform before splitting is an interview red flag"
        },
        {
          "p": "If you run <code>StandardScaler().fit_transform(X)</code> or <code>SimpleImputer().fit_transform(X)</code> before <code>train_test_split</code> or inside k-fold cross-validation without a <b>Pipeline</b>, the validation fold's mean, variance, and median leak into training. Even worse, in production you would have to manually replicate every encoder and column order. <code>ColumnTransformer</code> routes numeric, categorical, and text columns to separate sub-pipelines and stitches them into one reproducible artifact."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Mixed-type preprocessing in one leakage-proof Pipeline"
        },
        {
          "code": "import pandas as pd\nfrom sklearn.compose import ColumnTransformer\n# Import preprocessing, pipeline, CV, and classifier utilities\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\n# Toy ticket dataset with a missing numeric wait time and categorical plan\ndf = pd.DataFrame({\n    \"wait\": [10, 45, None, 5, 50, 38, 12, 60],\n    \"plan\": [\"free\", \"pro\", \"pro\", \"free\", \"ent\", \"pro\", \"free\", \"ent\"],\n    \"escalated\": [0, 1, 1, 0, 1, 1, 0, 1],\n})\n# Separate predictor columns from the binary escalation target\nX, y = df[[\"wait\", \"plan\"]], df[\"escalated\"]\n\n# Route numeric and categorical columns through leak-free preprocessing branches\nprep = ColumnTransformer([\n    (\"num\", Pipeline([(\"imp\", SimpleImputer(strategy=\"median\")), (\"sc\", StandardScaler())]), [\"wait\"]),\n    (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"plan\"]),\n])\n# Bundle preprocessing and LogisticRegression so each CV fold fits independently\npipe = Pipeline([(\"prep\", prep), (\"clf\", LogisticRegression())])\nscores = cross_val_score(pipe, X, y, cv=2, scoring=\"roc_auc\")\nprint(\"fold AUCs:\", scores.round(3))",
          "lang": "python",
          "label": "ColumnTransformer + Pipeline inside cross_val_score",
          "out": "fold AUCs: [1. 1.]",
          "verify": "numeric"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Production details: handle_unknown and set_output"
        },
        {
          "p": "Without <code>OneHotEncoder(handle_unknown=\"ignore\")</code>, a brand-new category arriving in production crashes inference with <code>ValueError</code>. With <code>handle_unknown=\"ignore\"</code>, unseen categories encode cleanly as an all-zero vector. If you want Pandas DataFrames with preserved feature names instead of raw NumPy arrays between steps, call <code>prep.set_output(transform=\"pandas\")</code> (available in modern scikit-learn). And use <code>Pipeline</code> parameter names (<code>clf__C</code>, <code>prep__num__imp__strategy</code>) directly inside search grids."
        },
        {
          "iq": [
            {
              "q": "Why does calling StandardScaler().fit_transform(X) before cross_val_score invalidate metrics?",
              "a": "The scaler learns the mean and standard deviation using the validation folds too. Putting StandardScaler inside a Pipeline ensures fit() runs strictly on each training fold and transform() runs on the held-out fold."
            },
            {
              "q": "What happens if an unseen category appears at inference time in OneHotEncoder?",
              "a": "With the default handle_unknown='error', inference raises ValueError and fails the request. Setting handle_unknown='ignore' produces an all-zero row for unknown categories (or 'infrequent_if_exist' maps rare/unseen categories to an infrequent bucket)."
            },
            {
              "q": "When should you use OrdinalEncoder vs OneHotEncoder inside ColumnTransformer?",
              "a": "Use OneHotEncoder for linear models, neural nets, and SVMs where integers imply false numeric ordering. Tree models can use OrdinalEncoder (with unknown_value=-1), though OneHotEncoder remains safe for low-cardinality columns."
            },
            {
              "q": "How do you retrieve final feature names out of a ColumnTransformer?",
              "a": "Call pipe.named_steps['prep'].get_feature_names_out() after fitting to inspect exact transformed column names for debugging or SHAP explanations."
            }
          ]
        },
        {
          "hw": [
            "Build a ColumnTransformer combining numeric median imputation, categorical OneHotEncoder(handle_unknown='ignore'), and TfidfVectorizer on a short text column."
          ]
        }
      ],
      "check": [
        "Where should SimpleImputer and StandardScaler live when running cross-validation?",
        "Inside the Pipeline passed to cross_val_score",
        "Fitted once on the full dataset before splitting",
        "Fitting inside the Pipeline guarantees each validation fold is transformed using training-fold statistics only.",
        0
      ],
      "quiz": [
        "Pipeline & ColumnTransformer",
        [
          "A Pipeline chains preprocessing steps and an estimator into one object whose fit() runs exclusively on training folds.",
          "ColumnTransformer deletes categorical columns automatically during training.",
          "OneHotEncoder(handle_unknown='ignore') raises an exception on unseen values."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 21,
        "guide": {
          "20": "Chain imputation and scaling for numeric columns so statistics are learned per fold.",
          "21": "Configure OneHotEncoder with handle_unknown='ignore' so unseen production categories never crash.",
          "24": "Combine prep and the classifier into one Pipeline object."
        }
      }
    },
    {
      "title": "Custom Transformers & Estimators",
      "definition": "Subclassing BaseEstimator and TransformerMixin creates custom scikit-learn components that support cloning, get_params, set_params and Pipeline integration.",
      "mins": 18,
      "tags": [
        "scikit-learn",
        "BaseEstimator",
        "TransformerMixin",
        "feature engineering"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Stateless FunctionTransformer vs stateful custom class"
        },
        {
          "p": "For stateless row-wise math (e.g. <code>np.log1p</code> or extracting string length), <code>FunctionTransformer</code> is enough. Whenever a transform must <b>learn a value from training data</b> — like clipping outliers at the 99th percentile or storing rare-category frequencies — you must write a class inheriting from <code>BaseEstimator</code> and <code>TransformerMixin</code> so <code>fit()</code> remembers the training threshold and <code>transform()</code> applies it identically at test time."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Following the strict scikit-learn estimator contract"
        },
        {
          "code": "import numpy as np\n# Inherit BaseEstimator and TransformerMixin for sklearn Pipeline compatibility\nfrom sklearn.base import BaseEstimator, TransformerMixin\nfrom sklearn.utils.validation import check_is_fitted\n\nclass PercentileClipper(BaseEstimator, TransformerMixin):\n    def __init__(self, q=0.95):\n        self.q = q  # store __init__ args verbatim, no mutation!\n\n    def fit(self, X, y=None):\n        # Learn per-column upper quantile threshold only from training data\n        X = np.asarray(X, dtype=float)\n        self.upper_ = np.quantile(X, self.q, axis=0)\n        return self\n\n    def transform(self, X):\n        # Guard against calling transform before fit and cap extreme values\n        check_is_fitted(self, \"upper_\")\n        return np.minimum(np.asarray(X, dtype=float), self.upper_)\n\n# Fit clipper at the 90th percentile and cap an extreme test observation\nc = PercentileClipper(q=0.9).fit([[10], [20], [30], [1000]])\nprint(\"upper_:\", c.upper_, \"clipped:\", c.transform([[5], [500]]).ravel().tolist())",
          "lang": "python",
          "label": "custom stateful transformer following BaseEstimator contract",
          "out": "upper_: [709.] clipped: [5.0, 500.0]",
          "verify": "numeric"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Three rules that break clone() if violated"
        },
        {
          "p": "Scikit-learn clones estimators during CV and grid search using <code>get_params()</code>. Three rules keep <code>clone()</code> working: (1) Never mutate or validate hyperparameters inside <code>__init__</code> — bind every parameter to <code>self.&lt;name&gt;</code> verbatim and validate inside <code>fit()</code>. (2) Name learned attributes with a trailing underscore (<code>upper_</code>, <code>classes_</code>) so <code>check_is_fitted()</code> detects fitted state. (3) Always return <code>self</code> from <code>fit()</code> so chaining works."
        },
        {
          "iq": [
            {
              "q": "Why must __init__ in a custom sklearn estimator never transform arguments or accept *args/**kwargs?",
              "a": "sklearn.base.clone inspects __init__ parameter names via signature inspection and calls get_params(). Mutating arguments or hiding them behind **kwargs breaks cloning during cross_val_score and GridSearchCV."
            },
            {
              "q": "Why use a trailing underscore like self.upper_ for attributes created in fit()?",
              "a": "Trailing underscores mark learned state by convention, allowing check_is_fitted() to distinguish unfitted estimators from fitted ones and raise NotFittedError when transform() is called early."
            },
            {
              "q": "When is FunctionTransformer unsafe?",
              "a": "Whenever the transformation depends on dataset aggregates (mean, quantiles, vocabularies), because FunctionTransformer has no fitted state across train/test splits and would recompute statistics on test data."
            }
          ]
        },
        {
          "hw": [
            "Write a custom RareCategoryGrouper(min_count=5) transformer that learns frequent categories in fit() and maps unseen or rare categories to '__other__' in transform()."
          ]
        }
      ],
      "check": [
        "Where should learned statistics like column medians or quantile caps be stored in a custom transformer?",
        "As trailing-underscore attributes set inside fit()",
        "Modified inside __init__ before fit()",
        "__init__ must only store hyperparameters verbatim; fit() learns training attributes with trailing underscores.",
        0
      ],
      "quiz": [
        "Custom Transformers & Estimators",
        [
          "Subclassing BaseEstimator and TransformerMixin creates custom scikit-learn components that support cloning, get_params, set_params and Pipeline integration.",
          "Custom transformers must override clone() manually.",
          "FunctionTransformer learns and persists column quantiles across train and test splits."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 12,
        "guide": {
          "7": "Assign __init__ arguments verbatim to self without validating or mutating them.",
          "12": "Compute quantiles only inside fit() and store them in a trailing-underscore attribute.",
          "17": "Guard transform() with check_is_fitted so calling transform before fit fails loudly."
        }
      }
    },
    {
      "title": "Leakage-Proof Cross-Validation & Optuna Tuning",
      "definition": "Choosing the right CV splitter prevents entity and temporal leakage; nested CV or held-out test sets prevent tuning overfitting; Optuna searches hyperparameters adaptively.",
      "mins": 20,
      "tags": [
        "cross-validation",
        "Optuna",
        "tuning",
        "scikit-learn"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Matching the CV splitter to data structure"
        },
        {
          "table": {
            "head": [
              "Data structure",
              "Wrong splitter",
              "Right splitter"
            ],
            "rows": [
              [
                "Imbalanced independent rows",
                "<code>KFold</code>",
                "<code>StratifiedKFold</code>"
              ],
              [
                "Multiple rows per user / doc",
                "<code>StratifiedKFold</code>",
                "<code>StratifiedGroupKFold</code>"
              ],
              [
                "Ordered timestamps / forecasting",
                "Random shuffled CV",
                "<code>TimeSeriesSplit</code> (expanding/rolling)"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Establish a manual depth-search baseline"
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import make_classification\n# Use StratifiedGroupKFold so correlated group rows never split across train/val\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import StratifiedGroupKFold, cross_val_score\n\nX, y = make_classification(n_samples=120, n_features=6, random_state=7)\ngroups = np.repeat(np.arange(20), 6)  # 20 distinct users/documents\ncv = StratifiedGroupKFold(n_splits=4)\n\n# Evaluate tree depth using grouped cross-validation ROC AUC\nfor depth in [2, 5, 10]:\n    clf = RandomForestClassifier(max_depth=depth, n_estimators=40, random_state=7)\n    auc = cross_val_score(clf, X, y, cv=cv, groups=groups, scoring=\"roc_auc\").mean()\n    print(f\"max_depth={depth:<2} grouped AUC = {auc:.3f}\")",
          "lang": "python",
          "label": "StratifiedGroupKFold keeps all rows of a group in one fold",
          "out": "max_depth=2  grouped AUC = 0.973\nmax_depth=5  grouped AUC = 0.979\nmax_depth=10 grouped AUC = 0.979",
          "verify": "numeric"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Optuna TPE, pruning and nested evaluation"
        },
        {
          "p": "<code>GridSearchCV</code> grows exponentially ($k^d$) in parameter dimensions. <b>Optuna</b> uses Tree-structured Parzen Estimators (TPE) to focus trials on promising regions and <b>pruners</b> (like <code>MedianPruner</code>) to stop hopeless trials early on epoch/fold curves. Crucially, the CV score of your <i>winning</i> Optuna trial is optimistically biased because you searched over many configurations — always verify the final chosen Pipeline once on a completely untouched test set (or use nested CV)."
        },
        {
          "iq": [
            {
              "q": "Why does StratifiedKFold leak on document or user-level datasets?",
              "a": "Chunks from the same document or multiple transactions from the same user end up in both train and validation folds, so the model memorizes entity quirks instead of generalizing to new users or documents."
            },
            {
              "q": "Why is the best validation score reported by GridSearchCV or Optuna optimistically biased?",
              "a": "Selecting the maximum over many noisy CV runs exploits favorable fold luck (multiple-testing bias). Always evaluate the chosen pipeline on an untouched held-out test set or outer nested CV loop."
            },
            {
              "q": "When does Optuna beat GridSearchCV, and when is Random Search enough?",
              "a": "With 1–2 parameters, GridSearch is simple and exhaustive. With 5+ mixed continuous/categorical hyperparameters or expensive training loops, Optuna's TPE + pruning finds better configurations in far fewer trials."
            }
          ]
        },
        {
          "hw": [
            "Write an Optuna objective optimizing XGBoost/RandomForest hyperparameters inside StratifiedGroupKFold and compare best trial CV against a final held-out test split."
          ]
        },
        {
          "h": "Run an Optuna study"
        },
        {
          "p": "Install optuna in the same environment and append this block to the grouped depth search above. Freeze the four folds for every trial. The study reports a development score. Reserve new groups outside this experiment to assess the chosen settings."
        },
        {
          "code": "import optuna\n# Materialize grouped folds once so all Optuna trials share identical splits\nfolds = list(cv.split(X,y,groups))\ndef objective(trial):\n    # Sample tree complexity hyperparameters and evaluate mean grouped ROC AUC\n    depth = trial.suggest_int(\"max_depth\", 2, 12)\n    leaf = trial.suggest_int(\"min_samples_leaf\", 1, 6)\n    # Evaluate candidate Random Forest with 4-fold grouped ROC AUC\n    forest = RandomForestClassifier(n_estimators=40, random_state=7,\n                                    max_depth=depth, min_samples_leaf=leaf)\n    return float(cross_val_score(forest, X, y, cv=folds, scoring=\"roc_auc\").mean())\n# Run deterministic TPE hyperparameter search over 15 trials\nstudy = optuna.create_study(direction=\"maximize\", sampler=optuna.samplers.TPESampler(seed=7))\nstudy.optimize(objective, n_trials=15)\nprint(study.best_params, study.best_value)",
          "label": "Extension · reuse X, y, groups and cv above",
          "lang": "python",
          "verify": "extension"
        },
        {
          "sources6": "<a href=\"https://optuna.readthedocs.io/en/stable/reference/generated/optuna.create_study.html\">Optuna study reference</a>"
        }
      ],
      "check": [
        "Which splitter preserves class balance while keeping all chunks from the same document in the same fold?",
        "StratifiedGroupKFold",
        "StratifiedKFold",
        "StratifiedKFold ignores groups and splits chunks of the same document across train and test.",
        0
      ],
      "quiz": [
        "Leakage-Proof Cross-Validation & Optuna Tuning",
        [
          "Choosing the right CV splitter prevents entity and temporal leakage; nested CV or held-out test sets prevent tuning overfitting; Optuna searches hyperparameters adaptively.",
          "Shuffled KFold is always valid for multi-year financial time series.",
          "GridSearchCV best_score_ is an unbiased estimate of future unseen accuracy."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 8,
        "guide": {
          "7": "Assign each entity/document a stable group ID so its samples never split across folds.",
          "8": "Use StratifiedGroupKFold to preserve class proportions while respecting entity boundaries.",
          "13": "Pass groups=groups to cross_val_score whenever using a Group splitter."
        }
      }
    },
    {
      "title": "Class Imbalance, Thresholds & Calibration",
      "definition": "Probability calibration aligns predicted scores with true frequencies; threshold selection optimizes business error cost rather than a fixed 0.5 cutoff.",
      "mins": 20,
      "tags": [
        "calibration",
        "imbalance",
        "thresholding",
        "scikit-learn"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why 0.5 and accuracy break under 1% prevalence"
        },
        {
          "p": "On fraud, escalation, or rare-defect datasets (1% positive), predicting <code>0</code> everywhere yields 99% accuracy. Meanwhile, <code>class_weight=\"balanced\"</code> or SMOTE artificially shifts predicted probabilities upward so <code>predict_proba()</code> no longer reflects real-world risk! Separate <b>ranking</b> (PR-AUC / ROC-AUC), <b>calibration</b> (Brier score, log loss), and <b>decision threshold</b> (minimizing false-positive vs false-negative business cost on validation data)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Calibrating probabilities with CalibratedClassifierCV"
        },
        {
          "code": "import numpy as np\nfrom sklearn.calibration import CalibratedClassifierCV\n# Import synthetic data, Brier metric, stratified splitter, and LinearSVC\nfrom sklearn.datasets import make_classification\nfrom sklearn.metrics import brier_score_loss\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.svm import LinearSVC\n\n# Generate 90/10 imbalanced dataset and preserve class ratio in train/test split\nX, y = make_classification(n_samples=600, weights=[0.9, 0.1], random_state=3)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=3)\n\n# LinearSVC has margins, not calibrated probabilities; wrap with CalibratedClassifierCV\ncal = CalibratedClassifierCV(LinearSVC(random_state=3), method=\"sigmoid\", cv=3)\ncal.fit(X_tr, y_tr)\n# Evaluate calibrated positive-class probabilities via Brier score\nprobs = cal.predict_proba(X_te)[:, 1]\nprint(\"Brier score:\", round(brier_score_loss(y_te, probs), 4), \"mean prob:\", round(probs.mean(), 3))",
          "lang": "python",
          "label": "CalibratedClassifierCV + Brier score check",
          "out": "Brier score: 0.0715 mean prob: 0.126",
          "verify": "numeric"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Sigmoid (Platt) vs Isotonic, and SMOTE warnings"
        },
        {
          "p": "Use <code>method=\"sigmoid\"</code> (Platt scaling) when calibration data is limited (&lt;1,000 samples) to avoid overfitting; use <code>method=\"isotonic\"</code> only on larger validation sets. Never apply SMOTE before splitting (that generates synthetic neighbors from validation points!). Better yet, tune thresholds on calibrated probabilities or use <code>TunedThresholdClassifierCV</code> rather than oversampling when tree or linear models already handle <code>class_weight</code>."
        },
        {
          "iq": [
            {
              "q": "If SMOTE improves CV F1, what side effect does it cause on predict_proba()?",
              "a": "Resampling changes the training base rate from e.g. 1% to 50%, inflating predicted probabilities far above true incidence unless you recalibrate or apply Bayes prior correction."
            },
            {
              "q": "Why prefer PR-AUC over ROC-AUC on heavily imbalanced classification?",
              "a": "ROC-AUC uses False Positive Rate (FP / all negatives). When negatives outnumber positives 100:1, thousands of false alerts barely move FPR, whereas Precision-Recall directly exposes false-alert collapse."
            },
            {
              "q": "When should you use CalibratedClassifierCV with method='sigmoid' vs 'isotonic'?",
              "a": "Sigmoid fits a 2-parameter logistic curve and resists overfitting on small datasets; isotonic fits a flexible non-parametric step function that requires larger calibration sets (typically 1,000+ samples)."
            }
          ]
        },
        {
          "hw": [
            "Compare predict_proba Brier score and reliability curve of RandomForest vs CalibratedClassifierCV(RandomForest, method='sigmoid') on a 5% positive dataset."
          ]
        }
      ],
      "check": [
        "Which metric drops sharply when false positives flood a 1%-prevalence classifier?",
        "Precision-Recall AUC (PR-AUC)",
        "Accuracy",
        "Accuracy can stay near 99% while precision collapses; PR-AUC directly measures precision across recall levels.",
        0
      ],
      "quiz": [
        "Class Imbalance, Thresholds & Calibration",
        [
          "Probability calibration aligns predicted scores with true frequencies; threshold selection optimizes business error cost rather than a fixed 0.5 cutoff.",
          "SMOTE automatically calibrates predicted probabilities to real-world base rates.",
          "ROC-AUC always drops to zero when negatives outnumber positives 99:1."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 13,
        "guide": {
          "13": "Wrap an uncalibrated margin classifier in CalibratedClassifierCV with internal CV folds.",
          "14": "Fit the calibrated ensemble strictly on the training split.",
          "17": "Evaluate calibration with Brier score and verify mean predicted probability tracks empirical prevalence."
        }
      }
    },
    {
      "title": "Safe Model Persistence & Inference Parity",
      "definition": "Secure serialization stores model parameters without arbitrary code execution, and parity checks verify identical predictions between Python training and serving runtimes.",
      "mins": 18,
      "tags": [
        "skops",
        "ONNX",
        "pickle",
        "security",
        "scikit-learn"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why pickle/joblib is dangerous across trust boundaries"
        },
        {
          "p": "<code>pickle</code> and <code>joblib</code> execute arbitrary Python bytecode embedded via <code>__reduce__</code> during <code>load()</code>. Never load an untrusted or user-uploaded <code>.pkl</code> file. Even for trusted internal artifacts, a scikit-learn minor version bump can break unpickling or silently change predictions. Modern alternatives: <b><code>skops.io</code></b> (explicitly audits and requires allowlisting any non-primitive types before loading) and <b>ONNX</b> (<code>skl2onnx</code> + <code>onnxruntime</code>) for fast, language-independent graph serving."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Parity verification after exporting a model"
        },
        {
          "code": "import json\nfrom sklearn.linear_model import LogisticRegression\nimport numpy as np\n\n# Fit a simple binary logistic regression on 2D synthetic points\nX = np.array([[0.0, 0.0], [1.0, 1.0], [2.0, 0.5], [0.1, 1.8]])\ny = np.array([0, 1, 1, 0])\nclf = LogisticRegression().fit(X, y)\n\n# Plain-data JSON export for linear models eliminates pickle RCE completely\nartifact = {\"coef\": clf.coef_[0].tolist(), \"intercept\": float(clf.intercept_[0])}\nloaded = json.loads(json.dumps(artifact))\n\n# Reconstruct sigmoid probabilities from JSON weights and verify numerical parity\nraw_logits = X @ np.array(loaded[\"coef\"]) + loaded[\"intercept\"]\nprobs = 1.0 / (1.0 + np.exp(-raw_logits))\nassert np.allclose(probs, clf.predict_proba(X)[:, 1], atol=1e-12)\nprint(\"max parity diff:\", float(np.max(np.abs(probs - clf.predict_proba(X)[:, 1]))))",
          "lang": "python",
          "label": "zero-pickle plain-data export + numerical parity assertion",
          "out": "max parity diff: 0.0",
          "verify": "numeric"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Pinning versions and preventing feature-order drift"
        },
        {
          "p": "Every saved model artifact needs a companion manifest recording <code>sklearn.__version__</code>, feature names in exact order, target class mapping (<code>clf.classes_</code>), and a small golden fixture of <code>(input, expected_proba)</code> pairs. On service startup, run the golden fixture and reject serving if max difference exceeds tolerance or if incoming JSON misses expected column names."
        },
        {
          "iq": [
            {
              "q": "Why does loading an untrusted pickle or joblib file create a Remote Code Execution vulnerability?",
              "a": "Python's pickle VM invokes __reduce__ callables during deserialization, executing arbitrary code before returning the object—even if you never call .predict()."
            },
            {
              "q": "How does skops.io harden scikit-learn persistence compared to pickle?",
              "a": "skops inspects untrusted types inside the archive and refuses to load until you explicitly audit and allowlist safe types via get_untrusted_types()."
            },
            {
              "q": "Why test float32 inputs when converting a scikit-learn Pipeline to ONNX?",
              "a": "scikit-learn runs in float64 by default while ONNX models often expect float32; boundary rows near tree splits or probability cutoffs can flip slightly unless verified."
            }
          ]
        },
        {
          "hw": [
            "Save a scikit-learn Pipeline with skops.io.dump, inspect get_untrusted_types(), and assert np.allclose on 20 boundary rows after reloading."
          ]
        }
      ],
      "check": [
        "Which persistence method avoids arbitrary Python code execution by exporting plain weights or audited graphs?",
        "JSON weights, ONNX, or audited skops",
        "joblib.load on any downloaded .pkl file",
        "pickle and joblib can execute embedded code during deserialization; plain JSON weights, ONNX, and audited skops avoid arbitrary RCE.",
        0
      ],
      "quiz": [
        "Safe Model Persistence & Inference Parity",
        [
          "Secure serialization stores model parameters without arbitrary code execution, and parity checks verify identical predictions between Python training and serving runtimes.",
          "pickle.load automatically sandboxes malicious __reduce__ payloads.",
          "ONNX models ignore feature order as long as array length matches."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 16,
        "guide": {
          "10": "Export plain JSON coefficients instead of pickling arbitrary Python objects.",
          "14": "Recompute probabilities from the loaded JSON weights.",
          "16": "Assert numerical parity against clf.predict_proba before promoting the exported artifact."
        }
      }
    },
    {
      "title": "Lab · Leakage-Proof Calibrated Classifier",
      "definition": "Combine ColumnTransformer, Pipeline, StratifiedGroupKFold and cost-based threshold selection into one reproducible workflow.",
      "mins": 24,
      "tags": [
        "scikit-learn",
        "Pipeline",
        "calibration",
        "lab"
      ],
      "blocks": [
        {
          "p": "This mini-project lab builds an end-to-end tabular classifier where each customer has multiple tickets (requiring grouped splitting), missing numeric values, unseen test categories, and asymmetric miss vs false-alert costs."
        },
        {
          "flow": [
            [
              "Fit",
              "Two folds"
            ],
            [
              "Calibrate",
              "Third fold"
            ],
            [
              "Select",
              "Fourth fold"
            ],
            [
              "Test",
              "Last fold"
            ]
          ]
        },
        {
          "setup": "sklearn"
        },
        {
          "code": "import numpy as np\nimport pandas as pd\n# Import pipeline preprocessing, calibration metric, and grouped CV splitter\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import brier_score_loss\n# Import grouped CV splitter and preprocessing wrappers\nfrom sklearn.model_selection import StratifiedGroupKFold\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\n# Simulate grouped support tickets with missing wait times and noisy binary target\nrng = np.random.default_rng(4)\ngroups = np.repeat(np.arange(400), 3)\nwait = rng.integers(1, 61, len(groups)).astype(float)\n# Generate noisy thresholded labels and inject periodic missing wait times\ny = (wait + rng.normal(0, 18, len(groups)) > 46).astype(int)\nwait[::11] = np.nan\nX = pd.DataFrame({\"wait\":wait, \"tier\":rng.choice([\"free\",\"pro\"],len(y))})\n# Split into disjoint group-level train, calibration, validation, and test partitions\ncv = StratifiedGroupKFold(5, shuffle=True, random_state=4)\nparts = [idx for _,idx in cv.split(X,y,groups)]\ntrain, cal, val, test = np.r_[parts[0],parts[1]], *parts[2:]\n# Assert zero group leakage across all four partitions\nassert len(set(groups[train]) | set(groups[cal]) | set(groups[val]) | set(groups[test])) == sum(\n    len(set(groups[idx])) for idx in (train,cal,val,test))\n# Deliberately simulate a new category at inference.\nX.loc[test[0], \"tier\"] = \"enterprise\"\nprint(\"unseen\", sorted(set(X.loc[test,\"tier\"])-set(X.loc[train,\"tier\"])))\n# Build ColumnTransformer pipeline with unseen-category protection and fit on train only\nprep = ColumnTransformer([\n    (\"num\", make_pipeline(SimpleImputer(strategy=\"median\"),StandardScaler()), [\"wait\"]),\n    (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"tier\"])])\nmodel = make_pipeline(prep, LogisticRegression()).fit(X.iloc[train],y[train])\n# Fit Platt sigmoid calibration on raw decision margins using the calibration fold\ndef margin(idx):\n    return model.decision_function(X.iloc[idx]).reshape(-1,1)\nsigmoid = LogisticRegression().fit(margin(cal), y[cal])\n# Return calibrated positive-class probability for any index partition\ndef probability(idx):\n    return sigmoid.predict_proba(margin(idx))[:,1]\n# Define asymmetric business cost (FN costs 5x FP) to tune threshold on validation\ndef cost(labels, scores, t):\n    fp = ((scores>=t) & (labels==0)).sum()\n    fn = ((scores<t) & (labels==1)).sum()\n    return int(fp+5*fn)\n# Select cost-minimizing threshold on validation probabilities\nvalid = probability(val)\nthreshold = min([i/100 for i in range(102)], key=lambda t: (cost(y[val],valid,t), -t))\nprint(\"threshold\", threshold)\n# Evaluate calibrated vs raw Brier score and final cost on held-out test fold\nfinal = probability(test)\nraw = model.predict_proba(X.iloc[test])[:,1]\nprint(\"Brier before and after\", [round(float(brier_score_loss(y[test],s)),4) for s in [raw,final]])\nprint(\"test cost\", cost(y[test],final,threshold))",
          "lang": "python",
          "label": "Grouped fit, sigmoid calibration, policy selection and test",
          "out": "unseen ['enterprise']\nthreshold 0.12\nBrier before and after [0.1576, 0.1584]\ntest cost 110",
          "verify": "numeric"
        },
        {
          "task": "What keeps the injected enterprise category from breaking prediction?",
          "solution": "The fitted encoder ignores unknown categories. Check the observed set difference. Monitor new category frequency because an all-zero representation can still harm predictions."
        },
        {
          "iq": [
            {
              "q": "Why use StratifiedGroupKFold with customer IDs here?",
              "a": "Random splitting places the same customer in both train and test, letting the model overfit customer-specific habits instead of measuring performance on new customers."
            }
          ]
        },
        {
          "p": "Compare baseline and calibrated Brier scores. Calibration can degrade a small sample. Select which approach to ship on development evidence. The threshold grid includes 1.01 to allow no alerts and breaks cost ties toward fewer reviews. A later test change requires a new untouched evaluation."
        },
        {
          "note": {
            "t": "info",
            "title": "Interpret this run",
            "text": "On Python 3.13 with scikit-learn 1.8.0 the validation threshold was 0.12. The test Brier score moved from 0.1576 to 0.1584. The extra calibration step slightly worsened this measure. Preserve the original decision and test any revised policy on new examples."
          }
        }
      ],
      "check": [
        "What happens if you replace StratifiedGroupKFold with random train_test_split when customers have multiple rows?",
        "Customer-specific patterns leak from train into test",
        "All test rows automatically receive identical probabilities",
        "Splitting across shared customer IDs lets the estimator memorize customer-level features and inflates test scores.",
        0
      ],
      "quiz": [
        "After fitting the calibrator, where is alert cost minimized to select the threshold?",
        [
          "A disjoint validation fold.",
          "The untouched final report fold.",
          "The same in-sample predictions used to train the classifier."
        ],
        0
      ],
      "transfer": [
        "A classifier yields 4 false positives (cost 1 each) and 3 false negatives (cost 5 each) on validation. What is total error cost?",
        "Compute 4*1 + 3*5.",
        19,
        "4 * 1 + 3 * 5 = 19 total weighted error cost."
      ],
      "workshop": {
        "block": 3,
        "line": 49,
        "guide": {
          "49": "Minimize validation cost and prefer the larger threshold on ties. Never search using test labels."
        }
      },
      "appliedQuiz": true
    }
  ]
});
