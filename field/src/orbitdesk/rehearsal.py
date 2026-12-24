"""Blue/green exercise using two disposable databases and the actual FastAPI routes."""
import os,tempfile,sqlite3
from contextlib import closing
from pathlib import Path
from fastapi.testclient import TestClient
from .service import app
from .knowledge import connect,ingest,revoke,publish,DOCS
from .benchmark import load_cases,report,passes
from .policy import baseline

def main():
    os.environ.update(DEMO_NORTH="n-demo",DEMO_SOUTH="s-demo",DEMO_REVIEWER="r-demo",DEMO_PROVIDER="excerpt")
    with tempfile.TemporaryDirectory() as tmp, TestClient(app) as client:
        rows=load_cases("documents/review.jsonl")
        def replay(tenant,q):
            key={"north":"n-demo","south":"s-demo"}[tenant]
            r=client.post("/ask",headers={"x-demo-key":key},json={"question":q})
            r.raise_for_status()
            return r.json()["source"]
        def route(slot):
            os.environ["DEMO_STORE"]=str(Path(tmp)/(slot+".db"))
            assert client.get("/ready").status_code==200
            counts=report(rows,replay)
            print(slot,counts)
            return counts
        for slot in ["blue","green"]:
            with closing(connect(Path(tmp)/(slot+".db"))) as db:ingest(db,"documents/sources.jsonl")
        blue=route("blue")
        with closing(connect(Path(tmp)/"green.db")) as db:revoke(db,"north","N1")
        bad=route("green")
        if passes(blue,bad,.9):raise RuntimeError("gate missed a broken release")
        print("hold, route back")
        assert route("blue")["supported"]==blue["supported"]
        with closing(connect(Path(tmp)/"green.db")) as db:publish(db,DOCS)
        assert passes(blue,route("green"),.9)
        print("repaired candidate eligible for review")
if __name__=="__main__":main()