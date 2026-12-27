"""Blue/green exercise using two disposable databases and the actual FastAPI routes."""
# Standard library helpers for env configuration, temp dirs, SQLite closing, and paths.
import os,tempfile,sqlite3
from contextlib import closing
from pathlib import Path
# FastAPI TestClient runs HTTP routes in-process against our local service and fixtures.
from fastapi.testclient import TestClient
from .service import app
from .knowledge import connect,ingest,revoke,publish,DOCS
from .benchmark import load_cases,report,passes
from .policy import baseline

def main():
    # Configure demo tenant/reviewer API keys and excerpt provider before booting TestClient.
    os.environ.update(DEMO_NORTH="n-demo",DEMO_SOUTH="s-demo",DEMO_REVIEWER="r-demo",DEMO_PROVIDER="excerpt")
    with tempfile.TemporaryDirectory() as tmp, TestClient(app) as client:
        # Load the benchmark review dataset once for evaluating both deployment slots.
        rows=load_cases("documents/review.jsonl")
        # Helper that queries the live /ask endpoint using the tenant's demo key.
        def replay(tenant,q):
            key={"north":"n-demo","south":"s-demo"}[tenant]
            r=client.post("/ask",headers={"x-demo-key":key},json={"question":q})
            r.raise_for_status()
            return r.json()["source"]
        # Point DEMO_STORE to the selected slot database, check readiness, and score the suite.
        def route(slot):
            os.environ["DEMO_STORE"]=str(Path(tmp)/(slot+".db"))
            assert client.get("/ready").status_code==200
            counts=report(rows,replay)
            print(slot,counts)
            return counts
        # Seed both blue and green SQLite databases with the initial source corpus.
        for slot in ["blue","green"]:
            with closing(connect(Path(tmp)/(slot+".db"))) as db:ingest(db,"documents/sources.jsonl")
        blue=route("blue")
        # Simulate a broken green candidate by revoking north/N1, then confirm the gate rejects it.
        with closing(connect(Path(tmp)/"green.db")) as db:revoke(db,"north","N1")
        bad=route("green")
        if passes(blue,bad,.9):raise RuntimeError("gate missed a broken release")
        print("hold, route back")
        # Verify routing back to blue restores full supported coverage.
        assert route("blue")["supported"]==blue["supported"]
        # Repair green by republishing DOCS and confirm it now passes the promotion gate.
        with closing(connect(Path(tmp)/"green.db")) as db:publish(db,DOCS)
        assert passes(blue,route("green"),.9)
        print("repaired candidate eligible for review")
if __name__=="__main__":main()