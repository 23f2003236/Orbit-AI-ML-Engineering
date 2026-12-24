"""Inspect exact numeric surfaces. Unsupported formats always require review."""
import re
from datetime import date
VALUE=r"[+-]?(?:[$₹€])?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?"
DATE=r"\d{4}-\d{2}-\d{2}"
NUMBER=re.compile(rf"(?<![\w.+-])(?:{DATE}|{VALUE}\s*[-–—]\s*{VALUE}|{VALUE})(?![\w%]|\.\d|,\d)")
def tokens(text):
    return [m.group() for m in NUMBER.finditer(text)]
def uncertain(text):
    # Ambiguous ends and signed ranges require a domain-specific parser.
    if re.search(r"\d\s*[-–—]\s*[+\-–—]|\d\s*[-–—](?!\s*[$₹€]?\d)|[+-]{2,}\d",text):
        return True
    for value in tokens(text):
        if re.fullmatch(DATE,value):
            try:date.fromisoformat(value)
            except ValueError:return True
    return bool(re.search(r"\d",NUMBER.sub("",text)))
def containment_check(answer,cited_chunks):
    known={n for chunk in cited_chunks for n in tokens(chunk)}
    return [n for n in tokens(answer) if n not in known]
def check_claim(claim,sources):
    if any(uncertain(x) for x in [claim,*sources]):
        return "review numeric format",[]
    missing=containment_check(claim,sources)
    if missing:return "missing number",missing
    canonical=lambda s:" ".join(s.split())
    if canonical(claim) and any(canonical(claim)==canonical(s) for s in sources):
        return "exact excerpt",[]
    return "review wording, unit and relation",[]
if __name__=="__main__":
    for claim,doc in [("3 days","30 days"),("3-9 days","3-5 days"),
                      ("2025-02-28","2025-02-01"),("Returns take 5 days.","Shipping takes 5 days."),
                      ("Shipping costs ₹1,250.","Shipping costs ₹1,250."),("3,5 days","3,5 days")]:
        print(check_claim(claim,[doc]))