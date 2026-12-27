registerChapter({
  "id": "apps",
  "icon": "🖥️",
  "level": "L6",
  "name": "Streamlit, Gradio & Proxies",
  "desc": "Build stateful streaming AI apps with Streamlit and Gradio, configure SSE reverse proxies and run load tests.",
  "intro": [
    "Interactive AI demos bridge prototypes and real services. Understand Streamlit's rerun loop, Gradio's session state and queue concurrency, reverse-proxy SSE buffering, and when to graduate to a dedicated API plus frontend.",
    "Build a streaming chat interface with isolated per-user state and inspect what happens when an Nginx proxy buffers SSE frames.",
    "session_state -> streaming UI -> revision-keyed cache -> unbuffered SSE -> load test"
  ],
  "synopsis": "Master Streamlit and Gradio internals, auth/caching pitfalls, Nginx/Caddy SSE proxies and Locust load testing.",
  "lessons": [
    {
      "title": "Streamlit Execution Model & Session State",
      "definition": "Streamlit executes the Python script top-to-bottom on every widget interaction, preserving per-browser-tab variables inside st.session_state.",
      "mins": 18,
      "tags": [
        "Streamlit",
        "session state",
        "reruns",
        "Python"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The rerun model: why plain local variables reset"
        },
        {
          "p": "The #1 beginner shock in Streamlit: every button click, slider drag, or chat message <b>reruns the entire Python script from line 1</b>! A plain list <code>history = []</code> at the top of <code>app.py</code> gets wiped back to empty on every click. Store user-specific values (chat history, uploaded filename, auth token) in <code>st.session_state</code>, initialized once with <code>if \"key\" not in st.session_state:</code>. Group multi-field inputs inside <code>st.form</code> so dragging three sliders does not trigger three LLM calls."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Safe state initialization and st.form batching"
        },
        {
          "code": "# Simulated Streamlit rerun lifecycle (same pattern as real st.session_state)\n# Minimal dict subclass simulating Streamlit st.session_state\nclass SessionState(dict):\n    pass\n\n# Execute one UI rerun, initializing message history once per session\ndef render_turn(state: SessionState, new_msg: str | None):\n    if \"messages\" not in state:\n        state[\"messages\"] = []\n    # Append user and assistant turns when a new message is submitted\n    if new_msg:\n        state[\"messages\"].append({\"role\": \"user\", \"content\": new_msg})\n        state[\"messages\"].append({\"role\": \"assistant\", \"content\": f\"Echo: {new_msg}\"})\n    # Return total message count across turns\n    return len(state[\"messages\"])\n\n# Simulate two consecutive reruns sharing the same tab session\ntab_state = SessionState()\nprint(\"turn 1 msgs:\", render_turn(tab_state, \"hello\"))\nprint(\"turn 2 msgs:\", render_turn(tab_state, \"status?\"))",
          "lang": "python",
          "label": "idempotent session_state initialization across reruns",
          "out": "turn 1 msgs: 2\nturn 2 msgs: 4",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Button traps and st.fragment for partial reruns"
        },
        {
          "p": "<code>st.button()</code> only returns <code>True</code> on the single rerun immediately after clicking it — nesting a second button inside <code>if st.button(\"Start\"):</code> fails because clicking the inner button reruns the script and the outer button is now <code>False</code>! Use <code>st.session_state</code> flags or <code>on_click</code> callbacks for multi-step flows. For dashboards with live metrics or independent panels, wrap sections in <code>@st.fragment</code> so only that section reruns instead of re-executing the whole page."
        },
        {
          "iq": [
            {
              "q": "Why does nesting one st.button inside another st.button block fail in Streamlit?",
              "a": "st.button returns True only during the single rerun caused by that click. Clicking the inner button triggers a new rerun where the outer button resets to False, hiding the inner block before its handler runs."
            },
            {
              "q": "What is the difference between st.session_state and a module-level global Python variable?",
              "a": "st.session_state is scoped per user browser session (WebSocket connection), whereas a module-level global variable is shared across ALL concurrent users in the same Python process, causing data leaks."
            },
            {
              "q": "When should you use st.form instead of bare widgets?",
              "a": "Whenever changing multiple parameters (e.g. temperature, model, and prompt) should wait until the user clicks Submit rather than firing expensive model calls on every intermediate slider change."
            }
          ]
        },
        {
          "hw": [
            "Build a 2-step approval Streamlit app using st.session_state['pending_action'] and on_click callbacks without nested st.button traps."
          ]
        }
      ],
      "check": [
        "Why must chat history never be stored in a module-level global list in Streamlit?",
        "Every connected user shares the same Python process and global list",
        "Global lists automatically clear every 5 seconds",
        "Streamlit runs multiple user sessions inside one Python server process; st.session_state isolates per-session state.",
        0
      ],
      "quiz": [
        "A message appears twice on every UI rerun. What should you check?",
        [
          "Whether appending is gated by a new submission.",
          "Whether the model uses a larger context window.",
          "Whether a longer request timeout helps."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "7": "Initialize session state keys lazily only if absent so reruns do not wipe history.",
          "10": "Guard side-effecting message appends on an explicit non-empty new_msg input."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Streamlit Chat UI, Streaming & Caching",
      "definition": "Streamlit provides st.chat_message, st.chat_input and st.write_stream for chat interfaces, plus st.cache_data and st.cache_resource for expensive work.",
      "mins": 20,
      "tags": [
        "Streamlit",
        "streaming",
        "caching",
        "chat UI"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "st.cache_data vs st.cache_resource — never mix them up"
        },
        {
          "table": {
            "head": [
              "Decorator",
              "What it caches",
              "Isolation & Trap"
            ],
            "rows": [
              [
                "<code>@st.cache_data</code>",
                "Serializable data: DataFrames, API JSON, parsed docs",
                "Makes a copy on read so callers cannot mutate cached copy; set <code>ttl</code>"
              ],
              [
                "<code>@st.cache_resource</code>",
                "Unserializable singletons: ML models, DB pools, tokenizers",
                "Shared <b>same object</b> across ALL users! Never cache user-private data or mutable state here"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Streaming LLM tokens with st.write_stream"
        },
        {
          "code": "# Run with: streamlit run chat_app.py\n# import streamlit as st\n# Yield response chunks incrementally for st.write_stream\ndef stream_tokens(prompt: str):\n    for word in [\"Verified \", \"policy: \", \"returns \", \"within \", \"30 days.\"]:\n        yield word\n\n# In Streamlit:\n# with st.chat_message(\"assistant\"):\n#     full_reply = st.write_stream(stream_tokens(user_prompt))\n# st.session_state.messages.append({\"role\": \"assistant\", \"content\": full_reply})\n# Consume the generator locally to verify the assembled reply\ncollected = \"\".join(stream_tokens(\"return policy\"))\nprint(\"final streamed reply:\", collected)",
          "lang": "python",
          "label": "generator pattern for st.write_stream returning final text",
          "out": "final streamed reply: Verified policy: returns within 30 days.",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Thread-safety and cache invalidation on model updates"
        },
        {
          "p": "Because <code>@st.cache_resource</code> shares one model instance across concurrent threads/users, that model or client must be thread-safe (e.g. avoid mutating a shared tokenizer or stateful PyTorch hidden state in-place across requests). Always pass a revision identifier or file mtime (<code>load_model(version_tag)</code>) as a cache parameter so swapping weights on disk invalidates the old resource automatically."
        },
        {
          "iq": [
            {
              "q": "When should you use @st.cache_data vs @st.cache_resource?",
              "a": "Use @st.cache_data for serializable data values (DataFrames, API responses, embeddings arrays) where copy-on-return prevents accidental mutation. Use @st.cache_resource for heavy unserializable singletons like DB connection pools or loaded ML models."
            },
            {
              "q": "What security bug happens if you decorate a user-specific database query with @st.cache_resource and no tenant argument?",
              "a": "The first user's private query result is cached globally and served to every subsequent user who opens the app."
            },
            {
              "q": "How does st.write_stream simplify streaming chat apps?",
              "a": "It consumes any Python generator yielding string chunks, renders tokens live in the UI, and returns the concatenated full string so you can append it straight into st.session_state.messages."
            }
          ]
        },
        {
          "hw": [
            "Write a Streamlit chat app using st.chat_input, st.chat_message, st.write_stream, and a revision-keyed @st.cache_resource model loader."
          ]
        }
      ],
      "check": [
        "Which Streamlit decorator should hold a shared loaded PyTorch model or database connection pool?",
        "@st.cache_resource",
        "@st.cache_data",
        "@st.cache_resource preserves unserializable singleton objects across reruns without pickling copies.",
        0
      ],
      "quiz": [
        "Streamlit Chat UI, Streaming & Caching",
        [
          "Streamlit provides st.chat_message, st.chat_input and st.write_stream for chat interfaces, plus st.cache_data and st.cache_resource for expensive work.",
          "@st.cache_resource copies the object per user so cross-user sharing is impossible.",
          "st.write_stream requires buffering the entire LLM response before displaying anything."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "4": "Yield incremental string chunks from a generator so st.write_stream can render live output.",
          "12": "Collect the full concatenated string to persist in chat history."
        }
      }
    },
    {
      "title": "Gradio ChatInterface, Blocks & Queues",
      "definition": "Gradio builds ML interfaces via high-level ChatInterface or custom Blocks layouts, using gr.State for per-session isolation and queue() for async concurrency.",
      "mins": 20,
      "tags": [
        "Gradio",
        "chat UI",
        "streaming",
        "concurrency"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Interface vs ChatInterface vs Blocks"
        },
        {
          "p": "<b>Gradio</b> offers three abstraction levels: <code>gr.Interface</code> (1 input form → 1 output), <code>gr.ChatInterface</code> (turnkey multi-turn chat with streaming, retry, undo, and examples), and <code>gr.Blocks</code> (full custom layout with tabs, chained button events, and fine-grained state). Unlike Streamlit, Gradio does <b>not</b> rerun the whole script on each click — it invokes only the specific callback registered to that button or input event."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Streaming callbacks, gr.State and .queue() concurrency"
        },
        {
          "code": "# Run with: python gradio_app.py (pip install gradio)\n# Stream incremental text while decrementing per-session gr.State budget\ndef reply_stream(message: str, history: list, session_budget: int):\n    if session_budget <= 0:\n        # Short-circuit stream when per-session budget is depleted\n        yield \"Session budget exhausted.\", session_budget\n        return\n    # Accumulate words and yield partial text alongside updated budget\n    partial = \"\"\n    for word in [\"Checked\", \"your\", \"request:\", message]:\n        partial = (partial + \" \" + word).strip()\n        # Stream updated response and decremented session budget\n        yield partial, session_budget - 1\n\n# Exhaust the generator and inspect final reply and remaining budget\nfor text, rem in reply_stream(\"refund\", [], 5):\n    pass\nprint(\"final:\", text, \"remaining budget:\", rem)",
          "lang": "python",
          "label": "Gradio streaming generator + per-session gr.State tuple",
          "out": "final: Checked your request: refund remaining budget: 4",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Queueing, concurrency limits and gradio_client API"
        },
        {
          "p": "Always call <code>demo.queue(default_concurrency_limit=4)</code> before <code>demo.launch()</code> for streaming generators or GPU inference so slow requests queue cleanly with backpressure instead of timing out HTTP requests or OOMing your GPU. Every Gradio app automatically exposes a typed JSON/WebSocket API consumable from Python via <code>gradio_client.Client(url).predict(...)</code> — useful for quick automated integration tests."
        },
        {
          "iq": [
            {
              "q": "How does Gradio's execution model differ from Streamlit's?",
              "a": "Streamlit reruns the entire Python script top-to-bottom on every interaction, whereas Gradio builds an event graph once at startup and runs only the callback bound to the triggered component."
            },
            {
              "q": "Why use gr.State() instead of a Python variable outside callbacks in Gradio?",
              "a": "Variables outside callbacks are shared globally across all concurrent users; gr.State() scopes mutable state (like conversation budget or user preferences) independently to each browser session."
            },
            {
              "q": "Why is demo.queue() required for streaming or heavy GPU inference in Gradio?",
              "a": "queue() enables WebSocket/SSE streaming for generator outputs and bounds concurrent worker execution (default_concurrency_limit) so burst traffic queues safely instead of crashing GPU memory."
            }
          ]
        },
        {
          "hw": [
            "Build a gr.Blocks app with two tabs (Single Ticket + Batch CSV), per-session gr.State budget tracking, and queue(max_size=20)."
          ]
        }
      ],
      "check": [
        "In Gradio, which mechanism keeps mutable session data isolated per user?",
        "gr.State()",
        "A module-level dictionary",
        "gr.State isolates session values per browser client; module-level dicts are shared across all users.",
        0
      ],
      "quiz": [
        "Gradio ChatInterface, Blocks & Queues",
        [
          "Gradio builds ML interfaces via high-level ChatInterface or custom Blocks layouts, using gr.State for per-session isolation and queue() for async concurrency.",
          "Gradio reruns the entire Python script from line 1 on every slider tick.",
          "Gradio apps cannot stream tokens incrementally."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Check the per-session budget guard before starting token generation.",
          "10": "Yield progressive output alongside updated gr.State values."
        }
      }
    },
    {
      "title": "Auth, Secrets & Demo-to-Production Traps",
      "definition": "Prototype UI frameworks prioritize rapid iteration over multi-tenant authentication, fine-grained API routing and horizontal scaling.",
      "mins": 18,
      "tags": [
        "Streamlit",
        "Gradio",
        "security",
        "architecture"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "When Streamlit/Gradio shines vs when to switch to FastAPI + React"
        },
        {
          "table": {
            "head": [
              "Use case",
              "Streamlit / Gradio",
              "FastAPI + Web Frontend"
            ],
            "rows": [
              [
                "Internal eval viewer / PM demo",
                "Ships in 1 hour",
                "Overkill"
              ],
              [
                "Multi-tenant SaaS with RBAC & billing",
                "Fragile session & auth model",
                "Clean JWT/OAuth + API isolation"
              ],
              [
                "High-concurrency SSE + custom UI",
                "Single-process GIL / rerun limits",
                "Async workers + CDN static frontend"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Secrets handling and upload memory protection"
        },
        {
          "code": "MAX_BYTES = 2 * 1024 * 1024  # 2 MiB upload cap\n\n# Enforce extension allowlist and byte cap before parsing uploads in memory\ndef check_upload(filename: str, payload: bytes):\n    if not filename.lower().endswith((\".pdf\", \".txt\", \".md\")):\n        raise ValueError(\"unsupported file extension\")\n    # Reject payloads larger than the 2 MiB ceiling\n    if len(payload) > MAX_BYTES:\n        raise ValueError(\"file exceeds 2 MiB limit\")\n    return len(payload)\n\n# Verify a small PDF header passes upload validation\nprint(\"ok size:\", check_upload(\"policy.pdf\", b\"%PDF-1.4\"))",
          "lang": "python",
          "label": "bounding uploaded demo files before parsing in memory",
          "out": "ok size: 8",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Never commit secrets.toml and never bypass server-side auth"
        },
        {
          "p": "Always add <code>.streamlit/secrets.toml</code> and <code>.env</code> to <code>.gitignore</code>. In Streamlit/Gradio, hiding a sidebar panel with an <code>if is_admin:</code> check is not security if backend actions lack server-side token checks. When an internal demo graduates to customer traffic, keep the ML/LLM logic inside FastAPI/worker services and replace the demo UI with a real API-backed client."
        },
        {
          "iq": [
            {
              "q": "When an interviewer asks 'Why not deploy your Streamlit prototype directly to 5,000 external SaaS users?', what do you answer?",
              "a": "Streamlit maintains stateful WebSockets per user inside a Python process with script reruns, lacks built-in RBAC/multi-tenant API isolation, and couples UI rendering to inference workers. Decoupling FastAPI + queue workers + static frontend scales independently and enforces strict API contracts."
            },
            {
              "q": "Why cap st.file_uploader or Gradio upload sizes explicitly?",
              "a": "Parsing huge uploaded files or zip bombs directly in a shared Python UI process can exhaust RAM and crash all active user sessions at once."
            }
          ]
        },
        {
          "hw": [
            "List the exact steps to decouple a monolithic Streamlit RAG prototype into a FastAPI backend plus a thin UI client."
          ]
        }
      ],
      "check": [
        "Why is decoupling FastAPI from the UI preferred over scaling a monolithic Streamlit app for multi-tenant SaaS?",
        "Independent scaling, stateless HTTP/SSE contracts and strict server-side auth",
        "Because FastAPI cannot return JSON responses",
        "Separating the API from the UI lets auth, rate limits, workers, and frontend assets scale cleanly.",
        0
      ],
      "quiz": [
        "Auth, Secrets & Demo-to-Production Traps",
        [
          "Prototype UI frameworks prioritize rapid iteration over multi-tenant authentication, fine-grained API routing and horizontal scaling.",
          "Committing .streamlit/secrets.toml to public GitHub repos is standard practice.",
          "Hiding a button in UI code prevents unauthorized API calls automatically."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "4": "Allowlist safe file extensions before invoking heavy document parsers.",
          "7": "Reject oversized uploads before reading or parsing into memory."
        }
      }
    },
    {
      "title": "Reverse Proxies (Nginx/Caddy) & Load Testing",
      "definition": "Reverse proxies terminate TLS and forward requests to app servers, requiring explicit unbuffered settings for SSE streams; load tests measure tail latency under concurrency.",
      "mins": 20,
      "tags": [
        "Nginx",
        "Caddy",
        "SSE",
        "Locust",
        "load test"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why SSE works on localhost:8000 and breaks behind Nginx"
        },
        {
          "p": "Every AI engineer hits this bug: streaming works smoothly on <code>127.0.0.1:8000</code>, then in staging behind <b>Nginx</b> the browser sits blank for 10 seconds and receives all 200 tokens in one lump! Why? Nginx enables <code>proxy_buffering on</code> by default, holding upstream bytes until its buffer fills. Fix it in two places: set <code>X-Accel-Buffering: no</code> and <code>Cache-Control: no-cache</code> on the FastAPI <code>StreamingResponse</code>, and configure <code>proxy_buffering off; proxy_read_timeout 120s;</code> in Nginx (Caddy streams unbuffered automatically when flushing)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Unbuffered Nginx config + Locust load-test anatomy"
        },
        {
          "code": "# nginx.conf snippet for LLM SSE streaming\n# location /events {\n#     proxy_pass http://127.0.0.1:8000;\n#     proxy_http_version 1.1;\n#     proxy_set_header Connection \"\";\n#     proxy_buffering off;\n#     proxy_cache off;\n#     proxy_read_timeout 120s;\n# }\n\n# Simulated Locust user calculating TTFT and total latency\n# Compute median and p95 time-to-first-token (TTFT) from samples\nimport statistics\nttft_ms = [180, 210, 195, 420, 190, 980]\nsorted_t = sorted(ttft_ms)\n# Select the 95th percentile latency from sorted TTFT measurements\np95 = sorted_t[int(0.95 * len(sorted_t))]\nprint(\"median TTFT:\", statistics.median(ttft_ms), \"p95 TTFT:\", p95)",
          "lang": "python",
          "label": "SSE proxy settings + TTFT p95 measurement",
          "out": "median TTFT: 202.5 p95 TTFT: 980",
          "verify": "run"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "How to load test AI endpoints properly with Locust or k6"
        },
        {
          "p": "Standard web load tests only measure total response time. For AI streaming APIs, measure <b>TTFT</b> (time to first visible token), <b>inter-token latency</b>, <b>end-to-end duration</b>, and <b>error/429 rate</b> across realistic prompt lengths (not identical 5-word cached prompts!). Also test client disconnect storms: open 50 SSE streams and abort half mid-generation to verify your backend cancels upstream LLM calls instead of leaking GPU/token spend."
        },
        {
          "iq": [
            {
              "q": "Why does token streaming appear frozen behind Nginx until the response finishes?",
              "a": "Nginx buffers upstream responses by default (proxy_buffering on) and defaults to HTTP/1.0 upstream connections. Set proxy_http_version 1.1, proxy_buffering off, proxy_read_timeout appropriately, and send X-Accel-Buffering: no from the API."
            },
            {
              "q": "What makes a Locust or k6 load test misleading for an LLM gateway?",
              "a": "Sending the exact same tiny prompt repeatedly hits prefix caches and tests only best-case prefill. Use realistic prompt length distributions, vary queries, and measure TTFT separately from total decode time."
            }
          ]
        },
        {
          "hw": [
            "Write a Locust HttpUser task that posts varied questions to /events, measures time to first 'event: delta' chunk, and fails if p95 TTFT exceeds 800 ms."
          ]
        }
      ],
      "check": [
        "Which HTTP response header tells Nginx not to buffer an SSE stream?",
        "X-Accel-Buffering: no",
        "X-Frame-Options: DENY",
        "X-Accel-Buffering: no disables Nginx response buffering per stream so SSE events flush immediately.",
        0
      ],
      "quiz": [
        "Reverse Proxies (Nginx/Caddy) & Load Testing",
        [
          "Reverse proxies terminate TLS and forward requests to app servers, requiring explicit unbuffered settings for SSE streams; load tests measure tail latency under concurrency.",
          "Nginx buffers actually speed up Time-to-First-Token on SSE streams.",
          "Load testing an identical 3-word prompt measures worst-case GPU decode capacity."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 16,
        "guide": {
          "14": "Sort latency samples ascending before indexing tail quantiles.",
          "16": "Inspect p95 TTFT separately from median so tail stalls cannot hide behind averages."
        }
      }
    },
    {
      "title": "Lab · Stateful Streaming Demo Without Cache Leaks",
      "definition": "Combine isolated per-session history, revision-keyed model caching and unbuffered SSE response headers in one verifiable design.",
      "mins": 22,
      "tags": [
        "Streamlit",
        "Gradio",
        "SSE",
        "lab"
      ],
      "blocks": [
        {
          "p": "Review and test the three invariants every interactive AI app must hold: per-user session state never bleeds across users, cached resources key on model/index revision, and streaming endpoints disable proxy buffering."
        },
        {
          "flow": [
            [
              "Session A/B",
              "Separate histories"
            ],
            [
              "Model cache",
              "Key by revision"
            ],
            [
              "Stream",
              "Disable buffering"
            ],
            [
              "Verify",
              "No cross-leak"
            ]
          ]
        },
        {
          "setup": "apps"
        },
        {
          "code": "# Handle one turn with isolated user history and revision-keyed cache\ndef app_turn(sessions: dict, user_id: str, revision: str, cache: dict, text: str):\n    if revision not in cache:\n        cache[revision] = f\"model@{revision}\"\n    # Initialize per-user history list without sharing across sessions\n    history = sessions.setdefault(user_id, [])\n    # Record user/assistant turns without sharing state across users\n    history.append((\"user\", text))\n    reply = f\"[{cache[revision]}] {text}\"\n    history.append((\"assistant\", reply))\n    # Disable proxy and browser buffering for Server-Sent Events (SSE)\n    headers = {\"Cache-Control\": \"no-cache\", \"X-Accel-Buffering\": \"no\"}\n    return reply, headers\n\n# Verify Alice and Bob keep separate histories and cache entries\nsessions, cache = {}, {}\nprint(app_turn(sessions, \"alice\", \"v1\", cache, \"hi\"))\n# Verify second user gets an isolated history and v2 cache entry\nprint(app_turn(sessions, \"bob\", \"v2\", cache, \"status\"))\nassert len(sessions[\"alice\"]) == 2 and len(sessions[\"bob\"]) == 2",
          "lang": "python",
          "label": "Reference lab · isolated session state + revision-keyed cache + SSE headers",
          "out": "('[model@v1] hi', {'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})\n('[model@v2] status', {'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})",
          "verify": "run"
        },
        {
          "task": "Why did alice and bob never see each other's messages or stale model revisions?",
          "solution": "sessions is keyed by user_id (equivalent to st.session_state / gr.State) and cache is keyed by immutable revision ID."
        },
        {
          "iq": [
            {
              "q": "If you cache a prompt template or retriever in @st.cache_resource, what happens when the corpus updates?",
              "a": "Without passing the corpus/index revision ID as an argument to the cached function, users keep querying the stale index until the server restarts."
            }
          ]
        }
      ],
      "check": [
        "What key must every shared cached retriever or model loader include to avoid serving stale artifacts?",
        "The immutable model or corpus revision ID",
        "The current clock second",
        "Keying by revision refreshes only when artifacts change; keying by current second disables caching completely.",
        0
      ],
      "quiz": [
        "Lab · Stateful Streaming Demo Without Cache Leaks",
        [
          "Combine isolated per-session history, revision-keyed model caching and unbuffered SSE response headers in one verifiable design.",
          "Share one global chat list across all users for faster caching.",
          "Set X-Accel-Buffering: yes to flush SSE frames faster."
        ],
        0
      ],
      "transfer": [
        "A Streamlit app has 12 concurrent users, each averaging 6 messages stored in their own session_state (2 values per turn). How many message entries exist in alice's session_state after 6 turns?",
        "Count 2 entries per turn for alice only.",
        12,
        "Each turn appends user + assistant = 2 entries, isolated per user: 6 * 2 = 12 entries in alice's session."
      ],
      "workshop": {
        "block": 3,
        "line": 11,
        "guide": {
          "3": "Key shared cached resources on immutable revision IDs so updates invalidate cleanly.",
          "5": "Isolate mutable conversation history per user/session ID.",
          "11": "Attach unbuffered SSE headers on streaming responses."
        }
      }
    }
  ]
});
