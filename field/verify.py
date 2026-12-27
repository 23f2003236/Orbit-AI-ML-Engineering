"""Local checkpoints. Run before reading solutions.py. No third party modules."""
# Standard library modules only so checkpoints run in any clean Python environment.
import sqlite3,sys,math,copy,random
import candidates as student
import solutions as reference
def check(name,fn,examples):
    # Deep-copy inputs before each call to catch accidental in-place mutation.
    for args,want in examples:
        before=copy.deepcopy(args)
        got=fn(*args)
        # Verify exact output value and prevent int/bool confusion on boolean checks.
        if args!=before or got!=want or (type(want)==bool and type(got)!=bool):
            raise AssertionError(f"{name}{before} expected {want}, received {got}. Preserve the input.")
def fixture(seed):
    # Create an in-memory SQLite database seeded with edge cases (zero jobs, NULL owner).
    db=sqlite3.connect(":memory:")
    db.executescript("""create table accounts(id text);create table jobs(owner text,status text,ms integer);
    insert into accounts values ('d'),('b'),('a'),('c');
    insert into jobs values ('b','ok',19),('b','ok',10),('b','failed',88),
    ('a','failed',80),('c','ok',12),(NULL,'failed',NULL);""")
    # When seed is nonzero, replace the static rows with deterministic randomized tenants.
    if seed:
        rng=random.Random(seed)
        db.execute("delete from accounts")
        db.execute("delete from jobs")
        ids=rng.sample(range(100,999),9)
        for i,key in enumerate(ids):
            owner=f"tenant-{key}"
            db.execute("insert into accounts values (?)",(owner,))
            for j in range(i%5):
                db.execute("insert into jobs values (?,?,?)",
                    (owner,rng.choice(["failed","ok","ok"]),rng.randrange(99)))
        db.execute("insert into jobs values (NULL,'failed',NULL)")
    # Enforce read-only mode so candidate queries cannot modify fixture tables.
    db.execute("PRAGMA query_only=ON")
    return db
def run(c):
    # Build deterministic edge-case fixtures for all 7 Python exercises.
    rng=random.Random(19)
    rows=[('r',8,True),('x',7,True),('r',5,False)]
    checks={
    "gate":[((x,),type(x)==int and 1<=x<=4) for x in [0,1,4,5,True,2.0,"2"]],
    "compact":[((x,),list(dict.fromkeys(i for i in x if i is not None))) for x in [[],["",None,"a","a",""],["b","a","b"]]],
    "p95":[((x,),sorted(x)[math.ceil(.95*len(x))-1] if x else None) for x in [[],[2],[rng.randrange(50) for _ in range(20)],list(range(100))]],
    "select":[((rows,k),v) for k,v in [('r',[8]),('x',[7]),('z',[])]],
    "recall":[((['b','b','a'],{'a','b'},2),.5),(([],set(),1),None),((['a'],{'a'},-1),0),((['a'],{'a'},3),1)],
    "cost":[((n,),v) for n,v in [(0,0),(100,0),(101,2),(150,2),(151,4),(299,8)]],
    "decide":[((1,0,0),"stop"),((0,0,0),"wait"),((0,50,1),"stop"),((0,100,1),"review"),((0,80,0),"wait")]}
    # Add 60 randomized recall trials plus a case-sensitivity check.
    for _ in range(60):
        order=rng.choices("abcdxyz",k=rng.randrange(12))
        gold=set(rng.sample("abcd",rng.randint(1,4)))
        k=rng.randint(0,9)
        checks["recall"].append(((order,gold,k),sum(g in order[:k] for g in gold)/len(gold)))
    checks["recall"].append(((["noise"],{"A"},1),0))
    # Run Python checks first, then verify SQL queries across 5 fixture seeds.
    expected=["counts","slow","empty"]
    passed=0
    for name in [*checks,*expected]:
        try:
            if name in checks:check(name,getattr(c,name),checks[name])
            else:
                for seed in [0,13,72,43,101]:
                    db=fixture(seed)
                    try:
                        want=db.execute(getattr(reference,name)).fetchall()
                        # Abort runaway SQL queries after 100,000 VM instructions.
                        db.set_progress_handler(lambda:1,100000)
                        got=db.execute(getattr(c,name)).fetchall()
                        if got!=want:raise AssertionError(f"seed {seed} expected {want}, received {got}")
                    finally:db.close()
            print(name,'PASS')
            passed+=1
        except Exception as e:print(name,'RETRY',type(e).__name__,str(e)[:210])
    print(passed,'of 10')
    return passed==10
if __name__=="__main__":
    # Allow verifying the reference solutions directly with --key.
    if "--key" in sys.argv:import solutions as student
    sys.exit(0 if run(student) else 1)
