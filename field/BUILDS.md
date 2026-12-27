# Independent builds

Start with a blank repository. Use these baselines as comparators after writing down your own contract. Run from the extracted kit with Python 3.13. Use a separate practice environment for optional dependencies. Keep source data and weights out of version control.

## Campaign prediction

Get [UCI Bank Marketing by Moro, Rita and Cortez](https://archive.ics.uci.edu/dataset/222/bank%2Bmarketing). Extract bank.zip and use the original date-ordered bank-full.csv. Preserve the source file, attribution and license information. Run the chapter data audit first.

    python -m pip install pandas==2.3.1 scikit-learn==1.8.0 numpy==2.2.6
    python campaign.py bank-full.csv

The reference selects a fitted estimator by validation average precision. Its threshold-free comparison uses a separate fixed top-decile review budget. The simple rule and duration experiment are controls. The validation run including duration is deliberately invalid for service use. Hold out the final period until you freeze the comparison. Keep exact row IDs for paired error investigation. Re-running after tuning on the printed test numbers requires a fresh future sample.

For serving practice, export the linear baseline explicitly. The export verifies 32 predictions on both a local scorer and the batch route, checks a single request and rejects duration. It refuses to overwrite a previous export. The selected comparison winner may be a different model.

    python -m pip install fastapi httpx uvicorn
    python campaign.py bank-full.csv --export-linear campaign.json
    python -m uvicorn campaign_api:create_app --factory --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000/docs and try {"previous":0,"pdays":-1,"poutcome":"unknown"}. Stop with Ctrl+C. For a Docker rehearsal in PowerShell copy just campaign_api.py and Campaign.Dockerfile into a new folder named serving. Keep the dataset and model outside the build context.

    docker build -f serving/Campaign.Dockerfile -t orbit-campaign serving
    docker run --rm -p 127.0.0.1:8000:8000 --mount "type=bind,source=$PWD/campaign.json,target=/app/campaign.json,readonly" orbit-campaign

Extend the example with a durable batch ledger. Record each batch ID and data revision. Prove an identical replay has no further effect and a changed payload cannot overwrite results. Track a scheduled shadow retrain on mature labels. Promote only after cost, calibration and subgroup checks. Rehearse a rollback and document resource cleanup.

## Visual recognition

    python -m pip install torch torchvision
    python vision.py --smoke
    python vision.py --fashion --seed 7
    python vision.py --fashion --seed 11
    python vision.py --fashion --seed 7 --final

The [Fashion-MNIST loader](https://docs.pytorch.org/vision/stable/generated/torchvision.datasets.FashionMNIST.html) fetches the dataset on first use. Review its terms before use. The CPU smoke check uses synthetic inputs. Freeze the final protocol before requesting the test confusion matrix. The final command creates a new checkpoint and refuses to overwrite an existing one. Choose a new output location for subsequent independent experiments.

Track train loss and validation accuracy. Plot per-class recalls and inspect two confused classes. For transfer learning resize grayscale images and repeat channels to match a pretrained backbone, then use its documented preprocessing. Compare a frozen feature extractor and an unfrozen final block with the same splits. Report memory and runtime alongside quality.

## Multilingual evidence assistant

    python -X utf8 multilingual.py
    python -m pip install sentence-transformers
    python -X utf8 multilingual.py --encoder PATH_TO_LOCAL_MULTILINGUAL_MODEL
    uv run --frozen python -X utf8 multilingual.py --model INSTALLED_OLLAMA_MODEL

Use an authorized local Sentence Transformers model. The script compares lexical retrieval, optional dense retrieval and reciprocal rank fusion. It returns source text directly. Dense retrieval always produces a candidate when documents exist. Measure the unsupported selections and add a rejection rule tuned on development intents. The dozen example queries are development fixtures. Reserve independent intent families before tuning and keep all translations together.

With the local Ollama service running, --model generates an optional answer via the field kit adapter. The adapter uses the lexical ranking unless you also provide --encoder in the same environment. Check cited IDs again before release and independently review factual support. Record model version, retrieval time, total time, attempted queries, supported answers, false answers and refusals by language. Divide measured total cost by supported answers, reporting undefined when none succeed. Include one expired source and one unsupported question that shares keywords with an approved policy.
