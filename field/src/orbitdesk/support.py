"""Durable review queue with a synthetic local effect. No external writes."""
import sqlite3,json
from .knowledge import current,retrieve,connect,publish,DOCS

def init(db):
    # Create idempotent ticket queue and local side-effect notice tables keyed by (owner, op).
    db.executescript("""
    CREATE TABLE IF NOT EXISTS tickets(
        owner TEXT, op TEXT, payload TEXT, state TEXT, PRIMARY KEY(owner,op));
    CREATE TABLE IF NOT EXISTS notices(
        owner TEXT, op TEXT, message TEXT, PRIMARY KEY(owner,op));
    """)
def propose(db,owner,op,question):
    # Ground the question to a single policy record before queueing a ticket for review.
    _,row=retrieve(db,owner,question)
    if not row:return "clarify"
    _,key,_,text,rev=row
    payload=json.dumps([question,key,rev,text])
    # Insert in 'waiting' state if new; reject if the same op ID is reused with a different payload.
    with db:
        ins=db.execute("INSERT OR IGNORE INTO tickets VALUES (?,?,?,'waiting')",(owner,op,payload))
        old=db.execute("SELECT payload,state FROM tickets WHERE owner=? AND op=?",(owner,op)).fetchone()
        if old[0]!=payload:raise ValueError("different proposal")
        return old[1]
def approve(db,owner,op,reviewer):
    # Enforce independent supervisor identity before opening an immediate write transaction.
    if reviewer!="demo-supervisor":raise PermissionError
    with db:
        db.execute("BEGIN IMMEDIATE")
        row=db.execute("SELECT payload,state FROM tickets WHERE owner=? AND op=?",(owner,op)).fetchone()
        if not row:return "unknown"
        if row[1]=="sent":return "already sent"
        # Re-check retrieval and current revision at commit time to catch stale or revoked evidence.
        q,key,rev,text=json.loads(row[0])
        _,fresh=retrieve(db,owner,q)
        if not fresh or fresh[1]!=key or fresh[4]!=rev or current(db,owner,key,rev)!=(text,):
            return "recheck"
        # Write the synthetic notice and mark the ticket 'sent' atomically in the same transaction.
        db.execute("INSERT INTO notices VALUES (?,?,?)",(owner,op,text))
        db.execute("UPDATE tickets SET state='sent' WHERE owner=? AND op=?",(owner,op))
        return "sent"
if __name__=="__main__":
    # Run an in-memory propose -> approve -> duplicate-approve lifecycle check.
    db=connect(":memory:")
    publish(db,DOCS)
    init(db)
    print(propose(db,"north","ticket-1","return window"))
    for _ in range(2):print(approve(db,"north","ticket-1","demo-supervisor"))
    db.close()