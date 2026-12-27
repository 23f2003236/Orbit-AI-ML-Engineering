"""Optional integration check. Install Python Playwright and Edge. Uses a fresh browser profile."""
from pathlib import Path
from playwright.sync_api import sync_playwright

# Resolve repository root and static index.html file URL for offline browser testing.
root=Path(__file__).resolve().parents[1]
url=(root/"index.html").as_uri()
with sync_playwright() as pw:
    # Launch headless Microsoft Edge and verify both mobile (375px) and desktop (1366px) layouts.
    browser=pw.chromium.launch(channel="msedge",headless=True)
    for width in (375,1366):
        page=browser.new_page(viewport={"width":width,"height":840},reduced_motion="reduce")
        page.set_default_timeout(8000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        # Block network access so we confirm the app works cleanly offline as a static bundle.
        page.context.set_offline(True)
        page.goto(url)
        # Seed v3 localStorage format and reload to verify automatic migration into v5 state.
        page.evaluate("""localStorage.setItem('ai-book/v3/'+location.pathname,
            JSON.stringify({done:{'sql:1':true},saved:{'nn:2':true},wrong:{},last:'start:0'}))""")
        page.reload()
        assert page.evaluate("state.saved['nn:2']&&state.done['sql:1']")
        # Answer a quiz item incorrectly, verify timed exam submission updates pending/wrong retry flags.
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
        # Re-answer correctly and verify the wrong/retry state clears automatically.
        page.goto(url+"#/t/start/0")
        page.locator('[data-check="start:0"] [data-pick="2"]').click()
        assert page.evaluate("!state.wrong['start:0']")
        # Walk sampled Level 8 / studio lessons and verify zero horizontal overflow and 3 quiz rounds.
        for key in ["craft:0","desk:0","relay:0","operator:1","services:0","delivery:2",
                    "agentsstudio:0","agentsstudio:3","opsstudio:2","ship:1"]:
            page.goto(url+"#/t/"+key.replace(":","/"))
            page.wait_for_selector('#view-topic.on [data-check="'+key+'"]')
            assert page.evaluate("document.querySelector('#view-topic').scrollWidth<=innerWidth"),key
            assert page.locator('#view-topic .round').count()==3
        # Verify Field Kit ZIP download bytes match the checked-in archive on disk.
        with page.expect_download() as file:
            page.locator('#view-topic [data-fieldkit]').first.click()
        assert file.value.path().read_bytes()==(root/'assets/downloads/Orbit-V5-Field-Kit.zip').read_bytes()
        assert not errors,errors
        page.close()
        print("Browser checks passed at",width)
    browser.close()