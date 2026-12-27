# Orbit V5 field kit

These exercises use local synthetic data. You can read the HTML book offline. Initial dependency installation and optional model downloads need internet access. Use Python 3.13. Keep the directory structure. Run commands from the extracted directory containing pyproject.toml. Do not put private data or production secrets into these demonstrations.

## Independent projects

Read [BUILDS.md](BUILDS.md) for the UCI campaign, image recognition and multilingual retrieval experiments. Use the independent builds in the Projects tab for acceptance criteria and the Readiness assessment for a timed defence.

## V5 practice sequence

- Run `python interview_lab.py` and implement ten SQLite queries in my_queries.py as a list named answers. Match the displayed order and run `python interview_lab.py --attempt`. Compare query plans and vary the input after passing.
- After setup use `uv run --frozen python -m orbitdesk.attention_lab`. Append a fourth token. Explain why cached decoding requires ten score pairs while repeated full prefixes require twenty.
- Run preference, lifecycle and registry the same way. Swap preference labels, race a stale completion with cancellation and raise the budget. Predict each outcome. Inspect tests/test_labs.py.
- Run `uv run --frozen python -m orbitdesk.benchmark documents/v5.jsonl --enforce`. The 24 development cases include refund timing, return windows and ambiguous requests. Hold out fresh examples before comparing releases. The English rules have limited coverage.
- In a disposable copy remove one guard and predict which tests in tests/test_v5.py fail. Restore it and add your own boundary.

## First hour

1. Without installing dependencies, edit candidates.py, then run python verify.py. The starting file is intentionally incomplete. Write seven functions and three SQL queries in 45 minutes. Compare with solutions.py afterwards. Run python verify.py --key to check the supplied solution.
2. Install uv using https://docs.astral.sh/uv/getting-started/installation/ if needed. In PowerShell run the commands below. They use the committed lock. Use the same prefix for the modules in the book.

    uv sync --frozen --extra ops --extra data
    uv run --frozen --no-sync python -m pytest -q
    uv run --frozen --no-sync python -m orbitdesk.policy --demo
    uv run --frozen --no-sync python -m orbitdesk.benchmark documents/extra.jsonl --enforce
    uv run --frozen --no-sync python -m orbitdesk.mcp_demo

3. Expect the comparator to get six of twelve regression cases and the current rules to get twelve. The further nine cases include a corrected label. A delivery time gives no dispatch guarantee. The third file documents/review.jsonl has 16 targeted V3 regressions. Treat all three files as development evidence. Create independent cases before comparing a new release. Supply JSON lines of [owner, question, expected ID or null]. The benchmark's unsafe field counts unsupported nonempty selections. It is not a complete safety assessment.
4. Follow the studio lessons. The API joins knowledge, stream and support. Smaller CLI modules isolate other concepts. Follow RUNBOOK.md after the smoke tests. Inspect tests/test_core.py for a scoped request, SSE, WebSocket and tool doubles. tests/test_boundaries.py includes stream truncation and regression checks. The test client may emit a deprecation warning on this lock.

## Service and measurements

In PowerShell terminal A set synthetic credentials and launch a loopback server.

    $env:DEMO_NORTH='fixture-n'
    $env:DEMO_SOUTH='fixture-s'
    uv run --frozen --no-sync uvicorn orbitdesk.service:app --host 127.0.0.1 --port 8000

In terminal B from the same directory run

    $env:DEMO_NORTH='fixture-n'
    uv run --frozen --no-sync python -m orbitdesk.latency
    uv run --frozen --no-sync python -m orbitdesk.telemetry

Expect 40 attempts each at concurrency 1, 4 and 8. Record failures and times. Use Ctrl+C in A to stop. If the checks fail, inspect /ready locally and check that port 8000 is free and the two terminal credentials match. The telemetry script exercises a local instrumented function separately. The demo keys and in-process state are for a single-user machine. Keep ports bound to loopback.

## Optional infrastructure

The default vectors example uses local Qdrant. The default broker runs eagerly without Redis. For a disposable Docker lab run docker compose up -d postgres redis. Wait for database readiness. On this machine only, use the values declared in compose.yaml.

    $env:DEMO_PG='postgresql://postgres:local-example-only@127.0.0.1:55432/postgres'
    uv run --frozen --no-sync python -m orbitdesk.vectors
    $env:DEMO_REDIS='redis://127.0.0.1:56379/0'
    uv run --frozen --no-sync celery -A orbitdesk.broker:app worker --pool=solo

In another terminal set DEMO_REDIS to the same address, then run uv run --frozen --no-sync python -m orbitdesk.broker. Stop the worker with Ctrl+C. Use docker compose stop to stop the containers. A separate docker compose up --build api uses local-north and local-south on port 8000. Stop the earlier server before this step. The Terraform example in infra computes a capacity estimate only. Use terraform init -backend=false then terraform plan there. No cloud account required.

## Optional model experiments

Use installed models that you have permission to run and check resource requirements first. Replace NAME with the actual model ID. Use a tool-capable Ollama model for the tool demonstration. Start your local Ollama service on port 11434. For vLLM use a compatible environment with a server such as vllm serve NAME --host 127.0.0.1 --port 8001. That backend demonstrates streaming only.

    uv run --frozen --no-sync python -m orbitdesk.gateway NAME
    uv run --frozen --no-sync python -m orbitdesk.gateway NAME --tools
    uv run --frozen --no-sync python -m orbitdesk.policy --model NAME
    uv run --frozen --no-sync python -m orbitdesk.gateway NAME --backend vllm

The next optional experiments add large dependencies and may download checkpoints. They are outside the lock. Start with the small examples. For speech use an approved short mono 16 kHz signed 16-bit PCM WAV. Supply your own non-sensitive page images.

    uv run --frozen --extra data --extra ops --with-requirements models.txt python -m orbitdesk.retrieval --dense
    uv run --frozen --extra data --extra ops --with torch python -m orbitdesk.gpu --run
    uv run --frozen --extra data --extra ops --with-requirements models.txt python -m orbitdesk.media --wav sample.wav
    uv run --frozen --extra data --extra ops --with-requirements models.txt python -m orbitdesk.media --query "pricing table" --pages a.png b.png

## Failure notebook

For each experiment record the revision, fixture, hypothesis, expected observation, actual result and next change. Keep original results. Save the first failing input as a regression. Report attempted and successful calls separately. Do not report unrun model or hardware benchmarks as measurements.