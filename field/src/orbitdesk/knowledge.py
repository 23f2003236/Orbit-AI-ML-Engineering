"""Versioned document store. Run python -m orbitdesk.knowledge from the kit root."""
import sqlite3, json, math, re
from pathlib import Path
from contextlib import closing
from collections import Counter
from .policy import DOCS, bm25, expand, supported_field
from .retrieval import fuse

def connect(path):
    # Open SQLite with a 3s lock timeout and create the current-state + append-only history tables.
    db=sqlite3.connect(path,timeout=3)
    db.executescript("""
    CREATE TABLE IF NOT EXISTS docs(
        owner TEXT, id TEXT, field TEXT, body TEXT, PRIMARY KEY(owner,id));
    CREATE TABLE IF NOT EXISTS history(
        owner TEXT,id TEXT,rev INTEGER,body TEXT,PRIMARY KEY(owner,id,rev));
    """)
    # Migrate v0 schemas once by adding `rev` and `active` columns guarded by `user_version`.
    if db.execute("pragma user_version").fetchone()[0]==0:
        with db:
            db.executescript("""BEGIN;
            ALTER TABLE docs ADD COLUMN rev INTEGER DEFAULT 1;
            ALTER TABLE docs ADD COLUMN active INTEGER DEFAULT 1;
            PRAGMA user_version=1;
            COMMIT;""")
    return db

def publish(db,rows):
    # Only trusted, reviewed source rows reach this writer.
    with db:
        # Acquire a write lock up front so version increments cannot race across connections.
        db.execute("BEGIN IMMEDIATE")
        for owner,key,field,text in rows:
            if field not in ("returns","delivery","password") or not text.strip():
                raise ValueError("invalid policy")
            old=db.execute("SELECT body,rev,active,field FROM docs WHERE owner=? AND id=?",
                           (owner,key)).fetchone()
            # Prevent a document ID from silently changing policy field; skip no-op active updates.
            if old and old[3]!=field:raise ValueError("immutable field")
            if old and old[0]==text and old[2]:continue
            # Bump the revision number and record both the live row and its immutable history snapshot.
            rev=old[1]+1 if old else 1
            db.execute("INSERT OR REPLACE INTO docs VALUES (?,?,?,?,?,1)",
                       (owner,key,field,text,rev))
            db.execute("INSERT INTO history VALUES (?,?,?,?)",(owner,key,rev,text))
def revoke(db,owner,key):
    # Soft-delete a document by clearing `active` so prior revisions remain auditable in `history`.
    with db:
        db.execute("UPDATE docs SET active=0 WHERE owner=? AND id=?",(owner,key))
def current(db,owner,key,rev):
    # Validate the entire active field in one snapshot, including competing IDs.
    return db.execute("""SELECT d.body FROM docs AS d
        WHERE d.owner=? AND d.id=? AND d.rev=? AND d.active=1
          AND NOT EXISTS (SELECT 1 FROM docs AS other
              WHERE other.owner=d.owner AND other.field=d.field
                AND other.active=1 AND other.id<>d.id)""",(owner,key,rev)).fetchone()

def grams(text):
    # Build character 3-gram counts over expanded tokens as a lightweight semantic proxy.
    text=" ".join(expand(text))
    return Counter(text[i:i+3] for i in range(len(text)-2))
def cosine(x,y):
    # Compute cosine similarity over sparse 3-gram Counters, guarding against zero-norm inputs.
    norm=lambda a:math.sqrt(sum(n*n for n in a.values()))
    return sum(x[g]*y[g] for g in x)/(norm(x)*norm(y) or 1)

def retrieve(db,owner,question,mode="rerank"):
    # Fetch only active documents for the requested owner in deterministic ID order.
    docs=db.execute("SELECT owner,id,field,body,rev FROM docs WHERE owner=? AND active=1 ORDER BY id",
                    (owner,)).fetchall()
    rows=[row[:4] for row in docs]
    # Score candidates with BM25 lexical matching and character 3-gram cosine similarity.
    lexical=bm25(expand(question),rows)
    query=grams(question)
    scores={k:cosine(grams(t),query) for _,k,_,t in rows}
    char=[k for k in sorted(scores,key=lambda k:-scores[k]) if scores[k]>0]
    # Choose pure lexical ranking or reciprocal-rank fusion of lexical and char-gram lists.
    ranks=lexical if mode=="lexical" else fuse(lexical,char)
    target=supported_field(question)
    indexed={row[1]:row for row in docs}
    # In rerank mode, promote top-5 candidates whose field matches the inferred question intent.
    if mode=="rerank":
        ranks=sorted(ranks[:5],key=lambda k:indexed[k][2]!=target)
    possible=[indexed[k] for k in ranks[:2] if indexed[k][2]==target]
    # Competing policy records need adjudication even when one ranks lower.
    unique=sum(row[2]==target for row in docs)==1
    return ranks,possible[0] if unique and len(possible)==1 else None

def ingest(db,path):
    # Load JSONL source tuples from disk and publish them atomically into SQLite.
    rows=[json.loads(x) for x in Path(path).read_text(encoding="utf8").splitlines() if x.strip()]
    publish(db,rows)

if __name__=="__main__":
    # Populate a local demo database and contrast an answerable vs. unsupported question.
    with closing(connect("demo.db")) as db:
        ingest(db,"documents/sources.jsonl")
        print(retrieve(db,"north","return window"))
        print(retrieve(db,"north","refund without a receipt"))