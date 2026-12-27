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
      "mins": 45,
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
          "code": "\"\"\"Keep document provenance. DOCX and PDF support are optional.\"\"\"\n# Strip script/style blocks when extracting plain text from HTML\nfrom html.parser import HTMLParser\nfrom pathlib import Path\nimport json, re\n\n# HTMLParser subclass ignoring text inside <script> and <style>\nclass Text(HTMLParser):\n    def __init__(self):\n        super().__init__()\n        # Initialize accumulated text buffer and tag skip counter\n        self.parts=[]\n        self.skip=0\n    # Increment/decrement skip depth when entering/leaving ignored tags\n    def handle_starttag(self,tag,attrs):\n        if tag in (\"script\",\"style\"): self.skip+=1\n    # Decrement skip depth when closing <script> or <style>\n    def handle_endtag(self,tag):\n        if tag in (\"script\",\"style\"): self.skip=max(0,self.skip-1)\n    # Collect visible text nodes when skip depth is zero\n    def handle_data(self,data):\n        if not self.skip: self.parts.append(data)\n\n# Dispatch PDF, DOCX, HTML, and Markdown files into labeled sections\ndef sections(file):\n    p=Path(file)\n    # Extract sorted text per PDF page and flag image-only pages\n    if p.suffix==\".pdf\":\n        import pymupdf\n        # Require non-empty extracted text on every PDF page\n        with pymupdf.open(p) as doc:\n            for n,page in enumerate(doc,1):\n                # Extract sorted page text and reject image-only pages\n                text=page.get_text(sort=True).strip()\n                if not text: raise ValueError(f\"OCR required on page {n}\")\n                # Yield page label and sorted extracted text\n                yield f\"page-{n}\",text\n    # Extract DOCX paragraphs and serialize table rows with headers\n    # Extract non-empty DOCX paragraphs before reading tables\n    elif p.suffix==\".docx\":\n        from docx import Document\n        doc=Document(p)\n        # Yield each non-blank DOCX paragraph with its index\n        for i,row in enumerate(doc.paragraphs):\n            if row.text.strip(): yield f\"paragraph-{i}\",row.text\n        # Format each DOCX table row as header=value pairs\n        for i,table in enumerate(doc.tables):\n            header=[c.text for c in table.rows[0].cells]\n            # Emit pipe-delimited header=cell rows per table row\n            for j,r in enumerate(table.rows[1:]):\n                yield f\"table-{i}-row-{j}\", \" | \".join(k+\"=\"+c.text for k,c in zip(header,r.cells))\n    # Parse visible HTML text or split Markdown/text on blank lines\n    elif p.suffix==\".html\":\n        parser=Text()\n        parser.feed(p.read_text(\"utf8\"))\n        # Join extracted visible HTML text into one section\n        yield \"html\",\" \".join(parser.parts)\n    # Split Markdown/text files into non-empty paragraph blocks\n    elif p.suffix in (\".md\",\".txt\"):\n        for i,block in enumerate(re.split(r\"\\n\\s*\\n\",p.read_text(\"utf8\"))):\n            if block.strip(): yield f\"block-{i}\",block.strip()\n    # Reject unsupported file extensions explicitly\n    else: raise ValueError(\"Unsupported input\")\n\n# Slice each section into overlapping token windows keeping byte offsets\ndef chunks(file,tenant,revision,size=18,overlap=3):\n    if not 0<=overlap<size: raise ValueError(\"invalid overlap\")\n    # Tokenize section text into non-whitespace spans\n    for part,text in sections(file):\n        tokens=list(re.finditer(r\"\\S+\",text))\n        # Slide window by (size - overlap) tokens and track char spans\n        for start in range(0,len(tokens),size-overlap):\n            window=tokens[start:start+size]\n            a,b=window[0].start(),window[-1].end()\n            # Emit chunk dict with source file, part, and byte offsets\n            yield dict(tenant=tenant,revision=revision,file=Path(file).name,\n                       part=part,start=a,end=b,text=text[a:b])\n            if start+size>=len(tokens): break\n\n# Emit JSON chunk records with provenance for documents/policy.md\nif __name__==\"__main__\":\n    for row in chunks(\"documents/policy.md\",\"north\",\"v1\"):\n        print(json.dumps(row))",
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
          "code": "\"\"\"Parse one local PDF page and preserve row coordinates. OCR is explicitly opt-in.\"\"\"\n# Extract native PDF text or opt-in Tesseract OCR with table rows\ndef read_page(page,ocr=False):\n    text=page.get_text(sort=True).strip()\n    method=\"native\"\n    # Fall back to local Tesseract OCR only when ocr=True\n    if not text:\n        if not ocr:raise ValueError(\"review scanned page or enable local OCR\")\n        # Run English OCR at 200 DPI when native text is missing\n        layer=page.get_textpage_ocr(language=\"eng\",dpi=200,full=True)\n        text=page.get_text(textpage=layer,sort=True).strip()\n        method=\"ocr\"\n    # Reject blank pages that yield no text even after OCR\n    if not text:raise ValueError(\"empty page needs review\")\n    # Capture structured table cell coordinates on native PDF pages\n    rows=[]\n    if method==\"native\":\n        # Extract table cells from native PDF pages via PyMuPDF\n        for index,table in enumerate(page.find_tables().tables):\n            for n,row in enumerate(table.extract()):\n                # Record table index, row index, and extracted cell text\n                rows.append({\"table\":index,\"row\":n,\"cells\":row})\n    return dict(page=page.number+1,method=method,text=text,rows=rows)\n# Open provided PDF or synthesize an in-memory test table page\nif __name__==\"__main__\":\n    import argparse,pymupdf\n    # Parse optional PDF path and --ocr flag from CLI\n    p=argparse.ArgumentParser()\n    p.add_argument(\"path\",nargs=\"?\")\n    p.add_argument(\"--ocr\",action=\"store_true\")\n    # Open target PDF or blank document when path is omitted\n    args=p.parse_args()\n    with pymupdf.open(args.path) as doc:\n        # Draw a synthetic 2x2 table page when no PDF path is provided\n        if not args.path:\n            page=doc.new_page()\n            for x in [50,180,310]: page.draw_line((x,60),(x,140))\n            # Draw grid lines and populate Plan/Days synthetic table cells\n            for y in [60,100,140]: page.draw_line((50,y),(310,y))\n            for x,y,t in [(60,80,\"Plan\"),(190,80,\"Days\"),(60,120,\"Basic\"),(190,120,\"30\")]:\n                page.insert_text((x,y),t)\n        # Process every page in the document and print JSON result\n        for page in doc:\n            print(read_page(page,args.ocr))",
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
          "h": "Evaluate a bilingual policy scan"
        },
        {
          "p": "Prepare three versions of one synthetic policy page. Keep the native text, rasterize a copy, then make a bilingual copy containing “वापसी ३० दिनों के भीतर” alongside “Returns within 30 days”. Use separate human labels for source page, table row, unit and value. A page with a selectable footer can still have an image-only policy table."
        },
        {
          "p": "The bundled OCR branch requests English. For a Hindi test, install the relevant language data locally and change the OCR language to <code>hin+eng</code>. Preserve the original string and coordinates before mapping Unicode decimal digits to numeric values in a separate search field. If extraction loses the unit, hold the answer."
        },
        {
          "p": "Compare lexical, dense and hybrid runs on the same queries. Track extraction success before retrieval success. Otherwise an OCR miss can look like a weak embedding model. Keep translated queries for one source together during splitting."
        },
        {
          "table": {
            "head": [
              "Layer",
              "Failure fixture",
              "Evidence to keep"
            ],
            "rows": [
              [
                "Extraction",
                "Header only",
                "Page image and text spans"
              ],
              [
                "Table",
                "Right digits, wrong row",
                "Row ID, column name and box"
              ],
              [
                "Retrieval",
                "Transliterated query",
                "Rank of the labeled source"
              ],
              [
                "Answer",
                "30 months instead of days",
                "Exact quote and unit"
              ]
            ]
          }
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Of 20 labeled questions, 4 have unreadable sources. Retrieval finds the correct page for 12 of the 16 readable questions. Report both rates."
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Conditional retrieval recall is 12/16 = 75%. End-to-end evidence coverage is 12/20 = 60%. Inspect the four missing pages before increasing top k."
        },
        {
          "endfold": true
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
      ],
      "workshop": {
        "block": 5,
        "line": 15,
        "guide": {
          "80": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "25": "Evaluate the arguments to Path and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "27": "Enter this branch only if p.suffix == '.pdf' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "66": "Stop the normal path with ValueError('invalid overlap'). Follow the nearest matching handler and check what state has already been written.",
          "68": "Bind (part, text) to each item of sections(file). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "81": "Bind row to each item of chunks('documents/policy.md', 'north', 'v1'). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Evaluate [] before assigning self.parts. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate 0 before assigning self.skip. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Update self.skip using 1. Compare before and after. Mutable objects may also change through another reference.",
          "18": "Evaluate the arguments to max and call it before binding self.skip. Check the returned type. A function that mutates in place may return None.",
          "21": "Call self.parts.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "39": "Enter this branch only if p.suffix == '.docx' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "69": "Evaluate the arguments to list and call it before binding tokens. Check the returned type. A function that mutates in place may return None.",
          "71": "Bind start to each item of range(0, len(tokens), size - overlap). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "82": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Bind (n, page) to each item of enumerate(doc, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "41": "Evaluate the arguments to Document and call it before binding doc. Check the returned type. A function that mutates in place may return None.",
          "43": "Bind (i, row) to each item of enumerate(doc.paragraphs). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "46": "Bind (i, table) to each item of enumerate(doc.tables). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "52": "Enter this branch only if p.suffix == '.html' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "72": "Evaluate tokens[start:start + size] before assigning window. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "73": "Evaluate (window[0].start(), window[-1].end()) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "77": "Enter this branch only if start + size >= len(tokens) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "33": "Evaluate the arguments to page.get_text(sort=True).strip and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "34": "Stop the normal path with ValueError(f'OCR required on page {n}'). Follow the nearest matching handler and check what state has already been written.",
          "44": "Enter this branch only if row.text.strip() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "47": "Build header by iterating over table.rows[0].cells. Follow one retained item through each filter and into the output.",
          "49": "Bind (j, r) to each item of enumerate(table.rows[1:]). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "53": "Evaluate the arguments to Text and call it before binding parser. Check the returned type. A function that mutates in place may return None.",
          "54": "Call parser.feed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "58": "Enter this branch only if p.suffix in ('.md', '.txt') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "59": "Bind (i, block) to each item of enumerate(re.split('\\\\n\\\\s*\\\\n', p.read_text('utf8'))). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "62": "Stop the normal path with ValueError('Unsupported input'). Follow the nearest matching handler and check what state has already been written.",
          "60": "Enter this branch only if block.strip() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary."
        }
      }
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
          "code": "\"\"\"Controlled comparison. Exact lexical, TF-IDF, optional dense and cross-encoder.\"\"\"\n# Fuse multiple ranked ID lists via Reciprocal Rank Fusion (RRF)\nfrom math import log2\nfrom .policy import DOCS,words,bm25\n# Accumulate Reciprocal Rank Fusion (1/(60+rank)) across lists\ndef fuse(*ranks):\n    score={}\n    for rank in ranks:\n        # Score each unique doc ID by 1/(60+rank) across rankings\n        for r,doc in enumerate(dict.fromkeys(rank),1):\n            score[doc]=score.get(doc,0)+1/(60+r)\n    return sorted(score,key=lambda d:(-score[d],d))\n# Score tenant docs using char n-gram TF-IDF (or dense), BM25, and fusion\ndef search(owner,question,encoder=None,reranker=None):\n    from sklearn.feature_extraction.text import TfidfVectorizer\n    # Filter DOCS to tenant scope and extract IDs and texts\n    rows=[r for r in DOCS if r[0]==owner]\n    if not rows: return {},{}\n    ids=[r[1] for r in rows]\n    # Extract document IDs and text payloads for scoring\n    texts=[r[-1] for r in rows]\n    # Use char_wb TF-IDF n-grams when no dense encoder is supplied\n    if encoder is None:\n        vec=TfidfVectorizer(analyzer=\"char_wb\",ngram_range=(3,5))\n        # Fit TF-IDF matrix and compute cosine dot-product similarities\n        matrix=vec.fit_transform(texts)\n        sims=(matrix @ vec.transform([question]).T).toarray().ravel()\n    else:\n        # Otherwise encode texts and query with dense bi-encoder\n        vec=encoder.encode(texts+[question],normalize_embeddings=True)\n        # Compute cosine similarity via normalized embedding dot product\n        sims=vec[:-1]@vec[-1]\n    # Combine lexical BM25 with vector rankings and optional cross-encoder\n    order=[ids[i] for i in sorted(range(len(rows)),key=lambda i:-sims[i])]\n    kw=bm25(words(question),rows)\n    both=fuse(kw,order)\n    # Assemble lexical, vector, and fused rankings\n    ranks={\"lexical\":kw,\"vectors\":order,\"fusion\":both}\n    if reranker:\n        candidates=both[:3]\n        # Score (question, doc_text) pairs with cross-encoder\n        scores=reranker.predict([(question,texts[ids.index(d)]) for d in candidates])\n        # Optionally rerank top-3 fused candidates with cross-encoder\n        ranks[\"cross\"]= [d for _,d in sorted(zip(scores,candidates),reverse=True)]\n    return ranks,dict(zip(ids,texts))\n\n# Compute Recall@k, MRR, and nDCG@k while deduplicating repeated IDs\ndef metrics(order,gold,k=2):\n    if type(k) is not int or k<=0:raise ValueError(\"k must be a positive integer\")\n    if not gold: raise ValueError(\"score abstentions separately\")\n    # Duplicates consume scarce slots. Credit each relevant ID at its first rank.\n    seen=set()\n    hits=[]\n    for rank,doc in enumerate(order[:k],1):\n        # Record rank of first occurrence for each relevant gold ID\n        if doc in gold and doc not in seen:\n            hits.append(rank)\n            seen.add(doc)\n    # Compute ideal DCG normalization factor for top-k gold items\n    ideal=sum(1/log2(i+2) for i in range(min(k,len(gold))))\n    # Return Recall@k, MRR@k, and normalized DCG@k\n    return len(hits)/len(gold),1/hits[0] if hits else 0,sum(1/log2(r+1) for r in hits)/ideal\n\n# Traverse up to `limit` graph hops via breadth-first expansion\ndef hops(start,edges,limit=2):\n    seen={start}\n    layer={start}\n    # Expand frontier by one hop per step excluding visited nodes\n    for _ in range(limit):\n        layer={v for u in layer for v in edges.get(u,())}-seen\n        # Add newly reached nodes and return sorted neighborhood\n        seen.update(layer)\n    return sorted(seen)\n# Benchmark retrieval modes on sample queries and run 2-hop graph demo\nif __name__==\"__main__\":\n    import sys\n    encoder=reranker=None\n    # Optionally load SentenceTransformer and CrossEncoder models\n    if \"--dense\" in sys.argv:\n        from sentence_transformers import SentenceTransformer,CrossEncoder\n        encoder=SentenceTransformer(\"sentence-transformers/all-MiniLM-L6-v2\")\n        # Load MiniLM dense bi-encoder and MS-MARCO cross-encoder\n        reranker=CrossEncoder(\"cross-encoder/ms-marco-MiniLM-L-6-v2\")\n    # Evaluate all retrieval modes on three north-tenant queries\n    for q,gold in [(\"password help\",{\"N3\"}),(\"return window\",{\"N1\"}),(\"refund and delivery\",{\"N1\",\"N2\"})]:\n        rankings,_=search(\"north\",q,encoder,reranker)\n        # Print ranking order and Recall/MRR/nDCG metrics per retriever\n        for name,order in rankings.items(): print(q,name,order,metrics(order,gold))\n    print(hops(\"order\",{\"order\":[\"plan\"],\"plan\":[\"policy\",\"order\"]}))",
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
          "code": "\"\"\"Follow one authorized two-hop relation. Cite both edges.\"\"\"\n# Represent tenant-scoped knowledge graph edges with source revisions\nfrom dataclasses import dataclass\n@dataclass(frozen=True)\n# Define immutable tenant-scoped knowledge graph edge with revision\nclass Edge:\n    owner:str\n    subject:str\n    # Store predicate name, target value, source ID, and revision\n    relation:str\n    value:str\n    # Attach source document ID and revision for auditability\n    source:str\n    revision:int\n# Traverse authorized 2-hop path only when each edge has a unique grant\ndef trace(edges,who,entity,grants):\n    evidence=[]\n    # Walk required 2-hop predicate chain checking unique active grant\n    for predicate in (\"uses plan\",\"return window\"):\n        rows=[e for e in edges if e.owner==who and e.subject==entity\n              and e.relation==predicate and grants.get(e.source)==e.revision]\n        # Require exactly one authorized matching edge per hop\n        if len(rows)!=1:return None,[]\n        row=rows[0]\n        evidence.append((row.source,row.revision))\n        # Record edge provenance and advance traversal to target value\n        entity=row.value\n    return entity,evidence\n# Seed two north edges and one isolated south edge\ndata=[\n Edge(\"north\",\"order-1\",\"uses plan\",\"basic\",\"order\",1),\n # Add north return-window edge and isolated south edge\n Edge(\"north\",\"basic\",\"return window\",\"30 days\",\"terms\",3),\n Edge(\"south\",\"basic\",\"return window\",\"7 days\",\"other\",1)]\n# Test full grants, stale revision, and missing intermediate grant\nif __name__==\"__main__\":\n    for allowed in ({\"order\":1,\"terms\":3},{\"order\":1,\"terms\":2},{\"terms\":3}):\n        print(trace(data,\"north\",\"order-1\",allowed))",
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
      ],
      "workshop": {
        "block": 13,
        "line": 7,
        "guide": {
          "74": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Evaluate {} before assigning score. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Bind rank to each item of ranks. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return sorted(score, key=lambda d: (-score[d], d)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Build rows by iterating over DOCS. Follow one retained item through each filter and into the output.",
          "17": "Return ({}, {}) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Build ids by iterating over rows. Follow one retained item through each filter and into the output.",
          "20": "Build texts by iterating over rows. Follow one retained item through each filter and into the output.",
          "22": "Enter this branch only if encoder is None is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "33": "Build order by iterating over sorted(range(len(rows)), key=lambda i: -sims[i]). Follow one retained item through each filter and into the output.",
          "34": "Evaluate the arguments to bm25 and call it before binding kw. Check the returned type. A function that mutates in place may return None.",
          "35": "Evaluate the arguments to fuse and call it before binding both. Check the returned type. A function that mutates in place may return None.",
          "37": "Evaluate {'lexical': kw, 'vectors': order, 'fusion': both} before assigning ranks. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "38": "Enter this branch only if reranker is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "44": "Return (ranks, dict(zip(ids, texts))) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "48": "Stop the normal path with ValueError('k must be a positive integer'). Follow the nearest matching handler and check what state has already been written.",
          "49": "Stop the normal path with ValueError('score abstentions separately'). Follow the nearest matching handler and check what state has already been written.",
          "51": "Evaluate the arguments to set and call it before binding seen. Check the returned type. A function that mutates in place may return None.",
          "52": "Evaluate [] before assigning hits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "53": "Bind (rank, doc) to each item of enumerate(order[:k], 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "59": "Evaluate the arguments to sum and call it before binding ideal. Check the returned type. A function that mutates in place may return None.",
          "61": "Return (len(hits) / len(gold), 1 / hits[0] if hits else 0, sum((1 / lo… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "65": "Evaluate {start} before assigning seen. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "66": "Evaluate {start} before assigning layer. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "68": "Bind _ to each item of range(limit). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "72": "Return sorted(seen) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "76": "Evaluate None before assigning encoder. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "78": "Enter this branch only if '--dense' in sys.argv is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "84": "Bind (q, gold) to each item of [('password help', {'N3'}), ('return window', {'N1'}), ('refund…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "88": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Bind (r, doc) to each item of enumerate(dict.fromkeys(rank), 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Evaluate the arguments to TfidfVectorizer and call it before binding vec. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to vec.fit_transform and call it before binding matrix. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate the arguments to (matrix @ vec.transform([question]).T).toarray().ravel and call it before binding sims. Check the returned type. A function that mutates in place may return None.",
          "29": "Evaluate the arguments to encoder.encode and call it before binding vec. Check the returned type. A function that mutates in place may return None.",
          "31": "Compute vec[:-1] and vec[-1] before applying MatMult. Track units or tensor dimensions, then write the result beside sims.",
          "39": "Evaluate both[:3] before assigning candidates. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "41": "Evaluate the arguments to reranker.predict and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "43": "Build ranks['cross'] by iterating over sorted(zip(scores, candidates), reverse=True). Follow one retained item through each filter and into the output.",
          "55": "Enter this branch only if doc in gold and doc not in seen is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "69": "Compute {v for u in layer for v in edges.get(u, ())} and seen before applying Sub. Track units or tensor dimensions, then write the result beside layer.",
          "71": "Call seen.update and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "80": "Evaluate the arguments to SentenceTransformer and call it before binding encoder. Check the returned type. A function that mutates in place may return None.",
          "82": "Evaluate the arguments to CrossEncoder and call it before binding reranker. Check the returned type. A function that mutates in place may return None.",
          "85": "Evaluate the arguments to search and call it before binding (rankings, _). Check the returned type. A function that mutates in place may return None.",
          "87": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute score.get(doc, 0) and 1 / (60 + r) before applying Add. Track units or tensor dimensions, then write the result beside score[doc].",
          "56": "Call hits.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "57": "Call seen.add and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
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
          "code": "\"\"\"Handcrafted coordinates let us verify the database against an exact answer.\"\"\"\n# Compare tenant-filtered cosine search in Qdrant and pgvector\nimport os\nrows=[(\"north\",\"returns\",[1.,0.]),(\"south\",\"returns\",[1.,0.]),(\"north\",\"delivery\",[0.,1.])]\n# Spin up in-memory Qdrant collection with 2D cosine index\ndef qdrant():\n    from qdrant_client import QdrantClient,models\n    from contextlib import closing\n    # Open disposable in-memory Qdrant client\n    with closing(QdrantClient(\":memory:\")) as db:\n        # Create 2D cosine vector collection in Qdrant\n        db.create_collection(\"kb\",vectors_config=models.VectorParams(size=2,distance=models.Distance.COSINE))\n        # Upsert vector points tagged with owner and document key\n        db.upsert(\"kb\",points=[models.PointStruct(id=i,vector=v,payload={\"owner\":o,\"key\":k}) for i,(o,k,v) in enumerate(rows)])\n        # Filter Qdrant points by owner=north before ranking cosine hits\n        scope=models.Filter(must=[models.FieldCondition(key=\"owner\",match=models.MatchValue(value=\"north\"))])\n        hits=db.query_points(\"kb\",query=[1.,0.],query_filter=scope,limit=2).points\n        # Confirm Qdrant returns only north-tenant points ordered by cosine\n        assert [x.id for x in hits]==[0,2]\n        return [x.payload[\"key\"] for x in hits]\n# Create temporary pgvector HNSW table and query north-tenant cosine hits\ndef postgres(dsn):\n    import psycopg\n    with psycopg.connect(dsn,connect_timeout=3) as conn:\n        # Requires the vector extension already enabled in this disposable database.\n        conn.execute(\"CREATE TEMP TABLE snippets(owner text, name text, v vector(2))\")\n        # Insert sample vectors into temporary pgvector table\n        for o,key,v in rows:\n            conn.execute(\"INSERT INTO snippets VALUES (%s,%s,%s::vector)\",(o,key,str(v)))\n        conn.execute(\"CREATE INDEX ON snippets USING hnsw(v vector_cosine_ops)\")\n        # Query nearest 2 north-tenant vectors using pgvector <=> operator\n        return conn.execute(\"SELECT name FROM snippets WHERE owner=%s ORDER BY v <=> %s::vector LIMIT 2\",\n                            (\"north\",\"[1,0]\")).fetchall()\n# Run Qdrant check and optional pgvector check when DEMO_PG is set\nif __name__==\"__main__\":\n    print(qdrant())\n    if os.getenv(\"DEMO_PG\"): print(postgres(os.environ[\"DEMO_PG\"]))",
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
      ],
      "workshop": {
        "block": 5,
        "line": 18,
        "guide": {
          "3": "Evaluate [('north', 'returns', [1.0, 0.0]), ('south', 'returns', [1.0, 0… before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "34": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Call db.create_collection and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Call db.upsert and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Evaluate the arguments to models.Filter and call it before binding scope. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate db.query_points('kb', query=[1.0, 0.0], query_filter=scope, lim… before assigning hits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "The invariant is [x.id for x in hits] == [0, 2]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "19": "Return [x.payload['key'] for x in hits] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "25": "Call conn.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Bind (o, key, v) to each item of rows. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "29": "Call conn.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "31": "Return conn.execute('SELECT name FROM snippets WHERE owner=%s ORDER BY… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Call conn.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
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
          "code": "\"\"\"Compare source coverage with claim support. No vector API needed.\"\"\"\n# Compute retrieval metrics alongside claim-level containment checks\nfrom .guard import check_claim\nfrom .retrieval import metrics\n# Reject duplicate candidate IDs and compute top-2 retrieval metrics\ndef audit(gold,ranked,claims,authorized):\n    if len(ranked)!=len(set(ranked)): raise ValueError(\"duplicate IDs\")\n    eligible=[k for k in ranked if k in authorized][:2]\n    # Compute top-2 retrieval metrics over authorized candidates only\n    recall,rr,ndcg=metrics(eligible,gold)\n    checks=[]\n    # Check claim entailment only when cited doc is in top-2 eligible\n    for key,claim in claims:\n        status=check_claim(claim,[authorized[key]])[0] if key in eligible else \"missing citation\"\n        checks.append(status)\n    # Return rounded retrieval metrics alongside per-claim statuses\n    return round(recall,3), round(rr,3), round(ndcg,3), checks\n# Compare misranked vs grounded top-k claim verification\nif __name__==\"__main__\":\n    docs={\"r\":\"Returns take 30 days.\",\"s\":\"Shipping takes 5 days.\"}\n    # Test ungrounded numeric claim vs exact grounded claim\n    print(audit({\"r\"},[\"s\",\"r\"],[(\"r\",\"Returns take 3 days.\")],docs))\n    print(audit({\"r\"},[\"r\"],[(\"r\",docs[\"r\"])],docs))",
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
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "18": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Stop the normal path with ValueError('duplicate IDs'). Follow the nearest matching handler and check what state has already been written.",
          "7": "Evaluate [k for k in ranked if k in authorized][:2] before assigning eligible. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to metrics and call it before binding (recall, rr, ndcg). Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate [] before assigning checks. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Bind (key, claim) to each item of claims. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Return (round(recall, 3), round(rr, 3), round(ndcg, 3), checks) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Evaluate {'r': 'Returns take 30 days.', 's': 'Shipping takes 5 days.'} before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate check_claim(claim, [authorized[key]])[0] if key in eligible els… before assigning status. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Call checks.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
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
          "code": "# Compute MRR@k and Recall@k over top-k candidate IDs\ndef score(ids, gold, k):\n    assert gold and k > 0\n    hits = [i for i,x in enumerate(ids[:k],1) if x in gold]\n    # Return reciprocal rank of first hit and top-k recall fraction\n    return (1/hits[0] if hits else 0, len(gold.intersection(ids[:k]))/len(gold))\n# Verify ranking scores across early hit, late hit, and miss sequences\nfor ids in ['AAX','XAB','XXX']:\n    print(ids, score(ids, {'A','B'}, 3))\nassert score('AAX', {'A','B'}, 3) == (1, 0.5)",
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
      ],
      "transfer": [
        "Ranked IDs are X, A, A, B. Gold is A and B. What is reciprocal rank of the first relevant result?",
        "Find the first hit with one-based indexing.",
        0.5,
        "1/2 = 0.5. Recall@2 is also 0.5 here. Moving B to rank 3 raises recall@3 while reciprocal rank stays fixed."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "7": "Bind ids to each item of ['AAX', 'XAB', 'XXX']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "The invariant is score('AAX', {'A', 'B'}, 3) == (1, 0.5). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "The invariant is gold and k > 0. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Build hits by iterating over enumerate(ids[:k], 1). Follow one retained item through each filter and into the output.",
          "5": "Return (1 / hits[0] if hits else 0, len(gold.intersection(ids[:k])) / … to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
