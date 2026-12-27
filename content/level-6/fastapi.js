registerChapter({
  "id": "fastapi",
  "icon": "🚅",
  "level": "L6",
  "name": "FastAPI",
  "desc": "Build and test a typed prediction service with validation, error handling and a model lifecycle.",
  "intro": [
    "An API is a contract between programs. A client sends a request and a server returns a response. With FastAPI, you connect a method and path to a Python function and describe accepted inputs.",
    "Send one valid ticket, one missing a required field and one with an invalid type. Inspect response fields and status.",
    "request → validation → handler → response model → JSON"
  ],
  "lessons": [
    {
      "title": "Your First Endpoint",
      "definition": "An endpoint is an operation available at a method and path, such as GET /health.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From a Python function to a listening server"
        },
        {
          "p": "An endpoint is a public agreement about a method, a path and a reply. Start with a tiny health check so you can distinguish a broken web server from a broken model. Use Python 3.13 for the companion. In a fresh terminal run python -m venv .venv, activate it with .\\.venv\\Scripts\\Activate.ps1 in PowerShell or source .venv/bin/activate in Bash, then run python -m pip install fastapi uvicorn."
        },
        {
          "flow": [
            [
              "Browser",
              "GET /health"
            ],
            [
              "Uvicorn",
              "Receives HTTP"
            ],
            [
              "FastAPI",
              "Matches the route"
            ],
            [
              "JSON",
              "Status 200"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "Save the example and run python -m uvicorn first:app --reload. The part before the colon is the module name. The second part is the application object. Visit http://127.0.0.1:8000/health and expect {\"status\":\"ok\"}. Visit /docs to send the same request interactively and /openapi.json to see the machine-readable interface. Stop the server with Ctrl+C."
        },
        {
          "lang": "python",
          "label": "Save as first.py in a clean folder",
          "code": "# Initialize FastAPI app and expose a minimal /health endpoint\nfrom fastapi import FastAPI\n\napp = FastAPI(title=\"My first API\")\n\n# Return static readiness payload on GET /health\n@app.get(\"/health\")\ndef health():\n    return {\"status\": \"ok\"}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where a request actually runs"
        },
        {
          "p": "Uvicorn implements ASGI, the interface between an asynchronous Python server and an application. The decorator registers the function during import. It runs for a matching request. Reloading watches files and can re-import your module. Avoid launching training jobs during import. Use reload only for development."
        },
        {
          "iq": [
            {
              "q": "Why does visiting / return 404 even though the server started?",
              "a": "The process accepted HTTP but there is no handler registered at the root path. Inspect the route list before debugging networking."
            }
          ]
        },
        {
          "task": "Add a GET route at /version returning the string qw-1 inside a JSON object. What should POST /version do?",
          "solution": "Decorate a second function with @app.get(\"/version\") and return {\"version\":\"qw-1\"}. A POST to this known GET-only path should yield 405."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/first-steps/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "ASGI",
        "Uvicorn",
        "OpenAPI"
      ],
      "mins": 8,
      "check": [
        "Which change fixes “could not import module first” when the file is named service.py?",
        "Run uvicorn with service:app",
        "Rename the URL to /service",
        "The import string selects Python code before any URL can be matched.",
        1
      ],
      "quiz": [
        "Your First Endpoint",
        [
          "An endpoint is an operation available at a method and path, such as GET /health.",
          "An async handler can yield control while waiting for compatible nonblocking operations.",
          "Path parameters identify a resource. Query parameters commonly control filters, sorting or pagination."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to FastAPI and call it before binding app. Check the returned type. A function that mutates in place may return None.",
          "8": "Return {'status': 'ok'} to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Path & Query Params",
      "definition": "Path parameters identify a resource. Query parameters commonly control filters, sorting or pagination.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Identify a resource and refine the view"
        },
        {
          "p": "A client wants metadata about one model. Put its identity in the path and optional presentation choices in the query string. In /v1/models/queue?detail=true, queue is the name and detail controls whether the threshold is included. This keeps both URLs about the same model."
        },
        {
          "flow": [
            [
              "Path",
              "queue"
            ],
            [
              "Query",
              "detail=true"
            ],
            [
              "Conversion",
              "Python boolean"
            ],
            [
              "Result",
              "Include cutoff"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "The function parameter name must match the placeholder. A scalar parameter absent from the path is normally read from the query in this example. A default of False makes omission legal. Try true, false and banana in /docs. FastAPI recognizes several boolean spellings and rejects an unrecognized value before calling the handler."
        },
        {
          "lang": "python",
          "label": "QueueWise route pattern · add to first.py",
          "code": "# Define GET route accepting path param and optional query flag\nfrom fastapi import HTTPException\n\n@app.get(\"/v1/models/{name}\")\ndef describe(name: str, detail: bool = False):\n    # Return HTTP 404 for unknown models and conditionally add cutoff\n    if name != \"queue\":\n        raise HTTPException(404, \"Unknown model\")\n    result = {\"name\": name}\n    # Include cutoff metadata only when detail=true query param is passed\n    if detail:\n        result[\"cutoff\"] = 0.15\n    return result"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Make routing predictable"
        },
        {
          "p": "A fixed path such as /v1/models/latest can be captured by an earlier /v1/models/{name} route. Declare the fixed route first or use a distinct namespace. For result lists, constrain limit to a sensible range and provide a stable ordering so clients do not see duplicate records across pages."
        },
        {
          "iq": [
            {
              "q": "Why should an access token stay out of query strings?",
              "a": "URLs can appear in browser history, proxy logs and analytics. Send credentials in the designated authorization header over HTTPS and redact them from logs."
            }
          ]
        },
        {
          "task": "Call the route with an unknown model and then with detail=maybe on a known model. Distinguish the failures.",
          "solution": "The unknown model passes parsing and reaches the explicit 404. The malformed boolean fails input validation with 422."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/query-params/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "URL",
        "query string",
        "validation"
      ],
      "mins": 7,
      "check": [
        "What happens if detail is omitted?",
        "Only the name is returned in this snippet",
        "The request always fails",
        "The parameter has a default. QueueWise also includes a version in its full handler.",
        0
      ],
      "quiz": [
        "Path & Query Params",
        [
          "Path parameters identify a resource. Query parameters commonly control filters, sorting or pagination.",
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
          "An in-memory API test sends requests through the application without starting a listening network server."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "6": "Enter this branch only if name != 'queue' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Evaluate {'name': name} before assigning result. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Enter this branch only if detail is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Return result to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Stop the normal path with HTTPException(404, 'Unknown model'). Follow the nearest matching handler and check what state has already been written.",
          "11": "Evaluate 0.15 before assigning result['cutoff']. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Pydantic Models",
      "definition": "A Pydantic model describes fields, types and validation rules for structured data.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Turn training assumptions into input constraints"
        },
        {
          "p": "QueueWise was trained on wait times of zero to sixty minutes and zero to four repeat contacts. Sending seconds in place of minutes changes the meaning even if the value is numeric. Encode units in the field name, bounds in the schema and the source of each field in the data contract."
        },
        {
          "flow": [
            [
              "JSON",
              "42 and 2"
            ],
            [
              "Types",
              "Strict integers"
            ],
            [
              "Ranges",
              "0–60 and 0–4"
            ],
            [
              "Features",
              "Validated ticket"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "A Pydantic model combines annotations with runtime checks. The companion uses Pydantic v2. Strict mode rejects the string \"42\" for an integer field. Forbidding extra fields catches misspelled inputs instead of silently discarding them. In a FastAPI route, annotating a parameter as Ticket makes it a request body here. The framework turns validation failures into a structured 422 response."
        },
        {
          "lang": "python",
          "label": "Ticket contract · standalone Pydantic example",
          "code": "# Define strict Pydantic schema rejecting coercion and extra fields\nfrom pydantic import BaseModel, ConfigDict, Field\n\n# Forbid type coercion and unknown keys on incoming ticket payloads\nclass Ticket(BaseModel):\n    model_config = ConfigDict(strict=True, extra=\"forbid\")\n    # Constrain wait_minutes and repeats to valid domain bounds\n    wait_minutes: int = Field(ge=0, le=60)\n    repeats: int = Field(ge=0, le=4)\n\n# Validate sample payload and serialize back to a Python dict\nticket = Ticket.model_validate({\"wait_minutes\":42, \"repeats\":2})\nprint(ticket.model_dump())"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where schemas stop helping"
        },
        {
          "p": "A five-second wait submitted as five minutes still passes the range check. Add an integration fixture from the event producer and compare the resulting numerical features with the training implementation. For dependent fields such as start and end time, use a model-level validator after both values have been parsed."
        },
        {
          "iq": [
            {
              "q": "Why would rejecting unknown fields complicate a rollout?",
              "a": "A new client sending a new field can break older strict servers. Roll out accepting servers first or introduce a new contract version."
            }
          ]
        },
        {
          "task": "Try wait_minutes=True, repeats=2. Why is this worth testing in Python?",
          "solution": "bool is a subclass of int in Python. Strict integer validation rejects True, preventing a flag from becoming a one-minute wait."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/body/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "Pydantic v2",
        "strict mode",
        "feature contract"
      ],
      "mins": 8,
      "check": [
        "Which input is valid for this schema?",
        "{\"wait_minutes\":0,\"repeats\":4}",
        "{\"wait_minutes\":\"0\",\"repeats\":4}",
        "The endpoints are inclusive and a numeric string violates strict typing.",
        0
      ],
      "quiz": [
        "Pydantic Models",
        [
          "A response model describes and filters the public fields returned by an endpoint.",
          "A Pydantic model describes fields, types and validation rules for structured data.",
          "An endpoint is an operation available at a method and path, such as GET /health."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 5,
        "guide": {
          "11": "Evaluate the arguments to Ticket.model_validate and call it before binding ticket. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate the arguments to ConfigDict and call it before binding model_config. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Response Models",
      "definition": "A response model describes and filters the public fields returned by an endpoint.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Control what leaves the service"
        },
        {
          "p": "A training object may contain features, debugging metadata and internal IDs. A caller needs a score, a decision and a model version. Define a separate output type to keep those three fields stable even when internals change. Clients can use the version to explain why two runs differed."
        },
        {
          "flow": [
            [
              "Internal record",
              "Four keys"
            ],
            [
              "Response model",
              "Three declared"
            ],
            [
              "Validation",
              "Bounded score"
            ],
            [
              "Client",
              "No debug field"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "With a normal Python dictionary return, FastAPI validates and filters according to the declared response model. The extra debug field in this example disappears. A required field missing from the return value indicates a server implementation error. Inspect the server trace and fix the mapping instead of asking the caller to change a valid request."
        },
        {
          "lang": "python",
          "label": "Add to first.py · fixed demonstration result",
          "code": "# Define Response model to validate and filter returned endpoint fields\nfrom pydantic import BaseModel, Field\n\n# Constrain score to [0, 1] and declare public response fields\nclass Result(BaseModel):\n    score: float = Field(ge=0, le=1)\n    # Expose review boolean and model version string\n    review: bool\n    version: str\n\n# FastAPI strips unlisted \"debug\" key per response_model=Result\n@app.get(\"/example\", response_model=Result)\ndef example():\n    # Return payload including extra internal debug field to test stripping\n    return {\"score\":0.33644, \"review\":True,\n            \"version\":\"qw-1\", \"debug\":\"local only\"}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Rounding can reverse a decision"
        },
        {
          "p": "With a threshold of 0.15, a raw score of 0.1499998 is below the threshold but rounds to 0.15 at six decimals. Compute the decision on the raw value. Document which field is authoritative. Returning a handcrafted Response directly bypasses normal response-model filtering, so enforce the same contract explicitly in that path."
        },
        {
          "iq": [
            {
              "q": "Is filtering a substitute for permission checks?",
              "a": "No. Check whether the caller may see this resource before constructing a response. A perfectly shaped record can still belong to someone else."
            }
          ]
        },
        {
          "task": "Replace the score with 1.2 and run a test request. Should you clip it silently?",
          "solution": "Treat this as a failed invariant. A logit or percent may have been passed in place of a probability. Investigate upstream and add a regression test."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/response-model/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "Response filtering",
        "OpenAPI",
        "schema drift"
      ],
      "mins": 8,
      "check": [
        "Where should the review decision be made?",
        "On the full precision score",
        "On the UI’s rounded label",
        "Display rounding can cross the cutoff.",
        1
      ],
      "quiz": [
        "Response Models",
        [
          "An in-memory API test sends requests through the application without starting a listening network server.",
          "An endpoint is an operation available at a method and path, such as GET /health.",
          "A response model describes and filters the public fields returned by an endpoint."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 14,
        "guide": {
          "14": "Return {'score': 0.33644, 'review': True, 'version': 'qw-1', 'debug': … to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Async Endpoints",
      "definition": "An async handler can yield control while waiting for compatible nonblocking operations.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Separate waiting from computation"
        },
        {
          "p": "An endpoint waits for model metadata and a feature lookup. If they are independent, one request can start both operations and wait for the slower one. An event loop runs other ready tasks when the current coroutine yields at an await. Adding async to a function does not turn Python arithmetic into parallel computation."
        },
        {
          "flow": [
            [
              "Start",
              "Two lookups"
            ],
            [
              "Suspend",
              "Await both"
            ],
            [
              "Resume",
              "After slower call"
            ],
            [
              "Combine",
              "Ordered results"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "In the example, sequential sleeps total roughly 0.5 seconds. Concurrent waits take roughly 0.3 seconds plus overhead. gather returns values in input order. Replace the sleeps with asynchronous clients in a real service. Give each call a deadline and cap concurrency so a slow downstream service cannot accumulate unlimited tasks."
        },
        {
          "lang": "python",
          "label": "Standalone async scheduling exercise",
          "code": "# Simulate concurrent async I/O lookups bounded by a 1-second timeout\nimport asyncio\n\n# Simulate non-blocking async I/O wait before returning name\nasync def lookup(name, seconds):\n    await asyncio.sleep(seconds)\n    return name\n\n# Run both coroutines concurrently via asyncio.gather inside timeout\nasync def main():\n    async with asyncio.timeout(1):\n        # Await concurrent lookups and fail if total exceeds 1 second\n        return await asyncio.gather(\n            lookup(\"features\", 0.3), lookup(\"version\", 0.2)\n        )\n\n# Run the async gather entry point and print returned list\nprint(asyncio.run(main()))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose the execution boundary"
        },
        {
          "p": "FastAPI runs ordinary synchronous route functions in a thread pool. Calling a blocking helper directly from an asynchronous handler still blocks that event loop. A synchronous handler can suit a blocking library. For expensive CPU or GPU inference, measure process workers, batching or a bounded inference queue. Each worker may load a separate model copy."
        },
        {
          "iq": [
            {
              "q": "What happens when one of several required results never arrives?",
              "a": "Use a request deadline, cancel work where supported and return a defined failure. CPU work already dispatched to another executor may continue after cancellation."
            }
          ]
        },
        {
          "task": "Make lookup B depend on A’s return value. Can both begin together?",
          "solution": "No. Await the prerequisite first. Concurrency helps only independent branches of the dependency graph."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/async/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "event loop",
        "concurrency",
        "timeouts"
      ],
      "mins": 7,
      "check": [
        "Which call yields while waiting inside async code?",
        "await asyncio.sleep(0.1)",
        "time.sleep(0.1)",
        "The asynchronous sleep suspends the coroutine. A synchronous sleep holds the loop thread.",
        1
      ],
      "quiz": [
        "Async Endpoints",
        [
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
          "A response model describes and filters the public fields returned by an endpoint.",
          "An async handler can yield control while waiting for compatible nonblocking operations."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Return name to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Return await asyncio.gather(lookup('features', 0.3), lookup('version',… to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "File Upload",
      "definition": "An upload transfers file data, often as multipart form content. Limit size and validate the expected format.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Read a bounded text upload"
        },
        {
          "p": "A user wants to inspect a small text file before batch prediction. A multipart request carries named parts, each with metadata and bytes. QueueWise expects one part called file. Install python-multipart on the server. UploadFile exposes an underlying spooled file, letting the parser move larger content to temporary storage."
        },
        {
          "flow": [
            [
              "Multipart",
              "Part named file"
            ],
            [
              "Read",
              "Up to 65,537 bytes"
            ],
            [
              "Decode",
              "UTF-8 only"
            ],
            [
              "Report",
              "Bytes and lines"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "The handler reads one more byte than its 65,536-byte application limit. Reading exactly the limit could silently accept the truncated prefix of a larger file. A body of 65,537 bytes returns 413. Invalid UTF-8 returns 422. Close the uploaded file in a finally block so failed requests also release temporary resources."
        },
        {
          "lang": "python",
          "label": "Standalone client · run with QueueWise listening",
          "code": "# Upload small and oversized multipart text payloads to /v1/inspect\nimport httpx\nurl = \"http://127.0.0.1:8000/v1/inspect\"\n# Post each buffer with a 5-second timeout and print status/JSON\nfor data in [b\"one\\ntwo\\n\", b\"x\"*65537]:\n    r = httpx.post(url, files={\"file\":(\"demo.txt\",data,\"text/plain\")}, timeout=5)\n    print(r.status_code, r.json())"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Bound more than the read"
        },
        {
          "p": "The multipart parser can consume data before the route runs. Enforce a request-size limit at the receiving proxy and restrict accepted formats. Treat names and reported content types as untrusted metadata. If the service needs storage, generate its own object key, apply retention limits and keep raw files out of application logs."
        },
        {
          "iq": [
            {
              "q": "Why can the number of decoded characters differ from the number of bytes?",
              "a": "UTF-8 uses multiple bytes for many characters. Byte limits protect transport and storage resources. Character limits address a different constraint."
            }
          ]
        },
        {
          "task": "Send an empty file and then two lines ending with a newline. Predict the reported counts.",
          "solution": "The empty input yields zero lines. Python splitlines treats the final line separator as a terminator and counts two lines in the second case."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/request-files/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "multipart",
        "UploadFile",
        "resource limits"
      ],
      "mins": 8,
      "check": [
        "What does the extra byte establish?",
        "Whether content exceeds the limit",
        "Whether the file is trustworthy",
        "Size testing cannot establish authenticity or semantic validity.",
        1
      ],
      "quiz": [
        "File Upload",
        [
          "An upload transfers file data, often as multipart form content. Limit size and validate the expected format.",
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
          "A response model describes and filters the public fields returned by an endpoint."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate 'http://127.0.0.1:8000/v1/inspect' before assigning url. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Bind data to each item of [b'one\\ntwo\\n', b'x' * 65537]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Evaluate the arguments to httpx.post and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Middleware & CORS",
      "definition": "Middleware wraps requests and responses. CORS tells browsers which cross-origin reads are permitted.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Trace requests across browser boundaries"
        },
        {
          "p": "A browser app at http://localhost:5173 calls an API at http://127.0.0.1:8000. An origin combines scheme, host and port. These two origins differ. For a cross-origin JSON POST the browser normally asks permission with an OPTIONS preflight before sending the application request."
        },
        {
          "flow": [
            [
              "Browser",
              "OPTIONS"
            ],
            [
              "CORS layer",
              "Checks origin"
            ],
            [
              "Handler",
              "Receives allowed POST"
            ],
            [
              "Browser",
              "Checks response"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "Middleware wraps request handling. QueueWise records a duration around call_next, adds a unique request identifier and sets Cache-Control to no-store. That timer excludes some work such as fully transmitting a streaming response. A browser must also receive appropriate exposed-header configuration to let front-end code read custom response headers."
        },
        {
          "lang": "python",
          "label": "Test the local API from the QueueWise folder",
          "code": "# Send an in-memory CORS preflight OPTIONS request via TestClient\nfrom fastapi.testclient import TestClient\nfrom app import app\n\nwith TestClient(app) as client:\n    # Verify allowed origin header returned for the frontend dev origin\n    res = client.options(\"/v1/predict\", headers={\n        \"Origin\":\"http://localhost:5173\",\n        \"Access-Control-Request-Method\":\"POST\",\n        # Request CORS preflight headers and inspect allowed origin\n        \"Access-Control-Request-Headers\":\"content-type\"})\n    print(res.status_code, res.headers.get(\"access-control-allow-origin\"))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Debug the right layer"
        },
        {
          "p": "If a terminal request succeeds but the browser reports CORS, inspect the preflight origin, allowed methods and headers. Configure explicit trusted origins, especially for credentialed requests. CORS governs browser access to responses. Non-browser clients can call an endpoint directly, so enforce authentication and authorization independently."
        },
        {
          "iq": [
            {
              "q": "Why might localhost and 127.0.0.1 give different browser results?",
              "a": "Even if they reach the same machine, the host strings differ and therefore the origins differ. Match the actual front-end URL."
            }
          ]
        },
        {
          "task": "Change only the Origin header in the test to https://other.example. What should change?",
          "solution": "The example’s configured middleware rejects the preflight with 400. The prediction function has not run."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/cors/\">fastapi.tiangolo.com ↗</a>"
        }
      ],
      "tags": [
        "middleware",
        "preflight",
        "origin"
      ],
      "mins": 7,
      "check": [
        "Does adding an origin to the allowlist authenticate its users?",
        "No",
        "Yes",
        "Browser permissions and caller identity are separate controls.",
        0
      ],
      "quiz": [
        "Middleware & CORS",
        [
          "Middleware wraps requests and responses. CORS tells browsers which cross-origin reads are permitted.",
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
          "Model serving wraps preprocessing, prediction and response formatting in a stable interface."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to client.options and call it before binding res. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Auth — JWT",
      "definition": "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Validate identity and then check scope"
        },
        {
          "p": "A bearer token gives access to whoever possesses it. A signed JSON Web Token usually carries an encoded header, claims and a signature. The claims can be readable. Keep secrets and private ticket text out of them. Obtain access tokens from a trusted identity provider over HTTPS. The local teaching API deliberately has no login and should stay private."
        },
        {
          "flow": [
            [
              "Bearer header",
              "Extract token"
            ],
            [
              "Verifier",
              "Signature and claims"
            ],
            [
              "Policy",
              "Scope and ownership"
            ],
            [
              "Route",
              "Allowed action"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "Install with python -m pip install \"PyJWT[crypto]\". The example assumes a trusted RSA public key configured by the operator, an issuer URL and an audience agreed with that issuer. Pin the allowed algorithm in application configuration. Require expiration, subject, issuer and audience. Validate the signature and claim values before relying on them. This example expects a space-separated scope string."
        },
        {
          "lang": "python",
          "label": "Optional dependency · PyJWT with crypto support · trusted issuer configuration required",
          "code": "# Configure HTTP Bearer auth and load trusted RS256 issuer settings\nimport os, jwt\nfrom fastapi import Depends, HTTPException\nfrom fastapi.security import HTTPAuthorizationCredentials, HTTPBearer\n\n# Extract Bearer token without auto-failing so custom 401 applies\nscheme = HTTPBearer(auto_error=False)\nPUBLIC_KEY = os.environ[\"ISSUER_PUBLIC_KEY_PEM\"]\nISSUER = os.environ[\"TOKEN_ISSUER\"]\n\n# FastAPI dependency verifying JWT signature, claims, and scope\ndef require_prediction(auth: HTTPAuthorizationCredentials | None = Depends(scheme)):\n    denied = HTTPException(401, \"Invalid credentials\",\n                           headers={\"WWW-Authenticate\":\"Bearer\"})\n    # Reject requests missing an Authorization Bearer header\n    if not auth:\n        raise denied\n    # Decode RS256 token enforcing audience, issuer, and required claims\n    try:\n        claims = jwt.decode(auth.credentials, PUBLIC_KEY,\n            algorithms=[\"RS256\"], audience=\"queuewise\", issuer=ISSUER,\n            # Verify required exp, sub, iss, and aud JWT claims\n            options={\"require\":[\"exp\",\"sub\",\"iss\",\"aud\"]})\n    except jwt.InvalidTokenError:\n        raise denied\n    # Require \"predict\" scope before returning the authenticated subject\n    scopes = claims.get(\"scope\", \"\")\n    if not isinstance(scopes, str) or \"predict\" not in scopes.split():\n        raise HTTPException(403, \"Missing permission\")\n    # Return authenticated subject identifier to the route handler\n    return claims[\"sub\"]"
        },
        {
          "code": "# Expose a protected route injecting subject via require_prediction\nfrom fastapi import FastAPI\napi = FastAPI()\n\n# Protect route with require_prediction dependency injection\n@api.get(\"/whoami\")\ndef whoami(subject: str = Depends(require_prediction)):\n    return {\"subject\":subject}",
          "lang": "python",
          "label": "Optional protected route · append to the configured JWT example"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Connect the dependency"
        },
        {
          "p": "Attach the dependency to a protected FastAPI route using Depends(require_prediction). Invalid or absent bearer credentials receive 401 and a Bearer challenge. A verified caller lacking permission receives 403. For stored resources also check tenant and object ownership. Handle key rotation using the issuer’s trusted key set with controlled caching. Never log the bearer value."
        },
        {
          "iq": [
            {
              "q": "Why check audience when the signature verifies?",
              "a": "One issuer can serve many APIs. A correctly signed access token intended for another service must not grant access to this one."
            },
            {
              "q": "Why pin algorithms=['RS256'] instead of trusting the token's own alg header?",
              "a": "Never trust the unverified JWT header. Attackers have exploited alg='none' or algorithm confusion (signing with an RSA public key using HS256) when servers do not restrict allowed algorithms."
            },
            {
              "q": "How do authentication (401) and authorization / RBAC (403) differ in a multi-tenant AI API?",
              "a": "401 means missing, expired, or invalid credentials (who are you?). 403 means valid identity that lacks the required scope, role, or tenant ownership for that document or tool (you cannot do this)."
            }
          ]
        },
        {
          "task": "Describe tests for an expired token, the wrong audience and a valid read-only token.",
          "solution": "Use fixtures from a controlled test issuer. Expect 401 for expiration and audience mismatch, then 403 for the verified identity missing predict scope."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/\">fastapi.tiangolo.com ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://pyjwt.readthedocs.io/en/stable/api.html\">PyJWT validation ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.rfc-editor.org/rfc/rfc8725.html\">JWT best practices ↗</a>"
        }
      ],
      "tags": [
        "JWT",
        "bearer token",
        "authorization"
      ],
      "mins": 10,
      "check": [
        "Can an application trust a subject read from an unverified token?",
        "No",
        "Yes",
        "Decoding claims alone does not establish the issuer or token integrity.",
        0
      ],
      "quiz": [
        "Auth — JWT",
        [
          "Middleware wraps requests and responses. CORS tells browsers which cross-origin reads are permitted.",
          "A response model describes and filters the public fields returned by an endpoint.",
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to HTTPBearer and call it before binding scheme. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate os.environ['ISSUER_PUBLIC_KEY_PEM'] before assigning PUBLIC_KEY. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate os.environ['TOKEN_ISSUER'] before assigning ISSUER. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to HTTPException and call it before binding denied. Check the returned type. A function that mutates in place may return None.",
          "15": "Enter this branch only if not auth is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "26": "Evaluate the arguments to claims.get and call it before binding scopes. Check the returned type. A function that mutates in place may return None.",
          "27": "Enter this branch only if not isinstance(scopes, str) or 'predict' not in scopes.split() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "30": "Return claims['sub'] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Stop the normal path with denied. Follow the nearest matching handler and check what state has already been written.",
          "19": "Evaluate the arguments to jwt.decode and call it before binding claims. Check the returned type. A function that mutates in place may return None.",
          "28": "Stop the normal path with HTTPException(403, 'Missing permission'). Follow the nearest matching handler and check what state has already been written.",
          "24": "Stop the normal path with denied. Follow the nearest matching handler and check what state has already been written."
        }
      }
    },
    {
      "title": "Serve an ML Model",
      "definition": "Model serving wraps preprocessing, prediction and response formatting in a stable interface.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Serve the same function that you trained"
        },
        {
          "p": "Download QueueWise using the Level 6 files button. The service scores synthetic support tickets for human review. Its training script generates 500 examples. The first 300 fit logistic regression, the next 100 choose a threshold and the final 100 measure errors once. No network service or dataset account is needed to train it."
        },
        {
          "flow": [
            [
              "Ticket",
              "42 minutes, 2 repeats"
            ],
            [
              "Scale",
              "[1, 0.4, 0]"
            ],
            [
              "Sigmoid",
              "Score 0.33644"
            ],
            [
              "Policy",
              "Review at 0.15"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Build the interface"
        },
        {
          "p": "Features are [1, (wait−30)/30, (repeats−2)/2]. Multiply them by the saved weights and add to get a logit of roughly −0.6792. Apply 1/(1+exp(−z)). Run the commands, visit /docs and POST {\"wait_minutes\":42,\"repeats\":2} to /v1/predict. Expect score 0.33644, review true and version qw-1. The relatively low threshold reflects a cost of five per miss and one per false alarm."
        },
        {
          "lang": "powershell",
          "label": "QueueWise folder · run after activating Python 3.13",
          "code": "# Install test deps, build model artifact, run tests, and serve API\npython -m pip install -r requirements-test.txt\npython model.py\npython -m unittest -v\n# Launch Uvicorn ASGI server bound to localhost port 8000\npython -m uvicorn app:app --host 127.0.0.1 --port 8000"
        },
        {
          "qwplay": true
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Separate startup from requests"
        },
        {
          "p": "The lifespan function reads model.json, checks its dimensions and performs a warm-up before yielding. The route reuses the loaded model. Restart the service to load a changed artifact. Each worker owns its own state. A production release also needs trustworthy artifact provenance, access controls, monitoring and load tests. This small service is a local reference."
        },
        {
          "iq": [
            {
              "q": "Why keep the preprocessing function in model.py?",
              "a": "Training and serving import the same transform. Test known inputs against the packaged predictor to detect differences in field order, units and rounding."
            }
          ]
        },
        {
          "task": "What if the review team can handle only 40 of 100 tickets?",
          "solution": "This fitted rule flagged 71 test tickets. A constrained policy needs validation with the real capacity limit. Compare a batch top-40 policy against an online quota rule before changing it."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://fastapi.tiangolo.com/advanced/events/\">fastapi.tiangolo.com ↗</a>"
        },
        {
          "h": "Verify serving parity in memory"
        },
        {
          "p": "A scorer in a notebook consumes minutes. An HTTP adapter receiving seconds would silently corrupt scores without a strict contract. Share one feature transformation between both paths. Rehearse the test below with the trained model from campaign.py and a versioned feature schema."
        },
        {
          "code": "# Define strict request schema, scorer, and FastAPI POST route\nfrom fastapi import FastAPI\nfrom fastapi.testclient import TestClient\nfrom pydantic import BaseModel, ConfigDict, Field\n# Enforce strict integer minutes in [0, 1440] without extra fields\nclass Request(BaseModel):\n    model_config = ConfigDict(strict=True,extra=\"forbid\")\n    minutes: int = Field(ge=0,le=1440)\n# Map wait minutes into [0, 1) and mount /v1/predict endpoint\ndef score(minutes):\n    return minutes/(10+minutes)\n# Register POST /v1/predict handler returning version and score\napp = FastAPI()\n@app.post(\"/v1/predict\")\n# Handle POST /v1/predict using validated Pydantic request\ndef predict(row:Request):\n    return {\"revision\":\"v1\",\"score\":score(row.minutes)}\n# Verify API output matches direct score() and unknown fields return 422\nwith TestClient(app) as client:\n    for n in [0,10,1440]:\n        assert client.post(\"/v1/predict\",json={\"minutes\":n}).json()[\"score\"] == score(n)\n    # Confirm unknown payload key \"seconds\" triggers HTTP 422\n    print(client.post(\"/v1/predict\",json={\"seconds\":60}).status_code)",
          "label": "Verify serving parity in memory",
          "lang": "python",
          "verify": "run",
          "out": "422"
        },
        {
          "task": "How could both paths agree and still be wrong?",
          "solution": "Agreement cannot detect a shared bad formula. Add independent golden examples with hand-calculated answers and boundary failures."
        }
      ],
      "tags": [
        "lifespan",
        "logistic regression",
        "training-serving parity"
      ],
      "mins": 18,
      "check": [
        "Which split chooses the cutoff?",
        "The validation rows",
        "The final test rows",
        "Selecting on the test outcomes would contaminate the estimate of the chosen policy.",
        1
      ],
      "quiz": [
        "A client sends seconds to a route requiring minutes. Which behavior protects the contract?",
        [
          "Reject the unexpected field and missing input.",
          "Treat seconds as minutes.",
          "Set an absent value to zero."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      },
      "appliedQuiz": true
    },
    {
      "title": "Prove an API contract in memory",
      "definition": "An in-memory API test sends requests through the application without starting a listening network server.",
      "blocks": [
        {
          "p": "A new client sends repeat counts as strings. A teammate wants to coerce anything that looks numeric. First turn the agreed contract into executable tests. This small API uses a fixed rule to isolate the web boundary from training variability."
        },
        {
          "flow": [
            [
              "Client",
              "Send JSON"
            ],
            [
              "Validate",
              "Type and bounds"
            ],
            [
              "Dispatch",
              "Compare repeats"
            ],
            [
              "Filter",
              "Return review only"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The client uses the same application object without binding a TCP port. Repeats of two trigger review, zero does not, and \"2\" is rejected because the contract is strict. The handler also returns a private field. The response model is expected to remove it from both successful responses."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "fastapi"
        },
        {
          "lang": "python",
          "label": "lab_fastapi.py",
          "code": "# Define strict int input and filtered output models for /score\nfrom fastapi import FastAPI\nfrom fastapi.testclient import TestClient\nfrom pydantic import BaseModel, Field\n\n# Require strict integer repeats in [0, 4]\nclass Input(BaseModel):\n    repeats: int = Field(strict=True,ge=0,le=4)\n\n# Declare response model exposing only the boolean review flag\nclass Reply(BaseModel):\n    review: bool\n\n# Mount /score returning an extra internal field to verify filtering\napi = FastAPI()\n\n@api.post(\"/score\", response_model=Reply)\n# Compute review decision and include extra field stripped by Reply\ndef score(item: Input):\n    return {\"review\":item.repeats>=2,\"internal\":\"ignored\"}\n\n# Test valid ints, string coercion rejection, and bounds via TestClient\nwith TestClient(api) as client:\n    for value in [0,2,4,\"2\",-1,5]:\n        r = client.post(\"/score\",json={\"repeats\":value})\n        # Expect 200 only for true ints in [0, 4], else 422\n        expected = type(value)==int and 0<=value<=4\n        # Verify 200/422 status codes and stripped response payload\n        assert r.status_code==(200 if expected else 422)\n        if expected:\n            assert r.json()=={\"review\":value>=2}\n        # Assert stripped JSON body matches expected decision\n        print(repr(value),r.status_code)",
          "out": "0 200\n2 200\n4 200\n'2' 422\n-1 422\n5 422"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "These tests cover validation, dispatch and serialization inside the application. They do not test DNS, network timeouts, proxy upload limits or HTTPS termination. Pair them with a deployed smoke test using a known payload. For QueueWise itself run python -m unittest -v in the companion directory."
        },
        {
          "task": "Remove response_model=Reply and rerun. Which safety check detects the changed interface?",
          "solution": "The equality check on the entire response dictionary fails because the internal field appears. A test that checked only the review boolean would miss the accidental disclosure."
        },
        {
          "bridge": "fastapi:3",
          "name": "Response Models"
        }
      ],
      "tags": [
        "Chapter lab",
        "FastAPI",
        "TestClient",
        "validation"
      ],
      "mins": 14,
      "check": [
        "What is still untested by this client?",
        "A real reverse proxy’s configuration",
        "Strict integer validation",
        "TestClient exercises the application in memory. No external proxy participates.",
        1
      ],
      "quiz": [
        "Prove an API contract in memory",
        [
          "A JWT is a token format for claims. Services must verify expected credentials and authorize each action.",
          "An in-memory API test sends requests through the application without starting a listening network server.",
          "An upload transfers file data, often as multipart form content. Limit size and validate the expected format."
        ],
        1
      ],
      "transfer": [
        "Each of 3 processes has a connection pool of 4 without overflow. What is the maximum connection count?",
        "Each process owns a separate pool.",
        12.0,
        "3 × 4 = 12. Two overlapping deployments could open 24. Reserve capacity for migrations and health checks."
      ],
      "workshop": {
        "block": 6,
        "line": 14,
        "guide": {
          "14": "Evaluate the arguments to FastAPI and call it before binding api. Check the returned type. A function that mutates in place may return None.",
          "19": "Return {'review': item.repeats >= 2, 'internal': 'ignored'} to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Bind value to each item of [0, 2, 4, '2', -1, 5]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Evaluate the arguments to client.post and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate type(value) == int and 0 <= value <= 4 before assigning expected. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "The invariant is r.status_code == (200 if expected else 422). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "29": "Enter this branch only if expected is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "The invariant is r.json() == {'review': value >= 2}. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
