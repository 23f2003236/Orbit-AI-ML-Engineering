"""Controlled comparison. Exact lexical, TF-IDF, optional dense and cross-encoder."""
# Logarithm for nDCG discounting and baseline corpus/tokenizer/BM25 helpers.
from math import log2
from .policy import DOCS,words,bm25
def fuse(*ranks):
    # Combine multiple ranked ID lists using Reciprocal Rank Fusion (RRF, k=60).
    score={}
    for rank in ranks:
        for r,doc in enumerate(dict.fromkeys(rank),1):
            score[doc]=score.get(doc,0)+1/(60+r)
    # Sort fused documents by descending RRF score, breaking ties deterministically by ID.
    return sorted(score,key=lambda d:(-score[d],d))
def search(owner,question,encoder=None,reranker=None):
    # Lazy-import scikit-learn TF-IDF vectorizer for the default character n-gram representation.
    from sklearn.feature_extraction.text import TfidfVectorizer
    rows=[r for r in DOCS if r[0]==owner]
    if not rows: return {},{}
    ids=[r[1] for r in rows]
    texts=[r[-1] for r in rows]
    # Score tenant texts via char-ngram TF-IDF cosine similarity or optional dense embeddings.
    if encoder is None:
        vec=TfidfVectorizer(analyzer="char_wb",ngram_range=(3,5))
        matrix=vec.fit_transform(texts)
        sims=(matrix @ vec.transform([question]).T).toarray().ravel()
    else:
        vec=encoder.encode(texts+[question],normalize_embeddings=True)
        sims=vec[:-1]@vec[-1]
    # Rank vector matches, compute BM25 lexical ranking, and fuse both with RRF.
    order=[ids[i] for i in sorted(range(len(rows)),key=lambda i:-sims[i])]
    kw=bm25(words(question),rows)
    both=fuse(kw,order)
    ranks={"lexical":kw,"vectors":order,"fusion":both}
    # Optionally rerank the top-3 fused candidates with a cross-encoder pairwise scorer.
    if reranker:
        candidates=both[:3]
        scores=reranker.predict([(question,texts[ids.index(d)]) for d in candidates])
        ranks["cross"]= [d for _,d in sorted(zip(scores,candidates),reverse=True)]
    return ranks,dict(zip(ids,texts))

def metrics(order,gold,k=2):
    # Guard metric preconditions: k must be positive and gold must contain at least one ID.
    if type(k) is not int or k<=0:raise ValueError("k must be a positive integer")
    if not gold: raise ValueError("score abstentions separately")
    # Duplicates consume scarce slots. Credit each relevant ID at its first rank.
    seen=set()
    hits=[]
    for rank,doc in enumerate(order[:k],1):
        if doc in gold and doc not in seen:
            hits.append(rank)
            seen.add(doc)
    # Compute Recall@k, MRR@k, and binary-relevance nDCG@k normalized by ideal DCG.
    ideal=sum(1/log2(i+2) for i in range(min(k,len(gold))))
    return len(hits)/len(gold),1/hits[0] if hits else 0,sum(1/log2(r+1) for r in hits)/ideal

def hops(start,edges,limit=2):
    # Breadth-first graph traversal bounded by hop limit to expand connected concept nodes.
    seen={start}
    layer={start}
    for _ in range(limit):
        layer={v for u in layer for v in edges.get(u,())}-seen
        seen.update(layer)
    return sorted(seen)
if __name__=="__main__":
    # Load neural encoder and cross-encoder models only when --dense is passed on CLI.
    import sys
    encoder=reranker=None
    if "--dense" in sys.argv:
        from sentence_transformers import SentenceTransformer,CrossEncoder
        encoder=SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        reranker=CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
    # Evaluate each retrieval strategy across single-doc and multi-doc queries, then test hops().
    for q,gold in [("password help",{"N3"}),("return window",{"N1"}),("refund and delivery",{"N1","N2"})]:
        rankings,_=search("north",q,encoder,reranker)
        for name,order in rankings.items(): print(q,name,order,metrics(order,gold))
    print(hops("order",{"order":["plan"],"plan":["policy","order"]}))
