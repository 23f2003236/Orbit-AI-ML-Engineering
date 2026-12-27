"""Demonstrate approvals, expiration and atomic local effects."""
from dataclasses import dataclass
import sqlite3, time

# Immutable proposed action carrying an operation ID, target recipient, and integer cent amount.
@dataclass(frozen=True)
class Intent:
    op:str
    recipient:str
    cents:int

class Workflow:
    def __init__(self,path=":memory:"):
        # Initialize pending intent storage (with expiry deadline) and the committed ledger table.
        self.db=sqlite3.connect(path)
        self.db.execute("""create table if not exists intents (
        op text primary key,recipient text,cents integer,deadline real,state text)""")
        self.db.execute("create table if not exists ledger(op text primary key,cents integer)")
    def propose(self,item,ttl=60):
        # Validate bounded positive integer cents before opening an immediate write transaction.
        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError("amount")
        with self.db:
            self.db.execute("begin immediate")
            cur=self.db.execute("insert or ignore into intents values(?,?,?,?,'pending')",
                (item.op,item.recipient,item.cents,time.time()+ttl))
            # Allow idempotent repeats of the same intent, but reject conflicting edits to an existing op.
            if not cur.rowcount:
                old=self.db.execute("select recipient,cents from intents where op=?",(item.op,)).fetchone()
                if old!=(item.recipient,item.cents): raise ValueError("conflicting proposal")
    def confirm(self,item,*,reviewer):
        # Require an independent human reviewer keyword-only argument before touching the ledger.
        if reviewer!="human-reviewer": raise PermissionError("independent review required")
        with self.db:
            self.db.execute("begin immediate")
            row=self.db.execute("select recipient,cents,deadline,state from intents where op=?",(item.op,)).fetchone()
            # Guard against missing ops, parameter tampering, duplicate commits, and expired TTLs.
            if not row or row[:2]!=(item.recipient,item.cents): return "review"
            if row[3]=="done": return "already committed"
            if time.time()>row[2]: return "expired"
            # Record the ledger effect and transition the intent to 'done' atomically.
            self.db.execute("insert into ledger values(?,?)",(item.op,item.cents))
            self.db.execute("update intents set state='done' where op=?",(item.op,))
            return "committed"
if __name__=="__main__":
    # Test mismatched candidate (review), valid confirm (committed), and replay (already committed).
    w=Workflow()
    item=Intent("7","shop",600)
    w.propose(item)
    for candidate in [Intent("7","shop",700),item,item]:
        print(w.confirm(candidate,reviewer="human-reviewer"))