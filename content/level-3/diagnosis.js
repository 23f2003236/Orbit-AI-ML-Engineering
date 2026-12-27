registerChapter({
  "id": "diagnosis",
  "level": "L3",
  "name": "Model Debugging, Explainability & Fairness",
  "icon": "",
  "desc": "Diagnose failures, compare explanations and defend a release across customer groups.",
  "synopsis": "Diagnose failures, compare explanations and defend a release across customer groups.",
  "intro": [
    "Diagnose failures, compare explanations and defend a release across customer groups.",
    "Pick an expensive false negative. What evidence would change your diagnosis?",
    "Baseline → errors → explanations → slices → decision",
    "sklearn:5",
    "evaluation:8"
  ],
  "lessons": [
    {
      "title": "Build a controlled baseline comparison",
      "tags": [
        "baseline",
        "paired folds",
        "ablation"
      ],
      "definition": "A controlled comparison changes one component while preserving examples, information and the evaluation rule.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Suppose a new model lifts accuracy by three points. Before presenting that number, rerun a constant predictor, a simple linear model and a tree ensemble on the same folds. If the candidate received newer labels or an easier period, the model effect is confounded."
        },
        {
          "h": "Compare paired differences"
        },
        {
          "p": "Use one list of indices for every estimator. The Iris dataset is small enough to inspect and ships with scikit-learn. Macro F1 gives each class equal weight. In a campaign deployment choose grouped or temporal boundaries if the intended use demands them."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "from sklearn.datasets import load_iris\nfrom sklearn.model_selection import StratifiedKFold, cross_val_score\nfrom sklearn.dummy import DummyClassifier\n# Import linear, tree-ensemble, and preprocessing components for a paired benchmark\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\n# Load Iris features/labels and fix identical 5-fold stratified splits across models\nX, y = load_iris(return_X_y=True)\nfolds = list(StratifiedKFold(5, shuffle=True, random_state=7).split(X,y))\n# Define majority-class baseline, scaled logistic regression, and random forest candidates\nmodels = [DummyClassifier(strategy=\"most_frequent\"),\n          make_pipeline(StandardScaler(), LogisticRegression()),\n          RandomForestClassifier(n_estimators=80, random_state=7)]\n# Evaluate macro-F1 on the exact same folds so fold-level differences are paired\nscores = [cross_val_score(m,X,y,cv=folds,scoring=\"f1_macro\") for m in models]\nprint([round(float(s.mean()),3) for s in scores])\n# Inspect per-fold macro-F1 gains of Random Forest over Logistic Regression\nprint((scores[2]-scores[1]).round(3).tolist())",
          "label": "Compare paired differences",
          "lang": "python",
          "verify": "run",
          "out": "[0.167, 0.96, 0.953]\n[-0.034, 0.0, 0.0, 0.0, 0.0]"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Inspect the signed differences. A tree can win on average and lose on individual folds. Their training data overlap, so treating five scores as five independent experiments exaggerates certainty. Reserve an untouched test set for the eventual decision."
        },
        {
          "task": "The tree gets one new feature and a different split. How many comparisons would isolate the feature?",
          "solution": "Use one fixed split and run both models with and without the feature. This produces four cells and reveals any interaction."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "When should the simpler model win?",
              "a": "When the gain is uncertain or too small to justify additional cost, latency and operational work."
            },
            {
              "q": "Which comparison isolates a scaler change?",
              "a": "Use the same model and folds with only scaling changed; switching to new folds and a newly tuned model combines several causes and makes attribution ambiguous."
            }
          ]
        },
        {
          "hw": [
            "The tree gets one new feature and a different split. How many comparisons would isolate the feature?",
            "Write a test for this claim. Reuse the exact same fold IDs across candidates."
          ]
        }
      ],
      "check": [
        "Which comparison isolates a scaler change?",
        "Same model and folds with only scaling changed",
        "New folds and a newly tuned model",
        "The latter combines several causes and makes attribution ambiguous.",
        1
      ],
      "quiz": [
        "Build a controlled baseline comparison",
        [
          "Hold folds and metric fixed across model families.",
          "Use the best random seed separately for each model.",
          "Select the winner directly on final test data."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "10": "Reuse the exact same fold IDs across candidates."
        }
      }
    },
    {
      "title": "Trace false alarms and missed cases",
      "tags": [
        "error taxonomy",
        "slices",
        "labels"
      ],
      "definition": "An error taxonomy groups failures by an actionable cause while preserving the original prediction and label.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A support model misses urgent requests about delivery. The word urgent may be absent, the event may have arrived late, or the reviewer may have applied an obsolete rule. Inspect sample IDs and timestamps before deciding to retrain. Draw a random sample of successes as a control."
        },
        {
          "h": "Separate the symptom from the cause"
        },
        {
          "p": "Freeze the original score, threshold, label version and prediction-time input. Record false positives and false negatives separately. The table below contains independently reviewed causes. Recording a cause should require evidence such as a raw event or adjudicated annotation."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "from collections import Counter\n# Toy predictions: (id, true_label, predicted_score, diagnosed_cause)\nrows = [(\"a\",1,.2,\"late event\"), (\"b\",0,.8,\"label error\"),\n        (\"c\",1,.4,\"unknown phrase\"), (\"d\",0,.1,\"ok\"), (\"e\",1,.9,\"ok\")]\n# Track error counts by (error_type, cause) and total asymmetric cost\nerrors = Counter()\ncost = 0\nfor key, y, score, cause in rows:\n    # Flag mismatches at the 0.5 decision threshold\n    if (score >= .5) != y:\n        kind = \"FN\" if y else \"FP\"\n        errors[kind,cause] += 1\n        # Weight missed positives (FN) 5x higher than false alarms (FP)\n        cost += 5 if y else 1\n# Report grouped error counts and total operational cost\nprint(sorted(errors.items()), cost)",
          "label": "Separate the symptom from the cause",
          "lang": "python",
          "verify": "run",
          "out": "[(('FN', 'late event'), 1), (('FN', 'unknown phrase'), 1), (('FP', 'label error'), 1)] 11"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Two misses and one false alert cost eleven units under this rule. Replaying a late event may diagnose the failure, but adding it to historical features would leak future information. Fix collection latency or design a fallback for incomplete cases."
        },
        {
          "task": "One disputed label is corrected. Can you silently overwrite the prior report?",
          "solution": "Keep the original report. Publish the correction rationale and rescore every candidate on the same revised labels."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "What is the cheapest fix for a parsing failure?",
              "a": "Repair the parser, add a regression fixture and replay recorded inputs through the unchanged model."
            },
            {
              "q": "How do you know a phrase is overrepresented among errors?",
              "a": "Compare its error rate and support with a control sample, because a common phrase appears in many correct predictions too."
            }
          ]
        },
        {
          "hw": [
            "One disputed label is corrected. Can you silently overwrite the prior report?",
            "Write a test for this claim. A false negative requires a positive reference label and a negative prediction."
          ]
        }
      ],
      "check": [
        "How do you know a phrase is overrepresented among errors?",
        "Compare its error rate and support with a control sample",
        "Count errors containing it without a denominator",
        "A common phrase appears in many correct predictions too.",
        1
      ],
      "quiz": [
        "Trace false alarms and missed cases",
        [
          "Classify symptoms first and attach evidence for the cause.",
          "Lower the threshold before investigating every error.",
          "Delete disputed cases only from the candidate results."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "10": "A false negative requires a positive reference label and a negative prediction."
        }
      }
    },
    {
      "title": "Permutation importance with correlated signals",
      "tags": [
        "permutation",
        "correlation",
        "holdout"
      ],
      "definition": "Permutation importance measures the score lost when a fitted model sees one input shuffled on a held-out sample.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A dashboard ranks two near-duplicate measurements low. Removing both collapses performance. A model can lean on either copy. If the other remains intact the marginal damage from one permutation can look small. Feature importance depends on the fitted model, metric and sample."
        },
        {
          "h": "Shuffle related columns together"
        },
        {
          "p": "The toy classifier flags an event if either sensor fires. Both sensors agree on the evaluation data. Reverse row order to create a reproducible permutation. For a real estimate repeat random shuffles and report their spread. Use the same permutation for all columns in a group."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "y = [0,0,1,1]\n# Evaluate an OR classifier combining two features against target y\ndef accuracy(a,b):\n    return sum((x or z)==t for x,z,t in zip(a,b,y))/len(y)\n# Reverse labels to simulate breaking a correlated feature via permutation\nshuffled = y[::-1]\nbase = accuracy(y,y)\n# Compare importance drop when permuting one feature at a time vs both together\nfor a,b in [(shuffled,y),(y,shuffled),(shuffled,shuffled)]:\n    print(base - accuracy(a,b))",
          "label": "Shuffle related columns together",
          "lang": "python",
          "verify": "run",
          "out": "0.5\n0.5\n1.0"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Each individual swap loses half the accuracy. Moving both loses all of it. A negative importance can occur by chance or because a feature is harmful. Inspect repeated draws, natural feature dependencies and train-versus-validation behavior before removing a column."
        },
        {
          "task": "Why can independent permutations produce impossible rows?",
          "solution": "They break relationships such as total equals price times quantity. Joint or conditional checks may preserve more of the observed structure."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "How does an ablation differ?",
              "a": "Ablation retrains after removing a feature. Permutation tests reliance of a fixed model."
            },
            {
              "q": "Should you refit the model after every permutation?",
              "a": "No, keep parameters fixed. Refitting asks a different question about the best model without that information."
            }
          ]
        },
        {
          "hw": [
            "Why can independent permutations produce impossible rows?",
            "Write a test for this claim. Measure the change relative to the same untouched score."
          ]
        }
      ],
      "check": [
        "Should you refit the model after every permutation?",
        "Keep parameters fixed",
        "Always refit",
        "Refitting asks a different question about the best model without that information.",
        1
      ],
      "quiz": [
        "Permutation importance with correlated signals",
        [
          "Measure score loss after disrupting held-out input values.",
          "Rank features using only their variance.",
          "Treat a small score loss as proof of no causal effect."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 9,
        "guide": {
          "9": "Measure the change relative to the same untouched score."
        }
      }
    },
    {
      "title": "Local SHAP values and interaction credit",
      "tags": [
        "SHAP",
        "Shapley",
        "background"
      ],
      "definition": "A Shapley explanation averages a feature’s marginal contribution across the orders in which features can enter a prediction.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Why was this individual case flagged? First choose a reference population and output space. A probability, a logit and a currency amount have different additive units. Use the same units for the baseline, contributions and model output. Record the reference revision alongside the explanation."
        },
        {
          "h": "Calculate exact two-feature SHAP"
        },
        {
          "p": "Use a single background observation (0,0) and explain (1,1). Mask a missing feature by replacing it with its background value. The product term is an interaction. With two possible orders, each feature receives half the interaction credit. This exact interventional calculation uses no approximation."
        },
        {
          "math": "\\phi_A=\\tfrac{1}{2}[(v(A)-v(\\emptyset))+(v(A,B)-v(B))]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "def f(a,b):\n    # Nonlinear scoring function with main effects (2a, 4b) and 6ab interaction\n    return 10 + 2*a + 4*b + 6*a*b\n# Compute baseline expectation f(0,0) and exact 2-player Shapley attributions\nbase = f(0,0)\na = ((f(1,0)-base) + (f(1,1)-f(0,1)))/2\nb = ((f(0,1)-base) + (f(1,1)-f(1,0)))/2\n# Print baseline, feature attributions, full output, and verify exact additivity\nprint(base, a, b, f(1,1))\nassert abs(base+a+b-f(1,1)) < 1e-9",
          "label": "Calculate exact two-feature SHAP",
          "lang": "python",
          "verify": "run",
          "out": "10 5.0 7.0 22"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "The two attributions are five and seven. Their sum plus ten reconstructs twenty-two. With more background examples, average the masked predictions over those rows. Changing the population changes the question. Masking strongly dependent inputs may create combinations that never occurred."
        },
        {
          "task": "Remove the interaction term. Which feature loses more credit?",
          "solution": "Both lose three units. The remaining contributions are two and four."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "How do you validate an explanation implementation?",
              "a": "Check reconstruction on many rows, confirm output units, inspect background sensitivity and test a feature the model ignores."
            },
            {
              "q": "Does an attribution of five mean an intervention raises the outcome by five?",
              "a": "No, it explains the model relative to a reference; the comparison changes model inputs without establishing a causal mechanism."
            }
          ]
        },
        {
          "hw": [
            "Remove the interaction term. Which feature loses more credit?",
            "Write a test for this claim. Average the contribution with B absent and with B present."
          ]
        }
      ],
      "check": [
        "Does an attribution of five mean an intervention raises the outcome by five?",
        "It explains the model relative to a reference",
        "It estimates the effect of changing the world",
        "The comparison changes model inputs without establishing a causal mechanism.",
        1
      ],
      "quiz": [
        "Local SHAP values and interaction credit",
        [
          "Allocate marginal contributions across feature orders.",
          "Assign interaction credit to the first feature only.",
          "Compare the raw sizes of unscaled input columns."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "5": "Average the contribution with B absent and with B present."
        }
      }
    },
    {
      "title": "Partial dependence and individual curves",
      "tags": [
        "PDP",
        "ICE",
        "support"
      ],
      "definition": "Partial dependence averages predicted responses as one feature varies. ICE preserves a separate curve for each observation.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "An average response curve looks flat. A rule change could still affect two segments in opposite directions. Ask which observations supply evidence at each grid value. Extrapolation is especially easy when income and debt, or account age and lifetime purchases, move together."
        },
        {
          "h": "Recover two opposite slopes"
        },
        {
          "p": "For each grid value keep the other features fixed, evaluate each customer and average across customers. Store the individual curves before averaging. Use a grid within the range supported by the reference sample and inspect counts by group."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "grid = [0, 1, 2]\n# Subgroup-conditional predictor with opposing slopes (+1 for A, -1 for B)\ndef predict(x,group):\n    return 3+x if group==\"A\" else 7-x\n# Compute Individual Conditional Expectation (ICE) curves and average into PDP\nice = [[predict(x,g) for x in grid] for g in [\"A\",\"B\"]]\npdp = [sum(col)/len(col) for col in zip(*ice)]\n# Show how a flat PDP masks opposing subgroup trends\nprint(ice, pdp)",
          "label": "Recover two opposite slopes",
          "lang": "python",
          "verify": "run",
          "out": "[[3, 4, 5], [7, 6, 5]] [5.0, 5.0, 5.0]"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "The average stays at five while the two groups move in opposite directions. Plot both lines and report which grid values were actually observed in each group. Compare with a local explanation to distinguish an unusual individual from a consistent interaction."
        },
        {
          "task": "What if A represents three quarters of traffic?",
          "solution": "Use a weighted average. The resulting curve rises from 4 to 4.5 to 5."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Can a PDP justify changing a customer’s behavior?",
              "a": "It describes the fitted response over a constructed grid. An intervention requires a different design and assumptions."
            },
            {
              "q": "What can a flat PDP conceal?",
              "a": "Opposing individual slopes, because averages across examples can cancel even large individual changes."
            }
          ]
        },
        {
          "hw": [
            "What if A represents three quarters of traffic?",
            "Write a test for this claim. Average across individuals for each fixed input value."
          ]
        }
      ],
      "check": [
        "What can a flat PDP conceal?",
        "Opposing individual slopes",
        "A mathematical guarantee of zero feature use",
        "Averages can cancel even large individual changes.",
        1
      ],
      "quiz": [
        "Partial dependence and individual curves",
        [
          "Average individual predictions on a shared feature grid.",
          "Average raw inputs before evaluating a nonlinear model.",
          "Interpret every grid point as an observed treatment."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "6": "Average across individuals for each fixed input value."
        }
      }
    },
    {
      "title": "Reliability, Brier score and decision cost",
      "tags": [
        "calibration",
        "Brier",
        "threshold"
      ],
      "definition": "Calibration asks whether predicted probabilities agree with observed frequencies. A policy converts those estimates into actions.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A score can rank examples perfectly while giving poor probabilities. A queue sorted by rank and a budget forecast use the same output differently. Inspect a reliability table and a proper scoring rule before treating the sum of scores as expected workload."
        },
        {
          "h": "Compare two forecasters on identical cases"
        },
        {
          "p": "Brier score is mean squared probability error. Smaller is better for this loss, but it combines calibration and discrimination. Also compare mean predicted probability to observed frequency within bins. Always print the bin counts. With few observations apparent gaps can be noise."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "y = [0,0,0,1,0,1,1,1]\n# Compare an overconfident forecaster (.05/.95) vs a moderate one (.25/.75)\nfor low,high in [(.05,.95),(.25,.75)]:\n    p = [low]*4 + [high]*4\n    # Compute mean squared probability error (Brier score)\n    brier = sum((s-t)**2 for s,t in zip(p,y))/len(y)\n    print(round(brier,4))\n    # Check calibration by comparing predicted probability against empirical hit rate\n    for s in (low,high):\n        cases = [t for prob,t in zip(p,y) if prob==s]\n        print(len(cases), s, sum(cases)/len(cases))",
          "label": "Compare two forecasters on identical cases",
          "lang": "python",
          "verify": "run",
          "out": "0.2275\n4 0.05 0.25\n4 0.95 0.75\n0.1875\n4 0.25 0.25\n4 0.75 0.75"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Both rank the groups identically. The second matches the observed frequencies and scores better here. The eight examples cannot establish future calibration. Learn a calibrator on disjoint predictions, select a policy on validation and keep test outcomes outside both choices."
        },
        {
          "task": "A miss costs five and a false alert costs one. At what calibrated probability do expected costs tie?",
          "solution": "Review costs 1−p and ignoring costs 5p. They tie at 1/6. Capacity constraints can force a stricter decision."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "How does a changed base rate affect this check?",
              "a": "Reassess predicted frequencies on recent mature labels. Ranking quality can remain stable while probabilities drift."
            },
            {
              "q": "Which sample should choose the threshold?",
              "a": "Use a held-out validation split after calibration; searching test thresholds makes the final estimate optimistic."
            }
          ]
        },
        {
          "hw": [
            "A miss costs five and a false alert costs one. At what calibrated probability do expected costs tie?",
            "Write a test for this claim. Square each individual error before averaging. A signed average can cancel."
          ]
        }
      ],
      "check": [
        "Which sample should choose the threshold?",
        "Validation after calibration",
        "Final test outcomes",
        "Searching test thresholds makes the final estimate optimistic.",
        1
      ],
      "quiz": [
        "Reliability, Brier score and decision cost",
        [
          "Check reliability and choose a policy against decision costs.",
          "Measure calibration using only rank correlation.",
          "Fit a calibrator on the evaluation labels just before reporting."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "5": "Square each individual error before averaging. A signed average can cancel."
        }
      }
    },
    {
      "title": "Subgroup performance and uncertainty",
      "tags": [
        "fairness",
        "TPR",
        "FPR",
        "uncertainty"
      ],
      "definition": "A subgroup audit compares outcomes and error rates with their denominators and uncertainty under a specified decision policy.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A missed service request delays help. A false alert consumes scarce review capacity. Identify whose experience each error affects. Use relevant, appropriately collected groups for evaluation. Avoid inferring sensitive attributes from proxies. Suppress tiny identifiable cells in public reporting."
        },
        {
          "h": "Read the correct denominator"
        },
        {
          "p": "Equal opportunity compares true positive rates among actual positives. Equalized odds also compares false positive rates among actual negatives. Selection rate uses everyone. These answer different questions. A single number cannot decide which trade-off is acceptable."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "from math import sqrt\n# Compute 95% Wilson score confidence interval for k successes out of n trials\ndef interval(k,n):\n    if not n:\n        return None\n    # z=1.96 gives two-sided 95% normal quantile\n    z = 1.96\n    p = k/n\n    # Adjust center and half-width to remain accurate at small sample sizes\n    centre = p + z*z/(2*n)\n    margin = z*sqrt(p*(1-p)/n+z*z/(4*n*n))\n    return tuple(round((centre+d)/(1+z*z/n),3) for d in (-margin,margin))\n# Compare TPR, FPR, and recall uncertainty across large (A) and small (B) subgroups\nfor group,tp,fn,fp,tn in [(\"A\",80,20,10,90),(\"B\",4,1,2,3)]:\n    print(group, tp/(tp+fn), fp/(fp+tn), interval(tp,tp+fn))",
          "label": "Read the correct denominator",
          "lang": "python",
          "verify": "run",
          "out": "A 0.8 0.1 (0.711, 0.867)\nB 0.8 0.4 (0.376, 0.964)"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Both recalls are 80%, yet B has only five positives. Its Wilson interval is much wider. False positive rates are 10% and 40%. These approximate intervals assume independent observations. For repeated callers resample whole callers and compare paired policies on the same resamples."
        },
        {
          "task": "What should a report show for a slice with zero positives?",
          "solution": "Report recall as undefined, show the denominator and collect more evidence. Zero recall would imply observed misses."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Does equal recall establish fairness?",
              "a": "No. Investigate other harms, visibility of labels, relevant intersections, uncertainty and the decision process."
            },
            {
              "q": "Which statistic detects a higher burden of unnecessary alerts?",
              "a": "Check the false positive rate among negatives, because recall omits negative cases, and examine absolute affected counts as well as rates."
            }
          ]
        },
        {
          "hw": [
            "What should a report show for a slice with zero positives?",
            "Write a test for this claim. Use actual positives for recall and actual negatives for false alarms."
          ]
        }
      ],
      "check": [
        "Which statistic detects a higher burden of unnecessary alerts?",
        "False positive rate among negatives",
        "Recall among positives",
        "Recall omits negative cases. Examine absolute affected counts as well as rates.",
        1
      ],
      "quiz": [
        "Subgroup performance and uncertainty",
        [
          "Compare error burdens with denominators and uncertainty.",
          "Select whichever metric shows the smallest gap.",
          "Pool small groups until every difference disappears."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 14,
        "guide": {
          "14": "Use actual positives for recall and actual negatives for false alarms."
        }
      }
    },
    {
      "title": "Lab · Write a model card and defend a release",
      "tags": [
        "model card",
        "release",
        "rollback"
      ],
      "definition": "A release decision ties intended use, evaluation evidence, uncertainties and stop conditions to a specific model revision.",
      "mins": 55,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "An urgent-ticket queue processes 100 routine-channel positives and 10 specialist-channel positives. New ranking rules win overall. Before looking at the results, the team requires at least 75% recall in each channel, ten positives per channel and no additional false alerts. This policy is an illustrative classroom constraint."
        },
        {
          "h": "Replay both policies and enforce the floor"
        },
        {
          "p": "The fixture contains true positives, false negatives and false positives from the same labelled population. Weight by denominators for overall recall. Check every slice separately. Record inadequate support as a hold even when its observed rate looks perfect."
        },
        {
          "table": {
            "head": [
              "Model card section",
              "Evidence to submit"
            ],
            "rows": [
              [
                "Use",
                "Queue, decision time and excluded populations"
              ],
              [
                "Data",
                "Revision, coverage, label delay and split"
              ],
              [
                "Evaluation",
                "Paired baseline, costs and slice counts"
              ],
              [
                "Operations",
                "Owner, alarm window and rollback rehearsal"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "setup": "diagnosis"
        },
        {
          "code": "# Channel confusion counts (TP, FN, FP) for baseline and candidate policies\nold = {\"routine\":(80,20,12), \"specialist\":(9,1,2)}\nnew = {\"routine\":(92,8,10), \"specialist\":(6,4,2)}\ndef audit(rows):\n    # Verify every expected routing channel is present\n    if set(rows) != set(old):\n        raise ValueError(\"missing channel\")\n    # Initialize per-channel flags and aggregate recall/alert counters\n    flags, hits, positives, alerts = [], 0, 0, 0\n    for channel,(tp,fn,fp) in rows.items():\n        # Validate non-negative counts and matching positive totals for fair comparison\n        n = tp+fn\n        if min(tp,fn,fp)<0 or n!=sum(old[channel][:2]):\n            raise ValueError(\"incomparable counts\")\n        # Flag channels with insufficient sample size or recall below 75% floor\n        if n < 10 or tp/n < .75:\n            flags.append(channel)\n        # Accumulate global true positives, actual positives, and false alarms\n        hits += tp\n        positives += n\n        alerts += fp\n    # Flag candidate if total false alerts exceed the baseline policy\n    if alerts > sum(r[2] for r in old.values()):\n        flags.append(\"false alerts\")\n    return round(hits/positives,3), flags\n# Audit both policies and verify the specialist regression is caught\nprint(audit(old), audit(new))\nassert audit(new)[1] == [\"specialist\"]",
          "label": "Replay both policies and enforce the floor",
          "lang": "python",
          "verify": "run",
          "out": "(0.809, []) (0.891, ['specialist'])"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Recall rises from 0.809 to 0.891 but specialist recall falls from 0.9 to 0.6. Hold the candidate. Inspect the three net additional misses, verify labels and sample fresh cases. Aggregate counts alone cannot reveal which individual cases switched outcomes. Keep paired row IDs for investigation."
        },
        {
          "task": "Can we deploy only to routine traffic?",
          "solution": "Consider a limited rollout only if routing reliably identifies the channel before prediction, specialist traffic keeps the prior policy and rollback is tested. Measure spillover on shared capacity."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "What must a reviewer see before approval?",
              "a": "Model revision, intended and excluded use, data window, baseline, per-slice counts, uncertainty, known failure cases, monitoring owner and rollback trigger."
            },
            {
              "q": "What should happen when the specialist slice vanishes?",
              "a": "Hold and investigate the missing evidence; missing evidence must not convert a failed policy into a pass."
            }
          ]
        },
        {
          "hw": [
            "Can we deploy only to routine traffic?",
            "Write a test for this claim. Insufficient evidence and a missed floor each block promotion."
          ]
        }
      ],
      "check": [
        "What should happen when the specialist slice vanishes?",
        "Hold and investigate missing evidence",
        "Drop its constraint automatically",
        "Missing evidence must not convert a failed policy into a pass.",
        1
      ],
      "quiz": [
        "Lab · Write a model card and defend a release",
        [
          "Apply predeclared limits to every required group.",
          "Release whenever pooled recall improves.",
          "Revise a gate after observing the candidate."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 15,
        "guide": {
          "15": "Insufficient evidence and a missed floor each block promotion."
        }
      },
      "transfer": [
        "A channel has 20 positives and a recall floor of 0.75. What is the maximum number of misses?",
        "Compute the minimum hits first.",
        5,
        "At least 15 hits leaves room for five misses."
      ]
    }
  ]
});
