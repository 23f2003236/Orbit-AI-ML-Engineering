"""Local task-state lab. Separate a transport message from a durable operation."""
import sqlite3
# Define the finite-state machine of legal transitions from each non-terminal task state.
ALLOWED={
    "submitted":{"working","canceled"},
    "working":{"input-required","completed","failed","canceled"},
    "input-required":{"working","canceled"}
}

def setup(db):
    # Create both the current task snapshot table and the ordered transition log table.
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
        # Lock for writing immediately so compare-and-set on `expected` revision cannot race.
        db.execute("BEGIN IMMEDIATE")
        row=db.execute("SELECT state,revision FROM tasks WHERE tenant=? AND op=?",
                       (tenant,op)).fetchone()
        # Allow creating a new operation only from revision 0 into "submitted".
        if not row and expected==0 and state=="submitted":
            db.execute("INSERT INTO tasks VALUES(?,?,?,1)",(tenant,op,state))
        # Otherwise require matching revision (optimistic concurrency) and a valid FSM transition.
        elif row and row[1]==expected and state in ALLOWED.get(row[0],()):
            db.execute("UPDATE tasks SET state=?,revision=revision+1 WHERE tenant=? AND op=?",
                       (state,tenant,op))
        else:raise ValueError("stale, unknown or forbidden transition")
        # Append every accepted state transition to the audit/resume log.
        db.execute("INSERT INTO changes VALUES(?,?,?,?)",(tenant,op,expected+1,state))
    return expected+1

def resume(db,tenant,op,last_seen):
    # Replay only state transitions strictly newer than the caller's `last_seen` revision.
    return db.execute("""SELECT rev,state FROM changes
        WHERE tenant=? AND op=? AND rev>? ORDER BY rev""",(tenant,op,last_seen)).fetchall()

if __name__=="__main__":
    # Walk an operation through an input-required pause to completion and replay missed transitions.
    db=sqlite3.connect(":memory:")
    setup(db)
    states=["submitted","working","input-required","working","completed"]
    for n,s in enumerate(states):move(db,"north","op1",n,s)
    print(resume(db,"north","op1",2))
    db.close()