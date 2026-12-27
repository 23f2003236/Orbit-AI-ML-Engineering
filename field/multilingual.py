"""Multilingual evidence baseline. Optional --encoder takes a local multilingual model directory."""
import argparse
import json
from collections import defaultdict
from pathlib import Path
from time import perf_counter
import math
import re


DOCS = {
    "return": "Return items within 14 days. सामान 14 दिन में वापस करें।",
    "delivery": "Delivery takes 3 days. डिलीवरी में 3 दिन लगते हैं।",
    "login": "Reset your password in settings. सेटिंग में पासवर्ड बदलें।"}
FAMILIES = [
    ("return", "When can I return items?", "सामान कब तक वापस करें?", "Return kitne din mein?"),
    ("delivery", "How long does delivery take?", "डिलीवरी कब होगी?", "Delivery kitne din?"),
    ("login", "Where can I reset my password?", "पासवर्ड कैसे बदलें?", "Password reset kaise kare?"),
    (None, "Is express shipping free?", "क्या एक्सप्रेस शिपिंग मुफ्त है?", "Express shipping free hai?")]


def terms(text):
    return set(re.findall(r"[a-z0-9]+|[\u0900-\u0963]+",text.lower()))


def retrieve(query, docs, encode=None):
    words = terms(query)
    scores = {key:len(words & terms(value)) for key,value in docs.items()}
    lexical = sorted((k for k,v in scores.items() if v), key=lambda k:(-scores[k],k))
    methods = {"lexical":lexical}
    if encode and docs:
        # Re-encode each time for this tiny reference. Cache only with a versioned index.
        vec = encode([query,*docs.values()], normalize_embeddings=True)
        dense_scores = dict(zip(docs,vec[1:] @ vec[0]))
        dense = sorted(docs,key=lambda k:(-dense_scores[k],k))
        fused = defaultdict(float)
        for ranking in (lexical,dense):
            for rank,key in enumerate(ranking,1):
                fused[key] += 1/(60+rank)
        methods.update(dense=dense, hybrid=sorted(fused,key=lambda k:(-fused[k],k)))
    return methods


def cited_answer(query, ranking, active, model, invoke):
    """Check the source boundary. A fluent reviewer must still check factual support."""
    evidence = {key:active[key] for key in ranking[:2] if key in active}
    if not evidence:
        return None
    messages = [
        {"role":"system","content":"Answer only from evidence, in the question language. "
         "Return JSON with keys source (one supplied ID) and answer (short string). "
         "If unsupported return null."},
        {"role":"user","content":json.dumps(dict(question=query,evidence=evidence),ensure_ascii=False)}]
    payload = next(invoke(model, messages))
    try:
        result = json.loads(payload.get("content",""))
    except (ValueError, TypeError):
        return None
    if not isinstance(result,dict):
        return None
    key, text = result.get("source"), result.get("answer")
    if not isinstance(key,str) or key not in evidence or active.get(key) != evidence[key]:
        return None
    if not isinstance(text,str) or not text.strip():
        return None
    return key, text.strip()


def evaluate(encode=None, model=None):
    if model:
        from orbitdesk.gateway import chat
    results = defaultdict(list)
    times = []
    for expected,*translations in FAMILIES:
        for language,query in zip(("English","Hindi","Hinglish"),translations,strict=True):
            start = perf_counter()
            ranks = retrieve(query,DOCS,encode)
            times.append((perf_counter()-start)*1000)
            if model:
                selected = ranks.get("hybrid", ranks["lexical"])
                print("review answer",cited_answer(query,selected,DOCS,model,chat))
            for method,ranking in ranks.items():
                source = ranking[0] if ranking else None
                results[language,method].append((expected,source))
                print(language,method,query,source,DOCS.get(source,"abstain"))
    for key,rows in results.items():
        hits = sum(gold==got and gold is not None for gold,got in rows)
        positives = sum(gold is not None for gold,_ in rows)
        false = sum(gold is None and got is not None for gold,got in rows)
        print(key,"recall@1",hits,"/",positives,"unsupported selections",false,"/",len(rows)-positives)
    print("combined retrieval p95 ms",round(sorted(times)[math.ceil(.95*len(times))-1],3))
    active = {k:v for k,v in DOCS.items() if k!="return"}
    assert all("return" not in rank for rank in retrieve("return items",active,encode).values())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--encoder",type=Path)
    parser.add_argument("--model",help="Optional, already installed local Ollama chat model")
    args = parser.parse_args()
    encode = None
    if args.encoder:
        from sentence_transformers import SentenceTransformer
        encode = SentenceTransformer(str(args.encoder),local_files_only=True).encode
    evaluate(encode,args.model)
