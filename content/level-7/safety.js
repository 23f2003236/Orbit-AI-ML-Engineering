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
      "mins": 23,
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
          "code": "# Filter records by trusted app origin before treating text as rules\nroles = [(\"app\",\"rule\"),(\"document\",\"text\"),(\"tool\",\"result\")]\nprint([kind for origin,kind in roles if origin==\"app\"])",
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
          "h": "Threat model a progress import"
        },
        {
          "p": "A progress backup crosses from a file into browser storage. The learner controls the file and its extension. Parse JSON, check the size and schema, and copy only recognized lesson IDs and allowed values. Keep the current state until a replacement is validated and confirmed."
        },
        {
          "p": "Export a disposable test profile. Make a copy with a missing saved map, a second with an unknown lesson key and a third with an unsupported version. Test each import and reload. Compare the stored lesson count with the original."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Which malformed inputs should reject the whole backup?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "A missing required map or an unsupported version prevents a reliable import. Unknown lesson keys can be skipped while retaining known progress. A canceled import must leave the previous profile untouched."
        },
        {
          "endfold": true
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A request has three credits and the first model costs one. The second costs five. What is the terminal state?",
          "solution": "Charge one, keep the two remaining credits and queue or request review. A failed first attempt does not restore consumed compute."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate [('app', 'rule'), ('document', 'text'), ('tool', 'result')] before assigning roles. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Strip PII fields like email before writing operational telemetry\nrecord = {\"version\":\"v3\",\"ms\":240,\"email\":\"test@example.invalid\"}\nprint({k:record[k] for k in (\"version\",\"ms\")})",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Two people in the same shop ask identical questions with different record access. What belongs in the cache key?",
          "solution": "Bind owner, principal or grant fingerprint, policy and index revision, normalized request and model version. Revalidate before returning cached text."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate {'version': 'v3', 'ms': 240, 'email': 'test@example.invalid'} before assigning record. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Intersect user permissions with tool capabilities for least privilege\nuser = {\"read\",\"invite\"}\ntool = {\"read\",\"export\"}\nprint(sorted(user & tool))",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "First token takes 200 ms and the next 100 arrive at 25 per second. Estimate completion.",
          "solution": "About 4.2 seconds excluding transport variation. Instrument queue, prefill and decode separately to identify the correct optimization."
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
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {'read', 'invite'} before assigning user. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate {'read', 'export'} before assigning tool. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Serve only documents that are both approved and currently permitted\ndocs = [(\"old\",True,False),(\"draft\",False,True),(\"live\",True,True)]\nprint([k for k,approved,allowed in docs if approved and allowed])",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "A batch crashes after record 51 of 100. How do you avoid skipping the last successful write?",
          "solution": "Commit a watermark with each durable output or replay by stable record key. Restart at the oldest uncertain offset and verify counts and duplicates."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate [('old', True, False), ('draft', False, True), ('live', True, T… before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Tally permitted vs held actions from a controlled safety review\nevents = [\"permit\",\"permit\",\"hold\"]\nprint({\"accepted\":events.count(\"permit\"),\"restricted\":events.count(\"hold\")})",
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
          "h": "Design review · defend your decision"
        },
        {
          "task": "Plan A costs 12 units for 80 correct tasks. B costs 10 for 50. Which has lower unit cost?",
          "solution": "A costs 0.15 per correct task. B costs 0.20. Check quality and latency constraints before comparing totals."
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
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate ['permit', 'permit', 'hold'] before assigning events. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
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
          "code": "# Track per-user document ACLs and re-check access after revocation\ngrants = {\"a\":{\"p\",\"q\"}, \"b\":{\"p\"}}\ndef eligible(user, ids):\n    allowed = grants.get(user,set())\n    # Return only document IDs currently present in user's grant set\n    return [key for key in ids if key in allowed]\n# Snapshot initial access, revoke \"q\", and re-check eligibility\ninitial = eligible(\"a\",[\"p\",\"q\",\"r\"])\ngrants[\"a\"].remove(\"q\")\nnow = eligible(\"a\",initial)\n# Confirm revoked source \"q\" is removed and dependent answers discarded\nassert now == [\"p\"] and eligible(\"unknown\",initial) == []\nassert eligible(\"b\",initial)==[\"p\"]\n# Verify revoked document changes output and invalidates answer\nprint(\"before\",initial,\"now\",now)\nprint(\"discard dependent answer\",now != initial)",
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
      ],
      "transfer": [
        "Five retrieved rows include two revoked rows and one other-tenant row. These groups do not overlap. How many may reach the prompt?",
        "Filter both conditions before ranking.",
        2.0,
        "5 − 2 − 1 = 2 candidates at most. Check again before returning text, since revocation can race generation."
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "1": "Evaluate {'a': {'p', 'q'}, 'b': {'p'}} before assigning grants. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to eligible and call it before binding initial. Check the returned type. A function that mutates in place may return None.",
          "8": "Call grants['a'].remove and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Evaluate the arguments to eligible and call it before binding now. Check the returned type. A function that mutates in place may return None.",
          "11": "The invariant is now == ['p'] and eligible('unknown', initial) == []. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "12": "The invariant is eligible('b', initial) == ['p']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Evaluate the arguments to grants.get and call it before binding allowed. Check the returned type. A function that mutates in place may return None.",
          "5": "Return [key for key in ids if key in allowed] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
