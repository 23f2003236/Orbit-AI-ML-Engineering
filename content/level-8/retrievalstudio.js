registerChapter({
  "id": "retrievalstudio",
  "level": "L8",
  "name": "Retrieval engineering from raw documents",
  "icon": "",
  "desc": "Turn real file formats into traceable chunks and compare lexical, vector, hybrid and reranked retrieval using one evaluation contract.",
  "intro": [
    "Turn real file formats into traceable chunks and compare lexical, vector, hybrid and reranked retrieval using one evaluation contract.",
    "Reproduce a missed answer, identify the failing stage and quantify the effect of one change.",
    "Practice · Reproduce a missed answer, identify the failing stage and quantify the effect of one change.",
    "rag:2",
    "vectordb:2"
  ],
  "lessons": [
    {
      "title": "Parse PDFs, HTML, Markdown and DOCX",
      "definition": "Ingestion converts source files into versioned, searchable records while preserving enough information to recover the supporting span.",
      "mins": 40,
      "tags": [
        "Retrieval engineering from raw documents",
        "Parse PDFs, HTML, Markdown and DOCX"
      ],
      "blocks": [
        {
          "p": "A flattened table can leave a price without its product name. Pair headers with cells, retain the page or table row and compare the recovered values with the rendered document. A blank extracted PDF page may be a scan. The loader explicitly stops there. For permitted scans, use local OCR with the appropriate language data, inspect low-confidence characters and verify amounts and dates before publication."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Read section"
            ],
            [
              "Stage 2",
              "Recover boundaries"
            ],
            [
              "Stage 3",
              "Split with overlap"
            ],
            [
              "Stage 4",
              "Save provenance"
            ]
          ]
        },
        {
          "field": "ingest",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.ingest"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The chunker indexes spans in the cleaned section, not raw PDF byte offsets. Store the extraction version with the original file. Overlap must be smaller than window size or the iterator would fail to progress. Try a two-column page and a row crossing a page boundary. The demonstration does not reconstruct arbitrary PDF tables."
        },
        {
          "code": "\"\"\"Keep document provenance. DOCX and PDF support are optional.\"\"\"\nfrom html.parser import HTMLParser\nfrom pathlib import Path\nimport json, re\n\nclass Text(HTMLParser):\n    def __init__(self):\n        super().__init__()\n        self.parts=[]\n        self.skip=0\n    def handle_starttag(self,tag,attrs):\n        if tag in (\"script\",\"style\"): self.skip+=1\n    def handle_endtag(self,tag):\n        if tag in (\"script\",\"style\"): self.skip=max(0,self.skip-1)\n    def handle_data(self,data):\n        if not self.skip: self.parts.append(data)\n\ndef sections(file):\n    p=Path(file)\n    if p.suffix==\".pdf\":\n        import pymupdf\n        with pymupdf.open(p) as doc:\n            for n,page in enumerate(doc,1):\n                text=page.get_text(sort=True).strip()\n                if not text: raise ValueError(f\"OCR required on page {n}\")\n                yield f\"page-{n}\",text\n    elif p.suffix==\".docx\":\n        from docx import Document\n        doc=Document(p)\n        for i,row in enumerate(doc.paragraphs):\n            if row.text.strip(): yield f\"paragraph-{i}\",row.text\n        for i,table in enumerate(doc.tables):\n            header=[c.text for c in table.rows[0].cells]\n            for j,r in enumerate(table.rows[1:]):\n                yield f\"table-{i}-row-{j}\", \" | \".join(k+\"=\"+c.text for k,c in zip(header,r.cells))\n    elif p.suffix==\".html\":\n        parser=Text()\n        parser.feed(p.read_text(\"utf8\"))\n        yield \"html\",\" \".join(parser.parts)\n    elif p.suffix in (\".md\",\".txt\"):\n        for i,block in enumerate(re.split(r\"\\n\\s*\\n\",p.read_text(\"utf8\"))):\n            if block.strip(): yield f\"block-{i}\",block.strip()\n    else: raise ValueError(\"Unsupported input\")\n\ndef chunks(file,tenant,revision,size=18,overlap=3):\n    if not 0<=overlap<size: raise ValueError(\"invalid overlap\")\n    for part,text in sections(file):\n        tokens=list(re.finditer(r\"\\S+\",text))\n        for start in range(0,len(tokens),size-overlap):\n            window=tokens[start:start+size]\n            a,b=window[0].start(),window[-1].end()\n            yield dict(tenant=tenant,revision=revision,file=Path(file).name,\n                       part=part,start=a,end=b,text=text[a:b])\n            if start+size>=len(tokens): break\n\nif __name__==\"__main__\":\n    for row in chunks(\"documents/policy.md\",\"north\",\"v1\"):\n        print(json.dumps(row))",
          "lang": "python",
          "label": "orbitdesk/ingest.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Why is repeated header text dangerous in a search index?",
          "solution": "It can dominate repeated chunks. Identify recurring boilerplate by page position and frequency, then measure search quality after removal without discarding meaningful column labels."
        },
        {
          "bridge": "rag:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
          ]
        },
        {
          "h": "Inspect the PDF extraction layer"
        },
        {
          "p": "Run the example with no arguments to generate a tiny table in memory. Compare the linear text with the detected rows. The human layout has two columns. Some extractors return an extra empty cell where whitespace was interpreted as a separator. Before indexing, pair cells with their headers and preserve the original page, table and row. Flag inconsistent widths or merged cells for review."
        },
        {
          "field": "pages",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.pages"
        },
        {
          "code": "\"\"\"Parse one local PDF page and preserve row coordinates. OCR is explicitly opt-in.\"\"\"\ndef read_page(page,ocr=False):\n    text=page.get_text(sort=True).strip()\n    method=\"native\"\n    if not text:\n        if not ocr:raise ValueError(\"review scanned page or enable local OCR\")\n        layer=page.get_textpage_ocr(language=\"eng\",dpi=200,full=True)\n        text=page.get_text(textpage=layer,sort=True).strip()\n        method=\"ocr\"\n    if not text:raise ValueError(\"empty page needs review\")\n    rows=[]\n    if method==\"native\":\n        for index,table in enumerate(page.find_tables().tables):\n            for n,row in enumerate(table.extract()):\n                rows.append({\"table\":index,\"row\":n,\"cells\":row})\n    return dict(page=page.number+1,method=method,text=text,rows=rows)\nif __name__==\"__main__\":\n    import argparse,pymupdf\n    p=argparse.ArgumentParser()\n    p.add_argument(\"path\",nargs=\"?\")\n    p.add_argument(\"--ocr\",action=\"store_true\")\n    args=p.parse_args()\n    with pymupdf.open(args.path) as doc:\n        if not args.path:\n            page=doc.new_page()\n            for x in [50,180,310]: page.draw_line((x,60),(x,140))\n            for y in [60,100,140]: page.draw_line((50,y),(310,y))\n            for x,y,t in [(60,80,\"Plan\"),(190,80,\"Days\"),(60,120,\"Basic\"),(190,120,\"30\")]:\n                page.insert_text((x,y),t)\n        for page in doc:\n            print(read_page(page,args.ocr))",
          "lang": "python",
          "label": "orbitdesk/pages.py"
        },
        {
          "p": "For an approved local PDF pass the file path after the module name. On an image-only page, native extraction stops. The optional --ocr path needs a working Tesseract installation with English language data. It returns a text layer for review. Scans still require table reconstruction. Mixed pages with a native footer can fool an empty-text test, so inspect a rendered sample and compare expected field coverage."
        },
        {
          "task": "One row says Basic and 30. Can a chunk containing just 30 support a return policy?",
          "solution": "Keep the row label, header, unit and applicable policy together. Inspect the source to confirm what the duration measures. Reject an isolated number as ambiguous."
        },
        {
          "iq": [
            {
              "q": "Why is repeated header text dangerous in a search index?",
              "a": "It can dominate repeated chunks. Identify recurring boilerplate by page position and frequency, then measure search quality after removal without discarding meaningful column labels."
            }
          ]
        }
      ],
      "check": [
        "Does one nonempty OCR line prove the page was recovered?",
        "No, inspect coverage and structure",
        "Yes, any text is sufficient",
        "It can dominate repeated chunks. Identify recurring boilerplate by page position and frequency, then measure search quality after removal without discarding meaningful column labels. The chunker indexes spans in the cleaned section, not raw PDF byte offsets.",
        0
      ],
      "quiz": [
        "Parse PDFs, HTML, Markdown and DOCX",
        [
          "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list.",
          "Ingestion converts source files into versioned, searchable records while preserving enough information to recover the supporting span.",
          "Evidence recall, rank quality and support for the final answer are separate measurement problems."
        ],
        1
      ]
    },
    {
      "title": "BM25, dense retrieval and cross-encoder reranking",
      "definition": "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list.",
      "mins": 40,
      "tags": [
        "Retrieval engineering from raw documents",
        "BM25, dense retrieval and cross-encoder reranking"
      ],
      "blocks": [
        {
          "p": "Start with the included sparse character TF-IDF baseline. It measures shared character fragments and makes no semantic guarantee. The optional dense run replaces that representation with learned embeddings and adds a cross-encoder. Hold the corpus and questions fixed. Add an exact code, a paraphrase and a two-document question. Compare lexical, vector, fusion and reranked order under identical access constraints."
        },
        {
          "fold": "Model setup · installation, memory and offline mode"
        },
        {
          "h": "Before running a model"
        },
        {
          "p": "Start in the extracted Field Kit folder with Python 3.13. Keep model packages in their own environment. The first command installs pinned top-level packages. The smoke test imports the text, vision and embedding adapters without downloading model weights."
        },
        {
          "field": "models",
          "cmd": "uv run --no-project --python 3.13 --with-requirements models.txt python smoke_models.py"
        },
        {
          "table": {
            "head": [
              "Path",
              "Rough weight floor",
              "First check"
            ],
            "rows": [
              [
                "135M decoder",
                "270 MB at 16 bits",
                "Use short prompts and batch one on CPU."
              ],
              [
                "MiniLM 23M",
                "92 MB at 32 bits",
                "Check the embedding dimension before indexing."
              ],
              [
                "Whisper tiny 39M",
                "156 MB at 32 bits",
                "Check mono PCM and sample rate."
              ],
              [
                "CLIP base 150M",
                "600 MB at 32 bits",
                "Test one small image first."
              ]
            ]
          }
        },
        {
          "p": "These estimates cover weights only. Reserve space for packages, caches and intermediate tensors. A CPU with 8 GB of free RAM and 10 GB of free disk is a starting budget for the small demos. Measure the real process before increasing batch size. The first from_pretrained call can download a checkpoint. Record an approved revision and reuse its local snapshot."
        },
        {
          "steps": [
            "Expect CPU tensor 2.0. CUDA False is fine for the small CPU paths. For a missing module compare sys.executable and the interpreter selected by your editor.",
            "Save a snippet as example.py in this folder. Replace smoke_models.py in the command with example.py. For an import from orbitdesk use the project commands in README.md.",
            "To force offline reuse in PowerShell set $env:HF_HUB_OFFLINE=\"1\" before Python starts. If a snapshot is absent, use the local excerpt path, lexical baseline or the no-download adapter lesson.",
            "If memory runs out, halve sequence length first, then batch size. Reproduce one request before loading a second encoder. Keep incompatible provider packages in separate environments."
          ]
        },
        {
          "endfold": true
        },
        {
          "flow": [
            [
              "Stage 1",
              "Two candidate lists"
            ],
            [
              "Stage 2",
              "Rank fusion"
            ],
            [
              "Stage 3",
              "Rerank shortlist"
            ],
            [
              "Stage 4",
              "Score gold IDs"
            ]
          ]
        },
        {
          "field": "retrieval",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.retrieval"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Trace fusion carefully. Each list contributes one reciprocal-rank term per unique candidate. A shared second result can outrank a single first result. The cross-encoder only sees the top candidates. Use a graph for explicit multi-hop links where relationships matter, and verify the evidence at every hop. The small graph traversal here demonstrates reachability rather than a complete GraphRAG system."
        },
        {
          "code": "\"\"\"Controlled comparison. Exact lexical, TF-IDF, optional dense and cross-encoder.\"\"\"\nfrom math import log2\nfrom .policy import DOCS,words,bm25\ndef fuse(*ranks):\n    score={}\n    for rank in ranks:\n        for r,doc in enumerate(dict.fromkeys(rank),1):\n            score[doc]=score.get(doc,0)+1/(60+r)\n    return sorted(score,key=lambda d:(-score[d],d))\ndef search(owner,question,encoder=None,reranker=None):\n    from sklearn.feature_extraction.text import TfidfVectorizer\n    rows=[r for r in DOCS if r[0]==owner]\n    if not rows: return {},{}\n    ids=[r[1] for r in rows]\n    texts=[r[-1] for r in rows]\n    if encoder is None:\n        vec=TfidfVectorizer(analyzer=\"char_wb\",ngram_range=(3,5))\n        matrix=vec.fit_transform(texts)\n        sims=(matrix @ vec.transform([question]).T).toarray().ravel()\n    else:\n        vec=encoder.encode(texts+[question],normalize_embeddings=True)\n        sims=vec[:-1]@vec[-1]\n    order=[ids[i] for i in sorted(range(len(rows)),key=lambda i:-sims[i])]\n    kw=bm25(words(question),rows)\n    both=fuse(kw,order)\n    ranks={\"lexical\":kw,\"vectors\":order,\"fusion\":both}\n    if reranker:\n        candidates=both[:3]\n        scores=reranker.predict([(question,texts[ids.index(d)]) for d in candidates])\n        ranks[\"cross\"]= [d for _,d in sorted(zip(scores,candidates),reverse=True)]\n    return ranks,dict(zip(ids,texts))\n\ndef metrics(order,gold,k=2):\n    if type(k) is not int or k<=0:raise ValueError(\"k must be a positive integer\")\n    if not gold: raise ValueError(\"score abstentions separately\")\n    top=list(dict.fromkeys(order))[:k]\n    hits=[i+1 for i,d in enumerate(top) if d in gold]\n    ideal=sum(1/log2(i+2) for i in range(min(k,len(gold))))\n    return len(hits)/len(gold),1/hits[0] if hits else 0,sum(1/log2(r+1) for r in hits)/ideal\n\ndef hops(start,edges,limit=2):\n    seen={start}\n    layer={start}\n    for _ in range(limit):\n        layer={v for u in layer for v in edges.get(u,())}-seen\n        seen.update(layer)\n    return sorted(seen)\nif __name__==\"__main__\":\n    import sys\n    encoder=reranker=None\n    if \"--dense\" in sys.argv:\n        from sentence_transformers import SentenceTransformer,CrossEncoder\n        encoder=SentenceTransformer(\"sentence-transformers/all-MiniLM-L6-v2\")\n        reranker=CrossEncoder(\"cross-encoder/ms-marco-MiniLM-L-6-v2\")\n    for q,gold in [(\"password help\",{\"N3\"}),(\"return window\",{\"N1\"}),(\"refund and delivery\",{\"N1\",\"N2\"})]:\n        rankings,_=search(\"north\",q,encoder,reranker)\n        for name,order in rankings.items(): print(q,name,order,metrics(order,gold))\n    print(hops(\"order\",{\"order\":[\"plan\"],\"plan\":[\"policy\",\"order\"]}))",
          "lang": "python",
          "label": "orbitdesk/retrieval.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "The correct document is absent before reranking. What experiment isolates the cause?",
          "solution": "Compare exact vector search, lexical search and parsed source coverage. Increase the candidate pool only after confirming the source is accessible and correctly parsed."
        },
        {
          "bridge": "rag:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
          ]
        },
        {
          "h": "GraphRAG · Follow a path with two citations"
        },
        {
          "p": "A knowledge graph represents entities as nodes and facts as labelled edges. A graph-assisted retriever can resolve which plan an order uses and then follow that plan to its return window. Index each edge with its source and revision. A vector search can propose an initial entity, but an ambiguous name needs disambiguation before traversal."
        },
        {
          "field": "graph",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.graph"
        },
        {
          "code": "\"\"\"Follow one authorized two-hop relation. Cite both edges.\"\"\"\nfrom dataclasses import dataclass\n@dataclass(frozen=True)\nclass Edge:\n    owner:str\n    subject:str\n    relation:str\n    value:str\n    source:str\n    revision:int\ndef trace(edges,who,entity,grants):\n    evidence=[]\n    for predicate in (\"uses plan\",\"return window\"):\n        rows=[e for e in edges if e.owner==who and e.subject==entity\n              and e.relation==predicate and grants.get(e.source)==e.revision]\n        if len(rows)!=1:return None,[]\n        row=rows[0]\n        evidence.append((row.source,row.revision))\n        entity=row.value\n    return entity,evidence\ndata=[\n Edge(\"north\",\"order-1\",\"uses plan\",\"basic\",\"order\",1),\n Edge(\"north\",\"basic\",\"return window\",\"30 days\",\"terms\",3),\n Edge(\"south\",\"basic\",\"return window\",\"7 days\",\"other\",1)]\nif __name__==\"__main__\":\n    for allowed in ({\"order\":1,\"terms\":3},{\"order\":1,\"terms\":2},{\"terms\":3}):\n        print(trace(data,\"north\",\"order-1\",allowed))",
          "lang": "python",
          "label": "orbitdesk/graph.py"
        },
        {
          "p": "The local query binds a fixed relation sequence. It is deliberately smaller than a GraphRAG system with automated extraction and community summaries. Compare its result against text retrieval on two-hop questions. Count a successful path only if every required edge and citation survives scope and version checks. Measure extraction mistakes separately from traversal failures."
        },
        {
          "task": "Two shops both use a plan named basic. What happens if you merge the plan nodes by label alone?",
          "solution": "A path can cross tenants and retrieve the wrong policy. Scope entity IDs, edges, summaries and caches. The fixture also refuses conflicting visible edges and missing intermediate evidence."
        },
        {
          "iq": [
            {
              "q": "The correct document is absent before reranking. What experiment isolates the cause?",
              "a": "Compare exact vector search, lexical search and parsed source coverage. Increase the candidate pool only after confirming the source is accessible and correctly parsed."
            }
          ]
        }
      ],
      "check": [
        "Can a cross-encoder retrieve a document it never receives?",
        "No",
        "Yes",
        "Compare exact vector search, lexical search and parsed source coverage. Increase the candidate pool only after confirming the source is accessible and correctly parsed. Trace fusion carefully.",
        0
      ],
      "quiz": [
        "BM25, dense retrieval and cross-encoder reranking",
        [
          "Ingestion converts source files into versioned, searchable records while preserving enough information to recover the supporting span.",
          "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list.",
          "Vector search returns nearby records under a chosen distance and permitted filter. A database also has to handle updates and removals."
        ],
        1
      ]
    },
    {
      "title": "Qdrant and PostgreSQL with pgvector",
      "definition": "Vector search returns nearby records under a chosen distance and permitted filter. A database also has to handle updates and removals.",
      "mins": 26,
      "tags": [
        "Retrieval engineering from raw documents",
        "Qdrant and PostgreSQL with pgvector"
      ],
      "blocks": [
        {
          "p": "The two axes here have known meanings so you can verify results by inspection. One represents returns and one delivery. North and south contain a nearly identical record, which makes a missing tenant filter visible. Compute the nearest eligible ID by hand before running Qdrant. The optional SQL branch uses a temporary table and an HNSW index with cosine distance."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Authorize scope"
            ],
            [
              "Stage 2",
              "Compute neighbours"
            ],
            [
              "Stage 3",
              "Inspect plan"
            ],
            [
              "Stage 4",
              "Verify source IDs"
            ]
          ]
        },
        {
          "field": "vectors",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.vectors"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Use EXPLAIN ANALYZE on a larger test table and compare with an exact scan. A tiny table may use a sequential scan even when an index exists. For a new embedding model build a second index, replay queries, switch the encoder and index together, and retain a compatible rollback. Remove all obsolete chunk versions on deletion."
        },
        {
          "code": "\"\"\"Handcrafted coordinates let us verify the database against an exact answer.\"\"\"\nimport os\nrows=[(\"north\",\"returns\",[1.,0.]),(\"south\",\"returns\",[1.,0.]),(\"north\",\"delivery\",[0.,1.])]\ndef qdrant():\n    from qdrant_client import QdrantClient,models\n    from contextlib import closing\n    with closing(QdrantClient(\":memory:\")) as db:\n        db.create_collection(\"kb\",vectors_config=models.VectorParams(size=2,distance=models.Distance.COSINE))\n        db.upsert(\"kb\",points=[models.PointStruct(id=i,vector=v,payload={\"owner\":o,\"key\":k}) for i,(o,k,v) in enumerate(rows)])\n        scope=models.Filter(must=[models.FieldCondition(key=\"owner\",match=models.MatchValue(value=\"north\"))])\n        hits=db.query_points(\"kb\",query=[1.,0.],query_filter=scope,limit=2).points\n        assert [x.id for x in hits]==[0,2]\n        return [x.payload[\"key\"] for x in hits]\ndef postgres(dsn):\n    import psycopg\n    with psycopg.connect(dsn,connect_timeout=3) as conn:\n        # Requires the vector extension already enabled in this disposable database.\n        conn.execute(\"CREATE TEMP TABLE snippets(owner text, name text, v vector(2))\")\n        for o,key,v in rows:\n            conn.execute(\"INSERT INTO snippets VALUES (%s,%s,%s::vector)\",(o,key,str(v)))\n        conn.execute(\"CREATE INDEX ON snippets USING hnsw(v vector_cosine_ops)\")\n        return conn.execute(\"SELECT name FROM snippets WHERE owner=%s ORDER BY v <=> %s::vector LIMIT 2\",\n                            (\"north\",\"[1,0]\")).fetchall()\nif __name__==\"__main__\":\n    print(qdrant())\n    if os.getenv(\"DEMO_PG\"): print(postgres(os.environ[\"DEMO_PG\"]))",
          "lang": "python",
          "label": "orbitdesk/vectors.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "Why compare recall against both exhaustive search and a human gold set?",
          "solution": "Approximation error and poor semantic ranking are different problems. Exact search can still return an irrelevant document."
        },
        {
          "bridge": "rag:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
          ]
        },
        {
          "iq": [
            {
              "q": "Why compare recall against both exhaustive search and a human gold set?",
              "a": "Approximation error and poor semantic ranking are different problems. Exact search can still return an irrelevant document."
            }
          ]
        }
      ],
      "check": [
        "What protects one tenant from another here?",
        "A trusted owner filter",
        "Vector similarity alone",
        "Approximation error and poor semantic ranking are different problems. Exact search can still return an irrelevant document. Use EXPLAIN ANALYZE on a larger test table and compare with an exact scan.",
        1
      ],
      "quiz": [
        "Qdrant and PostgreSQL with pgvector",
        [
          "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list.",
          "Evidence recall, rank quality and support for the final answer are separate measurement problems.",
          "Vector search returns nearby records under a chosen distance and permitted filter. A database also has to handle updates and removals."
        ],
        2
      ]
    },
    {
      "title": "Measure support, ranking and refusals",
      "definition": "Evidence recall, rank quality and support for the final answer are separate measurement problems.",
      "mins": 26,
      "tags": [
        "Retrieval engineering from raw documents",
        "Measure support, ranking and refusals"
      ],
      "blocks": [
        {
          "p": "Suppose a query needs one source. It appears second and is quoted with 3 days instead of 30. Recall at two is perfect, reciprocal rank is one half and the numeric checker fails. Trace exactly where the first error occurs before changing the retriever. Also include impossible questions whose correct output has no citation."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Rank"
            ],
            [
              "Stage 2",
              "Verify permission"
            ],
            [
              "Stage 3",
              "Attach claim"
            ],
            [
              "Stage 4",
              "Check exact support"
            ]
          ]
        },
        {
          "field": "ranking",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.ranking"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The audit filters permitted records, scores ranking and checks attached claims. For graded relevance define gains explicitly. For questions without a gold document, use separate refusal and false-answer rates. The extractive gate deliberately routes paraphrases to review. Measure the review burden before deciding whether to add a calibrated semantic judge."
        },
        {
          "code": "\"\"\"Compare source coverage with claim support. No vector API needed.\"\"\"\nfrom .guard import check_claim\nfrom .retrieval import metrics\ndef audit(gold,ranked,claims,authorized):\n    if len(ranked)!=len(set(ranked)): raise ValueError(\"duplicate IDs\")\n    eligible=[k for k in ranked if k in authorized][:2]\n    recall,rr,ndcg=metrics(eligible,gold)\n    checks=[]\n    for key,claim in claims:\n        status=check_claim(claim,[authorized[key]])[0] if key in eligible else \"missing citation\"\n        checks.append(status)\n    return round(recall,3), round(rr,3), round(ndcg,3), checks\nif __name__==\"__main__\":\n    docs={\"r\":\"Returns take 30 days.\",\"s\":\"Shipping takes 5 days.\"}\n    print(audit({\"r\"},[\"s\",\"r\"],[(\"r\",\"Returns take 3 days.\")],docs))\n    print(audit({\"r\"},[\"r\"],[(\"r\",docs[\"r\"])],docs))",
          "lang": "python",
          "label": "orbitdesk/ranking.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "The answer states free delivery with no digits. Is an empty missing-number list sufficient?",
          "solution": "No. The numeric guard has nothing to compare. Require evidence for the proposition or abstain. A rule for numbers cannot verify every claim."
        },
        {
          "bridge": "rag:2",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
          ]
        },
        {
          "iq": [
            {
              "q": "The answer states free delivery with no digits. Is an empty missing-number list sufficient?",
              "a": "No. The numeric guard has nothing to compare. Require evidence for the proposition or abstain. A rule for numbers cannot verify every claim."
            }
          ]
        }
      ],
      "check": [
        "A relevant citation contradicts the answer. What failed?",
        "Claim support",
        "Document availability",
        "No. The numeric guard has nothing to compare. Require evidence for the proposition or abstain. A rule for numbers cannot verify every claim. The audit filters permitted records, scores ranking and checks attached claims.",
        1
      ],
      "quiz": [
        "Measure support, ranking and refusals",
        [
          "Vector search returns nearby records under a chosen distance and permitted filter. A database also has to handle updates and removals.",
          "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list.",
          "Evidence recall, rank quality and support for the final answer are separate measurement problems."
        ],
        2
      ]
    },
    {
      "title": "Compare ranked lists by hand",
      "definition": "Reciprocal rank rewards the first relevant hit. Recall at k counts how many distinct relevant items appear near the top.",
      "mins": 22,
      "tags": [
        "Retrieval engineering from raw documents",
        "Compare ranked lists by hand"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "A question needs both documents. Which list is useful even though its first hit is later?"
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "retrievalstudio"
        },
        {
          "code": "def score(ids, gold, k):\n    assert gold and k > 0\n    hits = [i for i,x in enumerate(ids[:k],1) if x in gold]\n    return (1/hits[0] if hits else 0, len(gold.intersection(ids[:k]))/len(gold))\nfor ids in ['AAX','XAB','XXX']:\n    print(ids, score(ids, {'A','B'}, 3))\nassert score('AAX', {'A','B'}, 3) == (1, 0.5)",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "AAX (1.0, 0.5)\nXAB (0.5, 1.0)\nXXX (0, 0.0)"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "A question needs both documents. Which list is useful even though its first hit is later?",
          "solution": "XAB recovers both facts. AAX has perfect reciprocal rank and half recall. Require both sources for a two-hop answer and score the final evidence separately."
        },
        {
          "iq": [
            {
              "q": "A question needs both documents. Which list is useful even though its first hit is later?",
              "a": "XAB recovers both facts. AAX has perfect reciprocal rank and half recall. Require both sources for a two-hop answer and score the final evidence separately."
            }
          ]
        }
      ],
      "check": [
        "What does a duplicate relevant ID contribute to distinct recall?",
        "No additional credit",
        "One additional hit",
        "XAB recovers both facts. AAX has perfect reciprocal rank and half recall. Require both sources for a two-hop answer and score the final evidence separately.",
        1
      ],
      "quiz": [
        "Compare ranked lists by hand",
        [
          "Ingestion converts source files into versioned, searchable records while preserving enough information to recover the supporting span.",
          "Reciprocal rank rewards the first relevant hit. Recall at k counts how many distinct relevant items appear near the top.",
          "Two independent retrieval channels can contribute complementary candidates. A cross-encoder scores a query and passage together on a shorter list."
        ],
        1
      ]
    }
  ]
});
