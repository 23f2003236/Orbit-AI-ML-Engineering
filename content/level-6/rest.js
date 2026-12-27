registerChapter({
  "id": "rest",
  "icon": "🌐",
  "level": "L6",
  "name": "REST APIs & HTTP",
  "desc": "Design client contracts, choose HTTP semantics and handle retries, quotas and caching.",
  "intro": [
    "HTTP is a request-response protocol. REST is an architectural style frequently implemented with HTTP. A ticket can be represented by JSON and addressed by a URL.",
    "Trace a ticket creation and a later lookup. Distinguish a lost response from a rejected request.",
    "POST /jobs → 202 with job ID → GET /jobs/42"
  ],
  "lessons": [
    {
      "title": "How the Web Works",
      "definition": "A URL identifies a resource. A client uses a connection to exchange HTTP messages with a server.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Trace one round trip"
        },
        {
          "p": "A URL gives a client a scheme, a host, an optional port and a resource path. On a typical fresh HTTPS connection to a named host the client resolves a name, establishes transport, negotiates a secure connection and exchanges HTTP messages. Reuse can skip much of that setup. The local example uses loopback HTTP and an IP address to isolate the application."
        },
        {
          "flow": [
            [
              "Client",
              "Build URL"
            ],
            [
              "Transport",
              "Connect to port"
            ],
            [
              "Router",
              "GET /ready"
            ],
            [
              "Client",
              "Parse response"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "Start QueueWise, then run the timing example in another terminal. A connection refusal means the client never got an HTTP response. A 404 means a server replied but did not match the requested resource. A timeout can happen while connecting or while waiting for data. Record the exception class and the stage before deciding how to retry."
        },
        {
          "lang": "python",
          "label": "Time a local request with httpx",
          "code": "# Reuse one HTTP connection pool to time three /ready GET requests\nimport httpx, time\nwith httpx.Client(base_url=\"http://127.0.0.1:8000\", timeout=3) as client:\n    for _ in range(3):\n        # Measure round-trip client latency alongside server x-handler-ms\n        start = time.perf_counter()\n        r = client.get(\"/ready\")\n        # Log HTTP status, client elapsed ms, and server handler time\n        print(r.status_code, round(1000*(time.perf_counter()-start),2),\n              r.headers.get(\"x-handler-ms\"))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Separate server time from user time"
        },
        {
          "p": "A server timer of 8 ms and a client measurement of 140 ms leave 132 ms outside that measurement. It may include queueing, connection setup, proxies, network latency and response transfer. Use a request ID to match the two measurements. Compare repeated calls with the same client and with a fresh connection."
        },
        {
          "iq": [
            {
              "q": "Does a successful DNS lookup prove the application is ready?",
              "a": "No. Resolution yields an address. A listener, a healthy route and initialized dependencies are separate checks."
            }
          ]
        },
        {
          "task": "Change /ready to /missing. Which line distinguishes an HTTP failure from a connection failure?",
          "solution": "Printing status_code works for a 404 response. A refused connection raises an exception before a response exists."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview\">developer.mozilla.org ↗</a>"
        }
      ],
      "tags": [
        "DNS",
        "TLS",
        "request latency"
      ],
      "mins": 8,
      "check": [
        "Which address reaches a server running on your own computer?",
        "127.0.0.1",
        "The reader’s public GitHub Pages address",
        "Loopback points to the client’s machine. A static site cannot host the Python process.",
        1
      ],
      "quiz": [
        "How the Web Works",
        [
          "A URL identifies a resource. A client uses a connection to exchange HTTP messages with a server.",
          "An idempotency record maps repeated attempts for the same logical operation to one recorded result.",
          "Versioning manages changes to an interface. Documentation describes the contract callers depend on."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "3": "Bind _ to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Evaluate the arguments to time.perf_counter and call it before binding start. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to client.get and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "HTTP Methods",
      "definition": "An HTTP method expresses the intended operation, such as retrieving a representation or replacing a resource.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Choose a method by its promised effect"
        },
        {
          "p": "An HTTP method communicates what a caller intends. GET reads a representation and HEAD requests the corresponding metadata without a response body. POST asks a resource to process supplied content. PUT creates or replaces the representation at a known URI. PATCH applies a specified partial change. DELETE requests removal of the association with that URI."
        },
        {
          "flow": [
            [
              "Create",
              "POST /jobs"
            ],
            [
              "Locate",
              "Location: /jobs/j7"
            ],
            [
              "Read",
              "GET /jobs/j7"
            ],
            [
              "Cancel",
              "DELETE /jobs/j7"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "Safety means the requested operation is read-only. Idempotence means several identical requests have the same intended effect as one. A second DELETE may return 404 after the first returned 204. The final state can still be identical. Replacing a field with a fixed value can be idempotent, whereas incrementing a counter via PATCH usually is not."
        },
        {
          "lang": "text",
          "label": "Proposed job API · design exercise",
          "code": "POST /v1/jobs HTTP/1.1\nHost: api.example\nContent-Type: application/json\nIdempotency-Key: request-42\n\n{\"dataset\":\"sample-3\"}\n\nHTTP/1.1 201 Created\nLocation: /v1/jobs/j7\n\n{\"id\":\"j7\",\"state\":\"queued\"}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Retry an ambiguous submission"
        },
        {
          "p": "The server may have accepted a POST before the connection broke. For costly operations, define a client-generated operation key, scope it to the authenticated caller, store the request fingerprint and persist the result atomically with the effect. A matching replay returns the original job. Reject a changed payload under that key. Document retention."
        },
        {
          "iq": [
            {
              "q": "Why use POST for inference if it only reads a model?",
              "a": "A structured or private input belongs in a body. POST supports processing such a representation without putting it in a URL. Define explicit retry semantics independently of whether inference changes application state."
            }
          ]
        },
        {
          "task": "Two identical retries each create a paid job. Which contract property is missing?",
          "solution": "The operation lacks effective deduplication. A header alone changes nothing unless the destination enforces it."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.rfc-editor.org/rfc/rfc9110.html\">rfc-editor.org ↗</a>"
        }
      ],
      "tags": [
        "safe methods",
        "idempotence",
        "resource state"
      ],
      "mins": 8,
      "check": [
        "Does an idempotent operation have to return identical response codes?",
        "No",
        "Yes",
        "The guarantee concerns intended state changes.",
        0
      ],
      "quiz": [
        "HTTP Methods",
        [
          "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work.",
          "An HTTP method expresses the intended operation, such as retrieving a representation or replacing a resource.",
          "An idempotency record maps repeated attempts for the same logical operation to one recorded result."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Status Codes",
      "definition": "A status code summarizes the outcome class and more specific result of a request.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Make failures actionable"
        },
        {
          "p": "An HTTP status is a compact instruction for the next action. A 200 conveys success, 201 identifies a created resource, 202 acknowledges work still pending and 204 returns no content. A queued training job needs a status resource. Responding 200 with a made-up final metric would misrepresent the lifecycle."
        },
        {
          "flow": [
            [
              "Invalid fields",
              "422, correct input"
            ],
            [
              "No credential",
              "401, authenticate"
            ],
            [
              "Busy queue",
              "429, slow down"
            ],
            [
              "Unavailable",
              "503, fallback"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "A malformed request may receive 400. FastAPI commonly reports body validation errors as 422. Distinguish a missing resource (404) from an unsupported method (405) and a conflict with resource state (409). A proxy can report 502 for an invalid upstream response or 504 for an upstream timeout. Return a stable machine-readable error code and a request ID without exposing internals."
        },
        {
          "lang": "python",
          "label": "Illustrative retry decision for a replay-safe operation",
          "code": "# Compute jittered exponential backoff for transient 429/5xx statuses\nfrom random import Random\nrng = Random(12)\ndef delay(status, attempt, remaining):\n    # Stop retrying on non-retryable codes, attempt limit, or low budget\n    if status not in {429,502,503,504} or attempt >= 3:\n        return None\n    # Apply full-jitter exponential backoff capped at 4 seconds\n    wait = rng.uniform(0,min(4,0.25*2**attempt))\n    return wait if wait < remaining else None\n\nprint(delay(503,0,2), delay(422,0,2))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Set a time budget"
        },
        {
          "p": "For a replay-safe request, cap retries and use exponential backoff with random jitter so a fleet does not retry simultaneously. Respect Retry-After on 429 or 503 when present. It can specify seconds or a date. If the requested delay exceeds the remaining deadline, stop or hand the task to a scheduled worker. A persistent 500 needs investigation."
        },
        {
          "iq": [
            {
              "q": "Why can automatic retries make an outage worse?",
              "a": "If each of three layers makes three attempts, one request can produce 27 downstream calls. Let one layer own the retry budget."
            }
          ]
        },
        {
          "task": "A server responds 202 and provides a job URL. What does a client do?",
          "solution": "Record the URL, poll at the documented interval and stop on a terminal state or deadline. Acceptance alone does not mean success."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status\">developer.mozilla.org ↗</a>"
        }
      ],
      "tags": [
        "HTTP status",
        "retry policy",
        "backoff"
      ],
      "mins": 8,
      "check": [
        "Which failure normally needs a changed request body?",
        "422 for missing fields",
        "503 during restart",
        "Waiting cannot supply a missing feature.",
        0
      ],
      "quiz": [
        "Status Codes",
        [
          "A status code summarizes the outcome class and more specific result of a request.",
          "An HTTP method expresses the intended operation, such as retrieving a representation or replacing a resource.",
          "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to Random and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Enter this branch only if status not in {429, 502, 503, 504} or attempt >= 3 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Evaluate the arguments to rng.uniform and call it before binding wait. Check the returned type. A function that mutates in place may return None.",
          "9": "Return wait if wait < remaining else None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Headers & JSON",
      "definition": "Headers carry message metadata. JSON encodes structured values in the body.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Read the message before parsing it"
        },
        {
          "p": "Headers describe a representation and how to handle it. Content-Type identifies the body being sent. Accept describes formats the caller can consume. Authorization carries credentials. A client asking for JSON can still receive an HTML error from an intermediary. Check the status and media type before assuming the shape of a response."
        },
        {
          "flow": [
            [
              "Dictionary",
              "Python values"
            ],
            [
              "Encode",
              "JSON bytes"
            ],
            [
              "Headers",
              "application/json"
            ],
            [
              "Parse",
              "Validate fields"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "Using json= in httpx serializes the object and sets the content type. Passing the same dictionary through data= typically sends a form instead. JSON supports objects, arrays, strings, numbers, true, false and null. A missing field and a field explicitly set to null may have different meanings. Standard JSON excludes NaN and Infinity."
        },
        {
          "lang": "python",
          "label": "QueueWise client · requires httpx",
          "code": "# POST JSON ticket payload with explicit Accept header and 3s timeout\nimport httpx\nr = httpx.post(\"http://127.0.0.1:8000/v1/predict\",\n    json={\"wait_minutes\":42,\"repeats\":2},\n    # Send explicit JSON Accept header and 3-second request timeout\n    headers={\"Accept\":\"application/json\"}, timeout=3)\n# Verify 2xx status, JSON Content-Type, boolean field, and trace ID\nr.raise_for_status()\nassert r.headers[\"content-type\"].split(\";\")[0]==\"application/json\"\ndata = r.json()\n# Verify boolean schema field and print server X-Request-ID\nassert type(data[\"review\"]) is bool\nprint(r.headers[\"x-request-id\"], data)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Avoid accidental data loss"
        },
        {
          "p": "Long numeric identifiers can exceed exact integer precision in JavaScript. Encode them as strings when arithmetic is irrelevant. Transfer timestamps with a timezone and document units. When recording a failed prediction, log the request ID, schema version, status and duration. Avoid copying raw headers or user text into diagnostics."
        },
        {
          "iq": [
            {
              "q": "Why check that review is boolean?",
              "a": "The string \"false\" is truthy in Python. Blind conversion with bool could send a case into a queue even when the producer meant false."
            }
          ]
        },
        {
          "task": "Change json= to data= in the client. Why does the request fail?",
          "solution": "The route expects a JSON object. Form encoding changes the media type and body layout. Inspect the returned validation detail before editing model code."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type\">developer.mozilla.org ↗</a>"
        }
      ],
      "tags": [
        "content negotiation",
        "JSON",
        "headers"
      ],
      "mins": 7,
      "check": [
        "Which header identifies the format of a posted body?",
        "Content-Type",
        "Accept",
        "Accept expresses a preference for the response format.",
        0
      ],
      "quiz": [
        "Headers & JSON",
        [
          "Versioning manages changes to an interface. Documentation describes the contract callers depend on.",
          "Headers carry message metadata. JSON encodes structured values in the body.",
          "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to httpx.post and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "7": "Call r.raise_for_status and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "The invariant is r.headers['content-type'].split(';')[0] == 'application/json'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "9": "Evaluate the arguments to r.json and call it before binding data. Check the returned type. A function that mutates in place may return None.",
          "11": "The invariant is type(data['review']) is bool. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "REST Design Rules",
      "definition": "A resource-oriented API exposes stable identifiers and operations with consistent meanings.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Design a job collection that can grow"
        },
        {
          "p": "A long inference run outlives one HTTP request. Represent it as a job with an ID, state, creation time and result link. A stateless request still operates on persistent application data. Each call carries the context needed to understand it, so any replica with access to the shared store can handle it."
        },
        {
          "flow": [
            [
              "Submit",
              "POST /v1/jobs"
            ],
            [
              "Track",
              "GET /v1/jobs/j7"
            ],
            [
              "Finish",
              "State succeeded"
            ],
            [
              "Read",
              "GET result URL"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "Use stable resource names and meaningful HTTP methods. Define states such as queued, running, succeeded, failed and cancelled. Reject impossible transitions. For a paginated list order by creation time plus the unique job ID. Return an opaque cursor encoding a boundary so an insertion before the boundary does not shift every later page as an offset can."
        },
        {
          "lang": "text",
          "label": "A proposed resource contract",
          "code": "GET /v1/jobs?limit=2\n{\"items\":[{\"id\":\"j7\"},{\"id\":\"j8\"}],\"next_cursor\":\"page-B\"}\n\nGET /v1/config\nETag: \"rev-7\"\n\nPUT /v1/config\nIf-Match: \"rev-7\"\nContent-Type: application/json\n\n{\"review_limit\":40}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Prevent lost updates"
        },
        {
          "p": "Two reviewers read the same configuration at revision 7. One updates it to revision 8. The other sends an update with If-Match referencing the old strong ETag. The server should compare the current representation atomically and return 412 if it no longer matches. The caller can reload, reconcile and resubmit."
        },
        {
          "iq": [
            {
              "q": "Why is sorting only by creation time insufficient?",
              "a": "Multiple jobs can have identical timestamps. A stable unique tie breaker gives each job an unambiguous position across pages."
            }
          ]
        },
        {
          "task": "A job fails after POST was accepted. Should the status lookup return HTTP 500 merely because the job failed?",
          "solution": "A healthy status endpoint can return 200 with state failed and a safe error description. The lookup succeeded even though the background operation failed."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design\">learn.microsoft.com ↗</a>"
        }
      ],
      "tags": [
        "resources",
        "pagination",
        "optimistic concurrency"
      ],
      "mins": 7,
      "check": [
        "What does an If-Match mismatch protect against?",
        "Overwriting a more recent edit",
        "An expired access token",
        "The condition checks representation freshness. Authentication needs its own validation.",
        0
      ],
      "quiz": [
        "REST Design Rules",
        [
          "A resource-oriented API exposes stable identifiers and operations with consistent meanings.",
          "A URL identifies a resource. A client uses a connection to exchange HTTP messages with a server.",
          "Versioning manages changes to an interface. Documentation describes the contract callers depend on."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Testing with Postman",
      "definition": "Postman is an API client that can save example requests, environments and response assertions.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Turn an exploratory request into a regression test"
        },
        {
          "p": "Start the service locally and use a Postman client that can reach localhost. Create a collection called QueueWise. Add a collection variable baseUrl with value http://127.0.0.1:8000. Create a POST to {{baseUrl}}/v1/predict. Under Body choose raw JSON and enter {\"wait_minutes\":42,\"repeats\":2}. Send once and inspect the response before adding tests."
        },
        {
          "flow": [
            [
              "Configure",
              "Local base URL"
            ],
            [
              "Send",
              "Known fixture"
            ],
            [
              "Assert",
              "Status and shape"
            ],
            [
              "Repeat",
              "Invalid fixture"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "Add the script below to the valid request. It checks observable behaviour across client and server rather than relying on a green status alone. Duplicate the request and change repeats to 5. Replace the copied tests with an assertion for status 422. A missing input and a valid boundary such as 4 deserve separate saved requests."
        },
        {
          "lang": "javascript",
          "label": "Postman · Scripts → Post-response for the valid case",
          "code": "// Assert status, score tolerance, review flag, version, and trace header\npm.test(\"Known ticket\", function () {\n  pm.response.to.have.status(200);\n  const value = pm.response.json();\n  // Verify numeric score tolerance and correlation header presence\n  pm.expect(value.score).to.be.closeTo(0.33644, 0.00001);\n  pm.expect(value.review).to.eql(true);\n  // Assert expected model version and X-Request-ID response header\n  pm.expect(value.version).to.eql(\"qw-1\");\n  pm.expect(pm.response.headers.has(\"X-Request-ID\")).to.eql(true);\n});"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Keep the collection portable"
        },
        {
          "p": "Run the collection against an isolated environment. Separate a stable schema assertion from a version-specific golden score. A new approved model can change scores while the contract stays intact. Export sanitized collection definitions for review and keep secret values outside shared files. Use the companion’s Python tests for automated local checks."
        },
        {
          "iq": [
            {
              "q": "Why compare a float using tolerance?",
              "a": "Serialization, precision and numerical libraries can change insignificant digits. Set a tolerance that still detects material differences and assert the decision independently."
            }
          ]
        },
        {
          "task": "Create a readiness probe in the collection. Which two assertions should it contain?",
          "solution": "GET {{baseUrl}}/ready should return 200 with ready equal to the boolean true after startup. A 200 HTML page must not pass."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/\">learning.postman.com ↗</a>"
        }
      ],
      "tags": [
        "Postman",
        "collection tests",
        "contract checks"
      ],
      "mins": 7,
      "check": [
        "Can a 200 alone detect a missing version field?",
        "No",
        "Yes",
        "Assertions need to inspect the response contract.",
        1
      ],
      "quiz": [
        "Testing with Postman",
        [
          "Postman is an API client that can save example requests, environments and response assertions.",
          "An idempotency record maps repeated attempts for the same logical operation to one recorded result.",
          "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work."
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
      "title": "Versioning & Docs",
      "definition": "Versioning manages changes to an interface. Documentation describes the contract callers depend on.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Version the contract separately from the weights"
        },
        {
          "p": "A model release can preserve the URL and JSON shape while changing scores. A contract release changes how a caller communicates. Track API version, model revision and decision-policy revision independently. QueueWise exposes v1 in the path and qw-1 in the response. A larger service would also return the policy revision."
        },
        {
          "flow": [
            [
              "Contract",
              "Input and output"
            ],
            [
              "Artifact",
              "Learned weights"
            ],
            [
              "Policy",
              "Score cutoff"
            ],
            [
              "Audit",
              "Record all versions"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "OpenAPI describes paths, operations, parameters and schemas. Inspect /openapi.json and follow schema references into components. Capture the document alongside each release. Compare required fields, accepted ranges and response types. A new optional output is usually additive for tolerant clients but can break consumers that reject unknown fields."
        },
        {
          "lang": "python",
          "label": "Inspect the live local OpenAPI document",
          "code": "# Fetch live OpenAPI schema to inspect API version, responses, and fields\nimport httpx\ndoc = httpx.get(\"http://127.0.0.1:8000/openapi.json\",timeout=3).json()\noperation = doc[\"paths\"][\"/v1/predict\"][\"post\"]\n# Print documented response codes and required Ticket schema properties\nprint(doc[\"info\"][\"version\"], sorted(operation[\"responses\"]))\nprint(doc[\"components\"][\"schemas\"][\"Ticket\"][\"required\"])"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Plan a migration"
        },
        {
          "p": "To rename wait_minutes to wait_seconds, publish a separate schema and conversion rule. Run example payloads through both versions, communicate a deprecation window, measure use of the old endpoint and keep a rollback path. A field name that stays the same while the unit changes is a particularly dangerous silent break."
        },
        {
          "iq": [
            {
              "q": "Does changing the OpenAPI info.version automatically expose a new URL?",
              "a": "No. Metadata describes a document. The application must register any new route and serve its intended implementation."
            }
          ]
        },
        {
          "task": "A client sends 60 under v1. What should an equivalent seconds-based request contain?",
          "solution": "Send 3600 seconds and compare features after conversion. Document rounding for durations that are not a whole minute."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://spec.openapis.org/oas/latest.html\">spec.openapis.org ↗</a>"
        }
      ],
      "tags": [
        "API evolution",
        "OpenAPI",
        "compatibility"
      ],
      "mins": 7,
      "check": [
        "Which change clearly breaks existing valid input?",
        "Making a new input field required",
        "Adding an optional query parameter with the old default",
        "A required addition invalidates older request bodies.",
        0
      ],
      "quiz": [
        "Versioning & Docs",
        [
          "Versioning manages changes to an interface. Documentation describes the contract callers depend on.",
          "An idempotency record maps repeated attempts for the same logical operation to one recorded result.",
          "A resource-oriented API exposes stable identifiers and operations with consistent meanings."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to httpx.get('http://127.0.0.1:8000/openapi.json', timeout=3).json and call it before binding doc. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate doc['paths']['/v1/predict']['post'] before assigning operation. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Rate Limiting & Caching",
      "definition": "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Protect capacity without returning stale decisions"
        },
        {
          "p": "A token bucket of capacity three starts full and refills at one token per second. Each accepted request consumes one token. Four calls at time zero yield three accepts and one rejection. At time one another call fits. This permits short bursts while bounding sustained traffic. A real limiter needs an atomic update for each quota owner."
        },
        {
          "flow": [
            [
              "Identify",
              "Verified quota scope"
            ],
            [
              "Refill",
              "Elapsed × rate"
            ],
            [
              "Spend",
              "One token per call"
            ],
            [
              "Reject",
              "429 when empty"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Design the exchange"
        },
        {
          "p": "A separate limiter in each of four replicas can allow four times the intended quota. Coordinate state when the quota is global. Decide whether limits cover requests, tokens, bytes or concurrent work. For language models, a single long generation can cost far more than ten short classifications."
        },
        {
          "lang": "python",
          "label": "Token bucket simulation · time in seconds",
          "code": "# Simulate a token-bucket rate limiter (capacity 3, refill 1 token/sec)\ntokens, last = 3.0, 0.0\nfor now in [0,0,0,0,1]:\n    # Refill bucket up to 3.0 capacity based on elapsed seconds\n    tokens = min(3.0,tokens+(now-last))\n    last = now\n    # Consume one token per admitted request and print remaining balance\n    allowed = tokens >= 1\n    if allowed:\n        tokens -= 1\n    # Emit timestamp, admission decision, and remaining token count\n    print(now, allowed, tokens)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Cache the right representation"
        },
        {
          "p": "For public metadata a server can issue an ETag and respond 304 to a valid conditional GET. For private predictions QueueWise uses no-store. If caching is appropriate elsewhere, include authorization scope, normalized inputs, model and feature versions, parameters and policy in the key. A correct response for one tenant may be forbidden for another."
        },
        {
          "iq": [
            {
              "q": "How do you prevent a cache stampede?",
              "a": "Coalesce concurrent misses for the same key, spread expirations and bound recomputation. Never share a result across incompatible permission scopes."
            }
          ]
        },
        {
          "task": "Change the final call below to time 0.5. How much capacity exists?",
          "solution": "Only half a token has accumulated. The request needs one full token and is denied."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.rfc-editor.org/rfc/rfc9111.html\">rfc-editor.org ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.rfc-editor.org/rfc/rfc9110.html\">HTTP semantics ↗</a>"
        }
      ],
      "tags": [
        "token bucket",
        "ETag",
        "cache keys"
      ],
      "mins": 8,
      "check": [
        "Can adding replicas preserve a global quota if each replica owns an independent full bucket?",
        "No",
        "Yes",
        "Shared admission or coordinated allocation is required for a shared limit.",
        0
      ],
      "quiz": [
        "Rate Limiting & Caching",
        [
          "A URL identifies a resource. A client uses a connection to exchange HTTP messages with a server.",
          "Postman is an API client that can save example requests, environments and response assertions.",
          "Rate limiting bounds demand. Caching reuses valid earlier results to reduce repeated work."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "1": "Evaluate (3.0, 0.0) before assigning (tokens, last). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind now to each item of [0, 0, 0, 0, 1]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Evaluate the arguments to min and call it before binding tokens. Check the returned type. A function that mutates in place may return None.",
          "5": "Bind last to the same object as now. Rebinding one name and changing a shared object have different effects.",
          "7": "Evaluate tokens >= 1 before assigning allowed. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Enter this branch only if allowed is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Update tokens using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Handle a lost job-creation response",
      "definition": "An idempotency record maps repeated attempts for the same logical operation to one recorded result.",
      "blocks": [
        {
          "p": "A client submits a paid batch job and loses the response. Retrying should recover the receipt without duplicating the job. Model the server as a state machine with a key scoped to a verified caller and a normalized payload."
        },
        {
          "flow": [
            [
              "Submit",
              "Key 17, file A"
            ],
            [
              "Commit",
              "Job 1 created"
            ],
            [
              "Retry",
              "Same file returns 1"
            ],
            [
              "Conflict",
              "Changed file rejected"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The first submit creates job 1 and returns 201. Replaying the key with equivalent input gives 200 and the same job ID. Using it with another dataset produces 409 in this example. An independent customer may reuse the same key without learning the original job ID."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "rest"
        },
        {
          "lang": "python",
          "label": "lab_rest.py",
          "code": "# Implement idempotent job submission keyed by (owner, idempotency_key)\nimport json\nreceipts = {}\n# Canonicalize JSON body deterministically for conflict comparison\ndef submit(owner,key,body):\n    identity = (owner,key)\n    payload = json.dumps(body,sort_keys=True,allow_nan=False)\n    # Return 200 on exact replay or 409 if the same key carries new body\n    if identity in receipts:\n        old,job = receipts[identity]\n        return (200,job) if old==payload else (409,None)\n    # Generate sequential job ID for unseen (owner, key) requests\n    job = len(receipts)+1\n    # Assign job ID on first submission and verify tenant/conflict cases\n    receipts[identity] = payload,job\n    return 201,job\n\n# Test initial create, exact replay, body conflict, and second tenant\nresults = [submit(\"a\",17,{\"file\":\"A\"}),submit(\"a\",17,{\"file\":\"A\"}),\n           submit(\"a\",17,{\"file\":\"B\"}),submit(\"b\",17,{\"file\":\"A\"})]\n# Verify expected HTTP status codes and assigned job IDs\nassert results==[(201,1),(200,1),(409,None),(201,2)]\nprint(results)",
          "out": "[(201, 1), (200, 1), (409, None), (201, 2)]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Canonical JSON ordering below is a small local convention. In a real application validate the request schema before normalization. Persist the key, result and side effect under an atomic uniqueness strategy. Define what concurrent requests receive while a job is being created, and make retention longer than the documented retry window."
        },
        {
          "task": "Simulate restarting this process by discarding the receipts dictionary. What guarantee disappears?",
          "solution": "A replay can create another job because the deduplication record vanished. Durability must cover at least the ambiguity window. A durable destination or a transactional outbox may be needed."
        },
        {
          "bridge": "rest:1",
          "name": "HTTP Methods"
        }
      ],
      "tags": [
        "Chapter lab",
        "idempotency",
        "HTTP retries",
        "conflicts"
      ],
      "mins": 14,
      "check": [
        "What should a changed payload under the same operation identity trigger here?",
        "A conflict",
        "Silent reuse of the first result",
        "The same operation key cannot identify two different intended effects.",
        0
      ],
      "quiz": [
        "Handle a lost job-creation response",
        [
          "An idempotency record maps repeated attempts for the same logical operation to one recorded result.",
          "A URL identifies a resource. A client uses a connection to exchange HTTP messages with a server.",
          "Versioning manages changes to an interface. Documentation describes the contract callers depend on."
        ],
        0
      ],
      "transfer": [
        "A client allows 3 total attempts. Each takes 200 ms. Backoffs are 100 and 200 ms. What is the worst elapsed time in ms?",
        "Include the two pauses.",
        900.0,
        "600 + 300 = 900. An 800 ms deadline cannot fit this schedule. Use a shared remaining-time budget and retry writes only with replay protection."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate {} before assigning receipts. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate [submit('a', 17, {'file': 'A'}), submit('a', 17, {'file': 'A'})… before assigning results. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "The invariant is results == [(201, 1), (200, 1), (409, None), (201, 2)]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate (owner, key) before assigning identity. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to json.dumps and call it before binding payload. Check the returned type. A function that mutates in place may return None.",
          "8": "Enter this branch only if identity in receipts is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Compute len(receipts) and 1 before applying Add. Track units or tensor dimensions, then write the result beside job.",
          "14": "Evaluate (payload, job) before assigning receipts[identity]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Return (201, job) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Evaluate receipts[identity] before assigning (old, job). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Return (200, job) if old == payload else (409, None) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
