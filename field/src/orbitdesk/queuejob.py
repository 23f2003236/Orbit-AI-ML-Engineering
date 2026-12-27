"""Durable local outbox. External receivers still need their own deduplication."""
import sqlite3
class Jobs:
    def __init__(self,db):
        # Store the SQLite connection and initialize idempotent job and outbox tables.
        self.db=db
        self.db.executescript("""
        CREATE TABLE IF NOT EXISTS jobs(tenant TEXT, token TEXT, payload TEXT,
             PRIMARY KEY(tenant,token));
        CREATE TABLE IF NOT EXISTS outbox(tenant TEXT,token TEXT,status TEXT DEFAULT 'pending',
             PRIMARY KEY(tenant,token));
        """)
    def accept(self,owner,key,payload):
        # Atomically record the job and enqueue an outbox entry within a single transaction.
        with self.db:
            row=self.db.execute("insert or ignore into jobs values(?,?,?)",(owner,key,payload))
            # If the (tenant, token) key already existed, distinguish idempotent retries from conflicts.
            if not row.rowcount:
                old=self.db.execute("select payload from jobs where tenant=? and token=?",(owner,key)).fetchone()
                if old!=(payload,):raise ValueError("key reused for a different payload")
                return "repeat"
            # Enqueue a pending outbox row only for newly accepted jobs.
            self.db.execute("insert into outbox(tenant,token) values(?,?)",(owner,key))
            return "new"
    def flush(self,send):
        # Deliver each pending outbox item and mark it delivered in its own transaction.
        for owner,key in self.db.execute("select tenant,token from outbox where status='pending'").fetchall():
            send(owner,key)
            with self.db:
                self.db.execute("update outbox set status='delivered' where tenant=? and token=?",(owner,key))
if __name__=="__main__":
    # Demonstrate idempotent accept() and once-only flush() on an in-memory database.
    q=Jobs(sqlite3.connect(":memory:"))
    print(q.accept("a","job-1","report"))
    print(q.accept("a","job-1","report"))
    q.flush(print)
    q.flush(print)