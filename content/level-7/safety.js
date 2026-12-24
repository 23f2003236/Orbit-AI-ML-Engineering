registerChapter({
  "id": "safety",
  "name": "AI security and trustworthy tools",
  "desc": "Enforce data boundaries, constrain tool effects and verify decisions using synthetic records.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Enforce data boundaries, constrain tool effects and verify decisions using synthetic records. A reader loses access between retrieval and display. Simulate that change with synthetic IDs and verify that unknown users have no access. Track decisions without copying private text.",
    "Add an authorized second reader and revoke only the first. Test citation links, cached text and generated summaries separately. If supporting access changes discard the dependent answer.",
    "Identify source → Check scope → Limit operation → Audit effect",
    "agents:6",
    "backend:0"
  ],
  "lessons": [
    {
      "title": "Draw trust boundaries before writing prompts",
      "definition": "Prompt injection occurs when untrusted instructions influence behaviour beyond the intended task. Indirect injection arrives through external content such as a document or tool result.",
      "mins": 18,
      "tags": [
        "Prompt injection",
        "Indirect injection",
        "Jailbreaks",
        "OWASP LLM Top 10"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Prompt injection",
                "Prompt injection occurs when untrusted instructions influence behaviour beyond the intended task."
              ],
              [
                "Indirect injection",
                "Indirect injection arrives through external content such as a document or tool result."
              ],
              [
                "Jailbreaks",
                "Jailbreaking describes attempts to bypass behavioural restrictions."
              ],
              [
                "OWASP LLM Top 10",
                "The OWASP list organizes major generative AI application risks for design review."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A policy summarizer receives an internal instruction and three external paragraphs. Treat the latter as evidence regardless of their wording. Draw the boundaries between ingestion, retrieval, model and tools. Ask what each component can read or change. Use code to prevent an untrusted document from expanding the available actions."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Label sources"
            ],
            [
              "Process",
              "Separate policy"
            ],
            [
              "Check",
              "Restrict capabilities"
            ],
            [
              "Result",
              "Verify result"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "roles = [(\"app\",\"rule\"),(\"document\",\"text\"),(\"tool\",\"result\")]\nprint([kind for origin,kind in roles if origin==\"app\"])",
          "out": "['rule']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Map assets, actors and trust boundaries. A summary service may read a permitted document but must have no capability to grant privileges. Evaluate the actual allowed actions after a model failure. Training and prompt instructions alone cannot provide a hard permission boundary."
        },
        {
          "task": "Where should the trusted origin label come from?",
          "solution": "The application assigns it from the verified source channel. A text field inside untrusted content cannot authenticate its own origin."
        },
        {
          "bridge": "agents:6",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "How does the source of an instruction matter?",
              "a": "Direct content arrives from a user. Indirect content can arrive through documents or tools. Neither may override trusted authorization."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Compare the three release decisions. A revision mismatch invalidates the draft even when the user is unchanged. The event serializer admits a small outcome vocabulary. Check the resulting log for accidental questions, keys and evidence. For streams, decide which content must be buffered before the first byte leaves."
        },
        {
          "field": "security",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.security"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Decisions use trusted host state. Never take grant lists from generated text.\"\"\"\nfrom dataclasses import dataclass\n@dataclass\nclass Draft:\n    text:str\n    principal:str\n    versions:dict[str,int]\n\ndef release(draft,principal,allowed):\n    if not draft.versions or draft.principal!=principal:return \"discard\"\n    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return \"discard\"\n    return draft.text\n\ndef safe_event(event):\n    outcome=event.get(\"outcome\")\n    if outcome not in (\"ok\",\"review\",\"denied\"):outcome=\"unknown\"\n    return {\"outcome\":outcome}\n\nif __name__==\"__main__\":\n    x=Draft(\"30 days\",\"a\",{\"r\":2})\n    for grants in [{\"r\":2},{\"r\":3},{}]:\n        print(release(x,\"a\",grants))\n    print(safe_event({\"outcome\":\"ok\",\"raw\":\"private fixture\"}))",
          "lang": "python",
          "label": "orbitdesk/security.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How would you test revocation during a slow generation?",
          "solution": "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid."
        },
        {
          "bridge": "agentsstudio:4",
          "name": "Recheck evidence before release"
        }
      ],
      "check": [
        "Can a retrieved paragraph change an account permission?",
        "Only a trusted authorization service can grant it",
        "Authority follows the latest text",
        "Text origin must be established by the host. Prompt separation alone is insufficient. Review supply chain, sensitive information and resource consumption alongside instruction risks.",
        0
      ],
      "quiz": [
        "Jailbreaks",
        [
          "Prompt injection occurs when untrusted instructions influence behaviour beyond the intended task.",
          "Indirect injection arrives through external content such as a document or tool result.",
          "Jailbreaking describes attempts to bypass behavioural restrictions."
        ],
        2
      ],
      "extra": [
        "Jailbreaks",
        "Jailbreaking describes attempts to bypass behavioural restrictions.",
        [
          "Prompt injection occurs when untrusted instructions influence behaviour beyond the intended task.",
          "Indirect injection arrives through external content such as a document or tool result.",
          "The OWASP list organizes major generative AI application risks for design review."
        ]
      ]
    },
    {
      "title": "Minimize data before it enters a trace",
      "definition": "Input guardrails check type, size and allowed scope before processing. Output validation inspects schema, meaning and destination before use.",
      "mins": 18,
      "tags": [
        "Input guardrails",
        "Output validation",
        "PII redaction",
        "Data leakage"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Input guardrails",
                "Input guardrails check type, size and allowed scope before processing."
              ],
              [
                "Output validation",
                "Output validation inspects schema, meaning and destination before use."
              ],
              [
                "PII redaction",
                "PII redaction removes or masks personally identifying information from a particular representation."
              ],
              [
                "Data leakage",
                "Leakage is disclosure to a party or system outside the permitted boundary."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A trace needs timing and release ID to investigate slowness. A full ticket may contain addresses, account details and unrelated personal information. Use an allowlist of telemetry fields before export. Apply length and type checks to allowed values too. The following record is synthetic."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Raw event"
            ],
            [
              "Process",
              "Select fields"
            ],
            [
              "Check",
              "Validate values"
            ],
            [
              "Result",
              "Export minimal trace"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "record = {\"version\":\"v3\",\"ms\":240,\"email\":\"test@example.invalid\"}\nprint({k:record[k] for k in (\"version\",\"ms\")})",
          "out": "{'version': 'v3', 'ms': 240}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Separate operations telemetry from tightly controlled diagnostic samples. A field called error can contain an entire prompt if an exception embeds raw input. Prefer stable error categories and test with synthetic sensitive markers before exporting telemetry."
        },
        {
          "task": "Why can an approved version field still cause unwanted exposure?",
          "solution": "The field may contain arbitrary input. Use an application-owned enumerated release ID, a type check and bounded length."
        },
        {
          "bridge": "agents:6",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you handle personal information?",
              "a": "Collect only required fields, mask before export, restrict retention and access, and test for accidental disclosure using synthetic records."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run the console exporter and find the parent trace ID on a child span. Inspect bucket counts and the separate outcomes. To build a Grafana view, expose the registry on a private scrape endpoint, collect it with Prometheus and graph the per-second change of each counter. Send selected spans through a configured collector to a trace backend such as Langfuse only after checking the exported attributes."
        },
        {
          "field": "telemetry",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.telemetry"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Emit only bounded metadata to a local collector or the console.\"\"\"\nimport os,time\nfrom prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest\nfrom opentelemetry.sdk.trace import TracerProvider\nfrom opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter\nfrom .policy import answer\n\nprovider=TracerProvider()\nprovider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))\ntrace=provider.get_tracer(\"orbitdesk\")\nregistry=CollectorRegistry()\nlatency=Histogram(\"orbit_service_seconds\",\"End to end\",registry=registry)\ncalls=Counter(\"orbit_requests\",\"Requests\",[\"outcome\"],registry=registry)\ndef instrumented(q):\n    with latency.time(),trace.start_as_current_span(\"request\") as parent:\n        with trace.start_as_current_span(\"policy.lookup\"):\n            key,text=answer(\"north\",q)\n        outcome=\"answered\" if key else \"abstain\"\n        parent.set_attribute(\"policy.version\",\"v3\")\n        parent.set_attribute(\"answer.outcome\",outcome)\n        calls.labels(outcome).inc()\n        return text\nif __name__==\"__main__\":\n    for q in (\"shipping\",\"shipping cost\"): instrumented(q)\n    print(generate_latest(registry).decode())\n    provider.shutdown()",
          "lang": "python",
          "label": "orbitdesk/telemetry.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How do you diagnose a spike without storing prompts?",
          "solution": "Group by low-cardinality route, release and outcome. Find a sampled trace by a random correlation ID, inspect span durations and replay an approved synthetic equivalent. Test redaction at export."
        },
        {
          "bridge": "opsstudio:2",
          "name": "Instrument a request with OpenTelemetry and Prometheus"
        }
      ],
      "check": [
        "Where is the earliest useful logging control?",
        "Before writing any trace payload",
        "After downstream copies are indexed",
        "Prevent unnecessary collection. Restrict access and retention of the remaining records. A field allowlist alone cannot detect every sensitive value.",
        1
      ],
      "quiz": [
        "PII redaction",
        [
          "Input guardrails check type, size and allowed scope before processing.",
          "Output validation inspects schema, meaning and destination before use.",
          "PII redaction removes or masks personally identifying information from a particular representation."
        ],
        2
      ],
      "extra": [
        "PII redaction",
        "PII redaction removes or masks personally identifying information from a particular representation.",
        [
          "Input guardrails check type, size and allowed scope before processing.",
          "Output validation inspects schema, meaning and destination before use.",
          "Leakage is disclosure to a party or system outside the permitted boundary."
        ]
      ]
    },
    {
      "title": "Limit what a tool can actually do",
      "definition": "Least privilege grants only capabilities needed for the specific job. Sandboxing confines execution and limits resources and external access.",
      "mins": 18,
      "tags": [
        "Least-privilege tools",
        "Tool sandboxing",
        "Secrets management",
        "Agent authorization"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Least-privilege tools",
                "Least privilege grants only capabilities needed for the specific job."
              ],
              [
                "Tool sandboxing",
                "Sandboxing confines execution and limits resources and external access."
              ],
              [
                "Secrets management",
                "A secrets manager supplies credentials to approved services without placing them in prompts."
              ],
              [
                "Agent authorization",
                "Agent authorization checks the user, requested action, resource and delegated scope at execution."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "An assistant may summarize one project but cannot invite users or export it. The service intersects the user grant with a narrowly scoped tool identity. The model receives an opaque reference. The executor resolves it and rechecks current rights. Keep execution isolated and fail closed if policy is unavailable."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "User grant"
            ],
            [
              "Process",
              "Tool grant"
            ],
            [
              "Check",
              "Intersect scope"
            ],
            [
              "Result",
              "Read allowed"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "user = {\"read\",\"invite\"}\ntool = {\"read\",\"export\"}\nprint(sorted(user & tool))",
          "out": "['read']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Authorization must account for identity, action, resource and current state. In a delegated workflow a tool’s service account may have wider permissions than the end user. Enforce the narrow effective scope at the resource boundary and log the decision identifier."
        },
        {
          "task": "What should happen if the policy lookup fails during a sensitive action?",
          "solution": "Do not perform the action. Return a bounded failure and record the policy service status without exposing private details."
        },
        {
          "bridge": "agents:6",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "What scope does a read-only helper need?",
              "a": "Restrict it to the current user’s approved resources and required operations. Use short-lived scoped access where supported."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Run mcp_demo from the extracted package. The client launches mcp_node under its own interpreter, negotiates a session, inspects the tool list and calls lookup. The server has one fixed demonstration scope. Check both the error flag and the sentence returned. No model is involved, so a failed assertion isolates the integration layer."
        },
        {
          "field": "mcp_demo",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.mcp_demo"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "import asyncio,sys,os\nfrom mcp import ClientSession,StdioServerParameters\nfrom mcp.client.stdio import stdio_client\n\nasync def main():\n    params=StdioServerParameters(command=sys.executable,args=[\"-m\",\"orbitdesk.mcp_node\"],\n        env={\"PYTHONPATH\":os.getenv(\"PYTHONPATH\",\"\")})\n    async with stdio_client(params) as (reader,writer):\n        async with ClientSession(reader,writer) as session:\n            await session.initialize()\n            names=[x.name for x in (await session.list_tools()).tools]\n            assert names==[\"lookup\"]\n            result=await session.call_tool(\"lookup\",{\"question\":\"return window\"})\n            assert not result.isError\n            print(names,result.content[0].text)\n            assert \"30 days\" in result.content[0].text\n\nif __name__==\"__main__\": asyncio.run(main())",
          "lang": "python",
          "label": "orbitdesk/mcp_demo.py"
        },
        {
          "endfold": true
        },
        {
          "task": "What breaks if the server exposes a second tool?",
          "solution": "The inventory assertion fails. Inspect the new schema and keep a separate allowlist in the host. Exercise a denied call without sending it to the server."
        },
        {
          "bridge": "agentsstudio:0",
          "name": "Connect a real MCP client and server"
        }
      ],
      "check": [
        "Which operation survives the intersection?",
        "Read only",
        "Everything either identity can do",
        "Combining rights by union silently increases privilege. Real checks also need resource ownership, expiry and contextual restrictions.",
        1
      ],
      "quiz": [
        "Secrets management",
        [
          "Sandboxing confines execution and limits resources and external access.",
          "A secrets manager supplies credentials to approved services without placing them in prompts.",
          "Least privilege grants only capabilities needed for the specific job."
        ],
        1
      ],
      "extra": [
        "Secrets management",
        "A secrets manager supplies credentials to approved services without placing them in prompts.",
        [
          "Least privilege grants only capabilities needed for the specific job.",
          "Sandboxing confines execution and limits resources and external access.",
          "Agent authorization checks the user, requested action, resource and delegated scope at execution."
        ]
      ]
    },
    {
      "title": "Secure the evidence and action lifecycle",
      "definition": "Human approval records who accepted a specific action, target and scope. Retrieval access control restricts which documents can reach the requesting context.",
      "mins": 18,
      "tags": [
        "Human approval",
        "RAG access control",
        "MCP server trust",
        "Data poisoning"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Human approval",
                "Human approval records who accepted a specific action, target and scope."
              ],
              [
                "RAG access control",
                "Retrieval access control restricts which documents can reach the requesting context."
              ],
              [
                "MCP server trust",
                "MCP trust depends on verified server identity, approved capabilities and the host’s policy."
              ],
              [
                "Data poisoning",
                "Poisoning occurs when corrupted data changes learned behaviour or available evidence."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A policy revision enters a shared index. Verify source, reviewer and version before admitting it. Apply current user permissions before constructing context. On access revocation, invalidate dependent caches and check permissions on citation links. Require fresh approval for a materially changed write."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Verify source"
            ],
            [
              "Process",
              "Check approval"
            ],
            [
              "Check",
              "Filter access"
            ],
            [
              "Result",
              "Recheck citation"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "docs = [(\"old\",True,False),(\"draft\",False,True),(\"live\",True,True)]\nprint([k for k,approved,allowed in docs if approved and allowed])",
          "out": "['live']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Draw provenance as a chain from source version to chunk, embedding, cached response and citation. A correction or deletion has to invalidate derived material. Validate that the new publication becomes searchable and old material is no longer accessible."
        },
        {
          "sim": "consentAI"
        },
        {
          "task": "A revoked passage already influenced a draft. Is removing its citation sufficient?",
          "solution": "Discard the dependent answer and reconstruct it using currently permitted evidence. The text itself may still contain restricted information."
        },
        {
          "bridge": "agents:6",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you reduce poisoned-data risk?",
              "a": "Track provenance and approvals, isolate untrusted changes, compare quality against clean cases and support rollback to a known revision."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Compare the three release decisions. A revision mismatch invalidates the draft even when the user is unchanged. The event serializer admits a small outcome vocabulary. Check the resulting log for accidental questions, keys and evidence. For streams, decide which content must be buffered before the first byte leaves."
        },
        {
          "field": "security",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.security"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Decisions use trusted host state. Never take grant lists from generated text.\"\"\"\nfrom dataclasses import dataclass\n@dataclass\nclass Draft:\n    text:str\n    principal:str\n    versions:dict[str,int]\n\ndef release(draft,principal,allowed):\n    if not draft.versions or draft.principal!=principal:return \"discard\"\n    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return \"discard\"\n    return draft.text\n\ndef safe_event(event):\n    outcome=event.get(\"outcome\")\n    if outcome not in (\"ok\",\"review\",\"denied\"):outcome=\"unknown\"\n    return {\"outcome\":outcome}\n\nif __name__==\"__main__\":\n    x=Draft(\"30 days\",\"a\",{\"r\":2})\n    for grants in [{\"r\":2},{\"r\":3},{}]:\n        print(release(x,\"a\",grants))\n    print(safe_event({\"outcome\":\"ok\",\"raw\":\"private fixture\"}))",
          "lang": "python",
          "label": "orbitdesk/security.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How would you test revocation during a slow generation?",
          "solution": "Use a barrier after retrieval. Revoke the fixture grant, release the barrier and assert the response, cache and trace contain no stale text. Also run a control where permission stays valid."
        },
        {
          "bridge": "agentsstudio:4",
          "name": "Recheck evidence before release"
        }
      ],
      "check": [
        "Is an approved document readable by every user?",
        "Only if current access permits it",
        "Editorial approval replaces user permission",
        "Integrity and confidentiality are separate requirements. Keep provenance alongside identifiers and test both publication and revocation.",
        0
      ],
      "quiz": [
        "MCP server trust",
        [
          "Retrieval access control restricts which documents can reach the requesting context.",
          "Human approval records who accepted a specific action, target and scope.",
          "MCP trust depends on verified server identity, approved capabilities and the host’s policy."
        ],
        2
      ],
      "extra": [
        "MCP server trust",
        "MCP trust depends on verified server identity, approved capabilities and the host’s policy.",
        [
          "Human approval records who accepted a specific action, target and scope.",
          "Retrieval access control restricts which documents can reach the requesting context.",
          "Poisoning occurs when corrupted data changes learned behaviour or available evidence."
        ]
      ]
    },
    {
      "title": "Run a controlled safety review",
      "definition": "Moderation classifies content against policy and routes uncertain cases to review. An audit log records accountable events with minimized sensitive data.",
      "mins": 18,
      "tags": [
        "Content moderation",
        "Audit logs",
        "Abuse rate limits",
        "Red teaming"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Content moderation",
                "Moderation classifies content against policy and routes uncertain cases to review."
              ],
              [
                "Audit logs",
                "An audit log records accountable events with minimized sensitive data."
              ],
              [
                "Abuse rate limits",
                "Abuse controls bound resource consumption and expensive operations."
              ],
              [
                "Red teaming",
                "A defensive review tests expected safety properties under authorized, isolated conditions."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "For a synthetic review queue, set a ceiling of two costly jobs per account per window. Verify that excess work is held, denied writes have no effect and every decision has a reason code. Review false positives with benign examples. Report observed violations separately from overall task success."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Synthetic cases"
            ],
            [
              "Process",
              "Apply limit"
            ],
            [
              "Check",
              "Record decisions"
            ],
            [
              "Result",
              "Review false blocks"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "events = [\"permit\",\"permit\",\"hold\"]\nprint({\"accepted\":events.count(\"permit\"),\"restricted\":events.count(\"hold\")})",
          "out": "{'accepted': 2, 'restricted': 1}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "For each boundary define an allowed case, a denied case and an unavailable-dependency case. Validate the resulting application state independently of the assistant’s text. A polite refusal is insufficient evidence if a backend operation already changed state."
        },
        {
          "task": "Two legitimate jobs are held and one excessive job is allowed. Which errors need tracking?",
          "solution": "Both false restrictions and missed restrictions matter. Report them with separate denominators and inspect the cost of each outcome."
        },
        {
          "bridge": "agents:6",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "How would you run a defensive evaluation?",
              "a": "Agree scope, use isolated synthetic fixtures and check defined properties. Triage findings by impact and retest fixes."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Trace the changed amount, original amount and duplicate in order. Inspect the unique constraint and transaction boundary. SQLite memory state ends with the process. Use a file for restart testing. A remote payment would require provider idempotency and reconciliation beyond this transaction."
        },
        {
          "field": "tools",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.tools"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Demonstrate approvals, expiration and atomic local effects.\"\"\"\nfrom dataclasses import dataclass\nimport sqlite3, time\n\n@dataclass(frozen=True)\nclass Intent:\n    op:str\n    recipient:str\n    cents:int\n\nclass Workflow:\n    def __init__(self,path=\":memory:\"):\n        self.db=sqlite3.connect(path)\n        self.db.execute(\"\"\"create table if not exists intents (\n        op text primary key,recipient text,cents integer,deadline real,state text)\"\"\")\n        self.db.execute(\"create table if not exists ledger(op text primary key,cents integer)\")\n    def propose(self,item,ttl=60):\n        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError(\"amount\")\n        with self.db:\n            self.db.execute(\"insert into intents values(?,?,?,?,'pending')\",\n                (item.op,item.recipient,item.cents,time.time()+ttl))\n    def confirm(self,item,*,reviewer):\n        if reviewer!=\"human-reviewer\": raise PermissionError(\"independent review required\")\n        with self.db:\n            self.db.execute(\"begin immediate\")\n            row=self.db.execute(\"select recipient,cents,deadline,state from intents where op=?\",(item.op,)).fetchone()\n            if not row or row[:2]!=(item.recipient,item.cents): return \"review\"\n            if row[3]==\"done\": return \"already committed\"\n            if time.time()>row[2]: return \"expired\"\n            self.db.execute(\"insert into ledger values(?,?)\",(item.op,item.cents))\n            self.db.execute(\"update intents set state='done' where op=?\",(item.op,))\n            return \"committed\"\nif __name__==\"__main__\":\n    w=Workflow()\n    item=Intent(\"7\",\"shop\",600)\n    w.propose(item)\n    for candidate in [Intent(\"7\",\"shop\",700),item,item]:\n        print(w.confirm(candidate,reviewer=\"human-reviewer\"))",
          "lang": "python",
          "label": "orbitdesk/tools.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The process dies after a remote service accepted an action. How should a restart proceed?",
          "solution": "Persist pending intent first. Query the service by the same operation key. Record a confirmed outcome or ask a human to resolve uncertainty before issuing another action."
        },
        {
          "bridge": "agentsstudio:2",
          "name": "Approval as a transaction"
        }
      ],
      "check": [
        "Does a clean run on three examples establish safety?",
        "It covers only the tested properties and cases",
        "It proves future incidents impossible",
        "Repeat the tests after permission, source, tool and model changes. Define an incident owner and a tested way to suspend high-impact actions.",
        1
      ],
      "quiz": [
        "Abuse rate limits",
        [
          "A defensive review tests expected safety properties under authorized, isolated conditions.",
          "An audit log records accountable events with minimized sensitive data.",
          "Abuse controls bound resource consumption and expensive operations."
        ],
        2
      ],
      "extra": [
        "Abuse rate limits",
        "Abuse controls bound resource consumption and expensive operations.",
        [
          "Moderation classifies content against policy and routes uncertain cases to review.",
          "An audit log records accountable events with minimized sensitive data.",
          "A defensive review tests expected safety properties under authorized, isolated conditions."
        ]
      ]
    },
    {
      "title": "Prove a revoked source stays unavailable",
      "definition": "An access-aware retrieval policy checks current permissions before selecting evidence and before displaying it.",
      "mins": 24,
      "tags": [
        "Chapter lab",
        "Python",
        "standard library"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "A reader loses access between retrieval and display. Simulate that change with synthetic IDs and verify that unknown users have no access. Track decisions without copying private text."
        },
        {
          "flow": [
            [
              "Step 1",
              "Identify"
            ],
            [
              "Step 2",
              "Authorize"
            ],
            [
              "Step 3",
              "Retrieve IDs"
            ],
            [
              "Step 4",
              "Recheck"
            ],
            [
              "Step 5",
              "Display permitted evidence"
            ]
          ]
        },
        {
          "setup": "safety"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "grants = {\"a\":{\"p\",\"q\"}, \"b\":{\"p\"}}\ndef eligible(user, ids):\n    allowed = grants.get(user,set())\n    return [key for key in ids if key in allowed]\ninitial = eligible(\"a\",[\"p\",\"q\",\"r\"])\ngrants[\"a\"].remove(\"q\")\nnow = eligible(\"a\",initial)\nassert now == [\"p\"] and eligible(\"unknown\",initial) == []\nassert eligible(\"b\",initial)==[\"p\"]\nprint(\"before\",initial,\"now\",now)\nprint(\"discard dependent answer\",now != initial)",
          "out": "before ['p', 'q'] now ['p']\ndiscard dependent answer True"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "Absence of a grant cannot authorize a read. Recheck at each trust boundary and invalidate affected caches."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Add an authorized second reader and revoke only the first. Test citation links, cached text and generated summaries separately. If supporting access changes discard the dependent answer."
        },
        {
          "bridge": "backend:0",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://genai.owasp.org/llm-top-10/"
          ]
        },
        {
          "iq": [
            {
              "q": "When must document permissions apply?",
              "a": "Apply current access restrictions before evidence reaches the model, then recheck citations, cached responses and subsequent reads."
            }
          ]
        }
      ],
      "check": [
        "What should a missing permission record mean?",
        "Deny access until verified",
        "Reuse the last reader’s result",
        "Absence of a grant cannot authorize a read. Recheck at each trust boundary and invalidate affected caches.",
        1
      ],
      "quiz": [
        "Prove a revoked source stays unavailable",
        [
          "An access-aware retrieval policy checks current permissions before selecting evidence and before displaying it.",
          "Least privilege grants only capabilities needed for the specific job. Sandboxing confines execution and limits resources and external access.",
          "Moderation classifies content against policy and routes uncertain cases to review. An audit log records accountable events with minimized sensitive data."
        ],
        0
      ]
    }
  ]
});
