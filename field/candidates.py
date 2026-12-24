"""Write your answers here. Run python verify.py from this folder."""
def gate(n):
    """Accept built-in integers 1 through 4, inclusive. Return a bool."""
    raise NotImplementedError
def compact(ids):
    """Return unique string IDs in arrival order. Skip None, preserve empty strings."""
    raise NotImplementedError
def p95(values):
    """Nearest-rank p95. Empty list returns None. Leave inputs untouched."""
    raise NotImplementedError
def select(rows,owner):
    """Return the IDs of visible (owner,id,active) rows in order. Unknown owner returns []."""
    raise NotImplementedError
def recall(ranked,gold,k):
    """Return distinct recall at k. Nonpositive k returns 0. Empty gold returns None."""
    raise NotImplementedError
def cost(tokens):
    """Integer cents. First 100 tokens free, then 2 cents per started block of 50."""
    raise NotImplementedError
def decide(violations,total,errors):
    """'stop' for any violation or error share above 1%, 'wait' for under 100 samples, else 'review'. Zero rows means wait unless a violation occurred."""
    raise NotImplementedError
# SQLite. Tables accounts(id TEXT) and jobs(owner TEXT,status TEXT,ms INTEGER).
# 8. Return account id and count of 'ok' jobs for EVERY account, ordered by id.
counts = ""
# 9. Return owner and maximum ms among successful jobs only, for owners with
# at least two successful jobs. Sort by owner. Assume ms is present on success.
slow = ""
# 10. Return account ids with no matching job of any status, ordered by id.
empty = ""