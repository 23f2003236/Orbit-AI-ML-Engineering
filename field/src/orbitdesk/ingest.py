"""Keep document provenance. DOCX and PDF support are optional."""
from html.parser import HTMLParser
from pathlib import Path
import json, re

class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts=[]
        self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ("script","style"): self.skip+=1
    def handle_endtag(self,tag):
        if tag in ("script","style"): self.skip=max(0,self.skip-1)
    def handle_data(self,data):
        if not self.skip: self.parts.append(data)

def sections(file):
    p=Path(file)
    if p.suffix==".pdf":
        import pymupdf
        with pymupdf.open(p) as doc:
            for n,page in enumerate(doc,1):
                text=page.get_text(sort=True).strip()
                if not text: raise ValueError(f"OCR required on page {n}")
                yield f"page-{n}",text
    elif p.suffix==".docx":
        from docx import Document
        doc=Document(p)
        for i,row in enumerate(doc.paragraphs):
            if row.text.strip(): yield f"paragraph-{i}",row.text
        for i,table in enumerate(doc.tables):
            if not table.rows: continue
            header=[c.text for c in table.rows[0].cells]
            for j,r in enumerate(table.rows[1:]):
                yield f"table-{i}-row-{j}", " | ".join(k+"="+c.text for k,c in zip(header,r.cells))
    elif p.suffix==".html":
        parser=Text()
        parser.feed(p.read_text("utf8"))
        yield "html"," ".join(parser.parts)
    elif p.suffix in (".md",".txt"):
        for i,block in enumerate(re.split(r"\n\s*\n",p.read_text("utf8"))):
            if block.strip(): yield f"block-{i}",block.strip()
    else: raise ValueError("Unsupported input")

def chunks(file,tenant,revision,size=18,overlap=3):
    if not 0<=overlap<size: raise ValueError("invalid overlap")
    for part,text in sections(file):
        tokens=list(re.finditer(r"\S+",text))
        for start in range(0,len(tokens),size-overlap):
            window=tokens[start:start+size]
            a,b=window[0].start(),window[-1].end()
            yield dict(tenant=tenant,revision=revision,file=Path(file).name,
                       part=part,start=a,end=b,text=text[a:b])
            if start+size>=len(tokens): break

if __name__=="__main__":
    for row in chunks("documents/policy.md","north","v1"):
        print(json.dumps(row))