"""Local task-state lab. Separate a transport message from a durable operation."""
import sqlite3
ALLOWED={
    "submitted":{"working","canceled"},
    "working":{"input-required","completed","failed","canceled"},
    "input-required":{"working","canceled"}
}

def setup(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS tasks(
        tenant TEXT,op TEXT,state TEXT,revision INTEGER,
        PRIMARY KEY(tenant,op));
    CREATE TABLE IF NOT EXISTS changes(
        tenant TEXT,op TEXT,rev INTEGER,state TEXT,
        PRIMARY KEY(tenant,op,rev));
    """)

def move(db,tenant,op,expected,state):
    with db:
        db.execute("BEGIN IMMEDIATE")
        row=db.execute("SELECT state,revision FROM tasks WHERE tenant=? AND op=?",
                       (tenant,op)).fetchone()
        if not row and expected==0 and state=="submitted":
            db.execute("INSERT INTO tasks VALUES(?,?,?,1)",(tenant,op,state))
        elif row and row[1]==expected and state in ALLOWED.get(row[0],()):
            db.execute("UPDATE tasks SET state=?,revision=revision+1 WHERE tenant=? AND op=?",
                       (state,tenant,op))
        else:raise ValueError("stale, unknown or forbidden transition")
        db.execute("INSERT INTO changes VALUES(?,?,?,?)",(tenant,op,expected+1,state))
    return expected+1

def resume(db,tenant,op,last_seen):
    return db.execute("""SELECT rev,state FROM changes
        WHERE tenant=? AND op=? AND rev>? ORDER BY rev""",(tenant,op,last_seen)).fetchall()

if __name__=="__main__":
    db=sqlite3.connect(":memory:")
    setup(db)
    states=["submitted","working","input-required","working","completed"]
    for n,s in enumerate(states):move(db,"north","op1",n,s)
    print(resume(db,"north","op1",2))
    db.close()