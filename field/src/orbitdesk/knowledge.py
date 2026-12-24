"""Versioned document store. Run python -m orbitdesk.knowledge from the kit root."""
import sqlite3, json, math, re
from pathlib import Path
from contextlib import closing
from collections import Counter
from .policy import DOCS, bm25, expand, supported_field
from .retrieval import fuse

def connect(path):
    db=sqlite3.connect(path,timeout=3)
    db.executescript("""
    CREATE TABLE IF NOT EXISTS docs(
        owner TEXT, id TEXT, field TEXT, body TEXT, PRIMARY KEY(owner,id));
    CREATE TABLE IF NOT EXISTS history(
        owner TEXT,id TEXT,rev INTEGER,body TEXT,PRIMARY KEY(owner,id,rev));
    """)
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
        db.execute("BEGIN IMMEDIATE")
        for owner,key,field,text in rows:
            if field not in ("returns","delivery","password") or not text.strip():
                raise ValueError("invalid policy")
            old=db.execute("SELECT body,rev,active,field FROM docs WHERE owner=? AND id=?",
                           (owner,key)).fetchone()
            if old and old[3]!=field:raise ValueError("immutable field")
            if old and old[0]==text and old[2]:continue
            rev=old[1]+1 if old else 1
            db.execute("INSERT OR REPLACE INTO docs VALUES (?,?,?,?,?,1)",
                       (owner,key,field,text,rev))
            db.execute("INSERT INTO history VALUES (?,?,?,?)",(owner,key,rev,text))
def revoke(db,owner,key):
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
    text=" ".join(expand(text))
    return Counter(text[i:i+3] for i in range(len(text)-2))
def cosine(x,y):
    norm=lambda a:math.sqrt(sum(n*n for n in a.values()))
    return sum(x[g]*y[g] for g in x)/(norm(x)*norm(y) or 1)

def retrieve(db,owner,question,mode="rerank"):
    docs=db.execute("SELECT owner,id,field,body,rev FROM docs WHERE owner=? AND active=1 ORDER BY id",
                    (owner,)).fetchall()
    rows=[row[:4] for row in docs]
    lexical=bm25(expand(question),rows)
    query=grams(question)
    scores={k:cosine(grams(t),query) for _,k,_,t in rows}
    char=[k for k in sorted(scores,key=lambda k:-scores[k]) if scores[k]>0]
    ranks=lexical if mode=="lexical" else fuse(lexical,char)
    target=supported_field(question)
    indexed={row[1]:row for row in docs}
    if mode=="rerank":
        ranks=sorted(ranks[:5],key=lambda k:indexed[k][2]!=target)
    possible=[indexed[k] for k in ranks[:2] if indexed[k][2]==target]
    # Competing policy records need adjudication even when one ranks lower.
    unique=sum(row[2]==target for row in docs)==1
    return ranks,possible[0] if unique and len(possible)==1 else None

def ingest(db,path):
    rows=[json.loads(x) for x in Path(path).read_text(encoding="utf8").splitlines() if x.strip()]
    publish(db,rows)

if __name__=="__main__":
    with closing(connect("demo.db")) as db:
        ingest(db,"documents/sources.jsonl")
        print(retrieve(db,"north","return window"))
        print(retrieve(db,"north","refund without a receipt"))