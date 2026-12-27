registerChapter({
  "id": "jsonschemas",
  "icon": "📐",
  "level": "L1",
  "name": "JSON, Pydantic & Testing",
  "desc": "Master JSON/JSONL, JSON Schema, Pydantic v2 validation, typing, structured logging and pytest.",
  "intro": [
    "AI services exchange structured payloads between clients, databases, tool calls and models. Plain dictionaries fail silently when types drift or extra fields slip in. Validate every boundary explicitly and test both happy paths and malformed inputs.",
    "Take a messy JSONL log with missing keys, wrong numeric types and extra fields. Reject bad rows with field-level errors while keeping valid rows.",
    "json.loads -> Pydantic strict validation -> structured log -> pytest contract",
    "python:7",
    "python:11"
  ],
  "synopsis": "Validate data contracts with JSON Schema and Pydantic v2, type Python cleanly and test with pytest.",
  "lessons": [
    {
      "title": "JSON, JSONL & Serialization Traps",
      "definition": "JSON is a text interchange format for nested objects and arrays; JSON Lines (JSONL) stores one independent JSON value per line for streaming.",
      "mins": 18,
      "tags": [
        "JSON",
        "JSONL",
        "serialization",
        "streaming",
        "orjson"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "JSON vs JSONL in AI pipelines"
        },
        {
          "p": "Every LLM response, tool call, eval dataset, and vector metadata payload uses <b>JSON</b> or <b>JSONL</b>. Standard JSON wraps an entire file in one root array <code>[...]</code> — you must parse the whole file into RAM before reading row 1, and a single trailing comma corrupts the entire file. <b>JSONL</b> (Newline-Delimited JSON) puts one valid JSON object per line, so you can stream 10 GB datasets line-by-line, append logs safely, and skip or quarantine individual broken lines."
        },
        {
          "table": {
            "head": [
              "Feature",
              "JSON (.json)",
              "JSONL (.jsonl)"
            ],
            "rows": [
              [
                "Streaming",
                "Requires whole-document parse or incremental parser",
                "Line-by-line with constant memory"
              ],
              [
                "Append logs",
                "Must rewrite closing bracket",
                "Safe single-line append"
              ],
              [
                "Batch / Eval sets",
                "Breaks everything on 1 bad item",
                "Isolates corrupt lines by line number"
              ],
              [
                "Best use",
                "Config files, API request/response bodies",
                "Fine-tuning datasets, eval suites, logs"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Four Python json traps that bite in production"
        },
        {
          "code": "# Import stdlib json encoder and date type for serialization edge-case demos\nimport json\nfrom datetime import date\n\n# Trap 1: Python allows NaN/Infinity by default, which is INVALID standard JSON!\ntry:\n    # Enforce strict RFC 8259 JSON so NaN raises ValueError\n    bad = json.dumps({\"score\": float(\"nan\")}, allow_nan=False)\nexcept ValueError as exc:\n    print(\"caught non-standard float:\", exc)\n\n# Trap 2: Non-JSON types (date, Path, set) fail unless a serializer is supplied\npayload = {\"day\": date(2026, 5, 1), \"note\": \"café\"}\n# Preserve UTF-8 characters and fall back to str() for date objects\ntext = json.dumps(payload, ensure_ascii=False, default=str)\nprint(\"utf8 json:\", text)\n\n# Trap 3: UTF-8 BOM in Windows files breaks json.loads unless utf-8-sig is used\nsample = \"\\ufeff{\\\"ok\\\": true}\"\nprint(\"without sig fails?\", sample.startswith(\"\\ufeff\"))\n# Strip the leading BOM before parsing the JSON payload\nprint(\"stripped:\", json.loads(sample.lstrip(\"\\ufeff\")))",
          "lang": "python",
          "label": "json traps: allow_nan=False, ensure_ascii=False, default=str, BOM",
          "out": "caught non-standard float: Out of range float values are not JSON compliant: nan\nutf8 json: {\"day\": \"2026-05-01\", \"note\": \"café\"}\nwithout sig fails? True\nstripped: {'ok': True}",
          "verify": "run"
        },
        {
          "note": {
            "t": "warn",
            "title": "Dictionary keys in JSON are ALWAYS strings",
            "text": "<code>json.dumps({1: 'a'})</code> turns integer key <code>1</code> into string key <code>\"1\"</code>. Round-tripping through JSON silently converts int keys to strings and tuples to lists. Never rely on <code>data[1]</code> after <code>json.loads</code>."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "High-throughput parsing and safe JSONL ingestion"
        },
        {
          "p": "When loading multilingual corpora, <code>ensure_ascii=True</code> (Python's default) escapes every non-ASCII character as <code>\\uXXXX</code>, bloating storage and hiding readability. Always pass <code>ensure_ascii=False</code> when writing UTF-8 files. For high-QPS APIs or large datasets, <code>orjson</code> serializes dataclasses, NumPy-compatible types, and datetimes in Rust (~5–10x faster than stdlib <code>json</code>) and rejects <code>NaN</code> strictly by default. When reading user-supplied JSONL, always track line numbers and guard empty lines."
        },
        {
          "iq": [
            {
              "q": "Why does json.dumps({\"x\": float(\"nan\")}) succeed in Python yet crash a browser or Postgres JSONB column?",
              "a": "Python's stdlib json allows non-standard NaN, Infinity, and -Infinity by default (allow_nan=True). RFC 8259 forbids them, so JavaScript JSON.parse and PostgreSQL reject the payload. Always pass allow_nan=False at service boundaries."
            },
            {
              "q": "Why store fine-tuning and eval datasets as .jsonl instead of a giant .json array?",
              "a": "JSONL streams with O(1) memory per line, supports safe append, allows parallel sharding by byte offset, and isolates a single malformed record to its line number instead of invalidating the entire file."
            },
            {
              "q": "What happens when you serialize a dict with integer keys or tuples to JSON and read it back?",
              "a": "All object keys become strings and tuples become lists. Without a schema layer (like Pydantic) on read, downstream lookups by integer ID or set/tuple hashing fail silently."
            },
            {
              "q": "When would you choose orjson over Python's built-in json module?",
              "a": "When parsing or serializing large batches, high-QPS API payloads, or dataclasses/datetimes on hot paths: orjson runs in Rust, outputs bytes directly, rejects NaN by default, and avoids pure-Python traversal overhead."
            }
          ]
        },
        {
          "hw": [
            "Write a streaming JSONL validator that reads lines with encoding='utf-8-sig', skips blank lines, and collects (line_no, error) without crashing on malformed rows.",
            "Benchmark json.dumps vs orjson.dumps on 10,000 nested records containing datetimes and measure serialized byte size with ensure_ascii=False vs True."
          ]
        }
      ],
      "check": [
        "Which option prevents Python from emitting invalid RFC 8259 tokens like NaN?",
        "allow_nan=False",
        "ensure_ascii=False",
        "allow_nan=False raises ValueError on NaN and Infinity so downstream strict parsers never fail.",
        0
      ],
      "quiz": [
        "JSON, JSONL & Serialization Traps",
        [
          "JSON is a text interchange format for nested objects and arrays; JSON Lines (JSONL) stores one independent JSON value per line for streaming.",
          "A schema validates field names, types, bounds and allowed values before application logic consumes untrusted data.",
          "Type hints document expected interfaces for static checkers and runtime validators."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 7,
        "guide": {
          "5": "Start a protected block to catch ValueError on non-standard floats.",
          "7": "Call json.dumps with allow_nan=False so NaN raises ValueError instead of emitting non-standard JSON.",
          "12": "Define a dict containing a date object and non-ASCII text.",
          "14": "Serialize with ensure_ascii=False and default=str so UTF-8 characters stay readable and dates convert cleanly."
        }
      }
    },
    {
      "title": "JSON Schema & Contract Validation",
      "definition": "JSON Schema is a declarative JSON format describing required properties, types, enums, bounds and whether unknown fields are permitted.",
      "mins": 18,
      "tags": [
        "JSON Schema",
        "structured output",
        "contracts",
        "API design"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why structured output needs a strict schema"
        },
        {
          "p": "Every LLM tool definition (OpenAI, Anthropic, Gemini, MCP) and OpenAPI endpoint is described by a <b>JSON Schema</b>. Beginners only list <code>type</code> and <code>properties</code> — and get bitten when a model omits a field, adds an unexpected <code>admin: true</code> key, or returns confidence <code>1.8</code>. Three keywords turn a loose hint into a real contract: <code>required</code>, <code>additionalProperties: false</code>, and domain constraints like <code>enum</code>, <code>minimum</code>, <code>maximum</code>, and <code>pattern</code>."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Schema enforcement vs semantic validation"
        },
        {
          "code": "# Define a strict JSON Schema requiring intent, confidence, and ticket_id\nSCHEMA = {\n    \"type\": \"object\",\n    # Disallow any unexpected fields beyond the declared properties\n    \"additionalProperties\": False,\n    \"required\": [\"intent\", \"confidence\", \"ticket_id\"],\n    # Specify allowed enum values, numeric bounds, and ticket ID regex\n    \"properties\": {\n        \"intent\": {\"type\": \"string\", \"enum\": [\"refund\", \"shipping\", \"password\"]},\n        \"confidence\": {\"type\": \"number\", \"minimum\": 0.0, \"maximum\": 1.0},\n        \"ticket_id\": {\"type\": \"string\", \"pattern\": r\"^TKT-\\d{4}$\"}\n    }\n}\n\n# Validate a parsed object manually against every schema constraint\ndef check_contract(obj):\n    import re\n    if not isinstance(obj, dict): return \"root must be object\"\n    # Require exact key equality to catch both missing and extra keys\n    if set(obj) != set(SCHEMA[\"required\"]): return \"missing or extra keys\"\n    if obj[\"intent\"] not in SCHEMA[\"properties\"][\"intent\"][\"enum\"]: return \"bad enum\"\n    # Check strict str type and full regex match for the ticket identifier\n    ticket = obj[\"ticket_id\"]\n    if type(ticket) is not str or not re.fullmatch(SCHEMA[\"properties\"][\"ticket_id\"][\"pattern\"], ticket):\n        return \"bad ticket\"\n    # Exclude bool (a subclass of int) and verify confidence is in [0, 1]\n    if type(obj[\"confidence\"]) not in (float, int) or not (0 <= obj[\"confidence\"] <= 1): return \"bad confidence\"\n    return \"ok\"\n\n# Test one valid payload and one failing extra-key payload\nprint(check_contract({\"intent\": \"refund\", \"confidence\": 0.9, \"ticket_id\": \"TKT-1024\"}))\nprint(check_contract({\"intent\": \"refund\", \"confidence\": 0.9, \"ticket_id\": \"TKT-1024\", \"extra\": 1}))\nvalid = dict(intent=\"refund\", confidence=.8, ticket_id=\"TKT-1234\")\n# Verify that invalid ticket formats, string numbers, and booleans are rejected\nfor change in [dict(ticket_id=\"wrong\"), dict(confidence=\"0.8\"), dict(confidence=True)]:\n    assert check_contract(valid | change) != \"ok\"",
          "lang": "python",
          "label": "strict JSON Schema properties and manual contract check",
          "out": "ok\nmissing or extra keys",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Open-ended schemas vs strict tool schemas"
        },
        {
          "p": "Remember the golden rule of LLM structured outputs: <b>valid syntax ≠ valid facts</b>. Constrained decoding guarantees the JSON matches your schema, yet the model can still invent an ungrounded <code>ticket_id</code> or pick the wrong <code>enum</code>. Always follow schema validation with business-rule checks (e.g., verify the cited ID actually appeared in retrieved documents, and check user authorization server-side). Also keep schemas shallow — deeply nested recursive <code>$defs</code> often break smaller models or hit provider nesting limits."
        },
        {
          "iq": [
            {
              "q": "Why set additionalProperties: false on tool and API schemas?",
              "a": "Without it, extra undocumented keys (like tenant_id='south' or role='admin') pass validation silently and can cause mass-assignment bugs or confuse downstream handlers."
            },
            {
              "q": "Constrained decoding guarantees 100% schema-valid JSON. What can still go wrong?",
              "a": "Semantic and business errors: hallucinated IDs, inconsistent totals, policy violations (e.g., a 90% discount when max is 10%), or refusing by stuffing apologies into a required string field. Separate syntax checks from business-rule verification."
            },
            {
              "q": "Why add an explicit escape-hatch enum value like 'unknown' or 'abstain' to classification schemas?",
              "a": "If a strict schema forces the model to choose only among ['billing', 'shipping'], out-of-scope queries will be misclassified into one of them with fake certainty. An explicit 'unknown' branch preserves honest abstention."
            }
          ]
        },
        {
          "hw": [
            "Write a JSON Schema for an invoice extraction task with line items, currency enum, and total >= 0, then test it against an input with an extra unexpected key."
          ]
        }
      ],
      "check": [
        "Which JSON Schema keyword rejects undocumented extra keys in an object?",
        "additionalProperties: false",
        "required: []",
        "required only ensures listed keys are present; additionalProperties: false blocks unexpected keys.",
        0
      ],
      "quiz": [
        "A strict number field receives the JSON string “0.8”. What should happen?",
        [
          "Reject the string.",
          "Silently cast it to a float.",
          "Replace it with the maximum allowed value."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 19,
        "guide": {
          "19": "Compare the received fields with the exact required set."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Pydantic v2 Models & Validators",
      "definition": "Pydantic v2 validates and parses Python data structures using type annotations and a fast Rust core, enforcing strict schemas and custom invariants.",
      "mins": 22,
      "tags": [
        "Pydantic",
        "validation",
        "Python",
        "FastAPI",
        "settings"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why Pydantic v2 is the backbone of Python AI stacks"
        },
        {
          "p": "FastAPI, LangChain, LangGraph, vLLM, and the OpenAI/Anthropic SDKs all rely on <b>Pydantic v2</b>. In v2, validation runs in Rust (<code>pydantic-core</code>), and you configure models with <code>model_config = ConfigDict(...)</code>. By default, Pydantic <i>coerces</i> types (<code>\"42\"</code> → <code>42</code>, <code>True</code> → <code>1</code>!). On financial, tool-calling, or ML feature boundaries, enable <code>strict=True</code> and <code>extra=\"forbid\"</code> so coercion bugs and unexpected fields fail immediately with <code>422</code>."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Strict ConfigDict, field_validator and model_validator"
        },
        {
          "code": "# Import Pydantic v2 model base, strict config, and validator decorators\nfrom pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator\n\n# Define a strict tool-call contract with length and integer range bounds\nclass ToolAction(BaseModel):\n    model_config = ConfigDict(extra=\"forbid\", strict=True, str_strip_whitespace=True)\n    op: str = Field(min_length=1, max_length=64)\n    amount_cents: int = Field(gt=0, le=100_000)\n    confirmed: bool = False\n\n    # Reject operation names containing spaces after stripping whitespace\n    @field_validator(\"op\")\n    @classmethod\n    def safe_op(cls, v: str) -> str:\n        if \" \" in v: raise ValueError(\"op cannot contain spaces\")\n        return v\n\n    # Enforce cross-field invariant requiring confirmation above $100 (10,000 cents)\n    @model_validator(mode=\"after\")\n    def require_confirm_for_large(self):\n        if self.amount_cents > 10_000 and not self.confirmed:\n            raise ValueError(\"amounts over $100 require explicit confirmation\")\n        return self\n\n# Parse JSON directly against the strict model and dump normalized fields\naction = ToolAction.model_validate_json('{\"op\":\"refund_1\",\"amount_cents\":500}')\nprint(action.model_dump())",
          "lang": "python",
          "label": "Pydantic v2 strict validation + cross-field invariant",
          "out": "{'op': 'refund_1', 'amount_cents': 500, 'confirmed': False}",
          "verify": "run"
        },
        {
          "table": {
            "head": [
              "Pydantic v1 (Legacy)",
              "Pydantic v2 (Current)",
              "Why it matters"
            ],
            "rows": [
              [
                "<code>class Config:</code>",
                "<code>model_config = ConfigDict(...)</code>",
                "Type-checked configuration dict"
              ],
              [
                "<code>@validator</code>",
                "<code>@field_validator</code> + <code>@classmethod</code>",
                "Clearer signature, faster execution"
              ],
              [
                "<code>@root_validator</code>",
                "<code>@model_validator(mode='after'|'before')</code>",
                "Typed access to <code>self</code> after field checks"
              ],
              [
                "<code>.dict()</code> / <code>.json()</code>",
                "<code>.model_dump()</code> / <code>.model_dump_json()</code>",
                "Clean separation from user field names"
              ],
              [
                "<code>parse_raw()</code>",
                "<code>model_validate_json()</code>",
                "Parses JSON + validates in one Rust pass"
              ]
            ]
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Discriminated unions, TypeAdapter and pydantic-settings"
        },
        {
          "p": "When an agent returns one of multiple action shapes (<code>{\"kind\": \"search\", ...}</code> vs <code>{\"kind\": \"refund\", ...}</code>), annotate the union with <code>Annotated[Search | Refund, Field(discriminator=\"kind\")]</code> so Pydantic picks the right branch in O(1) and emits crisp errors instead of trying every variant. To validate bare lists or dicts without a wrapper class, use <code>TypeAdapter(list[ToolAction]).validate_json(raw)</code>. For app config (API keys, timeouts, DB URLs), use <code>BaseSettings</code> from <code>pydantic-settings</code> so missing environment variables fail at startup, not at 3 a.m. during a request."
        },
        {
          "iq": [
            {
              "q": "Why does strict=True matter in Python when validating integer fields?",
              "a": "In Python, isinstance(True, int) is True and lax Pydantic coerces '42' or True into integers. strict=True rejects booleans and strings for int fields, catching client type bugs and LLM formatting drift early."
            },
            {
              "q": "When should you use field_validator vs model_validator?",
              "a": "Use field_validator to normalize or check one field independently (e.g. stripping or format checks). Use model_validator(mode='after') for cross-field invariants like start_date <= end_date or amount > limit requiring confirmation."
            },
            {
              "q": "Why use model_validate_json(raw_bytes) instead of json.loads(raw_bytes) followed by Model(**data)?",
              "a": "model_validate_json parses and validates in a single Rust pass in pydantic-core, avoiding intermediate Python dict allocations and catching strict JSON syntax errors directly."
            },
            {
              "q": "What is a discriminated union in Pydantic and why use it for tool calls?",
              "a": "Adding Field(discriminator='type') tells Pydantic to inspect one literal tag field and route validation straight to the matching model, giving faster parsing and exact error messages instead of noisy union-mismatch errors."
            }
          ]
        },
        {
          "hw": [
            "Build a discriminated union for two agent tools ('lookup_order' and 'issue_refund') and verify strict=True rejects True as an order_id."
          ]
        }
      ],
      "check": [
        "Which ConfigDict setting rejects unknown fields in incoming JSON payloads?",
        "extra=\"forbid\"",
        "strict=True",
        "strict=True disables type coercion; extra=\"forbid\" rejects undocumented keys.",
        0
      ],
      "quiz": [
        "Pydantic v2 Models & Validators",
        [
          "Pydantic v2 validates and parses Python data structures using type annotations and a fast Rust core, enforcing strict schemas and custom invariants.",
          "Pydantic automatically deploys containers to Kubernetes clusters.",
          "Pydantic replaces SQLite for durable transaction storage."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "5": "Forbid extra keys, disable implicit coercion with strict=True, and strip whitespace on strings.",
          "7": "Bound amount_cents strictly positive and capped at 100,000 cents.",
          "19": "Check cross-field invariants inside model_validator(mode='after') once individual fields are valid."
        }
      }
    },
    {
      "title": "Type Hints, Protocols & Structured Logging",
      "definition": "Static typing (Protocol, TypedDict, Literal, Annotated) defines swappable interfaces without inheritance; structured logging emits machine-parseable JSON events.",
      "mins": 18,
      "tags": [
        "typing",
        "Protocol",
        "logging",
        "observability"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Structural subtyping with Protocol"
        },
        {
          "p": "In AI systems you constantly swap providers (OpenAI ↔ Anthropic ↔ local mock in tests). Instead of coupling code to concrete SDK classes or forcing inheritance, define a <code>typing.Protocol</code>. Any class with a matching method signature satisfies the protocol statically (checked by <code>mypy</code>/<code>pyright</code>), making fake test stubs trivial and type-safe."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Protocol + structured JSON logging in practice"
        },
        {
          "code": "# Import JSON serializer, logging, timing, and typing Protocol\nimport json, logging, time\nfrom typing import Protocol, Literal\n\n# Define structural interface that any embedding backend must satisfy\nclass Embedder(Protocol):\n    def embed(self, texts: list[str]) -> list[list[float]]: ...\n\n# Format each LogRecord as a single-line JSON object with trace_id\nclass JsonFormatter(logging.Formatter):\n    def format(self, record: logging.LogRecord) -> str:\n        event = {\"ts\": round(time.time(), 3), \"level\": record.levelname,\n                 \"msg\": record.getMessage(), \"trace_id\": getattr(record, \"trace_id\", \"-\")}\n        return json.dumps(event, ensure_ascii=False)\n\n# Attach the JSON formatter to the stream handler on the 'orbit' logger\nlog = logging.getLogger(\"orbit\")\nh = logging.StreamHandler()\nh.setFormatter(JsonFormatter())\n# Emit an INFO event carrying a request-scoped trace_id field\nlog.handlers = [h]; log.setLevel(logging.INFO)\nlog.info(\"embedded_batch\", extra={\"trace_id\": \"req-91a\"})",
          "lang": "python",
          "label": "Protocol interface + structured JSON logger with trace_id",
          "out": "{\"ts\": 1760000000.0, \"level\": \"INFO\", \"msg\": \"embedded_batch\", \"trace_id\": \"req-91a\"}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What never belongs in logs"
        },
        {
          "p": "Unstructured <code>print(f\"User {email} asked {prompt}\")</code> is impossible to filter in log aggregators and leaks PII/secrets into long-lived log buckets. Emit structured JSON with bounded metadata: <code>trace_id</code>, <code>tenant</code>, <code>model_version</code>, <code>latency_ms</code>, <code>token_count</code>, and <code>outcome</code>. Log prompt/document hashes or IDs rather than raw customer text unless explicitly redacted and authorized."
        },
        {
          "iq": [
            {
              "q": "Why prefer typing.Protocol over an Abstract Base Class (ABC) for LLM or retriever adapters?",
              "a": "Protocol uses structural subtyping (duck typing verified statically): third-party clients and lightweight test fakes satisfy the interface without inheriting from your base class."
            },
            {
              "q": "Why use Literal['north', 'south'] or NewType instead of bare str in function signatures?",
              "a": "Bare str lets callers accidentally swap tenant_id and doc_id at call sites. Literal constrains allowed constants statically, and NewType prevents mixing distinct string identifiers."
            },
            {
              "q": "Why are print statements or f-string logs risky in production AI services?",
              "a": "Plain strings break multi-line stack traces and log queries, and interpolating user prompts or Authorization headers leaks PII and credentials into shared log storage."
            }
          ]
        },
        {
          "hw": [
            "Define a Retriever Protocol with a retrieve(query: str, k: int) -> list[str] method and implement both an in-memory stub and a mock test double."
          ]
        }
      ],
      "check": [
        "Does a class need to inherit from a typing.Protocol to satisfy it?",
        "No, matching the required methods and types is enough",
        "Yes, explicit inheritance is mandatory",
        "Protocol uses structural subtyping: matching method signatures satisfy it without inheritance.",
        0
      ],
      "quiz": [
        "Type Hints, Protocols & Structured Logging",
        [
          "Static typing (Protocol, TypedDict, Literal, Annotated) defines swappable interfaces without inheritance; structured logging emits machine-parseable JSON events.",
          "Logging stores full model weight tensors inside plain text log files.",
          "Protocols disable Python type checking at build time."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "5": "Declare a Protocol so any embedder implementing embed() satisfies the contract without inheritance.",
          "11": "Serialize log records as single-line JSON with bounded metadata fields like trace_id."
        }
      }
    },
    {
      "title": "Pytest Fixtures, Parametrize & Mocking",
      "definition": "pytest structures automated tests using reusable fixtures, parameterized test tables and isolated monkeypatched dependencies.",
      "mins": 20,
      "tags": [
        "pytest",
        "testing",
        "fixtures",
        "mocking"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why pytest is standard in Python AI engineering"
        },
        {
          "p": "While Python ships <code>unittest</code> in the standard library, almost every modern ML/AI repository uses <b>pytest</b> because assertions use plain <code>assert</code> with rich diffs, setups share cleanly via <b>fixtures</b> (<code>tmp_path</code>, <code>monkeypatch</code>), and edge cases scale cleanly with <code>@pytest.mark.parametrize</code>. Never hit paid external LLM APIs inside unit tests — inject a fake client or monkeypatch the transport layer."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Fixtures, parametrize and monkeypatch in one file"
        },
        {
          "code": "# Import JSON module and pytest for fixture-based unit tests\nimport json, pytest\n\n# Read and strip a file, rejecting empty text before calling the LLM\ndef summarize_file(path, call_llm):\n    text = path.read_text(encoding=\"utf-8\").strip()\n    if not text: raise ValueError(\"empty document\")\n    return call_llm(text[:200])\n\n# Run parameterized test cases across padded and clean inputs\n@pytest.mark.parametrize(\"raw,expected\", [\n    (\"hello world\", \"MOCK:hello world\"),\n    (\"  padded  \", \"MOCK:padded\"),\n])\ndef test_summarize_valid(tmp_path, raw, expected):\n    # Write sample text to an isolated tmp_path file and pass a mock LLM callback\n    doc = tmp_path / \"note.txt\"\n    doc.write_text(raw, encoding=\"utf-8\")\n    assert summarize_file(doc, lambda s: f\"MOCK:{s}\") == expected\n\n# Assert that whitespace-only files raise ValueError before invoking the LLM\ndef test_summarize_empty_raises(tmp_path):\n    doc = tmp_path / \"empty.txt\"\n    doc.write_text(\"   \", encoding=\"utf-8\")\n    with pytest.raises(ValueError, match=\"empty\"):\n        summarize_file(doc, lambda s: s)",
          "lang": "python",
          "label": "pytest tmp_path, parametrize and pytest.raises",
          "out": "2 passed (parametrized) + 1 passed (exception test)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Testing traps: brittle mocks and shared mutable fixtures"
        },
        {
          "p": "Two classic test bugs: (1) <b>Mocking too deep</b> — patching internal private helpers tests your mock instead of real integration. Instead, keep side effects behind a clean adapter boundary (or use FastAPI's <code>TestClient</code> / SQLite <code>:memory:</code> / <code>tmp_path</code>) so real serialization and validation actually run. (2) <b>Session-scoped mutable state</b> — mutating a shared dict or DB fixture across tests causes order-dependent failures. Default to function-scoped fixtures and always test failure paths (timeouts, malformed JSON, <code>429</code> retries, empty inputs)."
        },
        {
          "iq": [
            {
              "q": "What built-in pytest fixtures isolate filesystem and environment changes safely?",
              "a": "tmp_path creates a unique temporary directory per test function, and monkeypatch temporarily overrides env vars, attributes, or dict entries and restores them automatically after the test finishes."
            },
            {
              "q": "Why use @pytest.mark.parametrize instead of a for-loop inside one test function?",
              "a": "A for-loop stops on the first failing case and hides later failures. Parametrize runs and reports every input case independently with its own failure diff."
            },
            {
              "q": "How should you test code that calls an LLM API without burning tokens or flaking in CI?",
              "a": "Pass a stub/Protocol implementation or intercept HTTP at the transport boundary (e.g. httpx.MockTransport) returning recorded success, invalid-JSON, and timeout responses so your retry, parsing, and fallback logic runs end-to-end."
            }
          ]
        },
        {
          "hw": [
            "Write a parametrized pytest suite for a JSON parser covering valid input, UTF-8 BOM, NaN rejection, and empty strings using tmp_path."
          ]
        }
      ],
      "check": [
        "Which built-in pytest fixture safely sets an environment variable for a single test and restores it afterward?",
        "monkeypatch",
        "tmp_path",
        "monkeypatch.setenv scopes environment overrides to the test and automatically reverts them on teardown.",
        0
      ],
      "quiz": [
        "Pytest Fixtures, Parametrize & Mocking",
        [
          "pytest structures automated tests using reusable fixtures, parameterized test tables and isolated monkeypatched dependencies.",
          "pytest compiles Python scripts into standalone C binaries.",
          "monkeypatch permanently edits system environment variables across all processes."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 14,
        "guide": {
          "10": "Use parametrize so each input-output pair executes as an independent test case.",
          "14": "Inject pytest's tmp_path fixture to create an isolated temporary file per run.",
          "24": "Assert both the exception type and error message pattern with pytest.raises."
        }
      }
    },
    {
      "title": "Lab · Validate, Log and Test a Messy Event Stream",
      "definition": "Combine JSONL streaming, strict Pydantic validation and isolated pytest cases to process untrusted events cleanly.",
      "mins": 22,
      "tags": [
        "JSONL",
        "Pydantic",
        "pytest",
        "lab"
      ],
      "blocks": [
        {
          "p": "Real telemetry and RAG ingestion pipelines read line-delimited JSON where some lines are blank, malformed, missing required keys, or carry unexpected types. Never let row 47 crash rows 48–10,000, and never let invalid numbers pass silently."
        },
        {
          "flow": [
            [
              "Read line",
              "Strip BOM & blanks"
            ],
            [
              "Validate",
              "Strict schema check"
            ],
            [
              "Isolate",
              "Quarantine bad rows"
            ],
            [
              "Report",
              "Accepted vs rejected"
            ]
          ]
        },
        {
          "setup": "jsonschemas"
        },
        {
          "code": "# Import json to parse raw JSONL event records\nimport json\n\n# Sample JSONL stream containing valid lines, blanks, wrong types, extra keys, and broken syntax\nLINES = [\n    '{\"id\": \"e1\", \"ms\": 42, \"ok\": true}',\n    '',\n    '{\"id\": \"e2\", \"ms\": \"42\", \"ok\": true}',\n    '{\"id\": \"e3\", \"ms\": 15, \"ok\": false, \"extra\": 1}',\n    '{broken',\n    '{\"id\": \"e4\", \"ms\": 19, \"ok\": true}'\n]\n\n# Parse one JSON line and enforce exact keys and strict runtime types\ndef validate_row(raw):\n    obj = json.loads(raw)\n    if not isinstance(obj, dict) or set(obj) != {\"id\", \"ms\", \"ok\"}:\n        raise ValueError(\"schema mismatch\")\n    # Reject stringified integers or non-boolean flags via exact type checks\n    if type(obj[\"ms\"]) is not int or type(obj[\"ok\"]) is not bool:\n        raise TypeError(\"strict type mismatch\")\n    return obj\n\n# Collect valid events and record line numbers + error types for failures\naccepted, errors = [], []\nfor idx, line in enumerate(LINES, 1):\n    # Skip blank lines without counting them as errors\n    if not line.strip(): continue\n    try: accepted.append(validate_row(line))\n    except Exception as e: errors.append((idx, type(e).__name__))\n# Summarize total accepted rows and per-line failure reasons\nprint(\"accepted:\", len(accepted), \"errors:\", errors)",
          "lang": "python",
          "label": "Reference lab · strict JSONL event stream validator",
          "out": "accepted: 2 errors: [(3, 'TypeError'), (4, 'ValueError'), (5, 'JSONDecodeError')]",
          "verify": "run"
        },
        {
          "task": "Why did line 3 fail even though '42' can be converted to int('42')?",
          "solution": "Strict type validation checks type(obj['ms']) is int rather than coercing strings or booleans, exposing upstream producer drift immediately."
        },
        {
          "iq": [
            {
              "q": "Why separate blank-line skipping from JSONDecodeError quarantine?",
              "a": "Trailing newlines at EOF are normal in JSONL files, whereas genuine syntax errors indicate truncated writes or upstream corruption and must be counted and inspected."
            }
          ]
        }
      ],
      "check": [
        "In strict Python type checking, why write type(x) is int instead of isinstance(x, int)?",
        "Because bool is a subclass of int in Python",
        "Because isinstance raises TypeError on strings",
        "isinstance(True, int) is True in Python; checking type(x) is int rejects booleans cleanly.",
        0
      ],
      "quiz": [
        "Lab · Validate, Log and Test a Messy Event Stream",
        [
          "Combine JSONL streaming, strict Pydantic validation and isolated pytest cases to process untrusted events cleanly.",
          "Abort the whole batch immediately whenever a trailing newline appears.",
          "Coerce booleans into integers silently so no validation errors occur."
        ],
        0
      ],
      "transfer": [
        "A 100-line JSONL file has 4 blank lines, 3 malformed JSON lines, and 5 schema failures. How many valid events remain?",
        "Subtract blank lines, malformed lines, and schema failures from 100.",
        88,
        "100 - 4 - 3 - 5 = 88 accepted records; the 8 non-blank failures belong in a dead-letter quarantine report."
      ],
      "workshop": {
        "block": 3,
        "line": 19,
        "guide": {
          "16": "Require exact key equality so missing or unexpected keys raise ValueError.",
          "19": "Use exact type checks so strings or booleans cannot sneak into integer/boolean fields.",
          "27": "Skip empty lines cleanly before attempting json.loads."
        }
      }
    }
  ]
});
