# Three connected builds

Work in the extracted kit root. Install Python 3.13 and uv. This local exercise uses fictional shops, shared test keys, a single process and synthetic English text. Keep the endpoints on loopback. Replace demo keys with authenticated actor and reviewer identities before considering real use. The API, the inference server and the GitHub Pages reader are separate processes.

## 1. Bring up the evidence service

In PowerShell run the following. The first sync downloads dependencies. The Python-only screen needs no sync.

    uv sync --frozen --extra data --extra ops
    uv run --frozen --no-sync python -m pytest -q
    uv run --frozen --no-sync python -m orbitdesk.knowledge
    $env:DEMO_STORE=(Resolve-Path demo.db).Path
    $env:DEMO_NORTH="fixture-n"
    $env:DEMO_SOUTH="fixture-s"
    $env:DEMO_REVIEWER="fixture-r"
    uv run --frozen --no-sync uvicorn orbitdesk.service:app --host 127.0.0.1 --port 8000

In terminal B from the same folder run

    $url="http://127.0.0.1:8000"
    $h=@{"x-demo-key"="fixture-n"}
    $body=@{question="return window"} | ConvertTo-Json
    Invoke-RestMethod "$url/ask" -Method Post -Headers $h -ContentType application/json -Body $body

Expect source N1 and a 30-day window. Swap the key to fixture-s and check S1 and seven days. Ask about a refund without a receipt. Expect no source. A 401 suggests mismatched credentials. A 422 suggests an unexpected field. If all answers are refused, check DEMO_STORE, the current folder and the seed command. Migrations add a revision and active flag to the demo database. Run the seed command before starting the single worker. Use a disposable database for every test.

Ingestion lab. Add one approved line to a copy of the JSONL source, inspect the diff and publish it with knowledge.ingest. For a new shop update the trusted demo identity mapping in a separate change. Removing a row from a file does not revoke it. Call knowledge.revoke for the scoped ID, then repeat both positive and negative checks. A reimport of old data can reactivate it. Keep a tombstone registry in a production design.

## 2. Review an agent proposal

In terminal B restore fixture-n before proposing.

    $h=@{"x-demo-key"="fixture-n"}
    Invoke-RestMethod "$url/proposals/test-1" -Method Post -Headers $h -ContentType application/json -Body $body
    $h["x-reviewer"]="fixture-r"
    Invoke-RestMethod "$url/review/test-1" -Method Post -Headers $h
    Invoke-RestMethod "$url/review/test-1" -Method Post -Headers $h

Expect waiting, sent and already sent on a fresh store. No mail leaves the machine. The ledger represents a notice. Compare with a new ID and a revoked source. Try reusing an operation with a changed question. Inspect the 409 response. For a production reviewer, display the full stored proposal before approval and bind their session to that immutable snapshot. The demo supervisor can review both shops.

## 3. Observe the gateway

    curl.exe -N -H "x-demo-key: fixture-n" -H "Content-Type: application/json" --data-binary '{"question":"return window"}' http://127.0.0.1:8000/events

Use PowerShell 7 for this command. Expect accepted, several deltas and verified. Inspect X-Trace-ID with curl -i and compare with the server log. A stopped event invalidates the partial result. For older shells write the JSON to request.json in UTF-8 without BOM and replace the inline value with "@request.json".

To try an actual model stop the server, set DEMO_PROVIDER to ollama or vllm and DEMO_MODEL to an installed model ID, then restart. The upstream receives only the synthetic approved quote. A generated variation may trigger fallback or stop. Report the route honestly. Do not count an excerpt fallback as a successful model answer.

    uv run --frozen --no-sync python -m orbitdesk.compare
    uv run --frozen --no-sync python -m orbitdesk.rehearsal
    uv run --frozen --no-sync python -m orbitdesk.benchmark documents/review.jsonl --enforce
    uv run --frozen --no-sync python -m orbitdesk.benchmark documents/review.jsonl --enforce --candidate refuse

The last command must exit 1. Empty labels, wrong shop IDs and invalid JSON must exit 2. Use an explicit null for refusal. The supported-answer floor is calculated over answerable rows. A suite with only negative cases cannot approve a release. Use the fresh-set format in README.md and keep blind labels out of source control until after a review.

## 4. Handover and rollback

The rehearsal uses a real in-process ASGI client. No live traffic is moved. Start a disposable service with docker compose up --build api as an optional container smoke test. The default container uses an in-memory fixture, so approval routes require a separately mounted writable database and a reviewer key. Keep the same commit, data manifest, environment settings and rollback target together. Test a missing record, closed client, duplicate operation and stale revision. Show a new contributor how to reproduce one of these without your help.

The optional infra/stage Terraform configuration creates a private AWS bucket and one synthetic release manifest, not a running inference service. In that directory use terraform init, terraform validate and terraform plan -var="region=us-east-1". Only in an approved sandbox with a budget and an expiry owner, review a saved plan and apply it to create the two-file fingerprint. Compare the object values with local hashes before promotion. Review a destroy plan for this dedicated workspace immediately afterwards and remove the lab resources. Keep state private. The no-cloud path is the local rehearsal.

## 5. Model track

    uv run --no-project --python 3.13 --with-requirements models.txt python smoke_models.py
    uv run --no-project --python 3.13 --with-requirements models.txt python src/orbitdesk/adapt.py

Only the optional environment uses these top-level model pins. A successful import prints CPU tensor 2.0. Run the tiny adapter without a checkpoint download. A remote checkpoint, actual provider or GPU measurement needs a separate run. Report the hardware and package versions. If the heavy environment cannot be installed, the default API, tests and release rehearsal remain available.