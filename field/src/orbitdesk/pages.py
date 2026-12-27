"""Parse one local PDF page and preserve row coordinates. OCR is explicitly opt-in."""
def read_page(page,ocr=False):
    # Extract embedded PDF text in visual reading order first.
    text=page.get_text(sort=True).strip()
    method="native"
    # Fall back to OCR only when no native text exists and the caller explicitly enabled OCR.
    if not text:
        if not ocr:raise ValueError("review scanned page or enable local OCR")
        # Rasterize the page at 200 DPI and run Tesseract English OCR to build a text layer.
        layer=page.get_textpage_ocr(language="eng",dpi=200,full=True)
        text=page.get_text(textpage=layer,sort=True).strip()
        method="ocr"
    # Reject pages that still yield no text even after optional OCR.
    if not text:raise ValueError("empty page needs review")
    rows=[]
    # Extract structured table rows with indices only when native vector lines/text are present.
    if method=="native":
        for index,table in enumerate(page.find_tables().tables):
            for n,row in enumerate(table.extract()):
                rows.append({"table":index,"row":n,"cells":row})
    # Return 1-based page number, extraction method, full text, and any detected table rows.
    return dict(page=page.number+1,method=method,text=text,rows=rows)
if __name__=="__main__":
    # Parse an optional PDF file path and --ocr flag from the command line.
    import argparse,pymupdf
    p=argparse.ArgumentParser()
    p.add_argument("path",nargs="?")
    p.add_argument("--ocr",action="store_true")
    args=p.parse_args()
    # Open the given PDF, or construct an in-memory synthetic PDF with a 2x2 table if omitted.
    with pymupdf.open(args.path) as doc:
        if not args.path:
            page=doc.new_page()
            # Draw vertical and horizontal grid lines so find_tables() detects cell boundaries.
            for x in [50,180,310]: page.draw_line((x,60),(x,140))
            for y in [60,100,140]: page.draw_line((50,y),(310,y))
            # Insert header and data cell text inside the drawn grid coordinates.
            for x,y,t in [(60,80,"Plan"),(190,80,"Days"),(60,120,"Basic"),(190,120,"30")]:
                page.insert_text((x,y),t)
        # Process every page in the document and print its structured extraction result.
        for page in doc:
            print(read_page(page,args.ocr))