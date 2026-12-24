"""Handcrafted coordinates let us verify the database against an exact answer."""
import os
rows=[("north","returns",[1.,0.]),("south","returns",[1.,0.]),("north","delivery",[0.,1.])]
def qdrant():
    from qdrant_client import QdrantClient,models
    from contextlib import closing
    with closing(QdrantClient(":memory:")) as db:
        db.create_collection("kb",vectors_config=models.VectorParams(size=2,distance=models.Distance.COSINE))
        db.upsert("kb",points=[models.PointStruct(id=i,vector=v,payload={"owner":o,"key":k}) for i,(o,k,v) in enumerate(rows)])
        scope=models.Filter(must=[models.FieldCondition(key="owner",match=models.MatchValue(value="north"))])
        hits=db.query_points("kb",query=[1.,0.],query_filter=scope,limit=2).points
        assert [x.id for x in hits]==[0,2]
        return [x.payload["key"] for x in hits]
def postgres(dsn):
    import psycopg
    with psycopg.connect(dsn,connect_timeout=3) as conn:
        # Requires the vector extension already enabled in this disposable database.
        conn.execute("CREATE TEMP TABLE snippets(owner text, name text, v vector(2))")
        for o,key,v in rows:
            conn.execute("INSERT INTO snippets VALUES (%s,%s,%s::vector)",(o,key,str(v)))
        conn.execute("CREATE INDEX ON snippets USING hnsw(v vector_cosine_ops)")
        return conn.execute("SELECT name FROM snippets WHERE owner=%s ORDER BY v <=> %s::vector LIMIT 2",
                            ("north","[1,0]")).fetchall()
if __name__=="__main__":
    print(qdrant())
    if os.getenv("DEMO_PG"): print(postgres(os.environ["DEMO_PG"]))
