"""Run with Python Playwright and Edge. All model requests are intercepted."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True)
    for width in (375,1366):
        page=browser.new_page(viewport={"width":width,"height":840},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_default_timeout(8000)
        # Serve the real site under its public origin while staying offline.
        host="https://23f2003236.github.io/Orbit-AI-ML-Engineering/"
        api="https://orbit-ai-ml-engineering.23f2003236.workers.dev/api/tutor"
        calls=[]
        def route(r):
            if r.request.url.startswith(host):
                path=(root/r.request.url[len(host):].split("?")[0]).resolve()
                assert path.is_relative_to(root)
                return r.fulfill(path=path if path.is_file() else root/"index.html")
            if r.request.url==api:
                headers={"Access-Control-Allow-Origin":"https://23f2003236.github.io",
                         "Access-Control-Allow-Headers":"Content-Type"}
                if r.request.method=="OPTIONS":return r.fulfill(status=204,headers=headers)
                calls.append(r.request.post_data_json)
                return r.fulfill(status=200 if len(calls)==1 else 429,headers=headers,
                                 json={"answer":"<img src=x onerror=alert(1)> example"})
            r.abort()
        page.route("**/*",route)
        page.goto(host+"#/t/python/1")
        page.locator('[data-workshop="python:1"]').first.click()
        page.locator("#nextStep").click()
        assert "2 /" in page.locator("#traceState").inner_text()
        assert page.evaluate("""()=>{const el=document.querySelector('#reader');return el.scrollWidth<=el.clientWidth+1}""")
        page.locator("#caseValue").fill("2")
        page.locator("#checkCase").click()
        assert "Correct" in page.locator("#caseResult").inner_text()
        page.locator("#readerClose").click()
        page.locator('[data-tutor="python:1"]').first.click()
        page.locator("#tutor textarea").fill("self attention kya hai")
        page.locator("#tutor textarea").press("Enter")
        page.locator("#thread [data-visit]").first.wait_for()
        assert not calls
        assert "attention" in page.locator("#thread button").first.inner_text().lower()
        page.locator("#tutor [name=ai]").check()
        page.locator("#tutor textarea").fill("What is self attention?")
        page.locator("#tutor textarea").press("Enter")
        page.get_by_text("NVIDIA AI · lesson context below").wait_for()
        assert not page.locator("#thread img").count()
        page.locator("#tutor textarea").fill("another example")
        page.locator("#tutor textarea").press("Enter")
        page.get_by_text("AI busy",exact=False).wait_for()
        assert calls[1]["previous"]==calls[0]["question"]
        page.locator("#clearChat").click()
        assert page.locator("#thread article").count()==0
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
        print(width,"549 practice checks, transfer scoring, persistence, tutor, fallback and output escaping passed")
        page.close()
    browser.close()