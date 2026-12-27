"""Run with Python Playwright and Edge."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True)
    for width in (375,1366):
        page=browser.new_page(viewport={"width":width,"height":840},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_default_timeout(8000)
        page.context.set_offline(True)
        page.goto((root/"index.html").as_uri()+"#/t/python/1")
        page.locator('[data-workshop="python:1"]').first.click()
        page.locator("#nextStep").click()
        assert "2 /" in page.locator("#traceState").inner_text()
        assert page.evaluate("""()=>{const el=document.querySelector('#reader');return el.scrollWidth<=el.clientWidth+1}""")
        page.locator("#caseValue").fill("2")
        page.locator("#checkCase").click()
        assert "Correct" in page.locator("#caseResult").inner_text()
        page.locator("#readerClose").click()
        page.reload()
        assert page.evaluate("state.practice[labkey('python')]===4")
        page.evaluate(r"""()=>{
          for (const k of ready) {
            const btn=document.createElement('button');
            btn.dataset.workshop=k;document.body.append(btn);btn.click();btn.remove();
            const l=CONTENT[k],w=l.workshop;
            document.getElementById('patchLine').value=l.blocks[w.block].code.split(/\r?\n/)[w.line];
            document.getElementById('matchLine').click();
            if(!(state.practice[k]&1)) throw Error(k);
            document.getElementById('readerClose').click();
          }
        }""")
        assert not errors,errors[:2]
        print(width,page.evaluate("ready.length"),"practice checks, transfer scoring, persistence passed")
        page.close()
    browser.close()