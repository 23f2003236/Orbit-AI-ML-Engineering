"""Run python interview_lab.py to print prompts. Add --key to verify reference answers.
Use a disposable in-memory data set. Write one query per task before reading SQL.
"""
# Standard SQLite, CLI flag, and connection-closing utilities.
import sqlite3,sys
from contextlib import closing

# Disposable fixture schema with request metrics (including NULL latency) and citation rows.
SCHEMA="""
CREATE TABLE req(id TEXT PRIMARY KEY,shop TEXT,ms INTEGER,ok INTEGER,cents INTEGER);
INSERT INTO req VALUES
('a','N',50,1,2),('b','N',70,0,5),('c','S',NULL,0,0),
('d','S',120,1,3),('e','N',70,1,2);
CREATE TABLE refs(id TEXT,doc TEXT);
INSERT INTO refs VALUES ('a','A'),('a','B'),('a','A'),('d','C'),('b','B');
"""
# Ten SQL practice prompts covering joins, anti-joins, windows, and NULL handling.
PROMPTS=[
"Count successful requests by shop, including shops with no success.",
"Count distinct citations per request, retaining requests without citations.",
"List IDs with no citation using an anti-join.",
"Show total spend by shop without multiplying cost by reference count.",
"Return one slowest measured request per shop, breaking ties by smallest ID.",
"Find duplicate (request,document) pairs with their multiplicity.",
"Find successful requests with zero references.",
"Compute cumulative spend per shop ordered by request ID within shop.",
"List failed requests whose measured latency exceeds that shop’s measured mean.",
"Show failure percentages by shop to one decimal place including missing latency."
]
# Reference SQL solutions paired with their exact deterministic output rows.
SQL=[
("SELECT shop,SUM(ok) FROM req GROUP BY shop ORDER BY shop",[("N",2),("S",1)]),
("SELECT r.id,COUNT(DISTINCT doc) FROM req r LEFT JOIN refs USING(id) GROUP BY r.id ORDER BY r.id",
 [('a',2),('b',1),('c',0),('d',1),('e',0)]),
("SELECT id FROM req r WHERE NOT EXISTS(SELECT 1 FROM refs f WHERE f.id=r.id) ORDER BY id",[('c',),('e',)]),
("SELECT shop,SUM(cents) FROM req GROUP BY shop ORDER BY shop",[("N",9),("S",3)]),
("""WITH ranked AS (SELECT shop,id,ROW_NUMBER() OVER(PARTITION BY shop ORDER BY ms DESC,id) AS n
 FROM req WHERE ms IS NOT NULL) SELECT shop,id FROM ranked WHERE n=1 ORDER BY shop""",[('N','b'),('S','d')]),
("SELECT id,doc,COUNT(*) FROM refs GROUP BY id,doc HAVING COUNT(*)>1 ORDER BY id,doc",[('a','A',2)]),
("SELECT id FROM req WHERE ok=1 EXCEPT SELECT id FROM refs ORDER BY id",[('e',)]),
("""SELECT id,SUM(cents) OVER(PARTITION BY shop ORDER BY id ROWS UNBOUNDED PRECEDING)
 FROM req ORDER BY id""",[('a',2),('b',7),('c',0),('d',3),('e',9)]),
("SELECT id FROM req r WHERE ok=0 AND ms>(SELECT AVG(ms) FROM req q WHERE q.shop=r.shop) ORDER BY id",[('b',)]),
("SELECT shop,ROUND(100.0*SUM(1-ok)/COUNT(*),1) FROM req GROUP BY shop ORDER BY shop",[('N',33.3),('S',50.0)])
]

def grade(answers):
    # Ensure the caller supplied exactly one SQL query per task prompt.
    if len(answers)!=len(PROMPTS):raise ValueError("one query per task")
    # Build a fresh in-memory database and lock it read-only before running queries.
    with closing(sqlite3.connect(":memory:")) as db:
        db.executescript(SCHEMA)
        db.execute("PRAGMA query_only=ON")
        # Execute each query in order and compare exact rows against the expected result.
        for index,(query,(_,expected)) in enumerate(zip(answers,SQL),1):
            rows=db.execute(query).fetchall()
            if rows!=expected:raise AssertionError((index,rows,expected))
    return len(answers)

if __name__=="__main__":
    # Print the fixture schema, prompts, and expected row outputs for self-study.
    print(SCHEMA)
    for i,prompt in enumerate(PROMPTS,1):
        print(i,prompt,"Expected",SQL[i-1][1])
    # Grade either the reference key (--key) or student queries (--attempt).
    if "--key" in sys.argv:print("Verified",grade([q for q,_ in SQL]))
    elif "--attempt" in sys.argv:
        from my_queries import answers
        print("Matched",grade(answers))