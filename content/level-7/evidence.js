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
          "code": "parents = {\"c1\":\"returns\",\"c2\":\"returns\",\"c3\":\"warranty\"}\nprint(list(dict.fromkeys(parents[k] for k in [\"c1\",\"c2\",\"c3\"])))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "The chunker indexes spans in the cleaned section, not raw PDF byte offsets. Store the extraction version with the original file. Overlap must be smaller than window size or the iterator would fail to progress. Try a two-column page and a row crossing a page boundary. The demonstration does not reconstruct arbitrary PDF tables."
        },
        {
          "field": "ingest",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.ingest"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Keep document provenance. DOCX and PDF support are optional.\"\"\"\nfrom html.parser import HTMLParser\nfrom pathlib import Path\nimport json, re\n\nclass Text(HTMLParser):\n    def __init__(self):\n        super().__init__()\n        self.parts=[]\n        self.skip=0\n    def handle_starttag(self,tag,attrs):\n        if tag in (\"script\",\"style\"): self.skip+=1\n    def handle_endtag(self,tag):\n        if tag in (\"script\",\"style\"): self.skip=max(0,self.skip-1)\n    def handle_data(self,data):\n        if not self.skip: self.parts.append(data)\n\ndef sections(file):\n    p=Path(file)\n    if p.suffix==\".pdf\":\n        import pymupdf\n        with pymupdf.open(p) as doc:\n            for n,page in enumerate(doc,1):\n                text=page.get_text(sort=True).strip()\n                if not text: raise ValueError(f\"OCR required on page {n}\")\n                yield f\"page-{n}\",text\n    elif p.suffix==\".docx\":\n        from docx import Document\n        doc=Document(p)\n        for i,row in enumerate(doc.paragraphs):\n            if row.text.strip(): yield f\"paragraph-{i}\",row.text\n        for i,table in enumerate(doc.tables):\n            header=[c.text for c in table.rows[0].cells]\n            for j,r in enumerate(table.rows[1:]):\n                yield f\"table-{i}-row-{j}\", \" | \".join(k+\"=\"+c.text for k,c in zip(header,r.cells))\n    elif p.suffix==\".html\":\n        parser=Text()\n        parser.feed(p.read_text(\"utf8\"))\n        yield \"html\",\" \".join(parser.parts)\n    elif p.suffix in (\".md\",\".txt\"):\n        for i,block in enumerate(re.split(r\"\\n\\s*\\n\",p.read_text(\"utf8\"))):\n            if block.strip(): yield f\"block-{i}\",block.strip()\n    else: raise ValueError(\"Unsupported input\")\n\ndef chunks(file,tenant,revision,size=18,overlap=3):\n    if not 0<=overlap<size: raise ValueError(\"invalid overlap\")\n    for part,text in sections(file):\n        tokens=list(re.finditer(r\"\\S+\",text))\n        for start in range(0,len(tokens),size-overlap):\n            window=tokens[start:start+size]\n            a,b=window[0].start(),window[-1].end()\n            yield dict(tenant=tenant,revision=revision,file=Path(file).name,\n                       part=part,start=a,end=b,text=text[a:b])\n            if start+size>=len(tokens): break\n\nif __name__==\"__main__\":\n    for row in chunks(\"documents/policy.md\",\"north\",\"v1\"):\n        print(json.dumps(row))",
          "lang": "python",
          "label": "orbitdesk/ingest.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Why is repeated header text dangerous in a search index?",
          "solution": "It can dominate repeated chunks. Identify recurring boilerplate by page position and frequency, then measure search quality after removal without discarding meaningful column labels."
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
      ]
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
          "code": "from math import hypot\nfor x,y in [(2,2),(1,0)]:\n    print(\"dot\", x, \"cosine\", round(x/hypot(x,y),3))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "Use EXPLAIN ANALYZE on a larger test table and compare with an exact scan. A tiny table may use a sequential scan even when an index exists. For a new embedding model build a second index, replay queries, switch the encoder and index together, and retain a compatible rollback. Remove all obsolete chunk versions on deletion."
        },
        {
          "field": "vectors",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.vectors"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Handcrafted coordinates let us verify the database against an exact answer.\"\"\"\nimport os\nrows=[(\"north\",\"returns\",[1.,0.]),(\"south\",\"returns\",[1.,0.]),(\"north\",\"delivery\",[0.,1.])]\ndef qdrant():\n    from qdrant_client import QdrantClient,models\n    from contextlib import closing\n    with closing(QdrantClient(\":memory:\")) as db:\n        db.create_collection(\"kb\",vectors_config=models.VectorParams(size=2,distance=models.Distance.COSINE))\n        db.upsert(\"kb\",points=[models.PointStruct(id=i,vector=v,payload={\"owner\":o,\"key\":k}) for i,(o,k,v) in enumerate(rows)])\n        scope=models.Filter(must=[models.FieldCondition(key=\"owner\",match=models.MatchValue(value=\"north\"))])\n        hits=db.query_points(\"kb\",query=[1.,0.],query_filter=scope,limit=2).points\n        assert [x.id for x in hits]==[0,2]\n        return [x.payload[\"key\"] for x in hits]\ndef postgres(dsn):\n    import psycopg\n    with psycopg.connect(dsn,connect_timeout=3) as conn:\n        # Requires the vector extension already enabled in this disposable database.\n        conn.execute(\"CREATE TEMP TABLE snippets(owner text, name text, v vector(2))\")\n        for o,key,v in rows:\n            conn.execute(\"INSERT INTO snippets VALUES (%s,%s,%s::vector)\",(o,key,str(v)))\n        conn.execute(\"CREATE INDEX ON snippets USING hnsw(v vector_cosine_ops)\")\n        return conn.execute(\"SELECT name FROM snippets WHERE owner=%s ORDER BY v <=> %s::vector LIMIT 2\",\n                            (\"north\",\"[1,0]\")).fetchall()\nif __name__==\"__main__\":\n    print(qdrant())\n    if os.getenv(\"DEMO_PG\"): print(postgres(os.environ[\"DEMO_PG\"]))",
          "lang": "python",
          "label": "orbitdesk/vectors.py"
        },
        {
          "endfold": true
        },
        {
          "task": "Why compare recall against both exhaustive search and a human gold set?",
          "solution": "Approximation error and poor semantic ranking are different problems. Exact search can still return an irrelevant document."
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
      ]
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
          "code": "scores = {}\nfor ranking in [[\"A\",\"B\"],[\"C\",\"B\"]]:\n    for r,key in enumerate(ranking,1):\n        scores[key] = scores.get(key,0) + 1/(60+r)\nprint(sorted(scores,key=scores.get,reverse=True))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "Trace fusion carefully. Each list contributes one reciprocal-rank term per unique candidate. A shared second result can outrank a single first result. The cross-encoder only sees the top candidates. Use a graph for explicit multi-hop links where relationships matter, and verify the evidence at every hop. The small graph traversal here demonstrates reachability rather than a complete GraphRAG system."
        },
        {
          "field": "retrieval",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.retrieval"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Controlled comparison. Exact lexical, TF-IDF, optional dense and cross-encoder.\"\"\"\nfrom math import log2\nfrom .policy import DOCS,words,bm25\ndef fuse(*ranks):\n    score={}\n    for rank in ranks:\n        for r,doc in enumerate(dict.fromkeys(rank),1):\n            score[doc]=score.get(doc,0)+1/(60+r)\n    return sorted(score,key=lambda d:(-score[d],d))\ndef search(owner,question,encoder=None,reranker=None):\n    from sklearn.feature_extraction.text import TfidfVectorizer\n    rows=[r for r in DOCS if r[0]==owner]\n    if not rows: return {},{}\n    ids=[r[1] for r in rows]\n    texts=[r[-1] for r in rows]\n    if encoder is None:\n        vec=TfidfVectorizer(analyzer=\"char_wb\",ngram_range=(3,5))\n        matrix=vec.fit_transform(texts)\n        sims=(matrix @ vec.transform([question]).T).toarray().ravel()\n    else:\n        vec=encoder.encode(texts+[question],normalize_embeddings=True)\n        sims=vec[:-1]@vec[-1]\n    order=[ids[i] for i in sorted(range(len(rows)),key=lambda i:-sims[i])]\n    kw=bm25(words(question),rows)\n    both=fuse(kw,order)\n    ranks={\"lexical\":kw,\"vectors\":order,\"fusion\":both}\n    if reranker:\n        candidates=both[:3]\n        scores=reranker.predict([(question,texts[ids.index(d)]) for d in candidates])\n        ranks[\"cross\"]= [d for _,d in sorted(zip(scores,candidates),reverse=True)]\n    return ranks,dict(zip(ids,texts))\n\ndef metrics(order,gold,k=2):\n    if not gold: raise ValueError(\"score abstentions separately\")\n    top=list(dict.fromkeys(order))[:k]\n    hits=[i+1 for i,d in enumerate(top) if d in gold]\n    ideal=sum(1/log2(i+2) for i in range(min(k,len(gold))))\n    return len(hits)/len(gold),1/hits[0] if hits else 0,sum(1/log2(r+1) for r in hits)/ideal\n\ndef hops(start,edges,limit=2):\n    seen={start}\n    layer={start}\n    for _ in range(limit):\n        layer={v for u in layer for v in edges.get(u,())}-seen\n        seen.update(layer)\n    return sorted(seen)\nif __name__==\"__main__\":\n    import sys\n    encoder=reranker=None\n    if \"--dense\" in sys.argv:\n        from sentence_transformers import SentenceTransformer,CrossEncoder\n        encoder=SentenceTransformer(\"sentence-transformers/all-MiniLM-L6-v2\")\n        reranker=CrossEncoder(\"cross-encoder/ms-marco-MiniLM-L-6-v2\")\n    for q,gold in [(\"password help\",{\"N3\"}),(\"return window\",{\"N1\"}),(\"refund and delivery\",{\"N1\",\"N2\"})]:\n        rankings,_=search(\"north\",q,encoder,reranker)\n        for name,order in rankings.items(): print(q,name,order,metrics(order,gold))\n    print(hops(\"order\",{\"order\":[\"plan\"],\"plan\":[\"policy\",\"order\"]}))",
          "lang": "python",
          "label": "orbitdesk/retrieval.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The correct document is absent before reranking. What experiment isolates the cause?",
          "solution": "Compare exact vector search, lexical search and parsed source coverage. Increase the candidate pool only after confirming the source is accessible and correctly parsed."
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
      ]
    },
    {
      "title": "Rewrite queries without inventing evidence",
      "definition": "A reranker evaluates a short candidate list against the original question in more detail. Query rewriting resolves ambiguity or adds search terms while preserving constraints.",
      "mins": 18,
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
          "code": "docs = {\"fr-v3\":30}\nclaims = [(\"fr-v3\",14),(\"fr-v3\",30),(\"guess\",14)]\nprint([docs.get(k)==days for k,days in claims])",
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
          "iq": [
            {
              "q": "Why generate a hypothetical passage?",
              "a": "A passage-like representation can better match indexed documents. Retrieve real sources and keep invented details out of the final evidence."
            }
          ]
        },
        {
          "h": "From principle to implementation"
        },
        {
          "p": "Inspect each ID before synthesizing. A repeated identical excerpt can be merged. Two different excerpts for a single ID require version checks. Compare elapsed time with sequential execution on an artificial slow read. Threads introduce overhead for these tiny local functions."
        },
        {
          "field": "research",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.research"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"A bounded planner with independent read workers and cited extracts.\"\"\"\nfrom concurrent.futures import ThreadPoolExecutor\nfrom .policy import answer\ndef research(owner,questions):\n    pending=list(dict.fromkeys(questions))\n    if not 1<=len(pending)<=4: raise ValueError(\"scope\")\n    def read(q):return q,answer(owner,q)\n    with ThreadPoolExecutor(max_workers=2) as pool:\n        results=dict(pool.map(read,pending))\n    evidence={}; unresolved=[]\n    for q,(key,quote) in results.items():\n        if key is None: unresolved.append(q)\n        elif key in evidence and evidence[key]!=quote: raise ValueError(\"conflict\")\n        else: evidence[key]=quote\n    return evidence,unresolved\nif __name__==\"__main__\":\n    print(research(\"north\",[\"shipping\",\"refund\",\"shipping cost\"]))",
          "lang": "python",
          "label": "orbitdesk/research.py"
        },
        {
          "endfold": true
        },
        {
          "task": "How would you tolerate a single slow source?",
          "solution": "Give each worker the remaining deadline and keep successful excerpts. Report the unfinished question as unresolved. Test cleanup because cancelling a future cannot stop an already running blocking call."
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
      ]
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
          "code": "from math import log2\ngain = lambda xs: sum(v/log2(i+2) for i,v in enumerate(xs))\nprint(round(gain([0,1,1])/gain([1,1,0]),3))",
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
          "h": "From principle to implementation"
        },
        {
          "p": "The audit filters permitted records, scores ranking and checks attached claims. For graded relevance define gains explicitly. For questions without a gold document, use separate refusal and false-answer rates. The extractive gate deliberately routes paraphrases to review. Measure the review burden before deciding whether to add a calibrated semantic judge."
        },
        {
          "field": "ranking",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.ranking"
        },
        {
          "fold": "Open the companion implementation"
        },
        {
          "code": "\"\"\"Compare source coverage with claim support. No vector API needed.\"\"\"\nfrom .guard import check_claim\nfrom .retrieval import metrics\ndef audit(gold,ranked,claims,authorized):\n    if len(ranked)!=len(set(ranked)): raise ValueError(\"duplicate IDs\")\n    eligible=[k for k in ranked if k in authorized][:2]\n    recall,rr,ndcg=metrics(eligible,gold)\n    checks=[]\n    for key,claim in claims:\n        status=check_claim(claim,[authorized[key]])[0] if key in eligible else \"missing citation\"\n        checks.append(status)\n    return round(recall,3), round(rr,3), round(ndcg,3), checks\nif __name__==\"__main__\":\n    docs={\"r\":\"Returns take 30 days.\",\"s\":\"Shipping takes 5 days.\"}\n    print(audit({\"r\"},[\"s\",\"r\"],[(\"r\",\"Returns take 3 days.\")],docs))\n    print(audit({\"r\"},[\"r\"],[(\"r\",docs[\"r\"])],docs))",
          "lang": "python",
          "label": "orbitdesk/ranking.py"
        },
        {
          "endfold": true
        },
        {
          "task": "The answer states free delivery with no digits. Is an empty missing-number list sufficient?",
          "solution": "No. The numeric guard has nothing to compare. Require evidence for the proposition or abstain. A rule for numbers cannot verify every claim."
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
      ]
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
          "code": "def fuse(a,b):\n    points = {}\n    for ranking in [a,b]:\n        for rank,k in enumerate(dict.fromkeys(ranking),1):\n            points[k] = points.get(k,0) + 1/(60+rank)\n    return sorted(points,key=lambda k:(-points[k],k))\ndef rr(xs, gold):\n    return 1/(1+xs.index(gold)) if gold in xs else 0\ntests = [(\"a\",[\"a\",\"z\"],[\"x\",\"z\"]),\n         (\"b\",[\"x\",\"b\"],[\"b\",\"y\"]),\n         (\"c\",[\"z\"],[\"c\",\"z\"])]\ntotals = [0.,0.,0.]\nfor gold,a,b in tests:\n    values = [rr(xs,gold) for xs in (a,b,fuse(a,b))]\n    print(gold,values)\n    totals = [t+v for t,v in zip(totals,values)]\nprint(\"MRR\", [round(t/len(tests),3) for t in totals])\nassert rr([], \"a\") == 0 and fuse([],[]) == []",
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
      ]
    }
  ]
});
