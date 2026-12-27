registerChapter({
  "id": "evidence",
  "name": "Advanced retrieval and evidence design",
  "desc": "Diagnose a missing answer from document parsing through ranking and citation verification.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Diagnose a missing answer from document parsing through ranking and citation verification. Three synthetic queries have one relevant document each. Two ranked systems disagree. Fuse by reciprocal rank and examine cases where one system loses its best hit. A mean improvement can conceal a regression.",
    "Add a fourth case where both lists omit the relevant item. Report recall at two and MRR separately. Compare against each individual system.",
    "Parse sources → Retrieve candidates → Rank evidence → Check claims",
    "rag:1",
    "vectordb:2"
  ],
  "lessons": [
    {
      "title": "Preserve meaning when splitting documents",
      "definition": "Parsing recovers text, reading order and structural elements from source files. Chunking divides material into units small enough to retrieve and reason over.",
      "mins": 18,
      "tags": [
        "Document parsing",
        "Chunking",
        "Contextual retrieval",
        "Parent-child chunks"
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
                "Document parsing",
                "Parsing recovers text, reading order and structural elements from source files."
              ],
              [
                "Chunking",
                "Chunking divides material into units small enough to retrieve and reason over."
              ],
              [
                "Contextual retrieval",
                "Contextual retrieval adds disambiguating information such as a section heading before indexing."
              ],
              [
                "Parent-child chunks",
                "Parent-child retrieval matches a small passage but returns a larger surrounding section."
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
          "p": "Two manuals contain “Valid for 30 days”. With no heading, a search can confuse warranties and returns. Prefix the child with its verified section title and keep a link to the parent. Expand to the full section for exclusions, then remove duplicate parents before packing the prompt."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Read heading"
            ],
            [
              "Process",
              "Index child"
            ],
            [
              "Check",
              "Resolve parent"
            ],
            [
              "Result",
              "Fetch exclusions"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Deduplicate chunk hits back to unique parent document IDs in order\nparents = {\"c1\":\"returns\",\"c2\":\"returns\",\"c3\":\"warranty\"}\nprint(list(dict.fromkeys(parents[k] for k in [\"c1\",\"c2\",\"c3\"])))",
          "out": "['returns', 'warranty']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Measure both extraction fidelity and retrieval quality. If parsing loses a table heading, a perfect search engine can still return an ambiguous number. Keep page coordinates and test a sample of rendered sources against recovered rows before tuning search."
        },
        {
          "task": "What if a parent section joins public policy and restricted notes?",
          "solution": "Split at access boundaries or construct a permitted view before expansion. Child access cannot authorize unrelated parent content."
        },
        {
          "bridge": "rag:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you index a complex PDF?",
              "a": "Check reading order, preserve table headers and coordinates, use OCR where needed and verify answers against rendered pages."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A five-step plan calls the same lookup repeatedly. Give a stop condition.",
          "solution": "Track normalized arguments, result revisions and remaining budget. Stop on an identical call with unchanged state and ask which missing input would change the outcome."
        },
        {
          "bridge": "retrievalstudio:0",
          "name": "Parse PDFs, HTML, Markdown and DOCX"
        }
      ],
      "check": [
        "Which metadata helps recover a missing exception?",
        "Parent section ID and source span",
        "Vector dimension alone",
        "A nearby exception may never occur in the retrieved child. Keep both precise offsets and access-controlled parent text.",
        0
      ],
      "quiz": [
        "Contextual retrieval",
        [
          "Parsing recovers text, reading order and structural elements from source files.",
          "Chunking divides material into units small enough to retrieve and reason over.",
          "Contextual retrieval adds disambiguating information such as a section heading before indexing."
        ],
        2
      ],
      "extra": [
        "Contextual retrieval",
        "Contextual retrieval adds disambiguating information such as a section heading before indexing.",
        [
          "Parsing recovers text, reading order and structural elements from source files.",
          "Chunking divides material into units small enough to retrieve and reason over.",
          "Parent-child retrieval matches a small passage but returns a larger surrounding section."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate {'c1': 'returns', 'c2': 'returns', 'c3': 'warranty'} before assigning parents. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Build a comparable search space",
      "definition": "An embedding maps an item to coordinates learned for a retrieval objective. Cosine divides the dot product by both lengths and requires nonzero vectors.",
      "mins": 18,
      "tags": [
        "Embeddings",
        "Cosine similarity",
        "Vector databases",
        "pgvector"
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
                "Embeddings",
                "An embedding maps an item to coordinates learned for a retrieval objective."
              ],
              [
                "Cosine similarity",
                "Cosine divides the dot product by both lengths and requires nonzero vectors."
              ],
              [
                "Vector databases",
                "A vector store associates embeddings with stable IDs, content and metadata."
              ],
              [
                "pgvector",
                "pgvector offers vector distance operators within PostgreSQL alongside relational filters."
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
          "p": "With query (1,0), candidate A (2,2) has a larger dot product than B (1,0). Cosine ranks B first because it points in exactly the same direction. Record the metric and model version at index creation. Replacing an encoder can invalidate comparisons even if dimensions match."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Query vector"
            ],
            [
              "Process",
              "Compute dot"
            ],
            [
              "Check",
              "Divide by norms"
            ],
            [
              "Result",
              "Compare ranks"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compare raw dot product against length-normalized cosine similarity\nfrom math import hypot\nfor x,y in [(2,2),(1,0)]:\n    print(\"dot\", x, \"cosine\", round(x/hypot(x,y),3))",
          "out": "dot 2 cosine 0.707\ndot 1 cosine 1.0"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Use the same metric for corpus evaluation and online searches. If both vectors have unit norm, squared Euclidean distance equals 2 minus twice their dot product. The smallest distance then yields the same order as the largest dot product."
        },
        {
          "task": "A normalized pair has dot product .8. What is its squared distance?",
          "solution": "2 − 2 × .8 = .4. This shortcut depends on unit length. Define a separate handling rule for a zero vector."
        },
        {
          "bridge": "rag:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "iq": [
            {
              "q": "When normalize vectors?",
              "a": "Match the encoder’s training objective. Unit vectors make dot product equal cosine, but discarding length can lose useful information."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A user asks to remove saved preferences. Which stores need verification?",
          "solution": "Delete the primary item, derived embeddings and caches. Re-run a fresh conversation and verify that retrieval excludes the removed preference."
        },
        {
          "bridge": "retrievalstudio:2",
          "name": "Qdrant and PostgreSQL with pgvector"
        }
      ],
      "check": [
        "Which document wins by cosine?",
        "B with score 1",
        "A because its length is larger",
        "Length contributes to raw dot product. Test both metrics against judged relevance before committing to one.",
        0
      ],
      "quiz": [
        "Vector databases",
        [
          "A vector store associates embeddings with stable IDs, content and metadata.",
          "An embedding maps an item to coordinates learned for a retrieval objective.",
          "Cosine divides the dot product by both lengths and requires nonzero vectors."
        ],
        0
      ],
      "extra": [
        "Vector databases",
        "A vector store associates embeddings with stable IDs, content and metadata.",
        [
          "An embedding maps an item to coordinates learned for a retrieval objective.",
          "Cosine divides the dot product by both lengths and requires nonzero vectors.",
          "pgvector offers vector distance operators within PostgreSQL alongside relational filters."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "2": "Bind (x, y) to each item of [(2, 2), (1, 0)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Recover exact identifiers and semantic matches",
      "definition": "HNSW navigates layered neighbour graphs to trade search work against approximate recall. Metadata filters constrain candidates by fields such as access, language and revision.",
      "mins": 18,
      "tags": [
        "HNSW index",
        "Metadata filters",
        "BM25",
        "Hybrid search"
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
                "HNSW index",
                "HNSW navigates layered neighbour graphs to trade search work against approximate recall."
              ],
              [
                "Metadata filters",
                "Metadata filters constrain candidates by fields such as access, language and revision."
              ],
              [
                "BM25",
                "BM25 rewards matching query terms with rarity weighting, saturation and length normalization."
              ],
              [
                "Hybrid search",
                "Hybrid retrieval combines lexical and vector evidence, often by fusing ranks."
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
          "p": "Search for error AX17 and its paraphrase “login loop”. Keyword retrieval finds the identifier. Vector retrieval finds descriptions. Reciprocal rank fusion gives an item at rank r a contribution of 1/(60+r) per list. A shared second-place item can beat an item found once at rank one. Enforce the same access policy in both paths."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Exact-code list"
            ],
            [
              "Process",
              "Meaning-based list"
            ],
            [
              "Check",
              "Sum reciprocal ranks"
            ],
            [
              "Result",
              "B wins twice"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Fuse two ranked lists using Reciprocal Rank Fusion (RRF, k=60)\nscores = {}\nfor ranking in [[\"A\",\"B\"],[\"C\",\"B\"]]:\n    for r,key in enumerate(ranking,1):\n        # Accumulate 1/(60+rank) score for each retrieved document\n        scores[key] = scores.get(key,0) + 1/(60+r)\n# Sort documents descending by accumulated RRF score\nprint(sorted(scores,key=scores.get,reverse=True))",
          "out": "['B', 'A', 'C']"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "To separate embedding errors from index approximation, run exhaustive nearest-neighbour search on a manageable snapshot. Compare HNSW hits against those exact neighbours and separately against human relevance labels. Exact neighbours can still be unhelpful answers."
        },
        {
          "task": "Exact search finds a needed paragraph at rank two but the approximate index omits it. Which change would you try first?",
          "solution": "Hold embeddings and filters fixed. Increase the query exploration budget, then measure recall and p95 latency together before changing the encoder."
        },
        {
          "bridge": "rag:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "iq": [
            {
              "q": "Why can filtered search return too few results?",
              "a": "Filtering a short approximate candidate list can remove most hits. Compare prefiltered search or expanded exploration under identical permissions."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "An MCP server introduces a new write tool. How do you keep an existing reader read-only?",
          "solution": "Compare inventory against a pinned allowlist. Exercise a denied request in the host and verify the server receives no write call."
        },
        {
          "bridge": "retrievalstudio:1",
          "name": "BM25, dense retrieval and cross-encoder reranking"
        }
      ],
      "check": [
        "Can a reranker rescue a document missing from both lists?",
        "Expand or repair candidate retrieval",
        "Just rescore the empty candidate set",
        "Reranking reorders available evidence. Compare approximate search against exact search with the same filters to localize the loss.",
        0
      ],
      "quiz": [
        "BM25",
        [
          "BM25 rewards matching query terms with rarity weighting, saturation and length normalization.",
          "HNSW navigates layered neighbour graphs to trade search work against approximate recall.",
          "Metadata filters constrain candidates by fields such as access, language and revision."
        ],
        0
      ],
      "extra": [
        "BM25",
        "BM25 rewards matching query terms with rarity weighting, saturation and length normalization.",
        [
          "HNSW navigates layered neighbour graphs to trade search work against approximate recall.",
          "Metadata filters constrain candidates by fields such as access, language and revision.",
          "Hybrid retrieval combines lexical and vector evidence, often by fusing ranks."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {} before assigning scores. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind ranking to each item of [['A', 'B'], ['C', 'B']]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Bind (r, key) to each item of enumerate(ranking, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Compute scores.get(key, 0) and 1 / (60 + r) before applying Add. Track units or tensor dimensions, then write the result beside scores[key]."
        }
      }
    },
    {
      "title": "Rewrite queries without inventing evidence",
      "definition": "A reranker evaluates a short candidate list against the original question in more detail. Query rewriting resolves ambiguity or adds search terms while preserving constraints.",
      "mins": 23,
      "tags": [
        "Reranking",
        "Query rewriting",
        "HyDE",
        "Citations"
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
                "Reranking",
                "A reranker evaluates a short candidate list against the original question in more detail."
              ],
              [
                "Query rewriting",
                "Query rewriting resolves ambiguity or adds search terms while preserving constraints."
              ],
              [
                "HyDE",
                "HyDE embeds a hypothetical answer to retrieve real documents. The generated text is only a search aid."
              ],
              [
                "Citations",
                "A citation points to the actual source span supporting a specific claim."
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
          "p": "After “How about France?” keep the previous product, update the region and retain the original question. A hypothetical answer guesses 14 days but the actual manual states 30. Use the guess to search only. Match each final claim to a retrieved source and verify the number, jurisdiction and effective date."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Original question"
            ],
            [
              "Process",
              "Resolve region"
            ],
            [
              "Check",
              "Retrieve FR v3"
            ],
            [
              "Result",
              "Verify 30 days"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Check extracted claims strictly against authoritative source values\ndocs = {\"fr-v3\":30}\nclaims = [(\"fr-v3\",14),(\"fr-v3\",30),(\"guess\",14)]\nprint([docs.get(k)==days for k,days in claims])",
          "out": "[False, True, False]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Trace a final answer as atomic claims. Each claim should have a permitted document, a locatable span and a support judgement. Contradictions need a version or authority rule. If two equally current policies disagree, surface the conflict rather than picking the better-written passage."
        },
        {
          "task": "A response has three claims and only two have supporting spans. What fraction is supported?",
          "solution": "Two thirds. If the third is a binding deadline, even a high average can be unacceptable. Remove the claim or request verification."
        },
        {
          "bridge": "rag:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "h": "When two paths disagree"
        },
        {
          "p": "A graph can connect an order to its plan and that plan to a return window. Suppose order O7 used Basic when purchased, then moved to Pro. “What did O7 qualify for on purchase day?” requires the historical edge. Current membership answers a different question."
        },
        {
          "p": "Represent every edge with tenant, stable source ID, revision and an interval [valid_from, valid_to). Apply the requested business time to each edge, then enforce present-day permission to read historical records. Bound depth and visited nodes. A graph path is useful only if every relation can be cited."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Basic ends exactly when Pro starts on day 8. Which plan applies on day 8? What if the historical source is now revoked?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "The half-open interval selects Pro. A revoked source cannot support the response even for an older query. Return insufficient authorized evidence. Keep the path and citations out of shared caches."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Why generate a hypothetical passage?",
              "a": "A passage-like representation can better match indexed documents. Retrieve real sources and keep invented details out of the final evidence."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "Two agents issue revision 7 with distinct attachments. Design a retry response.",
          "solution": "Store both conflicting digests for review. Accept a byte-identical retry once. Require the authoritative producer to reconcile and publish revision 8."
        },
        {
          "bridge": "agentsstudio:1",
          "name": "Coordinate evidence workers"
        }
      ],
      "check": [
        "A citation ID exists. Is the claim supported?",
        "Check its exact meaning against the passage",
        "Existence of the ID proves support",
        "An existing document can contradict a claim. A useful audit separates valid references from entailment.",
        1
      ],
      "quiz": [
        "HyDE",
        [
          "A citation points to the actual source span supporting a specific claim.",
          "HyDE embeds a hypothetical answer to retrieve real documents. The generated text is only a search aid.",
          "Query rewriting resolves ambiguity or adds search terms while preserving constraints."
        ],
        1
      ],
      "extra": [
        "HyDE",
        "HyDE embeds a hypothetical answer to retrieve real documents. The generated text is only a search aid.",
        [
          "A reranker evaluates a short candidate list against the original question in more detail.",
          "Query rewriting resolves ambiguity or adds search terms while preserving constraints.",
          "A citation points to the actual source span supporting a specific claim."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate {'fr-v3': 30} before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate [('fr-v3', 14), ('fr-v3', 30), ('guess', 14)] before assigning claims. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Evaluate multi-hop evidence",
      "definition": "GraphRAG uses linked entities or graph summaries to find relationships across sources. Agentic retrieval lets a controller decide when to search again, subject to limits.",
      "mins": 18,
      "tags": [
        "GraphRAG",
        "Agentic RAG",
        "Recall@k",
        "MRR & nDCG"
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
                "GraphRAG",
                "GraphRAG uses linked entities or graph summaries to find relationships across sources."
              ],
              [
                "Agentic RAG",
                "Agentic retrieval lets a controller decide when to search again, subject to limits."
              ],
              [
                "Recall@k",
                "Recall at k divides retrieved relevant items by all judged relevant items."
              ],
              [
                "MRR &amp; nDCG",
                "Reciprocal rank uses the first relevant position. nDCG compares discounted graded gain with ideal ordering."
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
          "p": "A product belongs to a plan and the plan defines eligibility. A question needs both documents. In [noise, product, plan], recall at three is 1 and reciprocal rank is .5. For binary gains the discounted score is 1/log₂3 + 1/log₂4. Divide by the ideal score 1 + 1/log₂3. Average reciprocal ranks across queries for MRR."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Product lookup"
            ],
            [
              "Process",
              "Resolve plan"
            ],
            [
              "Check",
              "Find eligibility"
            ],
            [
              "Result",
              "Score complete evidence"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compute Normalized DCG (nDCG) ratio against ideal relevance order\nfrom math import log2\ngain = lambda xs: sum(v/log2(i+2) for i,v in enumerate(xs))\nprint(round(gain([0,1,1])/gain([1,1,0]),3))",
          "out": "0.693"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "For nDCG use explicit gains and discounts. With two equally relevant documents in positions two and three, DCG is about 1.131. The ideal order gives about 1.631. Their ratio is about .693. State how queries without a judged positive enter your average."
        },
        {
          "sim": "recallAI"
        },
        {
          "task": "Can a rank-one hit still fail a comparison question?",
          "solution": "Yes. If the user asked about both plans, require support for both. Report all-required-facts coverage alongside the first-hit metric."
        },
        {
          "bridge": "rag:1",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you separate retrieval and generation metrics?",
              "a": "Recall measures evidence coverage, MRR first relevant position and faithfulness claim support. Also measure answer correctness."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A reviewer edits the recipient after approval. Which invariant should reject execution?",
          "solution": "Bind approval to recipient, amount, operation, identity and expiry. Change each in a test and verify there is no ledger entry."
        },
        {
          "bridge": "retrievalstudio:3",
          "name": "Measure support, ranking and refusals"
        }
      ],
      "check": [
        "One hop is found at rank one. Is the two-hop answer complete?",
        "Require both supporting facts",
        "Reciprocal rank of 1 proves completeness",
        "Good first-hit rank can hide missing evidence. Track complete evidence sets and impose a maximum number of retrieval rounds.",
        1
      ],
      "quiz": [
        "Recall@k",
        [
          "Reciprocal rank uses the first relevant position. nDCG compares discounted graded gain with ideal ordering.",
          "Recall at k divides retrieved relevant items by all judged relevant items.",
          "Agentic retrieval lets a controller decide when to search again, subject to limits."
        ],
        1
      ],
      "extra": [
        "Recall@k",
        "Recall at k divides retrieved relevant items by all judged relevant items.",
        [
          "GraphRAG uses linked entities or graph summaries to find relationships across sources.",
          "Agentic retrieval lets a controller decide when to search again, subject to limits.",
          "Reciprocal rank uses the first relevant position. nDCG compares discounted graded gain with ideal ordering."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "2": "Evaluate lambda xs: sum((v / log2(i + 2) for i, v in enumerate(xs))) before assigning gain. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Compare hybrid retrieval with a lexical baseline",
      "definition": "A paired retrieval experiment uses the same judged queries for both systems and records per-query wins and losses.",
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
          "p": "Three synthetic queries have one relevant document each. Two ranked systems disagree. Fuse by reciprocal rank and examine cases where one system loses its best hit. A mean improvement can conceal a regression."
        },
        {
          "flow": [
            [
              "Step 1",
              "Freeze judgments"
            ],
            [
              "Step 2",
              "Retrieve twice"
            ],
            [
              "Step 3",
              "Merge ranks"
            ],
            [
              "Step 4",
              "Score per query"
            ],
            [
              "Step 5",
              "Inspect misses"
            ]
          ]
        },
        {
          "setup": "evidence"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "# Combine two ranked lists using Reciprocal Rank Fusion (RRF)\ndef fuse(a,b):\n    points = {}\n    for ranking in [a,b]:\n        # Award 1/(60+rank) score per unique document position\n        for rank,k in enumerate(dict.fromkeys(ranking),1):\n            points[k] = points.get(k,0) + 1/(60+rank)\n    return sorted(points,key=lambda k:(-points[k],k))\n# Compute reciprocal rank (1/rank) for the gold document ID\ndef rr(xs, gold):\n    return 1/(1+xs.index(gold)) if gold in xs else 0\n# Evaluate single retrievers vs fused Mean Reciprocal Rank (MRR)\ntests = [(\"a\",[\"a\",\"z\"],[\"x\",\"z\"]),\n         (\"b\",[\"x\",\"b\"],[\"b\",\"y\"]),\n         (\"c\",[\"z\"],[\"c\",\"z\"])]\n# Initialize cumulative reciprocal rank totals across test queries\ntotals = [0.,0.,0.]\n# Accumulate per-query reciprocal ranks and print MRR summary\nfor gold,a,b in tests:\n    values = [rr(xs,gold) for xs in (a,b,fuse(a,b))]\n    print(gold,values)\n    # Accumulate single-retriever and fused reciprocal ranks\n    totals = [t+v for t,v in zip(totals,values)]\nprint(\"MRR\", [round(t/len(tests),3) for t in totals])\n# Verify empty ranking edge cases return 0 and []\nassert rr([], \"a\") == 0 and fuse([],[]) == []",
          "out": "a [1.0, 0, 0.5]\nb [0.5, 1.0, 1.0]\nc [0, 1.0, 0.5]\nMRR [0.5, 0.667, 0.667]"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "Two lists can strongly promote the same irrelevant result. Add a case where the shared result is wrong."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Add a fourth case where both lists omit the relevant item. Report recall at two and MRR separately. Compare against each individual system."
        },
        {
          "bridge": "vectordb:2",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://github.com/pgvector/pgvector"
          ]
        },
        {
          "iq": [
            {
              "q": "How do you benchmark retrieval fairly?",
              "a": "Freeze corpus and query slices, compare with exact neighbours, warm up and report percentile latency and recall under concurrent load."
            }
          ]
        }
      ],
      "check": [
        "Does adding a second search method always help?",
        "No, agreement on noise can dominate",
        "Yes, rank fusion always improves top one",
        "Two lists can strongly promote the same irrelevant result. Add a case where the shared result is wrong.",
        0
      ],
      "quiz": [
        "Compare hybrid retrieval with a lexical baseline",
        [
          "HNSW navigates layered neighbour graphs to trade search work against approximate recall. Metadata filters constrain candidates by fields such as access, language and revision.",
          "A paired retrieval experiment uses the same judged queries for both systems and records per-query wins and losses.",
          "GraphRAG uses linked entities or graph summaries to find relationships across sources. Agentic retrieval lets a controller decide when to search again, subject to limits."
        ],
        1
      ],
      "transfer": [
        "A graph has A→B, A→C, B→D, C→D. How many unique nodes can be reached from A within two hops excluding A?",
        "Deduplicate by stable node ID.",
        3.0,
        "B, C and D. Keep both provenance paths to D, but apply permissions at every hop before adding nodes to the frontier."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "12": "Evaluate [('a', ['a', 'z'], ['x', 'z']), ('b', ['x', 'b'], ['b', 'y']), … before assigning tests. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate [0.0, 0.0, 0.0] before assigning totals. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Bind (gold, a, b) to each item of tests. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "The invariant is rr([], 'a') == 0 and fuse([], []) == []. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate {} before assigning points. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind ranking to each item of [a, b]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Return sorted(points, key=lambda k: (-points[k], k)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Return 1 / (1 + xs.index(gold)) if gold in xs else 0 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Build values by iterating over (a, b, fuse(a, b)). Follow one retained item through each filter and into the output.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Build totals by iterating over zip(totals, values). Follow one retained item through each filter and into the output.",
          "5": "Bind (rank, k) to each item of enumerate(dict.fromkeys(ranking), 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "6": "Compute points.get(k, 0) and 1 / (60 + rank) before applying Add. Track units or tensor dimensions, then write the result beside points[k]."
        }
      }
    }
  ]
});
