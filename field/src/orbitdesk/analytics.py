"""A constrained analytics tool. The caller never supplies executable SQL."""
import sqlite3
def metric(db,tenant,label):
    # Map allowed metric labels to fixed parameterized SQL templates to prevent SQL injection.
    statements={"total":"SELECT COUNT(*) FROM events WHERE owner=?",
      "unresolved":"SELECT COUNT(*) FROM events WHERE owner=? AND resolved=0"}
    # Reject unrecognized labels before touching the database, then bind tenant safely as a parameter.
    if label not in statements:raise ValueError("unknown metric")
    return db.execute(statements[label],(tenant,)).fetchone()[0]
def intent(question):
    # Small, explicit language. A model adapter may propose the same two labels.
    return {"how many cases":"total","how many open cases":"unresolved"}.get(question.strip().lower())
if __name__=="__main__":
    # Seed an in-memory SQLite fixture with two tenants and run both supported questions for "north".
    db=sqlite3.connect(":memory:")
    db.execute("create table events(owner text,resolved int)")
    db.executemany("insert into events values(?,?)",[("north",0),("north",1),("south",0)])
    for q in ["How many cases","How many open cases"]:
        print(q,metric(db,"north",intent(q)))