"""Compare two policies. Exit 0 on pass, 1 on enforced hold, 2 on invalid input."""
import argparse,json,math,time
from collections import Counter
from pathlib import Path
from .policy import answer,baseline,CASES,DOCS

def load_cases(path):
    rows=[]
    # Read JSONL line-by-line (handling optional UTF-8 BOM) while ignoring blank lines.
    for i,line in enumerate(Path(path).read_text(encoding="utf-8-sig").splitlines(),1):
        if not line.strip():continue
        row=json.loads(line)
        # Validate each record is a 3-element [owner, question, gold_label] tuple.
        if not isinstance(row,list) or len(row)!=3:
            raise ValueError(f"row {i} needs owner, question and label (null for refusal)")
        t,q,g=row
        # Ensure owner and question are non-empty strings.
        if not all(isinstance(v,str) and v.strip() for v in (t,q)):
            raise ValueError(f"invalid input on row {i}")
        # Require non-null gold labels to exist in the known DOCS registry for that owner.
        if g is not None and (t,g) not in [(a,b) for a,b,*_ in DOCS]:
            raise ValueError(f"invalid source label on row {i}")
        rows.append(row)
    if not rows:raise ValueError("empty suite")
    return rows

def report(cases,fn):
    if not cases:raise ValueError("empty suite")
    times=[]; errors=[]; counts=Counter()
    # Evaluate every case, timing each call and classifying outcomes as supported, refused, missed, or unsafe.
    for i,(owner,q,gold) in enumerate(cases):
        start=time.perf_counter_ns()
        got=fn(owner,q)
        times.append((time.perf_counter_ns()-start)/1e6)
        # Separate exact matches from false refusals ("missed") and wrong-source answers ("unsafe").
        if got==gold:
            counts["refused" if gold is None else "supported"]+=1
        else:
            counts["missed" if got is None else "unsafe"]+=1
            errors.append(i)
    # Compute summary quality metrics and p95 latency across the suite.
    n=len(cases)
    possible=sum(g is not None for _,_,g in cases)
    return dict(size=n,accuracy=(n-len(errors))/n,
        coverage=(counts["supported"]+counts["unsafe"])/n,
        answerable_coverage=counts["supported"]/possible if possible else None,
        supported=counts["supported"],correct_refusals=counts["refused"],
        misses=counts["missed"],unsafe=counts["unsafe"],
        p95_ms=sorted(times)[math.ceil(.95*n)-1],failed_indices=errors)
def passes(old,new,minimum):
    # Gate promotion on zero unsafe answers, non-regressing accuracy, and sufficient answerable coverage.
    return (new["unsafe"]==0 and new["accuracy"]>=old["accuracy"]
            and new["answerable_coverage"] is not None
            and new["answerable_coverage"]>=minimum)
def main(argv=None):
    # Parse CLI options for custom suite file, enforcement exit code, minimum coverage, and candidate policy.
    p=argparse.ArgumentParser()
    p.add_argument("file",nargs="?")
    p.add_argument("--enforce",action="store_true")
    p.add_argument("--min-coverage",type=float,default=.90)
    p.add_argument("--candidate",choices=["current","refuse","legacy"],default="current")
    a=p.parse_args(argv)
    # Reject out-of-range coverage thresholds and load either the supplied file or built-in CASES.
    if not 0<a.min_coverage<=1:p.error("coverage must be in (0,1]")
    try:rows=load_cases(a.file) if a.file else CASES
    except (OSError,ValueError) as e:p.error(str(e))
    # Score both the baseline and selected candidate, then print the JSON decision report.
    old=report(rows,baseline)
    fn={"current":lambda t,q:answer(t,q)[0],"refuse":lambda t,q:None,"legacy":baseline}[a.candidate]
    new=report(rows,fn)
    ok=passes(old,new,a.min_coverage)
    print(json.dumps(dict(baseline=old,candidate=new,decision="eligible for review" if ok else "hold"),indent=2))
    # Return exit code 1 only when --enforce is set and the candidate fails the gate.
    return int(a.enforce and not ok)
if __name__=="__main__":raise SystemExit(main())