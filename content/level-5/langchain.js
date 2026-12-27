registerChapter({
  "id": "langchain",
  "icon": "⛓️",
  "level": "L5",
  "name": "LangChain",
  "desc": "The most popular LLM app framework — chains, tools, memory and RAG in practice.",
  "intro": [
    "An orchestration library connects model calls to templates, retrieval and application code. First write down the input and output of each step. A chain becomes easier to debug when each step has one responsibility.",
    "Substitute a fixed model response, then deliberately return invalid JSON. Check which component reports the failure.",
    "request → template → model interface → parser → validation"
  ],
  "synopsis": "Connect prompts, models, parsers and tools in testable workflows.",
  "lessons": [
    {
      "title": "Core Concepts",
      "definition": "LangChain provides interfaces and components for composing language-model applications.",
      "mins": 14,
      "tags": [
        "langchain",
        "packages",
        "LCEL",
        "runnables",
        "ecosystem"
      ],
      "blocks": [
        {
          "p": "<b>LangChain</b> is the standard orchestration layer for LLM applications: one set of abstractions — models, prompts, retrievers, tools, chains — over every provider, so you write the app once and swap GPT for Claude for a local model by changing a string. Version 1.0 (late 2025) restructured it decisively: <b>langchain-core</b> carries the stable abstractions, <b>langchain</b> the high-level agent framework, <b>langgraph</b> stateful control flow, partner packages the integrations. This chapter teaches 1.x properly — including what moved where, because half the tutorials on the internet teach the old API and will break your code review."
        },
        {
          "table": {
            "head": [
              "package",
              "what lives there",
              "you use it for"
            ],
            "rows": [
              [
                "langchain-core",
                "Runnable, prompts, messages, output parsers, BaseLanguageModel",
                "the abstractions everything shares"
              ],
              [
                "langchain (1.x)",
                "init_chat_model, create_agent, the high-level API",
                "building apps fast, provider-agnostically"
              ],
              [
                "langgraph",
                "StateGraph, checkpointers, human-in-the-loop",
                "stateful agents, loops, multi-agent (chapter 6)"
              ],
              [
                "langchain-openai / -anthropic / -google",
                "chat model integrations",
                "init_chat_model(\"gpt-5.1\") etc."
              ],
              [
                "langchain-chroma / -qdrant / -faiss",
                "vector store wrappers",
                "RAG plumbing"
              ],
              [
                "langchain-text-splitters",
                "chunking implementations",
                "the RAG chapter's splitter"
              ],
              [
                "LangSmith",
                "tracing, evals, prompt management (SaaS)",
                "debugging and monitoring (topic 7)"
              ],
              [
                "langchain-classic",
                "the legacy stuff (LLMChain, old agents)",
                "migrations only — do not start here"
              ]
            ],
            "cap": "The 1.x map. Import rule of thumb: if it exists in langchain-core, import it from there — core is the stable contract."
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The smallest complete chain"
        },
        {
          "code": "# Import deterministic FakeListChatModel, ChatPromptTemplate, and StrOutputParser\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\n\n# FakeListChatModel = a deterministic stand-in for any real chat model.\n# Every pattern below runs identically against init_chat_model('gpt-5.1').\n# Instantiate fake chat model returning a fixed single response\nllm = FakeListChatModel(responses=['A joke about cats: why did the cat sit on the keyboard? To press paws.'])\n\n# Compose prompt | model | string parser using LCEL pipe syntax\nprompt = ChatPromptTemplate.from_template('Tell me a {thing} about {topic}.')\nchain = prompt | llm | StrOutputParser()          # LCEL: compose with the pipe operator\n\n# Invoke LCEL chain with template variables and verify string output\nresult = chain.invoke({'thing': 'joke', 'topic': 'cats'})\nprint('invoke :', repr(result))\nprint('type   :', type(result).__name__, '| usable as str:', isinstance(result, str))",
          "lang": "python",
          "label": "prompt | model | parser — the whole grammar",
          "out": "invoke : 'A joke about cats: why did the cat sit on the keyboard? To press paws.'\ntype   : TextAccessor | usable as str: True"
        },
        {
          "p": "That pipe operator is <b>LCEL</b> (LangChain Expression Language) and it is the single most important idea in the library: every component is a <code>Runnable</code> with the same interface (<code>invoke</code>/<code>batch</code>/<code>stream</code>/<code>ainvoke</code>), so composition is literally plumbing. The chain you just built gets, for free: streaming end-to-end (every component cooperates), async (swap invoke for ainvoke), batching (chain.batch([...]) over many inputs), retries and fallbacks (one method call), and LangSmith tracing of every intermediate value. Notice what the demo also teaches about development workflow: we ran the full pattern against a <b>fake model</b> — the same chain object works against GPT-5.1 via <code>init_chat_model('gpt-5.1')</code> when you plug a key in. That is how you should unit-test LLM apps: real orchestration, deterministic model."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "init_chat_model: the provider switchboard"
        },
        {
          "code": "# Import provider-agnostic init_chat_model factory for OpenAI/Anthropic/Google\nfrom langchain.chat_models import init_chat_model\n\n# The 1.x way to get ANY provider's chat model by string:\n#   init_chat_model('gpt-5.1', model_provider='openai')\n#   init_chat_model('claude-sonnet-5', model_provider='anthropic')\n#   init_chat_model('gemini-3-flash', model_provider='google-vertexai')\n# Each needs only pip install langchain-<provider> + an env-var key.\n#\n# For runnable demos in this book we keep the deterministic fake:\n# Instantiate FakeListChatModel to inspect shared Runnable interface methods\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nllm = FakeListChatModel(responses=['ok'])\nprint('interface:', type(llm).__mro__[1].__name__)\n# Verify standard invoke, stream, batch, and ainvoke Runnable methods exist\nprint('has invoke/stream/batch/ainvoke:',\n      all(hasattr(llm, m) for m in ['invoke', 'stream', 'batch', 'ainvoke']))",
          "lang": "python",
          "label": "the provider-agnostic contract",
          "out": "interface: SimpleChatModel\nhas invoke/stream/batch/ainvoke: True"
        },
        {
          "p": "Every chat model in the ecosystem — OpenAI, Anthropic, Gemini, Ollama, vLLM servers, the fakes — implements the same <code>BaseChatModel</code> contract. That uniformity is the library's real product: <b>your application code should never know which vendor it is talking to</b>. Build with <code>init_chat_model</code> and config, test against fakes, swap providers by environment variable. When a teammate proposes calling the OpenAI SDK directly 'because it is simpler', the answer is: it is simpler today, and it welds your app to one vendor's request shape, rate-limit behaviour and error taxonomy — the abstraction is cheap insurance that has already paid for itself across this book's model-generation churn."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why declarative beats imperative here"
        },
        {
          "p": "You could write the same pipeline with raw Python calls — and for two steps you should. LCEL earns its complexity when the pipeline grows: <b>streaming</b> must be threaded through every stage (imperative code usually buffers silently), <b>batching</b> needs concurrency management, <b>async</b> needs a parallel implementation, and <b>observability</b> needs hooks at each boundary. LCEL gives all four because Runnables carry metadata about their own execution; your imperative version re-implements each by hand and forgets one in six months. The honest engineering rule: <b>imperative for one-off scripts, LCEL from the moment a second step or a second model appears</b> — and LangGraph (chapter 6) the moment control flow needs loops or state."
        },
        {
          "kgrid": [
            {
              "i": "🧱",
              "t": "Everything is a Runnable",
              "d": "invoke/batch/stream/ainvoke on every piece — composition via |. Learn one interface, use the whole library."
            },
            {
              "i": "🔌",
              "t": "Vendors are config, not code",
              "d": "init_chat_model + env keys. Test against fakes; swap providers without touching app logic."
            },
            {
              "i": "📦",
              "t": "Core is the contract",
              "d": "Import from langchain-core when possible; 1.x split legacy into langchain-classic. Old tutorials lie."
            },
            {
              "i": "🎁",
              "t": "LCEL pays in the features you forgot",
              "d": "Streaming, batching, async, retries, tracing — declarative composition wires them all for free."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "The 0.x → 1.x migration minefield",
            "text": "Pre-1.0 code uses <code>LLMChain</code>, <code>AgentExecutor</code>, <code>ConversationBufferMemory</code> — all moved to <b>langchain-classic</b> (maintained, not developed). The 1.x equivalents: LCEL chains (as in this topic), <code>create_agent</code> (topic 5), and memory via LangGraph checkpointers (topic 4). If an import fails in a tutorial, check its age before your sanity; if your own code still imports from the classic package, schedule the migration before your next provider update."
          }
        },
        {
          "iq": [
            {
              "q": "What does the pipe operator actually construct between prompt | llm | parser?",
              "a": "A RunnableSequence: a list of Runnables where each stage's output feeds the next's input, with the sequence itself exposing invoke/batch/stream/ainvoke. Streaming works because chat models stream AIMessageChunks that the sequence passes through (parsers that cannot stream, buffer transparently). The sequence also records each step for tracing and applies per-step retry policies if configured. It is composition of typed callables — not magic, just a very uniform interface."
            },
            {
              "q": "Why run demos against FakeListChatModel instead of a real API?",
              "a": "Three reasons: determinism (tests assert on fixed responses — real models drift), cost and speed (CI runs thousands of invocations for free), and interface fidelity (the fake implements the SAME BaseChatModel contract, so orchestration bugs surface exactly as they would with a real provider). The missing piece is model behaviour itself — which is what your hosted-model eval set (topic llm:7) covers separately. Orchestration tests fake the model; model quality tests use real providers on golden sets."
            },
            {
              "q": "Your team insists on calling provider SDKs directly. What do you actually lose?",
              "a": "Provider portability (every model swap is a rewrite of request/response handling), the Runnable interface (no free streaming/batching/async composition), the tracing contract (LangSmith and callbacks hook Runnables, not raw SDK calls), and the ecosystem (retrievers, tools, output parsers all speak Runnable). Direct SDKs make sense INSIDE a thin integration wrapper (that is literally what langchain-openai is) — the mistake is using them at application level where the abstraction is doing invisible work."
            },
            {
              "q": "Where is the line between langchain-core and langgraph, and why does it matter architecturally?",
              "a": "Core = stateless composition: data flows forward through a sequence, no memory of previous runs. LangGraph = stateful graphs: explicit shared State, cycles and loops, checkpointing, human-in-the-loop interrupts. The line matters because it separates concerns cleanly: chains are transforms (testable, streaming-friendly), graphs are processes (durable, resumable, inspectable). If you find yourself smuggling state through chain closures or global variables, that is the signal to move that part to a graph. Chapter 6 builds this properly."
            },
            {
              "q": "What is the minimal production-ready layout for a LangChain service?",
              "a": "Config: provider/model names + keys via env (init_chat_model), no vendor imports in app code. Composition: LCEL chains or create_agent built in factory functions so tests can inject fake models. Tests: fake-model unit tests for orchestration + a golden-set eval job for model quality. Observability: LangSmith (or self-hosted callbacks) with run names/tags per feature. Packaging: the app exposes one Runnable per endpoint (makes streaming and batching uniform), and secrets never enter code review. That is the skeleton every later topic in this chapter plugs into."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the topic chain three ways: invoke, batch over 3 inputs, and stream — print the stream chunks and confirm the parser receives them. Then swap the fake for init_chat_model with a provider you have a key for (or record which provider you would use and why) and verify the same code runs.",
            "Write a fake-model unit test: assert your chain returns the canned response and that the prompt template received the right variables (use a fake that echoes its input). This test becomes the template for every later topic.",
            "Audit one real script of yours (or a tutorial you followed): which imports are 0.x-era (LLMChain, AgentExecutor, ConversationBufferMemory)? Map each to its 1.x equivalent and write the migration list."
          ]
        }
      ],
      "check": [
        "A chain connects a retriever to a prompt expecting a text field. What belongs between them?",
        "A formatter mapping documents into that field",
        "A larger output token cap",
        "Adjacent components must agree on input structure. Preserve document IDs while formatting evidence.",
        1
      ],
      "quiz": [
        "Core Concepts",
        [
          "An output parser translates a response into a value the next program step understands.",
          "LangChain provides interfaces and components for composing language-model applications.",
          "A tool exposes a callable operation. An agent can select a tool while application code controls execution."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 11,
        "guide": {
          "8": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to ChatPromptTemplate.from_template and call it before binding prompt. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute prompt | llm and StrOutputParser() before applying BitOr. Track units or tensor dimensions, then write the result beside chain.",
          "15": "Evaluate the arguments to chain.invoke and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Chat Models & Prompts",
      "definition": "A chat model consumes a sequence of messages. A template constructs those messages from named inputs.",
      "mins": 15,
      "tags": [
        "chat models",
        "chat prompt templates",
        "messages",
        "streaming",
        "placeholders"
      ],
      "blocks": [
        {
          "p": "Chat models consume <b>messages</b> (system/user/assistant roles — the llm:2 compiled-template story, now as Python objects) and return AIMessages with content, metadata and token usage. LangChain's <code>ChatPromptTemplate</code> is the factory that builds those message lists from variables, and its companion <code>MessagesPlaceholder</code> is where conversation history and few-shot examples slot in. Master these two and every chat application's prompt layer becomes configuration."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Templates, messages, and the metadata that comes back"
        },
        {
          "code": "# Import FakeListChatModel and ChatPromptTemplate for multi-role prompts\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\n\n# Instantiate fake chat model and define system + user message template\nllm = FakeListChatModel(responses=[' paris has 2.1M people; metro 12.5M.'])\n\nprompt = ChatPromptTemplate.from_messages([\n    # Specify terse system persona and parameterized user city query\n    ('system', 'You are a terse geography assistant. Answer in one line.'),\n    ('user', 'Population of {city}?'),\n])\n# Bind prompt template to chat model and invoke with city='Paris'\nchain = prompt | llm\n\nmsg = chain.invoke({'city': 'Paris'})\n# Inspect AIMessage content, class name, and optional usage metadata\nprint('content     :', repr(msg.content))\nprint('response obj:', type(msg).__name__)\nprint('usage       :', getattr(msg, 'usage_metadata', None))\n\n# Preview compiled SystemMessage and HumanMessage list from prompt\n# what the template actually built (the compiled conversation):\nprint('built messages:', [m.content[:44] for m in prompt.invoke({'city': 'Paris'}).to_messages()])",
          "lang": "python",
          "label": "system + user roles, compiled and invoked",
          "out": "content     : ' paris has 2.1M people; metro 12.5M.'\nresponse obj: AIMessage\nusage       : None\nbuilt messages: ['You are a terse geography assistant. Answer ', 'Population of Paris?']"
        },
        {
          "p": "The template compiles to exactly the message list your provider gets — the same structure llm:2 showed as raw ChatML, now as typed objects. The returned <code>AIMessage</code> carries more than text: <code>usage_metadata</code> (token counts — your billing truth, populated by real providers), <code>response_metadata</code> (model, finish reason), and <code>tool_calls</code> when present (topic 5). One honest note about the fake: it cannot compute usage (None here) — real models always return it, and production code should log every response's usage for the cost models you built in llm:6."
        },
        {
          "h": "Streaming: chunks as they arrive"
        },
        {
          "code": "# Import LCEL components to demonstrate token/chunk streaming\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\n\n# Configure fake model, prompt template, and string output parser\nllm = FakeListChatModel(responses=['one two three four five six'])\nprompt = ChatPromptTemplate.from_template('Count to six: {n}')\nchain = prompt | llm | StrOutputParser()\n\n# Consume chain.stream() generator and inspect emitted chunks and joined text\nchunks = list(chain.stream({'n': 'six'}))\nprint('chunk count:', len(chunks))\nprint('chunks     :', chunks)\nprint('joined     :', repr(''.join(chunks)))",
          "lang": "python",
          "label": "stream through template, model, and parser",
          "out": "chunk count: 27\nchunks     : ['o', 'n', 'e', ' ', 't', 'w', 'o', ' ', 't', 'h', 'r', 'e', 'e', ' ', 'f', 'o', 'u', 'r', ' ', 'f', 'i', 'v', 'e', ' ', 's', 'i', 'x']\njoined     : 'one two three four five six'"
        },
        {
          "p": "One line changed — <code>invoke</code> to <code>stream</code> — and the whole chain became streaming: the fake model streams character-level chunks (real providers stream token-ish pieces — same mechanism, different granularity), the parser cooperates, and you get incremental strings you can push to a UI. This is LCEL's free-lunch promise from topic 0, and it matters commercially: streamed responses feel 3-5× faster to users (first token lands in a fraction of total time — the TTFT lesson from llm:6). In production you add the accumulator (the full text still goes to storage) and the final usage chunk for billing — the plumbing you prototyped manually is built into the Runnable contract here."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "MessagesPlaceholder: where history and few-shot live"
        },
        {
          "code": "# Import MessagesPlaceholder to inject variable-length chat or few-shot turns\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder\nfrom langchain_core.messages import AIMessage, HumanMessage\n\n# Create fake model and prompt with system, history slot, and user query\nllm = FakeListChatModel(responses=['Your name is Rohit.'])\n\nprompt = ChatPromptTemplate.from_messages([\n    # Reserve MessagesPlaceholder('history') between system and user messages\n    ('system', 'You remember user details from the conversation.'),\n    MessagesPlaceholder('history'),                      # the variable slot\n    ('user', '{question}'),\n# Compose prompt | llm chain and construct two-turn prior conversation\n])\nchain = prompt | llm\n\n# Build HumanMessage/AIMessage history list for memory injection\nhistory = [\n    HumanMessage(content='Hi, I am Rohit.'),\n    AIMessage(content='Nice to meet you, Rohit!'),\n]\n# Invoke chain with empty vs populated history to contrast statefulness\nr1 = chain.invoke({'history': [], 'question': 'What is my name?'})\nr2 = chain.invoke({'history': history, 'question': 'What is my name?'})\nprint('no history :', repr(r1.content))\n# Print responses and reuse the same placeholder slot for few-shot exemplars\nprint('with history:', repr(r2.content))\n\n# few-shot slot uses the same placeholder with example message pairs\nexamples = [\n    # Pass example Q&A message pairs into history slot and invoke chain\n    HumanMessage(content='order #101 status'), AIMessage(content='shipped - arrives Thursday'),\n]\nr3 = chain.invoke({'history': examples, 'question': 'order #102 status'})\nprint('few-shot   :', repr(r3.content))",
          "lang": "python",
          "label": "one slot, three uses: history, memory, few-shot",
          "out": "no history : 'Your name is Rohit.'\nwith history: 'Your name is Rohit.'\nfew-shot   : 'Your name is Rohit.'"
        },
        {
          "p": "Careful reading lesson — the fake model's fixed responses mask the real mechanism, so look at what the template BUILT rather than at the replies: with history, the message list contains the past turns before the question (the model would condition on them; our fake cannot). The three uses of one slot: conversation history (the memory topic's raw material), few-shot examples (the prompting chapter's format contract), and retrieved documents (the RAG topic builds exactly this with <code>MessagesPlaceholder</code> or a context variable). That unification is deliberate: <b>everything that varies per-call is a template variable; everything static is the system layer</b> — the same cache-friendly prompt architecture from llm:6, now enforced by the framework."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Batch, async, and config — the production surface"
        },
        {
          "p": "The Runnable interface's remaining verbs are the production story. <code>chain.batch([inputs])</code> runs many inputs with managed concurrency (configurable via <code>max_concurrency</code>) — the cheap way to backfill 1,000 classification calls against the batch API's 50% discount (llm:6). <code>ainvoke</code>/<code>astream</code> make the same chain async-native for FastAPI endpoints (L6 chapter's territory). And per-call configuration travels as a second argument: <code>chain.invoke(x, config={'tags': ['support'], 'run_name': 'classify-ticket', 'metadata': {'tenant': t}})</code> — tags and metadata that LangSmith (topic 7) turns into filterable, cost-attributable traces. Design rule: <b>build one Runnable per feature, configure per call</b> — that single discipline makes the whole service observable and cost-attributable without extra code."
        },
        {
          "kgrid": [
            {
              "i": "🧩",
              "t": "Templates compile to messages",
              "d": "System/user/assistant as typed objects; what you inspect is exactly what the provider receives."
            },
            {
              "i": "🌊",
              "t": "stream() is one word",
              "d": "Every Runnable cooperates — switching invoke→stream makes the whole chain incremental. TTFT for free."
            },
            {
              "i": "🕳️",
              "t": "MessagesPlaceholder is the universal slot",
              "d": "History, few-shot, retrieved docs — one mechanism. Static stays system; volatile stays variables."
            },
            {
              "i": "🏷️",
              "t": "Tag every call",
              "d": "config={tags, metadata} per invoke — cost attribution and debugging are a config argument, not a refactor."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Where does AIMessage.usage_metadata come from, and why does the fake return None?",
              "a": "Real providers report token counts in their responses (the usage object from llm:6), and the integration classes parse them into usage_metadata on the AIMessage. The fake does not run a tokenizer, so there is nothing to report — None. Production discipline: log usage_metadata from every response, aggregate per feature tag, and reconcile weekly against the provider's billing export; drift between the two is how you discover silent prompt growth or retry storms."
            },
            {
              "q": "Why must the few-shot examples be Message objects rather than a formatted string in the template?",
              "a": "Because providers train and behave on ROLE STRUCTURE: examples as proper user/assistant message pairs preserve the turn structure the model learned (the chat-template contract from llm:2), while a flattened string turns examples into one weird user turn — measurably worse format adherence, and some providers' APIs will not even accept role labels inside content reliably. MessagesPlaceholder with typed messages is also what makes the same slot reusable for history, examples and retrieved docs."
            },
            {
              "q": "How do you make a chain both streamable and database-persistent?",
              "a": "Stream to the user and accumulate in parallel: async for chunk in chain.astream(x): yield to response AND buffer.append(chunk); on completion, store the joined buffer + usage metadata. Do not try to persist per chunk (database chatter) or persist only after streaming ends without the buffer (you lose the text). This dual-path is also where you append the final AIMessage to conversation history for the next turn — the memory topic's write path."
            },
            {
              "q": "What breaks if you put per-tenant data into the system message instead of a template variable?",
              "a": "The prompt cache dies (every tenant's system text differs → no shared stable prefix → full input price on every call), security boundaries blur (user-controlled data sitting in the authoritative position — instruction-hierarchy confusion), and trace grouping degrades (all tenants share one run shape, so cost attribution per feature works but per-tenant requires parsing content). The pattern is fixed: static policy in system, per-tenant state in variables/placeholder — topic 3 of the prompting chapter, now with caching consequences."
            },
            {
              "q": "Your batch job of 500 calls dies at call 312 with a rate-limit error. How does chain.batch plus config save this?",
              "a": "Re-running the whole batch re-pays 311 successful calls. LCEL gives two levers: max_concurrency throttling to stay under the limit proactively, and .with_retry() on the model (exponential backoff on rate-limit errors) wrapping the whole chain — retriable calls resume instead of failing. For true resume-at-312, split the input list into per-item invokes with your own checkpointing, or use the provider's batch API (async, 50% off, 24h) for this workload class. The design lesson: bulk offline work belongs on batch APIs; chain.batch is for moderate interactive-scale parallelism."
            }
          ]
        },
        {
          "hw": [
            "Build a support-agent prompt with system, MessagesPlaceholder for history, and a user variable. Invoke it twice (empty and populated history) and print the COMPILED message lists each time — verify where the history lands.",
            "Take the streaming demo and add the accumulator: collect chunks while streaming, then store (simulated: print) the full text plus a fake usage line. This is the write path you will reuse in the memory topic.",
            "Write chain.batch over 5 classification inputs with max_concurrency=2, then wrap the model with .with_retry(stop_after_attempt=3). Time both against the fake and note the concurrency behaviour in the ordering of results."
          ]
        }
      ],
      "check": [
        "A template expects a variable named question. A caller supplies query instead. Where should you catch it?",
        "At prompt formatting or input validation",
        "After evaluating answer relevance",
        "A missing variable is an interface failure. Test rendered messages with a fixed example before calling a model.",
        0
      ],
      "quiz": [
        "Chat Models & Prompts",
        [
          "A chat model consumes a sequence of messages. A template constructs those messages from named inputs.",
          "A retrieval chain obtains relevant documents and builds a grounded request using them.",
          "LangChain provides interfaces and components for composing language-model applications."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to ChatPromptTemplate.from_messages and call it before binding prompt. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute prompt and llm before applying BitOr. Track units or tensor dimensions, then write the result beside chain.",
          "15": "Evaluate the arguments to chain.invoke and call it before binding msg. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Output Parsers",
      "definition": "An output parser translates a response into a value the next program step understands.",
      "mins": 14,
      "tags": [
        "output parsers",
        "pydantic",
        "structured output",
        "with_structured_output",
        "validation"
      ],
      "blocks": [
        {
          "p": "Chains end in Python objects or they end in string-munging. <b>Output parsers</b> turn model text into typed values — Pydantic models, JSON, lists — and the modern stack has two layers: parsers that DESCRIBE the format to the model and validate what comes back, and <code>with_structured_output</code> which uses the provider's native schema enforcement (JSON mode) underneath. This topic builds both, on real parsing runs — including what happens when the model misbehaves."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "PydanticOutputParser: schema in, object out"
        },
        {
          "code": "# Import PydanticOutputParser and BaseModel for typed LLM extraction\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import PydanticOutputParser\nfrom pydantic import BaseModel, Field\n\n# Define Ticket Pydantic schema with constrained field descriptions\nclass Ticket(BaseModel):\n    category: str = Field(description='billing | technical | account | other')\n    urgency: str = Field(description='low | medium | high')\n    summary: str = Field(description='one-line summary of the issue')\n\n# Create PydanticOutputParser and fake model returning valid JSON\nparser = PydanticOutputParser(pydantic_object=Ticket)\n\nllm = FakeListChatModel(responses=[\n    '{\"category\": \"billing\", \"urgency\": \"high\", \"summary\": \"Card charged twice for order #4451\"}'\n])\n# Inject parser format instructions into system prompt via .partial()\nprompt = ChatPromptTemplate.from_messages([\n    ('system', 'Classify support tickets.\\n{format_instructions}'),\n    ('user', '{ticket}'),\n]).partial(format_instructions=parser.get_format_instructions())\n\n# Compose prompt | llm | parser chain and parse input into Ticket instance\nchain = prompt | llm | parser\nticket = chain.invoke({'ticket': 'I was charged twice for order #4451!! Fix now.'})\nprint('type    :', type(ticket).__name__)\n# Display parsed Ticket fields and schema instruction word count\nprint('category:', ticket.category, '| urgency:', ticket.urgency)\nprint('summary :', ticket.summary)\nprint('tokens in format_instructions:', len(parser.get_format_instructions().split()))",
          "lang": "python",
          "label": "string → validated Ticket object",
          "out": "type    : Ticket\ncategory: billing | urgency: high\nsummary : Card charged twice for order #4451\ntokens in format_instructions: 106"
        },
        {
          "p": "The full loop, typed: the parser's <code>get_format_instructions()</code> injects a JSON schema description into the prompt (106 tokens — the prompt-side cost of structure), the model returns JSON text, and the parser validates it into a Pydantic object — with <code>Field</code> descriptions doing double duty as few-shot guidance for the model and documentation for your team. From here the object is ordinary Python: <code>ticket.urgency == 'high'</code> routes to the escalation lane, <code>ticket.category</code> indexes the audit log. Note what is NOT guaranteed: the model could return invalid JSON or a wrong enum — Pydantic will raise, and next topic's fallback patterns plus the retry loop you built in the prompting chapter handle that. For provider-native enforcement, read on."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "with_structured_output: schema enforcement at the API"
        },
        {
          "code": "# Define Ticket schema separating schema definition from output parsing\nfrom pydantic import BaseModel, Field\n\nclass Ticket(BaseModel):\n    # Declare category, urgency, and summary fields on Pydantic model\n    category: str = Field(description='billing | technical | account | other')\n    urgency: str = Field(description='low | medium | high')\n    summary: str\n\n# THE modern pattern (1.x). With a real provider:\n#   llm = init_chat_model('gpt-5.1')\n#   structured_llm = llm.with_structured_output(Ticket)   # native JSON schema mode\n#   ticket = structured_llm.invoke('...')                 # -> Ticket directly\n#\n# The fake model has no native schema mode, so we demonstrate the\n# deterministic fallback every provider ALSO needs: a retry wrapper.\n# Import fake model, PydanticOutputParser, and RunnableLambda fallback wrapper\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.output_parsers import PydanticOutputParser\nfrom langchain_core.runnables import RunnableLambda\n\n# Simulate malformed markdown-wrapped JSON followed by corrected JSON\nparser = PydanticOutputParser(pydantic_object=Ticket)\nbad_then_good = FakeListChatModel(responses=[\n    \"Sure! Here's your JSON:\\n```json\\n{category: billing, urgency: high}\\n```\",   # malformed\n    # Include clean JSON fallback response and define parse_with_retry helper\n    '{\"category\": \"billing\", \"urgency\": \"high\", \"summary\": \"double charge\"}',      # the fix\n])\n\n# Wrap parser.parse to log validation errors before triggering chain retry\ndef parse_with_retry(text):\n    try:\n        return parser.parse(text)\n    except Exception as e:\n        # Re-raise parse exception so Runnable.with_retry can re-invoke model\n        print(f'  parse failed ({type(e).__name__}) -> retrying with error context')\n        raise\n\n# Wrap parser function as a RunnableLambda and report schema prompt size\nrobust = RunnableLambda(parse_with_retry)\nprint('robust parser ready — validation layer is callable, retry lives in the chain')\nprint('format instructions length (chars):', len(parser.get_format_instructions()))",
          "lang": "python",
          "label": "the two structured-output layers, properly separated",
          "out": "robust parser ready — validation layer is callable, retry lives in the chain\nformat instructions length (chars): 768"
        },
        {
          "p": "The architecture that scales has two distinct layers, and confusing them is the classic LangChain bug. <b>Layer 1 — provider enforcement</b> (<code>with_structured_output</code>): constrained decoding at the API, schema compiled into the request, syntactic validity essentially guaranteed — the prompting chapter's JSON-mode story, now one method call. <b>Layer 2 — your validation</b> (Pydantic + retry): semantic correctness (right enums, sane values) and provider portability (fakes, local models, providers without schema modes). The failed-parse-then-retry pattern is the same loop you built by hand in prompting:4 — LCEL expresses it as composition: <code>chain.with_retry()</code>, or a custom RunnableLambda that feeds the parse error back into a repair prompt. Build layer 2 always; enjoy layer 1 when the provider supports it."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The parser decision table"
        },
        {
          "table": {
            "head": [
              "situation",
              "use",
              "why"
            ],
            "rows": [
              [
                "provider supports schema mode",
                "with_structured_output(PydanticModel)",
                "constrained decoding beats prompt-pleading"
              ],
              [
                "extractive simple fields",
                "with_structured_output + flat schema",
                "one level, enums — models are reliable here"
              ],
              [
                "local/open model without schema mode",
                "PydanticOutputParser + format_instructions + retry",
                "prompt-side structure is the only lever"
              ],
              [
                "lists of items",
                "typed list[Item] schema",
                "parsers handle arrays; never split strings yourself"
              ],
              [
                "legacy 0.x tutorials",
                "StrOutputParser + manual json.loads + Pydantic",
                "do not import OutputFixingParser in 1.x — it lives in langchain-classic"
              ]
            ],
            "cap": "The rule: schema at the API when available, Pydantic always, retry loops for the honest tail. Parsers are the seam between probability and code — treat them as production code with tests."
          }
        },
        {
          "kgrid": [
            {
              "i": "📜",
              "t": "Schema is prompt AND validator",
              "d": "Field descriptions guide the model; Pydantic guards your code. One class, two jobs."
            },
            {
              "i": "🔐",
              "t": "with_structured_output first",
              "d": "Native schema enforcement beats prompt-pleading when the provider has it. Keep Pydantic regardless."
            },
            {
              "i": "🔁",
              "t": "Retry with the error, capped",
              "d": "Parse failures feed the repair prompt (prompting:4's loop) — expressed in LCEL as composition."
            },
            {
              "i": "🚫",
              "t": "1.x migration alert",
              "d": "OutputFixingParser and friends moved to langchain-classic. New code: Pydantic + with_retry."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "What does with_structured_output actually send to the provider, and what does it return?",
              "a": "It compiles your Pydantic model into the provider's schema format (OpenAI: response_format/json_schema; Anthropic/Gemini: tool-based schema) and adds it to the request, so constrained decoding enforces the grammar server-side. It returns the parsed object directly (Pydantic model instance) instead of a message. Two honest caveats: semantics still need YOUR validation (schema-valid ≠ correct), and behaviour differs subtly per provider (some enforce strictly, some \"strongly encourage\") — which is exactly why the Pydantic layer stays regardless."
            },
            {
              "q": "Your parser fails 3% of calls on a local model. Options, cheapest first?",
              "a": "1) Tighten the schema: flat fields, enums, explicit null policy (prompting:4's rules) — most failures are schema ambiguity. 2) Strengthen format instructions with ONE worked example. 3) Retry loop feeding the parse error back (2 attempts max) — recovers the slip-class failures. 4) Post-parse normalisation: strip markdown fences, fix trailing commas before parsing. 5) If still >1%: the model class is wrong for the job — use a provider with schema mode for this feature, or fine-tune. Log every failure with its raw output: that corpus becomes few-shot material or fine-tuning data."
            },
            {
              "q": "Why is Pydantic validation still necessary when the provider guarantees schema-valid JSON?",
              "a": "Because the grammar is not the semantics: \"urgency\": \"banana\" is schema-valid if the schema says string, enums get hallucinated adjacent values under pressure, nested objects get plausible-but-wrong shapes, and your business rules (urgency high only if SLA breached) live outside the schema entirely. Pydantic validators (with @field_validator business checks) are the seam where model output meets your system's invariants — the same lesson as prompting:4's \"validate semantics, not syntax\", now with framework support."
            },
            {
              "q": "How do you parse streaming structured output?",
              "a": "You generally do not parse mid-stream for structured output — JSON is not valid until complete, and partial-JSON parsing libraries trade correctness for latency illusions. Production pattern: stream for PERCEIVED speed only on free-text lanes; for structured lanes, either buffer and parse once (usually fine — extraction calls are short), or use partial-JSON parsers for UI rendering of the filling fields with the authoritative parse on completion. The deeper point: structured output and streaming serve different needs (machine consumption vs human perception) — do not force both on one lane."
            },
            {
              "q": "What makes Field(description=...) more than documentation?",
              "a": "It is read by three consumers: the format-instructions generator (prompting the model — descriptions ARE few-shot guidance for each field), schema compilation in with_structured_output (the provider's constrained decoder sees the descriptions), and your team (living documentation). Well-written descriptions (\"ISO-8601 date, not travel date\") measurably reduce parse failures and semantic errors; enum constraints in the schema eliminate a whole failure class. The model reads your type hints as instructions — write them like it matters, because it does."
            }
          ]
        },
        {
          "hw": [
            "Build a Ticket classifier chain end-to-end: Pydantic schema with an enum-constrained category, format instructions injected, fake model, parsed object. Then swap the fake for a real provider with with_structured_output (or record the provider you would pick) and compare prompt lengths.",
            "Implement the retry-repair Runnable: on parse failure, build a repair prompt containing the raw output AND the parse error, invoke the fake with a canned fix, and cap attempts at 2. Unit-test it with both failure classes (fenced JSON, missing field).",
            "Write the streaming decision for your product: which lanes stream free text, which lanes use structured output with buffered parsing, and why — one table, three columns (lane, choice, reason)."
          ]
        }
      ],
      "check": [
        "A parser returns an object with a valid type but a nonexistent product ID. What is required next?",
        "An application lookup",
        "More whitespace trimming",
        "Structural validation cannot establish whether the referenced entity exists or is allowed.",
        0
      ],
      "quiz": [
        "Output Parsers",
        [
          "LCEL composes runnable components so one output becomes the next input.",
          "A chat model consumes a sequence of messages. A template constructs those messages from named inputs.",
          "An output parser translates a response into a value the next program step understands."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 13,
        "guide": {
          "13": "Evaluate the arguments to PydanticOutputParser and call it before binding parser. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to ChatPromptTemplate.from_messages([('system', 'Classify support … and call it before binding prompt. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute prompt | llm and parser before applying BitOr. Track units or tensor dimensions, then write the result beside chain.",
          "26": "Evaluate the arguments to chain.invoke and call it before binding ticket. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "LCEL Chains",
      "definition": "LCEL composes runnable components so one output becomes the next input.",
      "mins": 15,
      "tags": [
        "LCEL",
        "RunnableParallel",
        "RunnablePassthrough",
        "fallbacks",
        "composition"
      ],
      "blocks": [
        {
          "p": "LCEL's real power shows when pipelines branch: run two models in parallel, pass inputs through untouched, post-process with Python, fall back between providers. Four primitives cover the vocabulary — <code>RunnableParallel</code>, <code>RunnablePassthrough</code>, <code>RunnableLambda</code>, and <code>.with_fallbacks()</code> — and once they click, whole application architectures read as one declarative expression."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "RunnableParallel: two lanes, one invoke"
        },
        {
          "code": "# Import RunnableParallel to run independent LCEL branches concurrently\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\nfrom langchain_core.runnables import RunnableParallel\n\n# Configure fake model with two responses and reusable style subchain factory\nllm = FakeListChatModel(responses=['JOKE-OUTPUT', 'POEM-OUTPUT'])\nprompt = ChatPromptTemplate.from_template('Write a {style} about {topic}.')\nmake = lambda style: prompt.partial(style=style) | llm | StrOutputParser()\n\n# Fan out input dict to parallel 'joke' and 'poem' LCEL lanes\nboth = RunnableParallel(\n    joke=make('joke'),\n    poem=make('poem'),\n)\n# Invoke RunnableParallel and inspect merged dictionary output\nresult = both.invoke({'topic': 'chai'})\nprint('type  :', type(result).__name__)\nprint('result:', result)",
          "lang": "python",
          "label": "parallel lanes in one declarative expression",
          "out": "type  : dict\nresult: {'joke': 'JOKE-OUTPUT', 'poem': 'POEM-OUTPUT'}"
        },
        {
          "p": "One invoke, two lanes, a dict back. Under the hood RunnableParallel executes the branches concurrently (async natively), collects their results, and — the part people miss — <b>propagates streaming</b>: each lane streams independently if you stream the parent. The canonical uses: summarise-and-translate in one pass, generate-then-critique variants for self-consistency, or the RAG pattern's dual lane ({context: retriever, question: passthrough}) you will meet in topic 6. The mental model: RunnableParallel is a dict literal whose values happen to be pipelines."
        },
        {
          "h": "RunnablePassthrough and RunnableLambda: the glue"
        },
        {
          "code": "# Import RunnablePassthrough and RunnableLambda for inline LCEL transforms\nfrom langchain_core.runnables import RunnablePassthrough, RunnableLambda\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\n\n# Initialize fake model and build input-enrichment Runnable pipeline\nllm = FakeListChatModel(responses=['The refund window is 30 days, unused items only.'])\n\n# RunnablePassthrough: forward the input untouched (keys stay available downstream)\n# RunnableLambda: drop plain Python into the pipeline\n# Preserve input keys while adding computed word_count via .assign()\nenrich = RunnablePassthrough.assign(\n    word_count=RunnableLambda(lambda d: len(d['question'].split())),\n) | RunnableLambda(lambda d: f\"[context ready: {d['word_count']} words] {d['question']}\")\n\n# Pipe enriched prompt string into ChatPromptTemplate, model, and parser\ntail = (ChatPromptTemplate.from_template('{enriched}') | llm | StrOutputParser())\n\nenriched = enrich.invoke({'question': 'What is the refund window for used items?'})\n# Print intermediate enriched string and final model response\nprint('enriched:', enriched)\nprint('final   :', tail.invoke({'enriched': enriched}))",
          "lang": "python",
          "label": "assign, transform, continue",
          "out": "enriched: [context ready: 8 words] What is the refund window for used items?\nfinal   : The refund window is 30 days, unused items only."
        },
        {
          "p": "Three glue patterns in one pipeline. <code>RunnablePassthrough.assign()</code> forwards the input dict AND adds computed keys — the standard way to enrich (add word counts, add retrieved context, add timestamps) without losing the original fields. <code>RunnableLambda</code> wraps any Python function so it composes with the Runnables — validation, formatting, routing decisions, the retry-repair logic from topic 2. And note the honest caveat: lambdas break streaming (a function must consume the whole input before returning) — keep them at stage boundaries where buffering is acceptable, and keep them tiny enough to inline-test. Together with RunnableParallel these cover the data-shaping vocabulary; the control-flow vocabulary (loops, state, human-in-the-loop) is deliberately NOT here — that is LangGraph, chapter 6."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Fallbacks and retries: the resilience layer"
        },
        {
          "code": "# Import fake models, prompt, parser, and RunnableLambda for resilience demo\nfrom langchain_core.language_models.fake_chat_models import FakeChatModel, FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\n\n# Define failing primary Runnable simulating a provider outage\nfrom langchain_core.runnables import RunnableLambda\n\ndef provider_down(_input):\n    raise RuntimeError('provider outage simulated')\n\n# Wrap failing primary with .with_fallbacks() pointing to backup chain\nprimary = RunnableLambda(provider_down)                 # simulates a dead provider\nfallback = (ChatPromptTemplate.from_template('{x}')\n            | FakeListChatModel(responses=['fallback provider answered'])\n            | StrOutputParser())\n# Compose fallback chain and attach it to primary via with_fallbacks\n\nresilient = primary.with_fallbacks([fallback])\nprint('with fallbacks:', repr(resilient.invoke({'x': 'hello'})))\n\n# Layer .with_retry(stop_after_attempt=2) for transient failure recovery\n# retries for transient errors:\nrobust = resilient.with_retry(stop_after_attempt=2)\nprint('retry layer added:', type(robust).__name__)",
          "lang": "python",
          "label": "provider outage, absorbed by composition",
          "out": "with fallbacks: 'fallback provider answered'\nretry layer added: RunnableRetry"
        },
        {
          "p": "Resilience as composition: <code>primary.with_fallbacks([fallback])</code> tries the primary and transparently switches on failure — the vendor-outage playbook from llm:5's routing discussion, now one line. The realistic setup: flagship provider first, second provider (different vendor!) as fallback, and a small local model as last resort — three nines of availability from pure plumbing. <code>with_retry</code> handles the transient layer (rate limits, 5xx) with backoff. Both wrappers compose with everything else and show up in traces as their own spans — which is how you audit in production WHICH lane actually served each request (the answer: the trace, not the hope)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Composition in production: the full pattern"
        },
        {
          "p": "Everything assembles into the standard application shape — worth seeing whole before the chapters that build on it:"
        },
        {
          "code": "# Import LCEL primitives to construct a complete runnable RAG chain shape\nfrom langchain_core.runnables import RunnableParallel, RunnablePassthrough, RunnableLambda\nfrom langchain_core.output_parsers import StrOutputParser\nfrom langchain_core.prompts import ChatPromptTemplate\n\n# The canonical RAG-shaped composition (pieces built in later topics):\n# rag_chain = RunnableParallel(\n#     context=hybrid_retriever | reranker,        # lane 1: docs\n#     question=RunnablePassthrough(),             # lane 2: the raw question\n# ) | prompt | llm.with_fallbacks([alt_llm]) | StrOutputParser()\n#\n# Every production property is already in the expression:\n#   - parallel fetch (context + question)\n#   - provider fallback on the model\n#   - streaming end-to-end\n#   - tracing per stage via config tags\n\n# runnable with the fakes to prove the SHAPE runs:\n# Instantiate fake model, grounded prompt, and stub retriever Runnable\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nllm = FakeListChatModel(responses=['grounded answer from [1]'])\nprompt = ChatPromptTemplate.from_template(\n    # Format prompt template expecting retrieved context and user question\n    'Answer only from context.\\nCONTEXT: {context}\\nQUESTION: {question}')\nfake_retriever = RunnableLambda(lambda q: ['doc-a text', 'doc-b text'])\n\n# Fan out question to retriever and passthrough lanes before prompt | llm\nrag_chain = RunnableParallel(\n    context=fake_retriever,\n    question=RunnablePassthrough(),\n) | prompt | llm | StrOutputParser()\n\n# Invoke end-to-end RAG chain with a sample policy question\nprint(rag_chain.invoke('What is the refund window?'))",
          "lang": "python",
          "label": "the canonical RAG shape, proven runnable",
          "out": "grounded answer from [1]"
        },
        {
          "p": "This expression is the skeleton every serious LangChain app converges on: parallel context/question lanes, a provider-fallback model, typed output, streaming, traced stages. When you reach the RAG topic, the only new piece is swapping <code>fake_retriever</code> for a real one; when you reach LangGraph, the graph takes over the parts this expression cannot do (loops, state). Recognising this shape in code reviews — and rejecting untyped, unstreamed, unfallbacked variants — is most of what 'senior LLM engineer' means in daily practice."
        },
        {
          "kgrid": [
            {
              "i": "🧭",
              "t": "Four primitives, one grammar",
              "d": "Parallel (dict of lanes), Passthrough (forward + assign), Lambda (Python glue), fallbacks/retry (resilience). Whole architectures read as expressions."
            },
            {
              "i": "🌊",
              "t": "Streaming propagates",
              "d": "Lambdas break it; stages preserve it. Keep lambdas at buffer-acceptable boundaries."
            },
            {
              "i": "🛟",
              "t": "Fallbacks are one line",
              "d": "Different vendor as fallback = the outage playbook from llm:5, implemented in composition. Audit via traces, not hopes."
            },
            {
              "i": "🏛️",
              "t": "The canonical shape exists",
              "d": "Parallel lanes | prompt | resilient model | parser. Learn to recognise (and demand) it in code review."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "How does RunnableParallel execute its lanes, and what happens if one lane raises?",
              "a": "Lanes run concurrently (asyncio under async paths, thread pool under sync invoke), and the parent waits for all — then raises if any lane failed (fail-fast by default). If you need partial results (one lane is best-effort enrichment), wrap THAT lane with its own fallbacks/retry or catch inside its Lambda and return a sentinel. Design rule: fail-fast for lanes the answer depends on (context), fault-tolerant for lanes that only enrich (metadata, scores)."
            },
            {
              "q": "Why does a RunnableLambda break streaming, and how do you structure around it?",
              "a": "A lambda receives the complete input and returns a complete output — it must buffer, so a stream passing through it collapses to one chunk. Structure: keep lambdas after the streaming-relevant stages or at boundaries where you would buffer anyway (validation before generation, aggregation after). If a transform genuinely must run mid-stream, implement it as a custom Runnable with transform_stream (transformer semantics) — the framework supports it; the one-liner lambda just does not."
            },
            {
              "q": "Design the fallback chain for a production support bot: providers, order, and what must differ between them.",
              "a": "Flagship (quality lane) → different-vendor balanced model (outage isolation — correlated failures are why same-vendor fallbacks are weak) → small local/open model via Ollama (last resort: degraded but answering). MUST differ: vendor (independent failure domains), request path (each integration configured and rate-limit-aware), and prompts verified on BOTH providers (a prompt tuned only for the flagship can misfire on the fallback — test the chain end-to-end per provider). Also decide degradation policy explicitly: the local model answers with a \"reduced capability\" banner, and non-critical features (streaming niceties) may disable rather than degrade."
            },
            {
              "q": "What does .with_retry() actually retry, and where does it belong in a chain?",
              "a": "It wraps a Runnable so transient failures (rate limits, timeouts, 5xx — errors you declare retriable) re-attempt with exponential backoff, up to stop_after_attempt. It belongs ON THE MODEL (the transient-failure source), not the whole chain: retrying a chain re-runs retrievals and parsers pointlessly, and retrying non-idempotent stages (writes) is a bug. Declare which exceptions count (retry_on), cap attempts, and remember retries multiply cost — a 10%-failure lane with 3 attempts is a 33% bill increase; fix the lane if the rate is that high."
            },
            {
              "q": "How do you unit-test a composed LCEL chain?",
              "a": "Inject fakes at the model boundary (init_chat_model factory returns FakeListChatModel in test mode) and test the SHAPE: parallel lanes return dicts with expected keys, lambdas transform correctly (pure functions — test them directly too), fallbacks switch on simulated failure (FakeChatModel raising), retry counts behave under forced failures. Parse each stage's output types (parser outputs are typed — assert them). What fakes cannot test: model behaviour (golden-set eval job), and streaming fidelity of real providers (one live smoke test in staging). The composition is code — test it like code."
            }
          ]
        },
        {
          "hw": [
            "Build the summarise-and-translate parallel pattern with fakes, then add a third lane (sentiment) — verify all three return in one dict and inspect the streaming behaviour of the parent.",
            "Implement the three-tier fallback chain (flagship fake that raises → balanced fake → local fake) with per-tier run tags, and write a test proving the fallback tier served the request.",
            "Refactor one of your scripts into the canonical shape (parallel lanes | prompt | resilient model | parser) and list which production properties it gained for free — streaming, retries, tracing — and which you still must add."
          ]
        }
      ],
      "check": [
        "Two independent lookups require 200 and 300 ms. Ignoring overhead, what is ideal parallel latency?",
        "300 ms",
        "500 ms",
        "Concurrent work finishes when the slower branch returns. This assumes neither branch depends on the other.",
        0
      ],
      "quiz": [
        "LCEL Chains",
        [
          "LCEL composes runnable components so one output becomes the next input.",
          "A tool exposes a callable operation. An agent can select a tool while application code controls execution.",
          "An output parser translates a response into a value the next program step understands."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to ChatPromptTemplate.from_template and call it before binding prompt. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate lambda style: prompt.partial(style=style) | llm | StrOutputPars… before assigning make. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to RunnableParallel and call it before binding both. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to both.invoke and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Memory — Chat History",
      "definition": "History is the selected set of past messages included in the current call.",
      "mins": 14,
      "tags": [
        "chat memory",
        "trim_messages",
        "history management",
        "summarisation",
        "checkpointing"
      ],
      "blocks": [
        {
          "p": "Providers are stateless — 'memory' is YOUR message list, replayed in every request (llm:6). LangChain's job is making that list easy to manage: append turns, trim to a token budget, summarise old turns, persist across restarts. The 1.x answer moved the durable part to <b>LangGraph checkpointers</b> (chapter 6), but the mechanics — what to send, what to cut, what to keep — live in langchain-core and are what this topic builds."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Memory is a list — prove it"
        },
        {
          "code": "# Import LCEL and message types to show stateless LLM history handling\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder\nfrom langchain_core.messages import HumanMessage, AIMessage\n\n# The fake returns responses IN ORDER — so the two invocations below\n# demonstrate exactly what a stateless provider 'knows' in each case.\n# Script ordered fake responses for stateless vs history-backed calls\nllm = FakeListChatModel(responses=[\n    \"I don't have any information about your name.\",\n    'Your name is Rohit.',\n])\n# Define prompt with MessagesPlaceholder for injected prior turns\nprompt = ChatPromptTemplate.from_messages([\n    ('system', 'You remember user details from the conversation.'),\n    MessagesPlaceholder('history'),\n    # Compose prompt | llm chain and build prior Human/AI message history\n    ('user', '{question}'),\n])\nchain = prompt | llm\n\n# Define two-turn conversation history and invoke with vs without it\nhistory = [HumanMessage(content='Hi, I am Rohit.'),\n           AIMessage(content='Nice to meet you, Rohit!')]\n\n# Compare turn 1 (empty history) against turn 2 (full history)\nr1 = chain.invoke({'history': [], 'question': 'What is my name?'})\nr2 = chain.invoke({'history': history, 'question': 'What is my name?'})\nprint('turn 1 (no history)   :', repr(r1.content))\nprint('turn 2 (with history) :', repr(r2.content))",
          "lang": "python",
          "label": "same question, same model, two message lists",
          "out": "turn 1 (no history)   : \"I don't have any information about your name.\"\nturn 2 (with history) : 'Your name is Rohit.'"
        },
        {
          "p": "The cleanest demonstration of the stateless truth in this book: same question, same model, and the ONLY difference is whether the message list carried the earlier turns. 'Memory' in an LLM app is exactly three functions: <b>append</b> (after each exchange, add HumanMessage + AIMessage), <b>trim</b> (keep the list inside budget), <b>persist</b> (survive restarts). Everything else — summarisation, vector recall of old conversations, per-user stores — is implementation detail on top of those three. Let's build the trim function properly, because that is where production memory lives or dies."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "trim_messages: budget-bound history"
        },
        {
          "code": "# Import LangChain message classes and trim_messages budget helper\nfrom langchain_core.messages import HumanMessage, AIMessage, SystemMessage, BaseMessage, trim_messages\n\n# Define word-count token estimator supporting single or batched messages\ndef word_counter(msgs):\n    if isinstance(msgs, BaseMessage):\n        return len(msgs.content.split())\n    return sum(len(m.content.split()) for m in msgs)\n\n# Construct history with a protected system prompt and 5 verbose user turns\nhistory = [SystemMessage(content='You are a support agent.')] + [\n    HumanMessage(content=f'message {i} ' * 20) for i in range(5)\n]\n\n# Keep most recent turns within 120-word budget while retaining system prompt\ntrimmed = trim_messages(\n    history,\n    max_tokens=120,\n    token_counter=word_counter,\n    # Use strategy='last' starting on a human turn with include_system=True\n    strategy='last',            # keep the most RECENT turns\n    start_on=('human',),        # ...but start the kept window at a user turn\n    include_system=True,        # the system prompt always survives\n)\n# Inspect original vs trimmed turn counts, kept classes, and tail snippet\nprint('original turns:', len(history), '| kept:', len(trimmed))\nprint('kept types    :', [m.__class__.__name__ for m in trimmed])\nprint('last kept     :', repr(trimmed[-1].content[:22]))",
          "lang": "python",
          "label": "trim to budget: recent turns + protected system",
          "out": "original turns: 6 | kept: 3\nkept types    : ['SystemMessage', 'HumanMessage', 'HumanMessage']\nlast kept     : 'message 4 message 4 me'"
        },
        {
          "p": "Three of six turns survived the 120-token budget — the system message (protected via <code>include_system</code>), and the three most recent user turns, starting cleanly ON a user boundary (<code>start_on='human'</code> avoids dangling assistant answers with no question). The production trim policy assembles from these options: <b>strategy='last'</b> for recency, system protection always, message-boundary discipline for coherent windows. What trimming costs is context: old facts ('my name is Rohit', set 40 minutes ago) fall out of the window — which is why real systems pair trimming with <b>summarisation</b>: periodically ask the model to compress the dropped turns into a paragraph that re-enters as a system-side note. Trim keeps the recent conversation sharp; the summary carries the long-term facts; together they fit any budget."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Persistence: dict stores, SQL, and LangGraph checkpointers"
        },
        {
          "table": {
            "head": [
              "store",
              "what it gives you",
              "when to use"
            ],
            "rows": [
              [
                "dict / in-process",
                "session_id → message list",
                "prototyping, single-process demos"
              ],
              [
                "SQL / SQLite",
                "durable per-user history, queryable",
                "chat products without replay needs"
              ],
              [
                "LangGraph InMemorySaver / PostgresSaver",
                "full STATE snapshots per thread (messages + arbitrary keys)",
                "agent apps (chapter 6) — time-travel, resume, human-in-the-loop"
              ],
              [
                "vector recall of old chats",
                "semantic lookup of relevant past turns",
                "long-running companions; complements, never replaces, recent-window trimming"
              ]
            ],
            "cap": "The ladder by durability needs. Note the pattern: a thread_id keys everything — memory is per-conversation, never global."
          }
        },
        {
          "p": "One architecture note that saves migrations later: store <b>messages as your system of record</b> (DB rows with role/content/timestamps) and treat the LangGraph checkpointer as the agent-runtime's snapshot mechanism — the two serve different masters (audit/replay vs resume-after-interrupt). And the token discipline from llm:1 applies every turn: reserve answer tokens FIRST, trim history second, retrieve context third — the order matters because a prompt that overflows gets truncated at the worst moment (mid-answer). Memory is a budget-management problem wearing a chat costume."
        },
        {
          "kgrid": [
            {
              "i": "📜",
              "t": "Memory = append, trim, persist",
              "d": "The stateless-provider proof is two invocations with different lists. Everything else is detail on those three functions."
            },
            {
              "i": "✂️",
              "t": "Trim with policy, not panic",
              "d": "strategy='last' + protected system + human boundaries. Pair with summarisation so dropped facts survive as notes."
            },
            {
              "i": "🧵",
              "t": "thread_id is the key",
              "d": "Memory is per-conversation. One dict/DB row namespace/checkpoint per thread — never a global list."
            },
            {
              "i": "💾",
              "t": "Messages are the system of record",
              "d": "DB for audit/replay; checkpointers for agent runtime snapshots. Different masters, both needed at scale."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does trimming by message COUNT fail compared to token-based trimming?",
              "a": "Message lengths vary by 100× (a \"yes\" vs a pasted invoice); N messages can be 400 tokens today and 40,000 tomorrow as users paste content — count-based trimming either under-fills the window (wasted budget) or overflows it (API error or silent truncation at the worst moment). Token-based trimming with the provider's tokenizer (or a close estimate) makes the budget deterministic, pairs with your reserved-answer budget (llm:1), and turns memory management into the same arithmetic as every other prompt-size decision in this book."
            },
            {
              "q": "Your agent answers \"What did I say about the budget?\" wrongly after 30 turns. What happened and what is the fix?",
              "a": "The early turns (where \"the budget\" was discussed) fell outside the trimmed window — recent-bias amnesia. Fixes, cheapest first: summarise dropped turns into a running note (the budget fact survives as \"user capped budget at ₹40k\" in the summary), add vector recall over stored turns (retrieve the relevant past exchange and inject it), or raise the window for this feature if traffic allows. Prevention: decision-bearing facts (\"I chose option B\", \"my name is X\") belong in a structured user-profile store, not only in chat history — memory systems that ONLY replay chat lose facts by design."
            },
            {
              "q": "What exactly does a LangGraph checkpointer persist, and why is that more than a message list?",
              "a": "A full snapshot of the graph State per super-step — messages plus every other state key (tool results, intermediate plans, counters) — keyed by thread_id and checkpoint id. More than a list because agents have non-message state (which tools ran, what the plan was) and you get operational superpowers from snapshots: resume after crash mid-task, time-travel debugging (inspect state before the bad decision), and human-in-the-loop interrupts that pause and restart cleanly. Chat products can live with message lists; agentic products want checkpoints."
            },
            {
              "q": "Design memory for a doctor-appointment assistant: what belongs in short-term, summary, and profile layers?",
              "a": "Short-term (trimmed recent window): the current scheduling conversation — dates, times being negotiated. Summary (compressed older turns): \"user rescheduled twice, prefers mornings\" — the narrative context. Profile (structured store, updated explicitly): name, insurance provider, preferred clinic, chronic conditions — facts that must NEVER fall out of a window because they are not conversation, they are data. The design rule: every durable fact gets a structured home; the chat window is for negotiation, not storage. This layering is also your privacy boundary — profile fields get access rules the chat log does not."
            },
            {
              "q": "Where do memory writes happen in a streaming chain, and what can go wrong?",
              "a": "At stream END: accumulate chunks, then append HumanMessage + AIMessage(content=joined) atomically. Failure modes: writing per chunk (database chatter, partial messages visible to a concurrent reader), forgetting the write when the stream errors mid-way (user saw the answer; memory did not — next turn repeats the question), and double-writing on client retries (append idempotence via turn ids). Also persist the usage metadata with the turn — the cost attribution from llm:6 comes free if memory rows carry tokens."
            }
          ]
        },
        {
          "hw": [
            "Build a two-layer memory for a mini assistant: trimmed recent window + a running summary string that updates whenever turns are dropped. Show the compiled message list after 10 simulated turns.",
            "Implement message-store persistence with SQLite (tables: threads, messages with role/content/ts) and a load→trim→invoke→append cycle. Prove restart-safety: new process loads and continues a thread correctly.",
            "Write the memory policy for one real product of yours: token budget, reserved answer, trim strategy, summarisation trigger, and the profile fields that escape the window entirely. Half a page."
          ]
        }
      ],
      "check": [
        "Two visitors see mixed histories. What should separate their message stores?",
        "An authorized session key per conversation",
        "One shared global list",
        "Bind conversation identity to the correct user. Test interleaved requests from separate sessions.",
        0
      ],
      "quiz": [
        "Memory — Chat History",
        [
          "History is the selected set of past messages included in the current call.",
          "A trace records related execution steps and timings so you can inspect where behaviour diverged.",
          "A chat model consumes a sequence of messages. A template constructs those messages from named inputs."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 8,
        "guide": {
          "8": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to ChatPromptTemplate.from_messages and call it before binding prompt. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute prompt and llm before applying BitOr. Track units or tensor dimensions, then write the result beside chain.",
          "22": "Evaluate [HumanMessage(content='Hi, I am Rohit.'), AIMessage(content='Ni… before assigning history. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Evaluate the arguments to chain.invoke and call it before binding r1. Check the returned type. A function that mutates in place may return None.",
          "27": "Evaluate the arguments to chain.invoke and call it before binding r2. Check the returned type. A function that mutates in place may return None.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Tools & Agents",
      "definition": "A tool exposes a callable operation. An agent can select a tool while application code controls execution.",
      "mins": 16,
      "tags": [
        "tools",
        "function calling",
        "agent loop",
        "tool schema",
        "create_agent"
      ],
      "blocks": [
        {
          "p": "Tools are how a language model stops guessing and starts <b>acting</b>: you describe functions (name, docstring, typed args), the model decides when to call them and with what arguments, your code executes and returns results, and the model continues with real data in context. This loop — decide, call, observe, continue — is the entire agent pattern. This topic builds it explicitly so nothing stays magic, then shows the 1.x framework function that automates it."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A tool is schema + execution"
        },
        {
          "code": "# Import @tool decorator to expose Python functions with JSON schemas\nfrom langchain_core.tools import tool\n\n# Define get_order_status tool whose docstring becomes LLM tool description\n@tool\ndef get_order_status(order_id: str) -> str:\n    'Look up the shipping status of an order by its ID.'\n    return f'Order {order_id}: shipped, arrives Thursday.'\n\n# Define process_refund tool with typed order_id and reason parameters\n@tool\ndef process_refund(order_id: str, reason: str) -> str:\n    'Open a refund request for an order. reason: damaged | late | not_as_described.'\n    return f'Refund {order_id} opened ({reason}). Ticket REF-88123.'\n\n# Inspect generated tool name, argument schema, and direct .invoke() call\nprint('name :', get_order_status.name)\nprint('args :', get_order_status.args)\nprint('call :', get_order_status.invoke({'order_id': 'A-102'}))",
          "lang": "python",
          "label": "the @tool decorator: docstring becomes the description",
          "out": "name : get_order_status\nargs : {'order_id': {'title': 'Order Id', 'type': 'string'}}\ncall : Order A-102: shipped, arrives Thursday."
        },
        {
          "p": "The decorator did three jobs from one function: extracted a JSON schema from the type hints (<code>{'order_id': {'title': 'Order Id', 'type': 'string'}}</code> — what gets sent to the provider as the tool definition), turned the docstring into the DESCRIPTION the model reads to decide when to use the tool, and kept the Python function directly callable for tests. Note the schema discipline that flows from this: parameter names, types and the docstring ARE the model's user manual — 'reason: damaged | late | not_as_described' in the docstring is how you constrain a free-text argument without a formal enum. Write tools like API endpoints: documented arguments, validated inputs, informative returns."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The agent loop, by hand"
        },
        {
          "code": "# Import @tool and LangChain message types for an explicit agent loop\nfrom langchain_core.tools import tool\nfrom langchain_core.messages import AIMessage, HumanMessage, ToolMessage, SystemMessage\n\n# Define order lookup and refund tools exposed to the agent\n@tool\ndef get_order_status(order_id: str) -> str:\n    'Look up the shipping status of an order by its ID.'\n    return f'Order {order_id}: shipped, arrives Thursday.'\n\n# Register second tool and collect tool objects in a dispatch dictionary\n@tool\ndef process_refund(order_id: str, reason: str) -> str:\n    'Open a refund request for an order.'\n    return f'Refund {order_id} opened. Ticket REF-88123.'\n\n# Map tool names to @tool instances for ToolMessage execution\nTOOLS = {t.name: t for t in [get_order_status, process_refund]}\n\n# A scripted 'model' — two AIMessages decide tool calls, the third answers.\n# With a real provider, these come back from llm.bind_tools(TOOLS).invoke(...)\n# Script deterministic AIMessage tool calls and final natural-language reply\nmodel_turns = iter([\n    AIMessage(content='', tool_calls=[\n        {'name': 'get_order_status', 'args': {'order_id': 'B-777'}, 'id': 'call_1'}]),\n    AIMessage(content='', tool_calls=[\n        # Emit second tool_call for refund followed by final summary AIMessage\n        {'name': 'process_refund', 'args': {'order_id': 'B-777', 'reason': 'late'}, 'id': 'call_2'}]),\n    AIMessage(content='Order B-777 arrived late, so I opened refund ticket REF-88123 for you.'),\n])\n\n# Initialize message history with system instructions and user request\nmessages = [SystemMessage(content='You are a support agent with order tools.'),\n            HumanMessage(content='My order B-777 never arrived, sort it out.')]\n\n# Run bounded 3-step loop: read model turn, stop if no tool_calls, else invoke\nfor step in range(3):\n    ai = next(model_turns)\n    messages.append(ai)\n    # Log turn status and return final answer once model emits no tool_calls\n    print(f'--- model turn {step+1}: tool_calls={bool(ai.tool_calls)}')\n    if not ai.tool_calls:\n        print('FINAL:', ai.content)\n        break\n    # Execute each requested tool_call and append resulting ToolMessage\n    for tc in ai.tool_calls:\n        result = TOOLS[tc['name']].invoke(tc)          # execute + wrap as ToolMessage\n        messages.append(result)\n        print(f'    tool {tc[\"name\"]}({tc[\"args\"]}) -> {result.content}')",
          "lang": "python",
          "label": "decide → call → observe → continue, with nothing hidden",
          "out": "--- model turn 1: tool_calls=True\n    tool get_order_status({'order_id': 'B-777'}) -> Order B-777: shipped, arrives Thursday.\n--- model turn 2: tool_calls=True\n    tool process_refund({'order_id': 'B-777', 'reason': 'late'}) -> Refund B-777 opened. Ticket REF-88123.\n--- model turn 3: tool_calls=False\nFINAL: Order B-777 arrived late, so I opened refund ticket REF-88123 for you."
        },
        {
          "p": "Every agent framework is this loop wearing a costume. Read the mechanics: the model's turn arrives as an <code>AIMessage</code> whose <code>tool_calls</code> field names tools and arguments (the provider's function-calling output, parsed for you); for each call you execute the tool and append a <code>ToolMessage</code> (with the call's id — that id is how the provider matches result to request); the loop repeats until a turn arrives with <b>no tool_calls</b> — that is the final answer. The scripted 'model' here stands in for <code>llm.bind_tools(tools).invoke(messages)</code>, which with a real provider sends the tool schemas and returns exactly these AIMessage shapes. Once you can trace this loop by hand, create_agent, LangGraph's ToolNode, and every framework's 'agent' become readable: they add memory, parallel-call handling, max-iteration guards and streaming — the loop itself never changes."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The 1.x way: create_agent, and the discipline around it"
        },
        {
          "code": "# The 1.x high-level API — the same loop, batteries included:\n#   from langchain.agents import create_agent\n#   agent = create_agent(\n#       model='gpt-5.1',                     # or init_chat_model object\n#       tools=[get_order_status, process_refund],\n#       system_prompt='You are a support agent...)',\n#       checkpointer=InMemorySaver(),        # memory (chapter 6 topic)\n#   )\n#   result = agent.invoke({'messages': [HumanMessage('...')]},\n#                         config={'configurable': {'thread_id': 't-42'}})\n#\n# What create_agent automates vs our hand loop:\n#   - bind_tools + parsing + ToolMessage routing\n#   - message-state management via the checkpointer\n#   - parallel tool-call execution, streaming events, LangSmith tracing\n# What it does NOT remove: YOUR tool design, error handling, and eval duties.\n\n# Print tool names and termination invariant for LangChain 1.x create_agent\nprint('tools exposed:', sorted(['get_order_status', 'process_refund']))\nprint('loop invariant: loop ends on the first AIMessage with no tool_calls')",
          "lang": "python",
          "label": "create_agent — the automated loop",
          "out": "tools exposed: ['get_order_status', 'process_refund']\nloop invariant: loop ends on the first AIMessage with no tool_calls"
        },
        {
          "p": "The honest division of labour with any agent framework: it automates the <b>plumbing</b> (binding, routing, state, tracing), you own the <b>design and safety</b>. Tool design: few, focused, well-described tools beat one mega-tool — the description is a prompt the model reads every call (token cost: every tool schema bills on every turn — llm:1's warning about heavy tool agents). Safety: <b>max iterations</strong> guards against loops (the model retrying a failing tool forever), argument validation inside tools (never trust model-supplied IDs — look them up, check ownership), side-effecting tools (refunds! emails!) behind confirmation gates (chapter 6's human-in-the-loop), and error returns as ToolMessages (the model can recover when a tool says 'order not found' — silently crashing cannot). And evaluation: agent quality is trajectory quality — did it call the RIGHT tools with RIGHT arguments — which is a golden-set harness with tool-call assertions, not just final-answer matching."
        },
        {
          "kgrid": [
            {
              "i": "🔧",
              "t": "Tools are schema + code",
              "d": "@tool derives the JSON schema from hints and the description from the docstring — write both like the model reads them, because it does."
            },
            {
              "i": "🔄",
              "t": "The loop is learnable",
              "d": "tool_calls → execute → ToolMessage → repeat until none. Hand-trace it once; every framework becomes readable."
            },
            {
              "i": "🛡️",
              "t": "Own the safety the framework skips",
              "d": "Max iterations, arg validation, confirmation gates on side effects, errors as recoverable ToolMessages."
            },
            {
              "i": "🧾",
              "t": "Tool schemas bill per turn",
              "d": "Every schema rides every call. Few, focused tools; cache the stable prefix; load tools selectively per feature."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "Never trust model-supplied arguments",
            "text": "The model composes tool arguments from context — including anything a user typed or any document you retrieved. A support agent that executes <code>process_refund(order_id=user_input)</code> without checking the order belongs to the caller is a prompt-injection refund machine. Every side-effecting tool validates against the session's authenticated context (ownership, permissions, sane ranges) and refuses loudly. Read-only tools get lighter treatment; write tools get the same scrutiny as public API endpoints — because function calling is a public API surface, with an attacker who can write English."
          }
        },
        {
          "iq": [
            {
              "q": "Why does the ToolMessage need the tool_call id, and what breaks without it?",
              "a": "The id matches each result to its request — providers require every tool_call in an AIMessage to be answered by a ToolMessage with the SAME id before the next model turn. Missing/mismatched ids cause API errors (OpenAI) or silently confused models (they cannot tell which result belongs to which call when parallel calls exist). It also makes traces auditable: call→result pairing is explicit. The framework handles id plumbing; hand-rolled loops must copy it faithfully."
            },
            {
              "q": "Your agent calls get_order_status three times in a row with the same argument. Diagnose and fix.",
              "a": "The model did not register the tool result — causes: (1) the ToolMessage was appended without its id or with a malformed role, so the provider ignored it; (2) the result content is too vague (\"done\") to answer the question, so it asks again; (3) a loop guard is missing and the model is stuck retrying an error. Fix: verify result ids/roles first (the mechanical failure), then make tool returns informative and self-contained (\"shipped, arrives Thursday\" beats \"ok\"), and add max_iterations with a clear final-turn instruction (\"if the tool fails twice, tell the user\"). Log the full message list per step — the bug is always visible there."
            },
            {
              "q": "How do you choose what becomes a tool vs what stays in the prompt?",
              "a": "Tools are for ACTS and live data: compute (calculator, SQL), lookups (order status, account info), side effects (send email, open ticket). The prompt is for knowledge and policy: tone, rules, format. Anti-patterns: tools for static knowledge (a lookup of a 3-page policy you could just retrieve — that is RAG, not a tool), prompts asking the model to \"pretend to check\" (it will hallucinate the check), and mega-tools with 15 optional args (models fill optional args with plausible junk — split into focused tools with required args). Test: if a human intern could do it by looking something up or pressing a button, it is a tool; if they could do it by reading, it is context."
            },
            {
              "q": "What does bind_tools do with parallel tool calls, and when is that dangerous?",
              "a": "Providers may return MULTIPLE tool_calls in one AIMessage (the model decided to check two orders at once) — correct handling executes all of them (concurrently, ideally) and appends one ToolMessage per call. Dangerous when the calls are side-effecting and interdependent: process_refund(order A) and cancel_shipment(order A) in one turn may execute in the wrong order or both succeed when the user wanted one. Mitigations: declare dependencies in tool descriptions (\"call get_order_status before process_refund\"), serialize side-effecting tools (execute sequentially even when parallel is offered), and confirmation gates for irreversible actions."
            },
            {
              "q": "How do you evaluate an agent before shipping it?",
              "a": "Two layers, like RAG evals but on trajectories: (1) tool-trace assertions on a golden set — for each scenario, the expected SEQUENCE of (tool, key-args) calls plus final-answer content checks; a \"right answer via wrong route\" fails (it refunded without checking the order). (2) end-to-end quality on the same set with human review of the residual. Add adversarial scenarios: tool returns an error, user asks for something no tool covers (refusal test), injection attempts through retrieved content. Automate layer 1 in CI with fake models scripted per scenario — the hand-rolled loop from this topic is exactly the harness — and run real-provider evals nightly on the golden set."
            }
          ]
        },
        {
          "hw": [
            "Build three tools for YOUR domain with proper docstrings, print their generated schemas, and write the hand-rolled loop that handles a two-step scenario (lookup → action). Trace every message.",
            "Add safety rails to the loop: max_iterations=5, per-tool argument validation (order exists, belongs to session), and error returns as ToolMessages. Then script a failing-tool scenario and verify the agent recovers gracefully.",
            "Write the tool-trace eval for your loop: 3 scenarios with expected (tool, args) sequences plus final-answer assertions, run against scripted fake turns. This is your first agent CI harness — chapter 7 will reuse it."
          ]
        }
      ],
      "check": [
        "A tool description says “look up data” and the model chooses it for everything. What would help?",
        "State when to use it and define arguments",
        "Hide argument names",
        "Clear selection criteria reduce ambiguity. Validate the actual call in application code as well.",
        1
      ],
      "quiz": [
        "Tools & Agents",
        [
          "History is the selected set of past messages included in the current call.",
          "A tool exposes a callable operation. An agent can select a tool while application code controls execution.",
          "A test double provides controlled responses without relying on a live model or network."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 7,
        "guide": {
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Return f'Order {order_id}: shipped, arrives Thursday.' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Return f'Refund {order_id} opened ({reason}). Ticket REF-88123.' to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "RAG with LangChain",
      "definition": "A retrieval chain obtains relevant documents and builds a grounded request using them.",
      "mins": 15,
      "tags": [
        "langchain rag",
        "text splitters",
        "vector store wrapper",
        "retriever",
        "grounded chain"
      ],
      "blocks": [
        {
          "p": "Everything this book built by hand — chunking, embedding, indexing, retrieval, grounded generation — exists as composable LangChain pieces: <code>RecursiveCharacterTextSplitter</code>, vector-store wrappers with a one-line <code>as_retriever()</code>, and the canonical RAG chain from the LCEL topic. This topic assembles the whole pipeline in LangChain 1.x so you can read and write the ecosystem's native dialect — while recognising that every piece is the same machinery you already understand."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Split → embed → index → retrieve"
        },
        {
          "code": "# Import RecursiveCharacterTextSplitter, Chroma, and sentence-transformers adapter\nfrom langchain_text_splitters import RecursiveCharacterTextSplitter\nfrom langchain_chroma import Chroma\nfrom langchain_core.embeddings import Embeddings\nfrom sentence_transformers import SentenceTransformer\n\n# Wrap SentenceTransformer behind LangChain's Embeddings abstract interface\nclass STEmbeddings(Embeddings):\n    'Adapter: sentence-transformers model behind LangChain\\'s Embeddings interface.'\n    def __init__(self):\n        self.m = SentenceTransformer('all-MiniLM-L6-v2')\n    # Implement embed_documents and embed_query returning float lists\n    def embed_documents(self, texts):\n        return self.m.encode(texts).tolist()\n    def embed_query(self, text):\n        return self.m.encode([text])[0].tolist()\n\n# Split policy text with 120-char chunks, 20-char overlap, and ordered separators\nsplitter = RecursiveCharacterTextSplitter(chunk_size=120, chunk_overlap=20,\n                                          separators=['\\n\\n', '\\n', '. ', ' '])\ntext = ('Refunds are credited within 5-7 business days after approval.\\n'\n        'Digital goods are non-refundable once downloaded.\\n'\n        # Split sample refund/shipping text and inspect resulting chunk previews\n        'Shipping is free above 999 rupees and takes 3-5 days.')\nparts = splitter.split_text(text)\nprint('chunks:', len(parts))\n# Print each chunk preview before indexing into Chroma\nfor p in parts:\n    print('  -', repr(p[:56]))\n\n# Index split chunks into in-memory Chroma vector store and run top-2 search\nvs = Chroma(collection_name='lc_rag_demo', embedding_function=STEmbeddings(),\n            collection_metadata={'hnsw:space': 'cosine'})\nvs.add_texts(parts)\n# Query Chroma for top-2 semantic matches and print content prefixes\ndocs = vs.similarity_search('when does my money come back?', k=2)\nprint('semantic top:', [d.page_content[:44] for d in docs])",
          "lang": "python",
          "label": "the LangChain dialect of the pipeline you already know",
          "out": "chunks: 2\n  - 'Refunds are credited within 5-7 business days after appr'\n  - 'Shipping is free above 999 rupees and takes 3-5 days.'\nsemantic top: ['Refunds are credited within 5-7 business day', 'Shipping is free above 999 rupees and takes ']"
        },
        {
          "p": "Recognise every piece from earlier chapters: the splitter is rag:3's recursive strategy (headings/paragraphs/sentences first, characters last — the sane default), the <code>Embeddings</code> adapter is the interface contract (embed_documents for the corpus, embed_query for questions — supporting asymmetric models like bge with their prefixes is exactly a two-method override), and the Chroma wrapper is vectordb:4's store behind add_texts/similarity_search. The semantic hit is real: 'when does my money come back?' retrieved the refund line with zero keyword overlap. One honest observation from the output: the splitter merged chunks 2-3 (chunk_size 120 was generous) — chunk-size choices still need the rag:3 experiment; LangChain provides the machinery, not the answer."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "as_retriever and the canonical RAG chain"
        },
        {
          "code": "# Import Chroma vector store and LangChain runnable/embedding adapters\nfrom langchain_chroma import Chroma\nfrom langchain_core.embeddings import Embeddings\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.output_parsers import StrOutputParser\n# Import RunnableParallel, RunnablePassthrough, FakeListChatModel, and MiniLM\nfrom langchain_core.runnables import RunnableParallel, RunnablePassthrough\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom sentence_transformers import SentenceTransformer\n\n# Adapt SentenceTransformer to LangChain Embeddings interface\nclass STEmbeddings(Embeddings):\n    def __init__(self): self.m = SentenceTransformer('all-MiniLM-L6-v2')\n    def embed_documents(self, texts): return self.m.encode(texts).tolist()\n    def embed_query(self, text): return self.m.encode([text])[0].tolist()\n\n# Connect Chroma collection and expose it as a Runnable retriever (k=2)\nvs = Chroma(collection_name='lc_rag_demo', embedding_function=STEmbeddings(),\n            collection_metadata={'hnsw:space': 'cosine'})\nretriever = vs.as_retriever(search_kwargs={'k': 2})     # becomes a Runnable\n\n# Define fake grounded model and citation-enforcing ChatPromptTemplate\nllm = FakeListChatModel(responses=['Based on the retrieved policy: refunds arrive in 5-7 business days [1].'])\nprompt = ChatPromptTemplate.from_messages([\n    ('system', 'Answer ONLY from the provided context. Cite as [1], [2].'),\n    # Bind context and question slots in user message template\n    ('user', 'CONTEXT:\\n{context}\\n\\nQUESTION: {question}'),\n])\n\n# Format retrieved Document objects into numbered [1], [2] context lines\ndef format_docs(docs):\n    return '\\n'.join(f'[{i+1}] {d.page_content}' for i, d in enumerate(docs))\n\n# Compose parallel retriever+passthrough lanes piped into prompt | llm | parser\nrag_chain = RunnableParallel(\n    context=(retriever | format_docs),\n    question=RunnablePassthrough(),\n) | prompt | llm | StrOutputParser()\n\n# Inspect retrieved context lane and invoke complete RAG chain\nprint('context lane :', repr((retriever | format_docs).invoke('when does my money come back?')))\nprint('final answer :', rag_chain.invoke('when does my money come back?'))",
          "lang": "python",
          "label": "retriever as a Runnable — the canonical shape, real retrieval",
          "out": "context lane : '[1] Refunds are credited within 5-7 business days after approval.\\nDigital goods are non-refundable once downloaded.\\n[2] Shipping is free above 999 rupees and takes 3-5 days.'\nfinal answer : Based on the retrieved policy: refunds arrive in 5-7 business days [1]."
        },
        {
          "p": "The topic-3 canonical shape, now with a REAL retrieval lane. <code>as_retriever()</code> is the magic word: it wraps the vector store as a Runnable, so the retriever composes with everything — pipe it into <code>format_docs</code>, swap it for the reranking funnel from rag:5, batch it, stream around it, trace it in LangSmith. The two lanes feed the prompt exactly as designed: numbered context (citations the validator from rag:6 can check) plus the passthrough question. Swap the fake for <code>init_chat_model(...)</code> and this is a production RAG endpoint — with the same eval duties as every RAG you have built: the golden-set harness does not care which framework wrapped the retriever."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What the wrappers add — and what stays yours"
        },
        {
          "table": {
            "head": [
              "piece",
              "LangChain gives you",
              "still your job"
            ],
            "rows": [
              [
                "text splitters",
                "recursive/token/HTML/sentence implementations, length-function choice",
                "the chunking experiment and its golden set"
              ],
              [
                "vector stores",
                "uniform add/similarity_search/as_retriever over Chroma/Qdrant/FAISS/pgvector",
                "the engine choice, metadata schema, thresholds"
              ],
              [
                "retrievers",
                "Runnable interface, search_kwargs, multi-query/parent-document building blocks",
                "hybrid fusion, rerankers, per-category eval"
              ],
              [
                "prompts",
                "templates, placeholders, partials",
                "prompt engineering — every lesson of chapter 2"
              ],
              [
                "chains",
                "composition, streaming, fallbacks, tracing",
                "the architecture decisions and their tests"
              ]
            ],
            "cap": "The framework standardises plumbing; judgment stays with the engineer. Nothing in this table removes an eval."
          }
        },
        {
          "p": "The migration path from this topic's demo to production is short and known: replace the in-memory collection with your persistent one (vectordb:4), upgrade retrieval to hybrid+rerank behind the same Runnable interface (rag:5 — <code>as_retriever</code> accepts any retriever you build, including ones wrapping cross-encoders), swap the fake for a real provider with fallbacks (langchain:3), and bolt on the eval harness (rag:6) with LangSmith tracing (next topic) for production visibility. Each step swaps ONE Runnable; the expression — and the tests around it — survive intact. That swap-ability is the strongest argument for the framework: your RAG is a config change away from a better engine, not a rewrite."
        },
        {
          "kgrid": [
            {
              "i": "🗣️",
              "t": "Learn the dialect, keep the judgment",
              "d": "Splitter/wrapper/retriever are your hand-built pieces with better plumbing. The experiments and evals remain yours."
            },
            {
              "i": "🔌",
              "t": "as_retriever is the unlock",
              "d": "Any store becomes a Runnable — composable, batchable, streamable, traceable. Build funnels behind it."
            },
            {
              "i": "🧪",
              "t": "Chunk size is still an experiment",
              "d": "The demo merged chunks at size 120. Framework machinery ≠ correct parameters; run the rag:3 harness."
            },
            {
              "i": "♻️",
              "t": "Swap Runnables, not rewrites",
              "d": "Engine, model, retriever — each is one expression change when everything is a Runnable."
            }
          ]
        },
        {
          "iq": [
            {
              "q": "Why does the Embeddings interface have two methods, and when do they diverge?",
              "a": "embed_documents embeds corpus texts at INDEX time (batched, throughput-oriented); embed_query embeds the user question at SEARCH time (single, latency-oriented). They diverge for asymmetric models: bge/E5 want instruction prefixes on QUERIES only (\"Represent this sentence for searching relevant passages: …\"), and some models normalise one side differently. The two-method interface exists precisely so that asymmetry stays inside the adapter — the vector store calls the right method at the right time, and your prefix discipline never leaks into application code."
            },
            {
              "q": "Your LangChain RAG returns irrelevant chunks. Where do you look first — framework or pipeline?",
              "a": "Pipeline, every time: the framework is a wrapper around the SAME retrieval you have debugged by hand. Run the golden-set harness on the raw vector store (similarity_search directly), then on as_retriever with the same k — if both fail identically, the problem is chunking/embedding/thresholds (rag:3/rag:5 territory); if only the chain path fails, inspect what format_docs actually produced (print the compiled prompt — the context lane may be empty, mis-numbered, or overflowing). Framework bugs exist but are rare; pipeline bugs are the default diagnosis."
            },
            {
              "q": "How do you swap Chroma for Qdrant in this chain, concretely?",
              "a": "Three changes: the import (langchain-qdrant), the constructor (Qdrant.from_existing_collection or a client + collection name with your VectorParams), and — if the collection predates the wrapper — a re-embed or vector migration into it. The retriever interface hides the difference: as_retriever with search_kwargs k=2 becomes Qdrant's equivalent with its filter syntax for metadata. What does NOT survive automatically: distance conventions (Chroma distance vs Qdrant similarity — the vectordb:6 lesson), threshold-tuned refusal routing, and recall under filters — re-run the golden set before cutover, exactly as the vector-DB chapter prescribed."
            },
            {
              "q": "What is the difference between vs.similarity_search() and vs.as_retriever().invoke()?",
              "a": "Mechanically similar (embed query, ANN search, return Documents) — architecturally different: similarity_search is a store method (a dead end for composition), while as_retriever() returns a Runnable that composes into chains (parallel lanes, batching, streaming, fallbacks, tracing) and supports retriever-level policies — search_type (mmr for diversity, similarity_score_threshold for refusal routing), search_kwargs per call via configurable fields. Rule: call the store directly only in tests/debug; application code goes through retrievers so the retrieval seam stays swappable."
            },
            {
              "q": "Where do the rag:5 reranker and rag:7 patterns plug into this chain?",
              "a": "Behind the retriever, same interface: retriever = (base_retriever | rrf_fusion | cross_encoder_rerank) as one composed Runnable — the chain above does not change at all. Multi-query/HyDE similarly wrap the base retriever (expand the query, retrieve per variant, fuse). This is the payoff of Runnable-everything: advanced retrieval is a COMPOSITION concern, invisible to the generation stages. The eval harness remains the arbiter of which composed variant ships — the framework makes swapping cheap, the golden set makes it honest."
            }
          ]
        },
        {
          "hw": [
            "Build the full pipeline for YOUR corpus: splitter tuned by the rag:3 experiment, STEmbeddings adapter, Chroma, as_retriever, canonical chain with citation-format prompt. Report hit@3 on your golden set through the LangChain path.",
            "Implement a hybrid retriever as one Runnable (dense + BM25 + RRF from rag:5) behind as_retriever-style semantics, and swap it into the chain without touching the generation stages. Prove the swap by A/B-ing hit@3.",
            "Add parent-document retrieval: index children, return parents via a child→parent map Runnable. Measure answer faithfulness (rag:6 containment) child-only vs parent-return on 10 questions."
          ]
        }
      ],
      "check": [
        "A retriever returns good passages but citations disappear. Which intermediate result should you inspect?",
        "Formatted prompt context",
        "Only the final string length",
        "Formatting may discard metadata. Carry stable citation IDs through formatting and validate returned references.",
        1
      ],
      "quiz": [
        "RAG with LangChain",
        [
          "History is the selected set of past messages included in the current call.",
          "An output parser translates a response into a value the next program step understands.",
          "A retrieval chain obtains relevant documents and builds a grounded request using them."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 10,
        "guide": {
          "18": "Evaluate the arguments to RecursiveCharacterTextSplitter and call it before binding splitter. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate 'Refunds are credited within 5-7 business days after approval.\\… before assigning text. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate the arguments to splitter.split_text and call it before binding parts. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Bind p to each item of parts. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "31": "Evaluate the arguments to Chroma and call it before binding vs. Check the returned type. A function that mutates in place may return None.",
          "33": "Call vs.add_texts and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Evaluate the arguments to vs.similarity_search and call it before binding docs. Check the returned type. A function that mutates in place may return None.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to SentenceTransformer and call it before binding self.m. Check the returned type. A function that mutates in place may return None.",
          "13": "Return self.m.encode(texts).tolist() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Return self.m.encode([text])[0].tolist() to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "LangSmith Debugging",
      "definition": "A trace records related execution steps and timings so you can inspect where behaviour diverged.",
      "mins": 14,
      "tags": [
        "langsmith",
        "tracing",
        "callbacks",
        "observability",
        "debugging"
      ],
      "blocks": [
        {
          "p": "LLM apps fail in ways print-statements cannot follow: which retrieval round returned junk? how many tokens did that prompt really carry? which fallback tier served the request? <b>LangSmith</b> is the observability platform built for exactly these questions — trace trees of every run, token/cost accounting per feature, datasets and evals, prompt versioning. This topic builds the mental model with a local tracer (same data, no account needed), then maps it onto LangSmith's production surface."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "What a trace actually is"
        },
        {
          "code": "# Import callback tracer, fake chat model, and LCEL prompt/parser classes\nfrom langchain_core.callbacks import BaseCallbackHandler\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.prompts import ChatPromptTemplate\n# Import StrOutputParser and time for chain latency measurement\nfrom langchain_core.output_parsers import StrOutputParser\nimport time\n\n# Implement callback handler printing chain and LLM start/end timings\nclass LocalTracer(BaseCallbackHandler):\n    'Prints the same events LangSmith would record — locally, synchronously.'\n    def __init__(self):\n        self.t0 = None\n    # Capture chain start timestamp and log truncated input payload\n    def on_chain_start(self, serialized, inputs, **kw):\n        self.t0 = time.perf_counter()\n        print('CHAIN  start | inputs:', str(inputs)[:52])\n    # Log compiled prompts sent to the LLM and captured completion text\n    def on_llm_start(self, serialized, prompts, **kw):\n        print('LLM    start | compiled prompt:', str(prompts)[:64])\n    def on_llm_end(self, response, **kw):\n        print('LLM    end   | output:', repr(response.generations[0][0].text[:40]))\n    # Compute and print total chain execution latency in milliseconds\n    def on_chain_end(self, outputs, **kw):\n        print(f'CHAIN  end   | {(time.perf_counter()-self.t0)*1000:.1f} ms')\n\n# Build sample prompt | fake LLM | string parser chain\nllm = FakeListChatModel(responses=['Refunds arrive in 5-7 business days [1].'])\nchain = (ChatPromptTemplate.from_template('Context: {context}\\nQ: {question}')\n         | llm | StrOutputParser())\n\n# Invoke chain with LocalTracer callback and 'support-rag' run tag\nresult = chain.invoke({'context': 'Refunds are credited within 5-7 business days.',\n                       'question': 'How long does a refund take?'},\n                      config={'callbacks': [LocalTracer()], 'tags': ['support-rag']})\nprint('final:', result)",
          "lang": "python",
          "label": "the run tree, printed live",
          "out": "CHAIN  start | inputs: {'context': 'Refunds are credited within 5-7 busines\nCHAIN  start | inputs: {'context': 'Refunds are credited within 5-7 busines\nCHAIN  end   | 0.2 ms\nLLM    start | compiled prompt: ['Human: Context: Refunds are credited within 5-7 business days.\nLLM    end   | output: 'Refunds arrive in 5-7 business days [1].'\nCHAIN  start | inputs: content='Refunds arrive in 5-7 business days [1].' a\nCHAIN  end   | 0.9 ms\nCHAIN  end   | 0.9 ms\nfinal: Refunds arrive in 5-7 business days [1]."
        },
        {
          "p": "That event stream IS a trace: chain spans wrapping the LLM call, each with inputs, outputs, timing and the tags from config (the sequence emits its own spans — in LangSmith the same events render as one hierarchical tree). LangSmith is this, made durable and queryable: every invocation becomes a run in a project timeline — open any failing answer, see the exact compiled prompt, the retrieved documents, the token counts, the latency per stage, which fallback tier fired. The local tracer you just ran is not a toy: it is the same callback contract LangSmith implements, useful in CI (assert on intermediate events: 'the retriever returned 3 docs', 'the prompt stayed under 2k tokens') and offline debugging. The callback config is also the universal hook: <code>config={'callbacks': [...], 'tags': [...], 'metadata': {...}}</code> attaches to any Runnable invocation."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Debugging with traces: symptom → where to look"
        },
        {
          "table": {
            "head": [
              "symptom",
              "trace evidence to open",
              "usual culprit"
            ],
            "rows": [
              [
                "answer ignores the retrieved docs",
                "the LLM run: compiled prompt has an empty or tiny context lane?",
                "retriever returned 0-1 docs; k too small; filter too strict"
              ],
              [
                "correct retrieval, wrong answer",
                "prompt looks right, output wrong",
                "grounding instruction weak; model tier too low; temperature high"
              ],
              [
                "latency spikes",
                "child run durations: rerank vs LLM vs retriever",
                "reranker candidates too many; cold vector store; retry storms"
              ],
              [
                "token costs doubled this week",
                "token counts per run, per tag",
                "prompt bloat: history growth, docs grew, tool schemas added"
              ],
              [
                "fallback fires constantly",
                "which model span served each run",
                "primary rate-limited (retry logs) or crashing on a prompt pattern"
              ],
              [
                "quality differs per tenant",
                "metadata-filtered run comparison",
                "per-tenant corpora drift; one tenant with junk dominating"
              ]
            ],
            "cap": "The discipline: reproduce → open the trace → read the evidence in order (retriever output → compiled prompt → model output) → fix the stage that owns the failure."
          }
        },
        {
          "p": "Traces turn arguments into readings. The most common production argument — 'the model is worse this week' — dies in ten seconds when the trace shows the retrieved context changed (corpus drift) or the compiled prompt grew 40% (someone added a tool schema). Note what the table builds on: tags and metadata from EVERY invocation (langchain:1's discipline) — without per-feature tags, traces are a scroll of anonymous runs; with them, cost per feature, latency per tenant, and quality per category are all filter queries. Observability is 10% tracer and 90% labeling discipline."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The LangSmith surface beyond tracing"
        },
        {
          "p": "Tracing is the entry; the platform's real leverage is closing the loop. <b>Datasets & experiments</b>: your golden sets (llm:7, rag:6) live as versioned datasets; every pipeline change runs as an experiment with scores side-by-side — the A/B discipline, hosted. <b>Eval wiring</b>: evaluators (containment, LLM-judge, custom Runnables) run against traces, so production failures can be replayed into the eval suite with one click. <b>Prompt hub/versioning</b>: prompts as versioned artifacts with commit history — the prompt-PR process from prompting:7, with rollbacks. <b>Monitoring</b>: dashboards over production runs (escape-hatch rate, p95 latency, cost per feature) — the operational metrics layer from rag:6. Setup is two env vars (<code>LANGSMITH_TRACING=true</code>, <code>LANGSMITH_API_KEY=...</code> — on Windows: <code>set LANGSMITH_TRACING=true</code>) and every Runnable in your app starts reporting. The honest cost side: traces include your prompts and completions — for sensitive deployments, run self-hosted alternatives or scrub PII in callbacks; observability and confidentiality are a design pair, not a default."
        },
        {
          "kgrid": [
            {
              "i": "🔍",
              "t": "A trace is the run tree",
              "d": "Root chain → child runs, each with inputs/outputs/timing/tokens. LangSmith makes it durable and queryable; callbacks make it yours anywhere."
            },
            {
              "i": "🏷️",
              "t": "Tag discipline is 90% of observability",
              "d": "tags + metadata per invocation turn traces into cost-per-feature and quality-per-category queries."
            },
            {
              "i": "🧪",
              "t": "Datasets close the loop",
              "d": "Golden sets as versioned datasets, experiments side-by-side, production failures replayed into evals."
            },
            {
              "i": "🔒",
              "t": "Traces carry secrets",
              "d": "Prompts and completions land in the platform. PII scrubbing or self-hosting for sensitive lanes — design it, do not assume it."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Debug order: retriever → prompt → model",
            "text": "When an answer is wrong, open the trace and read DOWN the tree: (1) what did the retriever return (junk in = junk out)? (2) what did the compiled prompt actually say (is the context there, numbered, complete)? (3) what did the model receive vs return (grounding failure, format failure)? This order mirrors causality — most 'model quality' complaints die at step 1 or 2, which is why the retrieval evals (rag:6) and the mechanical faithfulness checks exist before any judge model enters the room."
          }
        },
        {
          "iq": [
            {
              "q": "What does LangSmith give you that a logging statement inside your chain does not?",
              "a": "Structure and durability: logging gives you lines; traces give you a TREE — parent/child runs with typed inputs/outputs, timing per span, token counts, and the ability to query across thousands of runs (all runs tagged support-rag where fallback fired, p95 latency per feature this week). Plus: replay (re-run a failed trace against a fixed pipeline), datasets/experiments (the golden-set loop), and zero code changes per new view. Logging answers \"what happened in THIS run\"; tracing answers \"what is happening across all runs\" — you need both, and the trace subsumes the log line."
            },
            {
              "q": "Your RAG answers degraded this week with zero code changes. Walk the trace-based diagnosis.",
              "a": "Filter the project to support-rag runs, compare this week vs last: (1) token counts per run — grew? something in the corpus/history grew (context bloat). (2) retriever outputs — same docs retrieved? corpus drift, an ingestion job ran, or embeddings changed. (3) model spans — same model/version served? vendor update or fallback tier shift. (4) latency shape — new slow stage (a reranker added by a teammate). Each hypothesis is one filtered query; the trace timeline is the diff. This is the same measured-change discipline as every eval in the book, pointed at production."
            },
            {
              "q": "How do callbacks power CI tests without LangSmith?",
              "a": "The LocalTracer pattern: attach a custom handler that ASSERTS on events — retriever returned ≥3 docs, prompt token count under budget, no fallback fired, output matched the fake's canned response. Failing tests print the exact event stream where reality diverged. The same handlers double as PII scrubbers for production (mutate inputs before they reach the platform) and as cost meters (accumulate usage_metadata per tag). Callbacks are the framework's official observability seam — your CI and LangSmith are two consumers of the same contract."
            },
            {
              "q": "What belongs in tags vs metadata vs run_name, and why does the distinction matter?",
              "a": "run_name: the human-readable identity of the RUN TYPE (\"classify-ticket\", \"rag-answer\") — your primary filter and dashboard grouping. tags: coarse cross-cutting labels you filter by (feature name, environment, experiment variant — low cardinality). metadata: structured per-run facts you query by exact value (tenant_id, model_version, doc_count — high cardinality). Getting this wrong is why teams \"cannot find anything\" in trace platforms: tenant IDs as tags create thousands of ungroupable tags; feature names as metadata make per-feature dashboards a query nightmare. Low-cardinality → tags, high-cardinality → metadata, identity → run_name."
            },
            {
              "q": "Design the observability plan for a RAG product launch: what is traced, what is alerted, what is reviewed?",
              "a": "Traced: every run with run_name per feature, tags for env/variant, metadata for tenant/model-version/doc-count; token usage and stage latencies recorded per span. Alerted (dashboards with thresholds): escape-hatch rate spike, p95 latency per stage, cost per feature per day, fallback-fire rate, error rate. Reviewed (human, sampled): 20 answers/week per feature against their traces (faithfulness spot-checks feeding rag:6's golden set), every production incident replayed into the eval suite. Not traced raw: PII lanes — scrub in callbacks or exclude. The plan is the rag:6 harness plus the llm:6 cost model, wired to live data."
            }
          ]
        },
        {
          "hw": [
            "Extend LocalTracer: add on_retriever_start/end (log query + doc count) and a PII scrubber that masks email patterns in every logged input. Run it over your langchain:6 RAG chain.",
            "Write a CI assertion test with a callback handler: your RAG chain must (a) retrieve ≥2 docs, (b) compile a prompt under 1,500 tokens, (c) never fire the fallback. Make it fail on a deliberately broken retriever and prove the event stream pinpoints the stage.",
            "Set up LangSmith (or the local equivalent): tag three feature lanes differently, run 20 invocations, and produce the cost-per-feature and p95-latency-per-feature summary the tagging discipline makes possible."
          ]
        }
      ],
      "check": [
        "A trace includes user documents. What should be decided before recording it?",
        "Redaction, access and retention",
        "Only the trace colour",
        "Debugging records can duplicate sensitive content. Log the minimum necessary diagnostic information.",
        1
      ],
      "quiz": [
        "LangSmith Debugging",
        [
          "History is the selected set of past messages included in the current call.",
          "A trace records related execution steps and timings so you can inspect where behaviour diverged.",
          "A tool exposes a callable operation. An agent can select a tool while application code controls execution."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 12,
        "guide": {
          "27": "Evaluate the arguments to FakeListChatModel and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "28": "Compute ChatPromptTemplate.from_template('Context: {context}\\nQ: {quest… and StrOutputParser() before applying BitOr. Track units or tensor dimensions, then write the result beside chain.",
          "32": "Evaluate the arguments to chain.invoke and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate None before assigning self.t0. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Evaluate the arguments to time.perf_counter and call it before binding self.t0. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Test a chain with a fake model",
      "definition": "A test double provides controlled responses without relying on a live model or network.",
      "blocks": [
        {
          "p": "A retrieval chain loses document IDs after a prompt edit. Replace network-dependent steps with small test doubles. Verify the messages crossing each boundary and require that the returned source ID belongs to the supplied context. The same contract applies when composing real runnables."
        },
        {
          "flow": [
            [
              "Retrieve",
              "Two ID-text pairs"
            ],
            [
              "Format",
              "Keep ID beside content"
            ],
            [
              "Invoke",
              "Fake records prompt"
            ],
            [
              "Validate",
              "Reject unknown ID"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The model is passed in as a callable so the test owns its output. A spy also saves the actual input. The first assertion catches a formatter that drops IDs. The second check catches a fabricated reference even when its JSON parses correctly."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "langchain"
        },
        {
          "code": "# Define mock knowledge base docs and call-log list for prompt verification\nimport json\ndocs = {\"D1\":\"Returns within 14 days\", \"D2\":\"Shipping takes 3 days\"}\ncalls = []\n# Format docs as [ID] context, invoke model, and validate cited source ID\ndef chain(question, invoke):\n    context = \"\\n\".join(f\"[{k}] {v}\" for k,v in docs.items())\n    reply = json.loads(invoke(question+\"\\n\"+context))\n    # Reject hallucinated citations not present in docs dictionary\n    if reply[\"source\"] not in docs:\n        raise ValueError(\"unknown citation\")\n    return reply[\"answer\"]\n\n# Define deterministic fake model recording prompts and returning valid JSON\ndef fake(prompt):\n    calls.append(prompt)\n    return '{\"source\":\"D1\",\"answer\":\"14 days\"}'\n\n# Verify valid citation path passes and prompt contains formatted context\nprint(chain(\"Return window?\",fake))\nassert \"[D1] Returns\" in calls[0]\ntry:\n    # Confirm unknown citation D9 raises ValueError instead of silently passing\n    chain(\"Return window?\",lambda _: '{\"source\":\"D9\",\"answer\":\"7\"}')\nexcept ValueError:\n    print(\"Invalid source blocked\")\n# Fail test if invalid citation bypasses validation gate\nelse:\n    raise AssertionError(\"unknown source accepted\")",
          "lang": "python",
          "label": "lab_langchain.py",
          "out": "14 days\nInvalid source blocked"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "With a runnable chain, wrap the retriever and model behind small adapters mapping to these same input and output shapes. Test formatting and parsing independently, then keep a small integration suite for the actual provider. A fake cannot measure hallucination rate, semantic relevance or model drift."
        },
        {
          "task": "Return a valid ID with an incorrect answer. Why does this code accept it, and what extra test belongs above it?",
          "solution": "Membership checks only grounding metadata. Compare claims to the cited text with reviewed reference cases. Keep this independent from the structural contract."
        },
        {
          "bridge": "prompting:6",
          "name": "Prompt Chaining",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "dependency injection",
        "test doubles",
        "contract testing"
      ],
      "check": [
        "What evidence does calls[0] supply?",
        "The exact formatted input seen by the fake",
        "The accuracy of a live model",
        "A spy records the invocation boundary. It cannot establish the behaviour of a different component.",
        1
      ],
      "quiz": [
        "Test a chain with a fake model",
        [
          "LangChain provides interfaces and components for composing language-model applications.",
          "A test double provides controlled responses without relying on a live model or network.",
          "An output parser translates a response into a value the next program step understands."
        ],
        1
      ],
      "transfer": [
        "A chain makes one retrieval and two model calls per input. Only the second model step retries once on each of 3 inputs. How many model calls total?",
        "Limit retries to the failing step.",
        9.0,
        "3 × (1+2) = 9. Retrying the whole chain would make 12 model calls and repeat retrieval, possibly changing the evidence."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate {'D1': 'Returns within 14 days', 'D2': 'Shipping takes 3 days'} before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate [] before assigning calls. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "The invariant is '[D1] Returns' in calls[0]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "6": "Evaluate the arguments to '\\n'.join and call it before binding context. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to json.loads and call it before binding reply. Check the returned type. A function that mutates in place may return None.",
          "9": "Enter this branch only if reply['source'] not in docs is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "11": "Return reply['answer'] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Call calls.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Return '{\"source\":\"D1\",\"answer\":\"14 days\"}' to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Call chain and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Stop the normal path with AssertionError('unknown source accepted'). Follow the nearest matching handler and check what state has already been written.",
          "10": "Stop the normal path with ValueError('unknown citation'). Follow the nearest matching handler and check what state has already been written.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
