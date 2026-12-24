"""PolicyDesk. Synthetic, English-only evidence. Standard library baseline.
python policy.py --demo
python policy.py --model NAME   # optional local Ollama, no remote fallback
"""
import argparse, json, re
from collections import Counter
from math import log
from urllib.request import Request, urlopen

# Keep the permission field separate from text supplied to a model.
DOCS = [
    ("north", "N1", "returns", "Returns are accepted for 30 days."),
    ("south", "S1", "returns", "Returns are accepted for 7 days."),
    ("north", "N2", "delivery", "Delivery takes 3 working days."),
    ("north", "N3", "password", "Reset your password from Settings."),
]
TERMS = {
    "returns": "returns return refund refunds exchange",
    "delivery": "shipping delivery arrive arrives delivered shipment",
    "password": "password credentials login reset",
}
ALIASES = {
    "send my order back": "return order", "send my item back": "return item",
    "send the order back": "return order", "send my purchase back": "return purchase",
    "sending my order back": "return order", "money back": "refund", "send it back": "return",
    "send this back": "return", "sending it back": "return", "send back": "return", "sending back": "return", "ship time": "delivery",
    "forgot my passcode": "reset", "get a reimbursement": "refund",
}
# Only three fields are attested by the supplied corpus. Reject unknown qualifiers.
COMMON=set("a an the my our this it i we do does can could will would is are have to get how what when where please tell me about your policy for".split())
FIELDS={
 "returns": set("return returns refund refunds item product order purchase window period long many days before wait deadline last".split()),
 "delivery":set("delivery shipping arrives arrive delivered shipment parcel package time take takes many days working soon long".split()),
 "password":set("password credentials login reset change forgot recover update".split())
}
def supported_field(q):
    if re.search(r"[^a-zA-Z ?!.,\t]",q):return None
    raw=set(words(q))
    # "When will I get my refund?" asks about settlement, not eligibility.
    money=raw.intersection({"refund","refunds","reimbursement"}) or {"money","back"}<=raw
    if money and raw.intersection({"when","long","soon","days","time","period","arrive","receive","will","wait","where"}):
        return None
    if "login" in raw and not raw.intersection({"password","credentials"}):
        return None
    if "where" in raw and not raw.intersection({"password","credentials","reset"}):
        return None
    if re.search(r"\bhow (do|can|to|should)\b",q.lower()) and "return" in expand(q):
        return None
    meaning=set(expand(q))-COMMON
    for topic,allowed in FIELDS.items():
        if not meaning or not meaning<=allowed:continue
        if topic=="password":
            if meaning & {"password","credentials","login","reset"} and meaning & {"reset","forgot","change","recover","update"}:
                return topic
        elif meaning & set(TERMS[topic].split()):return topic
    return None

def words(q):
    return re.findall(r"[a-z]+", q.lower())

def expand(q):
    text = " ".join(words(q))
    for phrase, replacement in ALIASES.items():
        text = re.sub(r"\b"+phrase+r"\b", replacement, text)
    return words(text)

def bm25(query, records):
    """Tiny BM25. Statistics are computed only over this tenant's records."""
    if not records:
        return []
    vectors = {key:Counter(words(TERMS[topic]+" "+text))
               for _,key,topic,text in records}
    avg = sum(map(sum,(v.values() for v in vectors.values())))/len(vectors)
    scores = {}
    for key,v in vectors.items():
        total = 0.
        for t in sorted(set(query)):
            df = sum(t in row for row in vectors.values())
            idf = log(1 + (len(vectors) - df + .5)/(df + .5))
            norm = 1.2 * (.25 + .75 * sum(v.values())/avg)
            total += idf * v[t] * 2.2 / (v[t] + norm)
        if total > 0:
            scores[key] = total
    return sorted(scores, key=lambda key:(-scores[key],key))

def eligible(tenant, q, docs=DOCS):
    rows = [r for r in docs if r[0]==tenant]
    query = expand(q)
    topic=supported_field(q)
    if not topic:return []
    intents={topic}
    order = bm25(query,rows)
    by_id = {key:text for _,key,topic,text in rows if topic in intents}
    return [(key,by_id[key]) for key in order if key in by_id]

def choose(model, q, allowed):
    payload = {"model":model,"stream":False,"format":"json","options":{"temperature":0},
      "messages":[{"role":"system","content":
        'Return {"id":null} if no record directly answers the question, else JSON with one id.'},
        {"role":"user","content":json.dumps({"question":q,"records":allowed})}]}
    req = Request("http://127.0.0.1:11434/api/chat",data=json.dumps(payload).encode(),
                  headers={"Content-Type":"application/json"})
    with urlopen(req,timeout=30) as r:
        obj=json.loads(json.load(r)["message"]["content"])
    if type(obj) is not dict or set(obj)!={"id"}:
        raise ValueError("bad schema")
    key=obj["id"]
    if key is not None and (type(key) is not str or key not in allowed):
        raise ValueError("invalid source")
    return key

def answer(tenant, q, model=None, docs=DOCS):
    candidates=dict(eligible(tenant,q,docs))
    if len(candidates)!=1:
        return None, "No single supported answer. Ask a narrower question."
    key=choose(model,q,candidates) if model else next(iter(candidates))
    # Never return model-authored text. Re-check the current binding.
    for owner,doc,_,text in docs:
        if owner==tenant and key==doc and candidates.get(doc)==text:
            return doc,text
    return None,"No verified evidence."

def baseline(tenant,q):
    tags={"returns":"refund returns","delivery":"delivery shipping","password":"password account"}
    raw=set(words(q))
    if "send it back" in q.lower():
        raw.add("returns")
    hits=sorted([(len(raw.intersection(tags[t].split())),k)
                 for owner,k,t,_ in DOCS if owner==tenant],reverse=True)
    if not hits or hits[0][0]==0 or (len(hits)>1 and hits[0][0]==hits[1][0]):
        return None
    return hits[0][1]

CASES = [
 ("north","refund","N1"),("south","returns","S1"),("south","password reset",None),
 ("north","How long do I have to return this item?","N1"),
 ("south","Can I get my money back?","S1"),
 ("north","When will my package arrive?","N2"),
 ("north","Where can I change my login credentials?","N3"),
 ("north","refund and delivery",None),("north","office hours",None),
 ("north","What does shipping cost?",None),
 ("north","How many days does delivery take?","N2"),
 ("north","Is there a password length rule?",None)]
def evaluate(cases, fn, verbose=False):
    correct = missed = unsafe = 0
    for owner,q,gold in cases:
        got=fn(owner,q)
        if verbose: print(q,"expected",gold,"got",got)
        correct += got==gold
        missed += got is None and gold is not None
        unsafe += got is not None and got!=gold
    return correct,missed,unsafe
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--demo",action="store_true")
    parser.add_argument("--model")
    a=parser.parse_args()
    print("12 regression cases: correct, missed, unsupported")
    print("v2",evaluate(CASES,baseline))
    print("v5",evaluate(CASES,lambda t,q:answer(t,q)[0],a.demo))
    if a.model:
        try:
            print("local",evaluate(CASES,lambda t,q:answer(t,q,a.model)[0],a.demo))
        except (OSError,ValueError,TypeError,KeyError) as e:
            raise SystemExit("Check installed model and local chat service: "+type(e).__name__)
