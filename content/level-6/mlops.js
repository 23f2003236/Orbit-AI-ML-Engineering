registerChapter({
  "id": "mlops",
  "icon": "🔧",
  "level": "L6",
  "name": "MLOps & CI/CD",
  "desc": "Keep data, code, experiments and release decisions reproducible and observable.",
  "intro": [
    "An AI release combines code, data, model, thresholds and configuration. A good metric is hard to use if nobody can recover the exact system that produced it.",
    "Choose one experiment and identify the immutable inputs, measured outcomes, release decision and rollback version.",
    "dataset ID + code revision + parameters → run ID → artifact → release"
  ],
  "lessons": [
    {
      "title": "The ML Lifecycle",
      "definition": "The ML lifecycle connects experimentation, validation, deployment, monitoring and subsequent changes.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Define the decision before training"
        },
        {
          "p": "MLOps connects the data, code, evaluation, deployment and monitoring needed to operate a learned system. Start with a decision. At ticket arrival, should a human review it? Define the input time, who supplies the true outcome, how long that label takes to arrive and what a wrong decision costs. Otherwise a model can optimize an easier but unrelated target."
        },
        {
          "flow": [
            [
              "Collect",
              "Time-valid features"
            ],
            [
              "Train",
              "300 rows"
            ],
            [
              "Validate",
              "Select cutoff on 100"
            ],
            [
              "Release",
              "Test and monitor"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "QueueWise counts a missed escalation as five cost units and a false alarm as one. It chooses a cutoff of 0.15 on validation data. On 100 untouched synthetic test rows it has 41 false alerts and two misses. The cost is 41 + 5 × 2 = 51. Reviewing all cases costs 68 in this example. The improvement is conditional on the stated loss function."
        },
        {
          "lang": "text",
          "label": "A release card for the QueueWise teaching run",
          "code": "Artifact             qw-1\nFeatures             wait_minutes, repeats\nValidation cutoff    0.15\nCost                 FP + 5 × FN\nTest cost            51 / 100 tickets\nReview load          71 / 100 tickets\nStatus               Teaching example, capacity review required"
        },
        {
          "sim": "qwthreshold"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Close the feedback loop"
        },
        {
          "p": "The policy sends 71 cases to review. If a team has only 40 slots, the policy is infeasible even with a lower cost. If labels arrive only for reviewed tickets, measured recall can be biased because missed cases remain invisible. Sample unreviewed cases for an independent audit where appropriate. Record the policy active at prediction time."
        },
        {
          "iq": [
            {
              "q": "Why is retraining on all incoming data risky?",
              "a": "Incoming features may lack mature labels, contain schema errors or reflect decisions by the previous model. Define validation and promotion independently of the retraining schedule."
            }
          ]
        },
        {
          "task": "Add a hard 40-slot review budget to this release card. Does the example pass?",
          "solution": "No. Cost improves against both constant baselines, but the queue exceeds capacity by 31. Redesign and re-evaluate using a new held-out window."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://developers.google.com/machine-learning/guides/rules-of-ml\">developers.google.com ↗</a>"
        }
      ],
      "tags": [
        "lifecycle",
        "label delay",
        "release criteria"
      ],
      "mins": 8,
      "check": [
        "Which measurement is available before delayed outcomes arrive?",
        "Review volume",
        "True recall on new cases",
        "Recall requires the true labels, including missed positive cases.",
        1
      ],
      "quiz": [
        "The ML Lifecycle",
        [
          "Monitoring collects signals over time. An alert identifies a condition requiring action.",
          "Reproducibility is the ability to repeat a result within defined tolerances from recorded inputs.",
          "The ML lifecycle connects experimentation, validation, deployment, monitoring and subsequent changes."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Experiment Tracking — MLflow",
      "definition": "Experiment tracking records configuration, measurements and artifacts under a run identifier.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Keep experiments comparable"
        },
        {
          "p": "An experiment groups related runs. A run records one execution. Parameters describe choices such as the seed or cutoff grid. Metrics record numeric observations, optionally at multiple steps. Artifacts are files such as the fitted weights or a residual plot. Tags capture searchable context such as the dataset revision or the person reviewing a change."
        },
        {
          "flow": [
            [
              "Start run",
              "Name the experiment"
            ],
            [
              "Record",
              "Settings and measurements"
            ],
            [
              "Attach",
              "Model report"
            ],
            [
              "Compare",
              "Same evaluation set"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "Run python -m pip install mlflow in an isolated environment with the project dependencies. This example explicitly uses a local SQLite tracking store and logs the existing model.json. To inspect it, run mlflow ui --backend-store-uri sqlite:///runs.db from the same folder and open the local address printed by the command. Use only synthetic or authorized artifacts."
        },
        {
          "lang": "python",
          "label": "Optional · install mlflow and run from QueueWise",
          "code": "# Point MLflow tracking to local SQLite store and load saved model JSON\nimport json, mlflow\nfrom pathlib import Path\nmlflow.set_tracking_uri(\"sqlite:///runs.db\")\n# Select MLflow experiment and load local model metrics\nmlflow.set_experiment(\"queuewise-lab\")\nm = json.loads(Path(\"model.json\").read_text())\n# Log hyperparameters, dataset tag, validation metrics, and artifact\nwith mlflow.start_run(run_name=\"seed-29\"):\n    mlflow.log_params({\"seed\":29, \"cutoff\":m[\"cutoff\"]})\n    mlflow.set_tag(\"dataset\",\"synthetic-v1\")\n    # Record validation metrics and attach model.json as run artifact\n    mlflow.log_metrics(m[\"report\"][\"validation\"])\n    mlflow.log_artifact(\"model.json\")"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Compare one change at a time"
        },
        {
          "p": "Record the split IDs, evaluation code and metric definition with each run. A lower cost on a different class mix cannot establish that a new algorithm improved. Use the validation set for repeated comparisons. Keep final-test access separate from tuning. For shared use, plan authentication, artifact storage, backups and read permissions."
        },
        {
          "iq": [
            {
              "q": "Is the artifact file itself sufficient experiment history?",
              "a": "It contains weights and a few measurements here. It does not establish who created it, which code ran, the complete environment or the exact evaluation data."
            }
          ]
        },
        {
          "task": "Run a second experiment varying only the threshold. How should the records differ?",
          "solution": "Use the same held-out validation rows and underlying scores. Log the tested threshold, false alerts, misses, total cost and review count under separate runs. Do not select on test cost."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://mlflow.org/docs/latest/ml/tracking/\">mlflow.org ↗</a>"
        }
      ],
      "tags": [
        "MLflow",
        "parameters",
        "metrics",
        "artifacts"
      ],
      "mins": 8,
      "check": [
        "Where does a confusion-matrix PNG belong?",
        "Artifacts",
        "A numeric metric",
        "The file is an artifact. Its individual counts can also be logged as metrics.",
        0
      ],
      "quiz": [
        "Experiment Tracking — MLflow",
        [
          "Experiment tracking records configuration, measurements and artifacts under a run identifier.",
          "Reproducibility is the ability to repeat a result within defined tolerances from recorded inputs.",
          "Monitoring collects signals over time. An alert identifies a condition requiring action."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "3": "Call mlflow.set_tracking_uri and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "5": "Call mlflow.set_experiment and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to json.loads and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "9": "Call mlflow.log_params and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call mlflow.set_tag and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call mlflow.log_metrics and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Call mlflow.log_artifact and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Data Versioning — DVC",
      "definition": "Data versioning links a reproducible dataset snapshot to code without requiring large files in Git.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Version the data behind a result"
        },
        {
          "p": "Git records small source changes well. Large datasets need a separate storage strategy. DVC can track file content through small metadata files kept in Git, with the bytes stored in a cache and optionally a shared remote. A checkout is reproducible only when the referenced objects remain retrievable and the transformation code is available."
        },
        {
          "flow": [
            [
              "Dataset",
              "tickets.csv"
            ],
            [
              "DVC",
              "Record content identity"
            ],
            [
              "Git",
              "Commit pointer"
            ],
            [
              "Remote",
              "Store actual data"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "Install DVC in a separate environment with python -m pip install dvc. The local example creates a synthetic CSV in a new scratch folder. dvc add creates a metadata file and normally arranges for Git to ignore the tracked data file. Inspect git status before committing. Configure an authorized remote before sharing. A local cache alone cannot help a colleague on a new machine."
        },
        {
          "lang": "powershell",
          "label": "Optional · use a fresh Git repository with DVC installed",
          "code": "# Initialize Git and DVC, then create a sample CSV dataset\ngit init\ndvc init\nSet-Content -Path tickets.csv -Value @(\"wait_minutes,repeats\",\"42,2\",\"10,0\")\n# Track tickets.csv with DVC and stage .dvc pointer and .gitignore\ndvc add tickets.csv\ngit status --short\ngit add tickets.csv.dvc .gitignore\n# After configuring a permitted DVC remote:\n# dvc push\n# On a fresh checkout with access:\n# dvc pull"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "A version is more than bytes"
        },
        {
          "p": "Record what each field means, when labels matured, the split rule and the extraction query. A dataset ID protects against accidentally selecting a different snapshot but cannot tell you whether tomorrow’s outcome leaked into yesterday’s feature. Check availability timestamps and row counts in the pipeline."
        },
        {
          "iq": [
            {
              "q": "What is the difference between git push and dvc push?",
              "a": "Git transfers committed code and metadata. DVC transfers tracked data objects to a configured data remote. Sharing one without the other can leave a checkout incomplete."
            }
          ]
        },
        {
          "task": "Change one row and run dvc add again. Which files belong in the review?",
          "solution": "Inspect the changed .dvc metadata and a human-readable change summary. Keep the large raw file out of Git. Verify access to both versions before calling the run reproducible."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://dvc.org/doc/start/data-management/data-versioning\">dvc.org ↗</a>"
        }
      ],
      "tags": [
        "DVC",
        "remote storage",
        "data lineage"
      ],
      "mins": 8,
      "check": [
        "A fresh clone has the .dvc file but no CSV. What is the next check?",
        "Remote configuration and access to the data object",
        "Whether the README has a screenshot",
        "The pointer describes the data. The actual object must be fetched from an available store.",
        0
      ],
      "quiz": [
        "Data Versioning — DVC",
        [
          "Data versioning links a reproducible dataset snapshot to code without requiring large files in Git.",
          "Continuous integration checks changes and delivery automation prepares or promotes tested releases.",
          "The ML lifecycle connects experimentation, validation, deployment, monitoring and subsequent changes."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "Model Registry",
      "definition": "A registry organizes model versions, metadata and references used by release workflows.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Keep a stable production identity"
        },
        {
          "p": "Experiment tracking asks what happened during training. A registry identifies named models, their versions and the versions approved for particular uses. An alias such as candidate or champion is a movable reference. If a service resolves an alias, record the resulting concrete version with its predictions."
        },
        {
          "flow": [
            [
              "Run",
              "Metrics and files"
            ],
            [
              "Register",
              "Model version 12"
            ],
            [
              "Validate",
              "Approval checks"
            ],
            [
              "Resolve",
              "Champion → version 12"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "A tracked file and a registered MLflow model are different objects. To use MLflow model loading, log through a supported model flavor or implement a pyfunc wrapper with a signature and required files. Register the resulting model URI under a name. The snippet illustrates alias operations for an existing model. QueueWise’s plain JSON workflow does not create that registry entry."
        },
        {
          "lang": "python",
          "label": "MLflow example · requires a configured registry and existing version",
          "code": "# Connect to MLflow Registry and fetch version aliased as \"candidate\"\nfrom mlflow import MlflowClient\nclient = MlflowClient()\n# Example only in an authorized development registry:\n# client.set_registered_model_alias(\"queuewise\",\"candidate\",\"12\")\n# Resolve alias to concrete version number and source run ID\nm = client.get_model_version_by_alias(\"queuewise\",\"candidate\")\nprint(m.name, m.version, m.run_id)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Promote without a silent switch"
        },
        {
          "p": "Compare the candidate with the active model on the same evaluation set. Confirm signature compatibility and deployment memory. Capture the previous resolved version, then change routing deliberately. A process that loaded the old model once will keep it until refreshed or replaced. Record who approved the change and when."
        },
        {
          "iq": [
            {
              "q": "Is switching a registry alias enough to roll back every replica?",
              "a": "Only if the serving system observes that change and reloads it. Verify the model revision actually returned by each replica. Also restore compatible features and policy."
            }
          ]
        },
        {
          "task": "The latest registered version failed latency checks. Which version should a new replica load?",
          "solution": "Load the approved version or its controlled alias resolved to an explicit ID. Registration order says nothing about release readiness."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://mlflow.org/docs/latest/ml/model-registry/\">mlflow.org ↗</a>"
        }
      ],
      "tags": [
        "model registry",
        "aliases",
        "promotion"
      ],
      "mins": 8,
      "check": [
        "Which reference is intended to move between versions?",
        "An alias",
        "A specific registered version number",
        "An alias can point to different versions over time.",
        0
      ],
      "quiz": [
        "Model Registry",
        [
          "Data versioning links a reproducible dataset snapshot to code without requiring large files in Git.",
          "Monitoring collects signals over time. An alert identifies a condition requiring action.",
          "A registry organizes model versions, metadata and references used by release workflows."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to MlflowClient and call it before binding client. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to client.get_model_version_by_alias and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "CI/CD for ML",
      "definition": "Continuous integration checks changes and delivery automation prepares or promotes tested releases.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Make a pull request prove its claims"
        },
        {
          "p": "Continuous integration checks each change against shared expectations. Continuous delivery prepares a deployable release. Continuous deployment additionally sends passing changes into an environment automatically. A prediction service needs code checks, artifact compatibility and model-quality evidence. A green build cannot tell you whether the model is useful."
        },
        {
          "flow": [
            [
              "Pull request",
              "Run unit tests"
            ],
            [
              "Artifact",
              "Verify parity"
            ],
            [
              "Container",
              "Build and smoke test"
            ],
            [
              "Gate",
              "Compare quality and cost"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "The companion workflow installs Python and the declared test dependencies, executes the contract tests and builds an image. It performs no deployment. Inspect the workflow in the downloaded folder. Make QueueWise the repository root for those paths to work. The next improvement is starting that exact image and sending a known ticket to it in CI."
        },
        {
          "lang": "yaml",
          "label": "Repository root · .github/workflows/test.yml",
          "code": "# Trigger read-only CI workflow on pushes and pull requests\nname: QueueWise checks\non: [push, pull_request]\n# Restrict GITHUB_TOKEN permissions to read-only contents\npermissions:\n  contents: read\njobs:\n  # Check out repository and configure Python 3.13 on Ubuntu runner\n  test:\n    runs-on: ubuntu-latest\n    # Check out repository sources before configuring Python\n    steps:\n      - uses: actions/checkout@v4\n      # Pin Python 3.13 toolchain in the CI workflow job\n      - uses: actions/setup-python@v5\n        with:\n          python-version: \"3.13\"\n      # Install test dependencies, run unit tests, and build Docker image\n      - run: python -m pip install -r requirements-test.txt\n      - run: python -m unittest -v\n      - run: docker build -t queuewise:test ."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Separate trusted release work"
        },
        {
          "p": "Run pull-request tests without deployment credentials. Use minimal workflow permissions and review third-party actions. A release job can promote the already tested digest from a trusted branch with an approval checkpoint. Prevent test data or frequent automatic evaluation from turning the final holdout into a tuning set."
        },
        {
          "iq": [
            {
              "q": "What should fail CI even when model accuracy improves?",
              "a": "A schema break, missing artifact, failed parity test or hard latency or capacity violation can each block release. Write the failure condition before training."
            }
          ]
        },
        {
          "task": "Introduce an off-by-one error rejecting wait_minutes=60. Which companion test detects it?",
          "solution": "test_prediction submits the upper boundary. It expects a 200 and checks the predicted values against the underlying model."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.github.com/en/actions/tutorials/build-and-test-code/python\">docs.github.com ↗</a>"
        }
      ],
      "tags": [
        "GitHub Actions",
        "CI",
        "release gates"
      ],
      "mins": 8,
      "check": [
        "Does the supplied workflow deploy anything?",
        "No",
        "Yes, because it builds an image",
        "The steps stop after the build. No registry release or traffic switch is configured.",
        1
      ],
      "quiz": [
        "CI/CD for ML",
        [
          "Monitoring collects signals over time. An alert identifies a condition requiring action.",
          "Continuous integration checks changes and delivery automation prepares or promotes tested releases.",
          "Reproducibility is the ability to repeat a result within defined tolerances from recorded inputs."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Drift — Data & Model",
      "definition": "Data drift changes input distributions. Concept drift changes the relationship between inputs and outcomes.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Diagnose a moving distribution"
        },
        {
          "p": "A new support channel brings more long waits. Data drift changes the input distribution P(X). Label shift describes a change in class prevalence, with additional assumptions if you want to correct for it. Concept drift changes P(Y given X), such as when new staffing rules alter escalation risk for two otherwise identical tickets."
        },
        {
          "flow": [
            [
              "Reference",
              "80 short, 20 long"
            ],
            [
              "Current",
              "50 short, 50 long"
            ],
            [
              "Distance",
              "0.30"
            ],
            [
              "Investigate",
              "Segment and label"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "For fixed bins the total variation distance is half the sum of the absolute differences in probability mass. In the example, half of 0.30 + 0.30 gives 0.30. Imagine moving thirty of one hundred observations from the short bin to the long bin. This measures a distribution change and does not measure model error."
        },
        {
          "lang": "python",
          "label": "Two-bin drift calculation · standard library",
          "code": "# Compute total variation distance between two non-empty histograms\ndef tv(a,b):\n    if min(a+b)<0 or not sum(a) or not sum(b):\n        raise ValueError(\"Need two nonempty histograms\")\n    # Normalize counts to probabilities and sum half the L1 difference\n    p,q = sum(a),sum(b)\n    return sum(abs(x/p-y/q) for x,y in zip(a,b,strict=True))/2\n# Test shifted distribution vs identical scale-invariant proportions\nprint(round(tv([80,20],[50,50]),2))\nprint(tv([80,20],[160,40]))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Design a drift investigation"
        },
        {
          "p": "Check ingestion changes, null rates, units and seasonal patterns before retraining. Compare windows of equivalent duration and record their sample counts. With mature labels compare false negatives, calibration and cost per cohort. Stable feature histograms can hide a changed relationship between features and outcomes, or a change in correlations between features."
        },
        {
          "iq": [
            {
              "q": "Why can a statistical test raise alerts for a harmless change?",
              "a": "Very large samples make small deviations easy to detect. Require practical effect size and evidence of decision impact before taking expensive action."
            }
          ]
        },
        {
          "task": "Both short and long volumes double without changing proportions. How does total variation respond?",
          "solution": "It remains zero for normalized distributions. The service may still face a capacity problem, which belongs on a traffic dashboard."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.cloud.google.com/vertex-ai/docs/model-monitoring/overview\">docs.cloud.google.com ↗</a>"
        },
        {
          "h": "Automate a retraining decision"
        },
        {
          "p": "Run a scheduled job after each label delivery. Reconcile late data against the same feature query and training cutoff. Trigger a candidate only after the minimum number of mature labels is present. Pause on schema drift and route performance drops to investigation. A retraining trigger does not grant release approval."
        },
        {
          "code": "# Choose retraining action from schema validity, maturity, and drift\ndef schedule(revision, trained, schema_ok, mature, loss_delta):\n    if not schema_ok:\n        return \"quarantine\"\n    # Hold retraining if revision is already trained or sample is small\n    if revision in trained or mature < 100:\n        return \"wait\"\n    return \"shadow retrain\" if loss_delta > .05 else \"monitor\"\n# Exercise quarantine, wait, shadow retrain, and monitor branches\nfor args in [(\"v2\",False,120,.2),(\"v2\",True,99,.2),(\"v2\",True,120,.2),(\"v1\",True,120,.2)]:\n    print(schedule(args[0],{\"v1\"},*args[1:]))",
          "label": "Automate a retraining decision",
          "lang": "python",
          "verify": "run",
          "out": "quarantine\nwait\nshadow retrain\nwait"
        },
        {
          "task": "Two workers try the same revision. What prevents duplicate runs?",
          "solution": "Claim a unique key for dataset revision, training configuration and code version in a transaction. Retry abandoned work with a lease. Preserve the previous serving version until the measured release checks pass."
        }
      ],
      "tags": [
        "data drift",
        "concept drift",
        "total variation"
      ],
      "mins": 18,
      "check": [
        "Does a large feature shift prove the model must be replaced?",
        "No",
        "Yes",
        "Check whether the task, data pipeline or conditional outcomes have changed and whether performance suffered.",
        0
      ],
      "quiz": [
        "Mature labels fall below your predeclared minimum. What is the responsible automation step?",
        [
          "Wait for additional evidence.",
          "Auto-promote a retrained model.",
          "Count pending outcomes as negatives."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Enter this branch only if min(a + b) < 0 or not sum(a) or (not sum(b)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "5": "Evaluate (sum(a), sum(b)) before assigning (p, q). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Return sum((abs(x / p - y / q) for x, y in zip(a, b, strict=True))) / 2 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Stop the normal path with ValueError('Need two nonempty histograms'). Follow the nearest matching handler and check what state has already been written."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Monitoring & Alerts",
      "definition": "Monitoring collects signals over time. An alert identifies a condition requiring action.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Alert on user impact"
        },
        {
          "p": "An indicator is a measured property. An objective gives it a target over a window. Suppose a good event is a valid prediction request that returns a correct contract within 300 ms. Set an illustrative objective of 99.5% good events over 30 days. Define exclusions, especially malformed requests, before counting failures."
        },
        {
          "flow": [
            [
              "Requests",
              "20,000 eligible"
            ],
            [
              "Budget",
              "100 bad allowed"
            ],
            [
              "Observed",
              "70 bad so far"
            ],
            [
              "Remaining",
              "30 at this volume"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "At a fixed volume of 20,000, half a percent gives 100 allowed bad events. Seventy consume 70% of that budget. A request that is both slow and failed should count once under this definition. For a rolling window, volume and membership change over time. A short burst can deserve attention before the month is over."
        },
        {
          "lang": "python",
          "label": "Count bad requests against an illustrative objective",
          "code": "# Compute 99.5% SLO error budget and remaining allowance exactly\nfrom fractions import Fraction\neligible = 20000\nallowed = int(eligible*Fraction(5,1000))\n# Subtract overlapping failures and report remaining budget and good rate\nbad = 50+30-10\nprint(\"Allowed\",allowed,\"remaining\",allowed-bad)\nprint(\"Good fraction\",1-bad/eligible)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Build a dashboard that guides action"
        },
        {
          "p": "Track traffic, errors, tail latency, saturation, invalid inputs and the active release. Add prediction distribution, review volume and delayed outcome metrics. Avoid averaging per-worker p95 values. Merge compatible histograms or raw samples before calculating the percentile. Alerts should name the user effect, owner and first diagnostic query. Avoid labels with unbounded ticket IDs."
        },
        {
          "iq": [
            {
              "q": "How can a model fail while availability stays perfect?",
              "a": "It can return plausible, fast but incorrect scores. Track labelled outcomes, feature integrity and decisions alongside infrastructure telemetry."
            }
          ]
        },
        {
          "task": "Ten of 50 slow calls were also among 30 failed calls. How many unique bad events occurred?",
          "solution": "Use inclusion-exclusion. There are 50 + 30 − 10 = 70 distinct failures."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://sre.google/sre-book/monitoring-distributed-systems/\">sre.google ↗</a>"
        }
      ],
      "tags": [
        "SLO",
        "error budget",
        "tail latency"
      ],
      "mins": 7,
      "check": [
        "Would an average of 50 ms guarantee that 99% of requests finish within 300 ms?",
        "No",
        "Yes",
        "A small fraction of very slow responses can coexist with a good average.",
        1
      ],
      "quiz": [
        "Monitoring & Alerts",
        [
          "A registry organizes model versions, metadata and references used by release workflows.",
          "Data drift changes input distributions. Concept drift changes the relationship between inputs and outcomes.",
          "Monitoring collects signals over time. An alert identifies a condition requiring action."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate 20000 before assigning eligible. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate the arguments to int and call it before binding allowed. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute 50 + 30 and 10 before applying Sub. Track units or tensor dimensions, then write the result beside bad.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Reproducibility Checklist",
      "definition": "Reproducibility is the ability to repeat a result within defined tolerances from recorded inputs.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Rebuild a prediction six months later"
        },
        {
          "p": "A random seed controls one source of variation. Reproducing a decision also requires code, data order, feature definitions, dependency versions, model artifact, cutoff and the input actually available at decision time. Write a manifest beside the release and keep an immutable copy under access control."
        },
        {
          "flow": [
            [
              "Capture",
              "Code, data, runtime"
            ],
            [
              "Rebuild",
              "Fresh process"
            ],
            [
              "Replay",
              "Golden examples"
            ],
            [
              "Compare",
              "Scores and decisions"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Evaluate the evidence"
        },
        {
          "p": "A golden fixture pairs a small input with an approved expected output. For the known QueueWise ticket use score 0.33644 within a tight tolerance, decision true and version qw-1. Validate fields independently. For deterministic CPU calculations the tolerance can be small. For a stochastic text generator, compare distributions and rubric scores over repeated runs."
        },
        {
          "lang": "python",
          "label": "Run in QueueWise after generating model.json",
          "code": "# Read raw artifact bytes for deterministic SHA-256 and score checks\nfrom pathlib import Path\nimport hashlib, json, platform\nfrom model import score\n# Read raw artifact bytes to hash exact serialized contents\nraw = Path(\"model.json\").read_bytes()\nm = json.loads(raw)\n# Assert reference prediction parity and print Python version + digest\nresult = score(m,42,2)\nassert abs(result[\"score\"]-0.33644)<1e-5\nassert result[\"review\"] and result[\"version\"]==\"qw-1\"\n# Output Python runtime version and SHA-256 artifact checksum\nprint(platform.python_version(), hashlib.sha256(raw).hexdigest())\nprint(result)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Define what identical means"
        },
        {
          "p": "Bit-for-bit artifact equality is stronger than matching observable predictions. Hardware kernels, thread ordering and dependency changes can affect numerical output. Record tolerances with their rationale. The digest below is a content identifier for comparison with a trusted record. It cannot establish who approved the artifact. Keep provenance and access controls separate."
        },
        {
          "iq": [
            {
              "q": "Why capture data order if a seed is fixed?",
              "a": "A seeded shuffle selects positions. If rows arrive in a different order, the same seed can produce different train and test membership."
            }
          ]
        },
        {
          "task": "Two predictions differ by only 0.000001 but fall on opposite sides of a cutoff. Should a score tolerance alone pass the release?",
          "solution": "No. Check decision agreement separately and inspect all near-boundary cases. A small numerical change can trigger a different action."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.pytorch.org/docs/stable/notes/randomness.html\">docs.pytorch.org ↗</a>"
        }
      ],
      "tags": [
        "replay",
        "manifest",
        "determinism"
      ],
      "mins": 8,
      "check": [
        "Which release record helps identify the exact file consumed?",
        "A stored artifact digest",
        "A moving filename alone",
        "A name such as current.json can reference different bytes on different days.",
        1
      ],
      "quiz": [
        "Reproducibility Checklist",
        [
          "Reproducibility is the ability to repeat a result within defined tolerances from recorded inputs.",
          "Data drift changes input distributions. Concept drift changes the relationship between inputs and outcomes.",
          "Experiment tracking records configuration, measurements and artifacts under a run identifier."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to Path('model.json').read_bytes and call it before binding raw. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to json.loads and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to score and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "9": "The invariant is abs(result['score'] - 0.33644) < 1e-05. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "10": "The invariant is result['review'] and result['version'] == 'qw-1'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Block a bad model before promotion",
      "definition": "A promotion gate evaluates explicit requirements before a candidate replaces a current model.",
      "blocks": [
        {
          "p": "Your release pipeline selects the cheapest candidate. It accidentally promotes a model with no latency measurement because the missing metric is treated as zero. Define a gate that requires valid evidence and gives a specific reason for rejection."
        },
        {
          "flow": [
            [
              "Validate",
              "Complete numeric inputs"
            ],
            [
              "Compare",
              "Cost ≤ 55"
            ],
            [
              "Constrain",
              "p95 ≤ 200 ms"
            ],
            [
              "Decide",
              "Return every failure"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Candidate A beats the cost limit but violates latency. Candidate B has a missing value and must wait for a benchmark. Candidate C meets both numeric requirements and matches the offline predictor. The example does not automatically deploy anything. A passing report means the next review can begin."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "mlops"
        },
        {
          "lang": "python",
          "label": "lab_mlops.py",
          "code": "# Validate numeric metrics, upper limits, and parity before promotion\nimport math\ndef review(record):\n    failures = []\n    # Iterate over required numeric metrics and upper thresholds\n    for key,limit in [(\"cost\",55),(\"p95_ms\",200)]:\n        # Reject missing, non-numeric, negative, NaN/Inf, or over-limit metrics\n        x = record.get(key)\n        if type(x) not in (int,float) or not math.isfinite(x) or x<0:\n            failures.append(\"invalid \"+key)\n        # Flag metrics exceeding allowed cost or p95 latency ceiling\n        elif x>limit:\n            failures.append(\"limit \"+key)\n    # Require exact True serving parity before clearing promotion\n    if record.get(\"parity\") is not True:\n        failures.append(\"parity\")\n    return failures\n\n# Test latency breach, None, valid candidate, and NaN rejection\nfor ms in [220,None,180,float(\"nan\")]:\n    result = review(dict(cost=50,p95_ms=ms,parity=True))\n    print(ms,result or \"eligible\")\n# Confirm a valid candidate produces an empty failure list\nassert review(dict(cost=50,p95_ms=180,parity=True))==[]",
          "out": "220 ['limit p95_ms']\nNone ['invalid p95_ms']\n180 eligible\nnan ['invalid p95_ms']"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Validate units, population, sample counts and benchmark configuration before treating a number as comparable. Non-finite results are particularly dangerous because NaN comparisons can be false in both directions. Explicitly reject missing, negative and non-finite measurements. Retain raw reports and the baseline identity beside the decision."
        },
        {
          "task": "What if candidate C has good metrics but parity fails on a rare segment?",
          "solution": "Reject it until you can explain the difference. A score from an offline implementation is weak evidence if the online implementation computes different inputs."
        },
        {
          "bridge": "mlops:4",
          "name": "CI/CD for ML"
        }
      ],
      "tags": [
        "Chapter lab",
        "CI gates",
        "paired comparison",
        "missing data"
      ],
      "mins": 14,
      "check": [
        "Why should an absent p95 value block this gate?",
        "The required performance evidence is missing",
        "It implies the service is instantaneous",
        "Unknown performance cannot satisfy a declared latency threshold.",
        1
      ],
      "quiz": [
        "Block a bad model before promotion",
        [
          "Monitoring collects signals over time. An alert identifies a condition requiring action.",
          "A promotion gate evaluates explicit requirements before a candidate replaces a current model.",
          "Continuous integration checks changes and delivery automation prepares or promotes tested releases."
        ],
        1
      ],
      "transfer": [
        "A gate requires ≥95% success over 200 checks. How many failures are allowed?",
        "Find the smallest passing integer count.",
        10.0,
        "190 must pass. Mark missing checks explicitly. Dropping timeouts from the denominator makes a failing release look healthier."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "19": "Bind ms to each item of [220, None, 180, float('nan')]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "The invariant is review(dict(cost=50, p95_ms=180, parity=True)) == []. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Evaluate [] before assigning failures. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Bind (key, limit) to each item of [('cost', 55), ('p95_ms', 200)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Enter this branch only if record.get('parity') is not True is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "16": "Return failures to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "20": "Evaluate the arguments to review and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to record.get and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "8": "Enter this branch only if type(x) not in (int, float) or not math.isfinite(x) or x < 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Enter this branch only if x > limit is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Call failures.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
