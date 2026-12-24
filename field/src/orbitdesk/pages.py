"""Parse one local PDF page and preserve row coordinates. OCR is explicitly opt-in."""
def read_page(page,ocr=False):
    text=page.get_text(sort=True).strip()
    method="native"
    if not text:
        if not ocr:raise ValueError("review scanned page or enable local OCR")
        layer=page.get_textpage_ocr(language="eng",dpi=200,full=True)
        text=page.get_text(textpage=layer,sort=True).strip()
        method="ocr"
    if not text:raise ValueError("empty page needs review")
    rows=[]
    if method=="native":
        for index,table in enumerate(page.find_tables().tables):
            for n,row in enumerate(table.extract()):
                rows.append({"table":index,"row":n,"cells":row})
    return dict(page=page.number+1,method=method,text=text,rows=rows)
if __name__=="__main__":
    import argparse,pymupdf
    p=argparse.ArgumentParser()
    p.add_argument("path",nargs="?")
    p.add_argument("--ocr",action="store_true")
    args=p.parse_args()
    with pymupdf.open(args.path) as doc:
        if not args.path:
            page=doc.new_page()
            for x in [50,180,310]: page.draw_line((x,60),(x,140))
            for y in [60,100,140]: page.draw_line((50,y),(310,y))
            for x,y,t in [(60,80,"Plan"),(190,80,"Days"),(60,120,"Basic"),(190,120,"30")]:
                page.insert_text((x,y),t)
        for page in doc:
            print(read_page(page,args.ocr))