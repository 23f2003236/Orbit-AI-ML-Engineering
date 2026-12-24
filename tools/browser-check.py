"""Optional integration check. Install Python Playwright and Edge. Uses a fresh browser profile."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=(root/"index.html").as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True)
    for width in (375,1366):
        page=browser.new_page(viewport={"width":width,"height":840},reduced_motion="reduce")
        page.set_default_timeout(8000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.context.set_offline(True)
        page.goto(url)
        page.evaluate("""localStorage.setItem('ai-book/v3/'+location.pathname,
            JSON.stringify({done:{'sql:1':true},saved:{'nn:2':true},wrong:{},last:'start:0'}))""")
        page.reload()
        assert page.evaluate("state.saved['nn:2']&&state.done['sql:1']")
        page.locator("#startStudy").click()
        page.locator('[data-check="start:0"] [data-pick="0"]').click()
        page.goto(url+"#/ch/start")
        page.locator('#view-chapter [data-exam="start"]').click()
        page.evaluate("""v3test.items.forEach((item,i)=>{
            document.querySelectorAll('#reader input[name=exam'+i+']')[item.gold].click()
        })""")
        page.locator('#reader [data-finish]').click()
        page.reload()
        assert page.evaluate("state.pending['start:0']===1&&state.wrong['start:0']")
        page.goto(url+"#/t/start/0")
        page.locator('[data-check="start:0"] [data-pick="2"]').click()
        assert page.evaluate("!state.wrong['start:0']")
        for key in ["craft:0","desk:0","relay:0","operator:1","services:0","delivery:2",
                    "agentsstudio:0","agentsstudio:3","opsstudio:2","ship:1"]:
            page.goto(url+"#/t/"+key.replace(":","/"))
            page.wait_for_selector('#view-topic.on [data-check="'+key+'"]')
            assert page.evaluate("document.querySelector('#view-topic').scrollWidth<=innerWidth"),key
            assert page.locator('#view-topic .round').count()==3
        with page.expect_download() as file:
            page.locator('#view-topic [data-fieldkit]').first.click()
        assert file.value.path().read_bytes()==(root/'assets/downloads/Orbit-V4-Field-Kit.zip').read_bytes()
        assert not errors,errors
        page.close()
        print("Browser checks passed at",width)
    browser.close()