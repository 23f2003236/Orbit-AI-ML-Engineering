"""Demonstrate approvals, expiration and atomic local effects."""
from dataclasses import dataclass
import sqlite3, time

@dataclass(frozen=True)
class Intent:
    op:str
    recipient:str
    cents:int

class Workflow:
    def __init__(self,path=":memory:"):
        self.db=sqlite3.connect(path)
        self.db.execute("""create table if not exists intents (
        op text primary key,recipient text,cents integer,deadline real,state text)""")
        self.db.execute("create table if not exists ledger(op text primary key,cents integer)")
    def propose(self,item,ttl=60):
        if type(item.cents)!=int or not 0<item.cents<=10000: raise ValueError("amount")
        with self.db:
            self.db.execute("begin immediate")
            cur=self.db.execute("insert or ignore into intents values(?,?,?,?,'pending')",
                (item.op,item.recipient,item.cents,time.time()+ttl))
            if not cur.rowcount:
                old=self.db.execute("select recipient,cents from intents where op=?",(item.op,)).fetchone()
                if old!=(item.recipient,item.cents): raise ValueError("conflicting proposal")
    def confirm(self,item,*,reviewer):
        if reviewer!="human-reviewer": raise PermissionError("independent review required")
        with self.db:
            self.db.execute("begin immediate")
            row=self.db.execute("select recipient,cents,deadline,state from intents where op=?",(item.op,)).fetchone()
            if not row or row[:2]!=(item.recipient,item.cents): return "review"
            if row[3]=="done": return "already committed"
            if time.time()>row[2]: return "expired"
            self.db.execute("insert into ledger values(?,?)",(item.op,item.cents))
            self.db.execute("update intents set state='done' where op=?",(item.op,))
            return "committed"
if __name__=="__main__":
    w=Workflow()
    item=Intent("7","shop",600)
    w.propose(item)
    for candidate in [Intent("7","shop",700),item,item]:
        print(w.confirm(candidate,reviewer="human-reviewer"))