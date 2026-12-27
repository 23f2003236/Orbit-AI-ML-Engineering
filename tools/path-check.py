"""Offline UI regression for role paths, the independent builds and generated tests."""
from pathlib import Path
import json
import subprocess
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


# Resolve repository root and pair each challenge key with a minimal passing Python reference solution.
root = Path(__file__).resolve().parents[1]
examples = {
    "python:3": "def parse(value):\n    return int(value) if isinstance(value,str) and value.isascii() and value.isdecimal() else None",
    "dsa:1": """def distinct(text):
    start = best = 0
    seen = {}
    for i,c in enumerate(text):
        start = max(start, seen.get(c,-1)+1)
        best = max(best,i-start+1)
        seen[c] = i
    return best""",
    "dsa:8": """def pair(values,target):
    i,j = 0,len(values)-1
    while i<j:
        s=values[i]+values[j]
        if s==target: return True
        if s<target: i+=1
        else: j-=1
    return False""",
    "dsa:10": "import heapq\ndef top(values,k): return heapq.nlargest(k,values)",
    "sql:5": "SELECT id,(SELECT status FROM events WHERE owner=id ORDER BY at DESC,seq DESC LIMIT 1) FROM accounts ORDER BY id",
    "dataquality:2": """def reconcile(rows):
    from collections import Counter
    ids = {}
    for i,v in rows:
        if ids.setdefault(i,v)!=v: return None
    return dict(Counter(ids.values()))""",
    "evaluation:1": "def precision(tp,fp): return tp/(tp+fp) if tp+fp else None",
    "timeseries:7": "def eligible(days,cutoff,delay): return [d for d in days if d<cutoff and d+delay<=cutoff]",
    "sklearn:5": "def cost(labels,scores,threshold): return sum((5 if y else 1) for y,p in zip(labels,scores) if (p>=threshold)!=y)",
    "diagnosis:6": "def rates(rows): return [a/(a+b) if a+b else None for a,b in rows]",
    "rag:6": "def recall(ids,gold,k): return len(set(ids[:k])&set(gold))/len(set(gold)) if gold else None",
    "pytorch:8": "def mean_loss(batches):\n    n=sum(n for x,n in batches)\n    return sum(x*n for x,n in batches)/n if n else None",
    "jsonschemas:5": "def valid_events(rows):\n    out=[]\n    for r in rows:\n        if isinstance(r,dict) and set(r)=={'id','kind','count'} and isinstance(r['id'],str) and r['id'] and r['kind'] in {'click','buy'} and type(r['count']) is int and r['count']>=1:out.append(r['id'])\n    return out",
    "llmapis:5": "def cache_cost(total,cached,input_rate,cached_rate):\n    vals=(total,cached,input_rate,cached_rate)\n    if any(isinstance(v,bool) or not isinstance(v,(int,float)) or v<0 for v in vals) or cached>total:return None\n    return ((total-cached)*input_rate+cached*cached_rate)/1_000_000",
    "apps:5": "def read_session_cache(cache,key,session,rev):\n    e=cache.get(key)\n    return e.get('val') if isinstance(e,dict) and e.get('session')==session and e.get('rev')==rev else None",
    "llmoops:5": "def release_gate(model_gb,kv_gb,overhead_gb,gpu_gb,kappa):\n    if min(model_gb,kv_gb,overhead_gb,gpu_gb,kappa)<0:return None\n    return 'ship' if model_gb+kv_gb+overhead_gb<=gpu_gb and kappa>=0.7 else 'block'",
}


def validate_files(page, folder):
    """Ensure every UI codingTask has a reference solution and executes cleanly when exported via taskFile()."""
    assert set(page.evaluate("Object.keys(codingTasks)")) == set(examples)
    for name, solution in examples.items():
        script = folder / (name.replace(":", "-") + ".py")
        script.write_text(page.evaluate("([k,s])=>taskFile(k,s)", [name, solution]), encoding="utf8")
        subprocess.run([sys.executable, "-B", script], check=True, capture_output=True)
        assert json.loads(script.with_suffix(".json").read_text())["task"] == name
    # Verify a knowingly incorrect solution fails with AssertionError inside the generated test harness.
    wrong = page.evaluate("""taskFile('evaluation:1','def precision(tp,fp): return 1')""")
    result = subprocess.run([sys.executable, "-B", "-c", wrong], capture_output=True)
    assert result.returncode and b"AssertionError" in result.stderr


# Exercise role paths, challenge export/import, builds, readiness screens, and responsive overflow in headless Edge.
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(channel="msedge", headless=True)
    for width in (375,1366):
        page = browser.new_page(viewport={"width": width, "height": 840}, reduced_motion="reduce")
        page.context.set_offline(True)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_default_timeout(6000)
        url = (root / "index.html").as_uri()
        page.goto(url)
        # Validate all downloadable coding task test scripts once on the first viewport pass.
        if width == 375:
            validate_files(page, Path(tmp))
        # Switch to ML Engineer path and verify all 9 milestones appear in the dialog.
        page.evaluate("roadmap()")
        page.locator("#reader [data-rolepath=ml]").click()
        assert page.locator("#reader .milestone").count() == 9
        # Download, execute locally, and import back a passing coding challenge report.
        page.locator("#reader [data-coding]").click()
        page.locator('#reader [data-challenge="evaluation:1"]').click()
        page.fill("#taskAnswer",examples["evaluation:1"])
        with page.expect_download() as file:
            page.click("#getTask")
        script = Path(tmp)/"practice.py"
        file.value.save_as(script)
        subprocess.run([sys.executable,"-B",script],check=True)
        page.locator("#reader [data-coding]").click()
        page.locator("[data-results]").set_input_files(script.with_suffix(".json"))
        page.wait_for_function("state.solved['evaluation:1']")
        # Check off portfolio build + interview screen items and assert localStorage survives reload.
        page.evaluate("library('projects')")
        page.click('[data-build="vision"]')
        page.check("[data-built]")
        page.click("#reader [data-screens]")
        page.check('[data-screen="0"]')
        page.reload()
        assert page.evaluate("state.role==='ml' && state.solved['evaluation:1'] && state.built.vision && state.screens[0]")
        # Inspect ML pathway lessons for zero horizontal overflow, milestone pills, and project buttons.
        for key in ["dataquality:7","diagnosis:7","sklearn:5","evaluation:1","cnn:5"]:
            page.goto(url+"#/t/"+key.replace(":","/"))
            page.wait_for_selector('#view-topic.on [data-check="'+key+'"]')
            assert page.evaluate("document.querySelector('#view-topic').scrollWidth<=innerWidth"), key
            assert page.locator("#planStep button").count() == 2
            if key in ("dataquality:7","diagnosis:7"):
                assert page.locator("#view-topic [data-project]").count() >= 1
        # Verify answering Round 1 stores the quiz score and switching back to AI path updates planStep.
        correct = page.evaluate("QUIZ['cnn:5'][2]")
        page.click(f'#view-topic [data-pick="{correct}"]')
        assert page.evaluate("state.scores['cnn:5'][0]===1")
        page.click("#planStep [data-track]")
        page.click("#reader [data-rolepath=ai]")
        page.click("#readerClose")
        assert page.locator("#planStep button").count() == 0
        assert not errors, errors
        print("Role and evidence checks passed",width)
        page.close()
    browser.close()
