registerChapter({
  "id": "desk",
  "name": "Flagship 1 · Evidence service",
  "level": "L8",
  "icon": "",
  "desc": "Build a scoped knowledge API from versioned documents. Trace one user question from ingestion to a cited answer and prove a deleted source cannot return.",
  "intro": [
    "Build a scoped knowledge API from versioned documents. Trace one user question from ingestion to a cited answer and prove a deleted source cannot return.",
    "Run the initial checks with synthetic records before adding a fifth source.",
    "Build → Test → Explain → Hand over",
    "retrievalstudio:1",
    "services:0"
  ],
  "lessons": [
    {
      "title": "Ingest and publish one reviewed revision",
      "definition": "A revision identifies a specific snapshot. Publishing atomically makes readers see a consistent set of records or the previous state.",
      "mins": 35,
      "tags": [
        "Flagship 1 · Evidence service",
        "Ingest and publish one reviewed revision"
      ],
      "blocks": [
        {
          "p": "Open documents/sources.jsonl in the kit. Every row binds a shop, a stable source ID, a field and an approved quote. A document loader should propose candidate rows. Review field boundaries and retain the original page and row in a source manifest before publishing them."
        },
        {
          "flow": [
            [
              "Step 1",
              "Parse"
            ],
            [
              "Step 2",
              "Review field"
            ],
            [
              "Step 3",
              "Begin transaction"
            ],
            [
              "Step 4",
              "Publish revision"
            ],
            [
              "Step 5",
              "Check scope"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Run the module twice from the extracted kit root. It creates demo.db and upgrades schema version zero. Identical active data keeps its revision. Changing a quote increments it. A rollback republishes the reviewed earlier text under a new revision so stale cached material remains invalid. The history table retains old text. A legal erasure workflow would also need retention rules for history, backups and derived indexes."
        },
        {
          "field": "knowledge",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.knowledge"
        },
        {
          "lang": "python",
          "code": "\"\"\"Versioned document store. Run python -m orbitdesk.knowledge from the kit root.\"\"\"\nimport sqlite3, json, math, re\nfrom pathlib import Path\nfrom contextlib import closing\nfrom collections import Counter\nfrom .policy import DOCS, bm25, expand, supported_field\nfrom .retrieval import fuse\n\ndef connect(path):\n    db=sqlite3.connect(path,timeout=3)\n    db.executescript(\"\"\"\n    CREATE TABLE IF NOT EXISTS docs(\n        owner TEXT, id TEXT, field TEXT, body TEXT, PRIMARY KEY(owner,id));\n    CREATE TABLE IF NOT EXISTS history(\n        owner TEXT,id TEXT,rev INTEGER,body TEXT,PRIMARY KEY(owner,id,rev));\n    \"\"\")\n    if db.execute(\"pragma user_version\").fetchone()[0]==0:\n        with db:\n            db.executescript(\"\"\"BEGIN;\n            ALTER TABLE docs ADD COLUMN rev INTEGER DEFAULT 1;\n            ALTER TABLE docs ADD COLUMN active INTEGER DEFAULT 1;\n            PRAGMA user_version=1;\n            COMMIT;\"\"\")\n    return db\n\ndef publish(db,rows):\n    # Only trusted, reviewed source rows reach this writer.\n    with db:\n        db.execute(\"BEGIN IMMEDIATE\")\n        for owner,key,field,text in rows:\n            if field not in (\"returns\",\"delivery\",\"password\") or not text.strip():\n                raise ValueError(\"invalid policy\")\n            old=db.execute(\"SELECT body,rev,active,field FROM docs WHERE owner=? AND id=?\",\n                           (owner,key)).fetchone()\n            if old and old[3]!=field:raise ValueError(\"immutable field\")\n            if old and old[0]==text and old[2]:continue\n            rev=old[1]+1 if old else 1\n            db.execute(\"INSERT OR REPLACE INTO docs VALUES (?,?,?,?,?,1)\",\n                       (owner,key,field,text,rev))\n            db.execute(\"INSERT INTO history VALUES (?,?,?,?)\",(owner,key,rev,text))\ndef revoke(db,owner,key):\n    with db:\n        db.execute(\"UPDATE docs SET active=0 WHERE owner=? AND id=?\",(owner,key))\ndef current(db,owner,key,rev):\n    return db.execute(\"SELECT body FROM docs WHERE owner=? AND id=? AND rev=? AND active=1\",\n                      (owner,key,rev)).fetchone()\n\ndef grams(text):\n    text=\" \".join(expand(text))\n    return Counter(text[i:i+3] for i in range(len(text)-2))\ndef cosine(x,y):\n    norm=lambda a:math.sqrt(sum(n*n for n in a.values()))\n    return sum(x[g]*y[g] for g in x)/(norm(x)*norm(y) or 1)\n\ndef retrieve(db,owner,question,mode=\"rerank\"):\n    docs=db.execute(\"SELECT owner,id,field,body,rev FROM docs WHERE owner=? AND active=1 ORDER BY id\",\n                    (owner,)).fetchall()\n    rows=[row[:4] for row in docs]\n    lexical=bm25(expand(question),rows)\n    query=grams(question)\n    scores={k:cosine(grams(t),query) for _,k,_,t in rows}\n    char=[k for k in sorted(scores,key=lambda k:-scores[k]) if scores[k]>0]\n    ranks=lexical if mode==\"lexical\" else fuse(lexical,char)\n    target=supported_field(question)\n    indexed={row[1]:row for row in docs}\n    if mode==\"rerank\":\n        ranks=sorted(ranks[:5],key=lambda k:indexed[k][2]!=target)\n    possible=[indexed[k] for k in ranks[:2] if indexed[k][2]==target]\n    # Competing policy records need adjudication even when one ranks lower.\n    unique=sum(row[2]==target for row in docs)==1\n    return ranks,possible[0] if unique and len(possible)==1 else None\n\ndef ingest(db,path):\n    rows=[json.loads(x) for x in Path(path).read_text(encoding=\"utf8\").splitlines() if x.strip()]\n    publish(db,rows)\n\nif __name__==\"__main__\":\n    with closing(connect(\"demo.db\")) as db:\n        ingest(db,\"documents/sources.jsonl\")\n        print(retrieve(db,\"north\",\"return window\"))\n        print(retrieve(db,\"north\",\"refund without a receipt\"))",
          "label": "orbitdesk/knowledge.py"
        },
        {
          "table": {
            "head": [
              "Operation",
              "Expected result"
            ],
            "rows": [
              [
                "Publish unchanged quote",
                "Same revision"
              ],
              [
                "Change quote",
                "New revision"
              ],
              [
                "Revoke current revision",
                "No visible source"
              ],
              [
                "Reuse ID for another field",
                "Transaction rejected"
              ]
            ]
          }
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "A second import changes two records and fails on the second. What must the first row contain?",
          "solution": "The previous value. Trigger an invalid field after a valid change in the same publish call. Reopen the database and compare both rows and history with the before snapshot."
        },
        {
          "iq": [
            {
              "q": "A second import changes two records and fails on the second. What must the first row contain?",
              "a": "The previous value. Trigger an invalid field after a valid change in the same publish call. Reopen the database and compare both rows and history with the before snapshot."
            }
          ]
        }
      ],
      "check": [
        "Which prevents old cached quotes from becoming valid on rollback?",
        "Monotonically increasing revisions",
        "Reusing the earlier revision number",
        "Reusing an old number can make a stale cache appear current.",
        0
      ],
      "quiz": [
        "Ingest and publish one reviewed revision",
        [
          "An ablation changes one component at a time while keeping labels and inputs fixed. A paired comparison preserves each request identity.",
          "A revision identifies a specific snapshot. Publishing atomically makes readers see a consistent set of records or the previous state.",
          "An optimistic version check compares the source used by the generator with the version that is still authorized at release."
        ],
        1
      ]
    },
    {
      "title": "Compare retrieval on identical input IDs",
      "definition": "An ablation changes one component at a time while keeping labels and inputs fixed. A paired comparison preserves each request identity.",
      "mins": 35,
      "tags": [
        "Flagship 1 · Evidence service",
        "Compare retrieval on identical input IDs"
      ],
      "blocks": [
        {
          "p": "Compare BM25, BM25 plus character trigram cosine and a field-aware ordering of fused candidates. These paths share a strict evidence filter. The heuristic reranker is cheap. For a learned alternative run retrieval --dense after installing the optional encoder dependencies."
        },
        {
          "flow": [
            [
              "Step 1",
              "Freeze cases"
            ],
            [
              "Step 2",
              "Rank within shop"
            ],
            [
              "Step 3",
              "Pack two"
            ],
            [
              "Step 4",
              "Verify field"
            ],
            [
              "Step 5",
              "Score each attempt"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "On the supplied 16 development prompts the three configurations each recovered 8 of 8 requested sources and made 8 correct refusals in a local run. A tie on four records is weak evidence. Include similar records, spelling variations, bilingual queries and distractors before spending on a larger ranker. Trigram cosine will not translate text. Preserve original-language labels and report separate results for each language."
        },
        {
          "field": "compare",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.compare"
        },
        {
          "lang": "python",
          "code": "\"\"\"Paired local experiment. Unit cost is an assumed cost per verified output word.\"\"\"\nimport argparse,asyncio,time,math,statistics\nfrom .knowledge import connect,ingest,retrieve\nfrom .benchmark import load_cases\nfrom .stream import events\n\nasync def compare(rows,unit):\n    db=connect(\":memory:\")\n    ingest(db,\"documents/sources.jsonl\")\n    async def connected():return False\n    for method in [\"lexical\",\"hybrid\",\"rerank\"]:\n        retrieval=[];ok=refused=unsafe=words=0\n        first=[];elapsed=[]\n        for t,q,g in rows:\n            ranked,_=retrieve(db,t,q,method)\n            if g:retrieval.append(int(g in ranked[:2]))\n            start=time.perf_counter()\n            got=None\n            started=False\n            async for name,data in events(db,t,q,connected,mode=method):\n                if name==\"delta\":\n                    words+=1\n                    if not started:first.append(1000*(time.perf_counter()-start))\n                    started=True\n                if name==\"verified\":got=data[\"source\"]\n            elapsed.append(1000*(time.perf_counter()-start))\n            ok+=bool(g and g==got)\n            refused+=g is None and got is None\n            unsafe+=bool(got and got!=g)\n        print(method,dict(recall_at_2=statistics.mean(retrieval) if retrieval else None,\n              supported=ok,refusals=refused,unsupported=unsafe,misses=len(retrieval)-ok,\n              first_word_ms=statistics.median(first) if first else None,\n              p95_ms=sorted(elapsed)[math.ceil(len(elapsed)*.95)-1],\n              assumed_cost_per_correct_answer=unit*words/ok if ok else None))\n    db.close()\nif __name__==\"__main__\":\n    p=argparse.ArgumentParser()\n    p.add_argument(\"file\",nargs=\"?\",default=\"documents/review.jsonl\")\n    p.add_argument(\"--unit\",type=float,default=0.001)\n    a=p.parse_args()\n    asyncio.run(compare(load_cases(a.file),a.unit))",
          "label": "orbitdesk/compare.py"
        },
        {
          "table": {
            "head": [
              "Observed quantity",
              "Interpretation"
            ],
            "rows": [
              [
                "Recall at two",
                "Fraction of answerable queries with their one gold ID in the first two."
              ],
              [
                "First word",
                "Median to a local validated word among emitting requests. This excludes client transport."
              ],
              [
                "p95",
                "Nearest rank over all attempted local requests."
              ],
              [
                "Cost",
                "Assumed word price times emitted words divided by correct answers. Replace with real usage for model runs."
              ]
            ]
          }
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Build a blind set for a new store without leaking the release test into tuning.",
          "solution": "Ask a second reviewer to label held-out policies before ranking. Split by policy family and keep translations together. Resolve ambiguous labels first. Save candidate predictions before revealing labels. Report misses, refusals, unsupported selections and paired changes."
        },
        {
          "iq": [
            {
              "q": "Build a blind set for a new store without leaking the release test into tuning.",
              "a": "Ask a second reviewer to label held-out policies before ranking. Split by policy family and keep translations together. Resolve ambiguous labels first. Save candidate predictions before revealing labels. Report misses, refusals, unsupported selections and paired changes."
            }
          ]
        }
      ],
      "check": [
        "All rankers tied on four documents. What can you conclude?",
        "They tied on this fixture",
        "They are equivalent for every corpus",
        "The sample does not cover hard negatives or real scale.",
        1
      ],
      "quiz": [
        "Compare retrieval on identical input IDs",
        [
          "A revision identifies a specific snapshot. Publishing atomically makes readers see a consistent set of records or the previous state.",
          "An optimistic version check compares the source used by the generator with the version that is still authorized at release.",
          "An ablation changes one component at a time while keeping labels and inputs fixed. A paired comparison preserves each request identity."
        ],
        2
      ]
    },
    {
      "title": "Lab · Revoke a quote during generation",
      "definition": "An optimistic version check compares the source used by the generator with the version that is still authorized at release.",
      "mins": 45,
      "tags": [
        "Flagship 1 · Evidence service",
        "Lab · Revoke a quote during generation"
      ],
      "blocks": [
        {
          "p": "A customer began a request at revision four. The policy changes during generation. Write your own release rule before reading the reference."
        },
        {
          "flow": [
            [
              "Step 1",
              "Read version"
            ],
            [
              "Step 2",
              "Pause"
            ],
            [
              "Step 3",
              "Change grant"
            ],
            [
              "Step 4",
              "Compare"
            ],
            [
              "Step 5",
              "Release or stop"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "The local fixture uses a tuple of owner, resource ID and version. Test an expired grant, a new version and a different account. For the actual streaming implementation inspect tests/test_release.py and its revocation case."
        },
        {
          "setup": "desk"
        },
        {
          "lang": "python",
          "code": "def visible(grants, owner, key, revision):\n    return grants.get((owner,key)) == revision\ngrants = {(\"north\",\"N1\"): 4}\nfor who, rev in [(\"north\",4),(\"north\",5),(\"south\",4)]:\n    print(who, rev, visible(grants,who,\"N1\",rev))\ndel grants[\"north\",\"N1\"]\nassert not visible(grants,\"north\",\"N1\",4)",
          "label": "Reproduce a stale grant",
          "out": "north 4 True\nnorth 5 False\nsouth 4 False"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Write the first page of the handover README. Which evidence should a reviewer see?",
          "solution": "Include setup commands, a database diagram, a positive request, a refusal, a deletion replay and a before/after quality table. Explain why content already sent cannot be withdrawn."
        },
        {
          "iq": [
            {
              "q": "Write the first page of the handover README. Which evidence should a reviewer see?",
              "a": "Include setup commands, a database diagram, a positive request, a refusal, a deletion replay and a before/after quality table. Explain why content already sent cannot be withdrawn."
            }
          ]
        }
      ],
      "check": [
        "Which item should fail after a version change?",
        "A cached answer bound to the earlier version",
        "A newly verified answer for the new version",
        "The old binding is stale.",
        0
      ],
      "quiz": [
        "Lab · Revoke a quote during generation",
        [
          "An optimistic version check compares the source used by the generator with the version that is still authorized at release.",
          "A revision identifies a specific snapshot. Publishing atomically makes readers see a consistent set of records or the previous state.",
          "An ablation changes one component at a time while keeping labels and inputs fixed. A paired comparison preserves each request identity."
        ],
        0
      ]
    }
  ]
});
