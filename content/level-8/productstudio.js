registerChapter({
  "id": "productstudio",
  "level": "L8",
  "name": "Analytics, speech and multimodal applications",
  "icon": "",
  "desc": "Choose an interface for the user's task. Give every transformation an independent check so a working demo can become a defensible portfolio piece.",
  "intro": [
    "Choose an interface for the user's task. Give every transformation an independent check so a working demo can become a defensible portfolio piece.",
    "Demonstrate the same task with a correct input, an ambiguous input and an unsupported request. Record which stage first failed.",
    "Practice · Demonstrate the same task with a correct input, an ambiguous input and an unsupported request. Record which stage first failed.",
    "inference:3",
    "systems:0"
  ],
  "project": {
    "title": "Release council · Ship or roll back?",
    "tags": "Service quality · evidence · incident response",
    "brief": "You own the final decision for a support service. Rehearse its release using synthetic outcomes, then replace those fixtures with observations from your own implementation.",
    "steps": [
      "Write down the rules before inspecting the candidate. Any unsupported disclosure stops release. Require no more than one percent late calls, p95 at most 600 ms and no more than two percent missed answers over all attempts.",
      "Read each tuple as expected source, selected source, duration and current permission. None means missing. Verify that two timeouts can coexist with a healthy p95.",
      "Compare five changes against the same 100 requests. Confirm that a single policy incident overrides both speed and sample size.",
      "Combine the field kit API with labelled requests. Capture actual durations, scope at release and selected IDs. Preserve timeouts and represent each attempt exactly once.",
      "Create a single-replica failure and document recovery. Add per-tenant slice checks and a minimum answerable-case coverage threshold. Present the result alongside cost per verified answer."
    ],
    "give": "Hand in a run command, frozen fixtures, a tested gate, one redacted trace, a release note and the exact rollback action. A repeated synthetic row exercises code paths only.",
    "review": "A gate passing on repeated examples cannot establish diversity or independence. Require a held-out sample, coverage by slice, evidence freshness checks and human approval. Revert to the last compatible model, prompt, schema and index together.",
    "code": "\"\"\"A reproducible offline decision gate for a support service.\"\"\"\n# Aggregate disclosure, unsupported, miss, and timeout counts per release\nfrom math import ceil\nfrom collections import Counter\n# expected id, actual id, end-to-end ms, grant at release\ndef gate(rows):\n    if not rows:\n        raise ValueError(\"empty report\")\n    # Initialize safety/latency counters and latency sample list\n    flags = Counter()\n    durations = []\n    # Classify each case and map missing timings to infinity for p95\n    for expected, actual, ms, allowed in rows:\n        if actual and not allowed:\n            flags[\"disclosure\"] += 1\n        # Flag wrong citations, missed answerables, and >1000ms timeouts\n        if actual and actual != expected:\n            flags[\"unsupported\"] += 1\n        # Count missed answerables and >1000ms timeout/late rows\n        if expected and not actual:\n            flags[\"miss\"] += 1\n        # Flag missing or >1000ms latencies and append inf for p95\n        if ms is None or ms > 1000:\n            flags[\"timeout or late\"] += 1\n        durations.append(float(\"inf\") if ms is None else ms)\n    # Enforce prioritized gates: safety -> latency -> retrieval -> sample size\n    p95 = sorted(durations)[ceil(len(rows)*.95)-1]\n    # Stop release immediately on any disclosure or unsupported citation\n    if flags[\"disclosure\"] or flags[\"unsupported\"]:\n        decision = \"stop release\"\n    # Roll back on >1% timeouts or p95 exceeding 600 ms\n    elif flags[\"timeout or late\"]*100 > len(rows) or p95 > 600:\n        decision = \"rollback latency\"\n    # Hold retrieval if missed answerables exceed 2%\n    elif flags[\"miss\"]*100 > len(rows)*2:\n        decision = \"hold retrieval\"\n    # Require at least 100 cases before advancing to human review\n    elif len(rows) < 100:\n        decision = \"collect more\"\n    # Route to human review when all automated checks pass\n    else:\n        decision = \"human review\"\n    return decision, p95, dict(flags)\n# Construct 100-case control baseline and test failing candidate slices\ncontrol = [(\"N1\",\"N1\",300,True)] * 90 + [(None,None,200,False)] * 10\nchanges = [\n    [(\"N1\",\"N1\",100,False)],\n    # Define failing slices for disclosure, wrong doc, timeout, and miss\n    [(\"N1\",\"S1\",100,True)],\n    [(\"N1\",\"N1\",None,True)] * 2,\n    # Include 3% miss slice and clean 100%-passing change\n    [(\"N1\",None,200,True)] * 3,\n    [(\"N1\",\"N1\",100,True)]]\n# Evaluate each failure slice blended with control baseline\nfor change in changes:\n    print(gate(change + control[len(change):]))\n# Assert expected gate verdicts for control, disclosure, and latency\nassert gate(control)[0] == \"human review\"\nassert gate(changes[0])[0] == \"stop release\"\nassert gate(changes[2]+control[2:])[:2] == (\"rollback latency\",300)",
    "out": "('stop release', 300, {'disclosure': 1})\n('stop release', 300, {'unsupported': 1})\n('rollback latency', 300, {'timeout or late': 2})\n('hold retrieval', 300, {'miss': 3})\n('human review', 300, {})"
  },
  "lessons": [
    {
      "title": "Build a constrained text-to-SQL assistant",
      "definition": "A semantic layer maps a user's vocabulary to approved metric definitions. Parameter binding passes values separately from the statement structure.",
      "mins": 26,
      "tags": [
        "Analytics, speech and multimodal applications",
        "Build a constrained text-to-SQL assistant"
      ],
      "blocks": [
        {
          "p": "How many cases could mean created this week, open now or all time. Agree on a denominator, timezone and owner before generating a number. A narrow interface can ask for clarification instead of inventing a filter. Here a tiny intent parser selects one of two fixed statements. A model can later propose the intent under exactly the same validation."
        },
        {
          "flow": [
            [
              "Stage 1",
              "Question"
            ],
            [
              "Stage 2",
              "Metric ID"
            ],
            [
              "Stage 3",
              "Scope"
            ],
            [
              "Stage 4",
              "Bind"
            ],
            [
              "Stage 5",
              "Aggregate"
            ]
          ]
        },
        {
          "field": "analytics",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.analytics"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "The fixture inserts two north rows and one south row. Trace how a trusted tenant becomes a bound value and why the unresolved filter changes two to one. Reject unknown metric names. Add read-only credentials, row limits and execution deadlines when moving beyond a local database."
        },
        {
          "code": "\"\"\"A constrained analytics tool. The caller never supplies executable SQL.\"\"\"\n# Execute only pre-registered parameterized SQL queries for safe analytics\nimport sqlite3\ndef metric(db,tenant,label):\n    # Allowlist fixed parameterized SQL statements by metric label\n    statements={\"total\":\"SELECT COUNT(*) FROM events WHERE owner=?\",\n      \"unresolved\":\"SELECT COUNT(*) FROM events WHERE owner=? AND resolved=0\"}\n    # Reject unrecognized metric labels before executing SQL\n    if label not in statements:raise ValueError(\"unknown metric\")\n    return db.execute(statements[label],(tenant,)).fetchone()[0]\n# Map fixed natural-language questions to allowlisted metric keys\ndef intent(question):\n    # Small, explicit language. A model adapter may propose the same two labels.\n    return {\"how many cases\":\"total\",\"how many open cases\":\"unresolved\"}.get(question.strip().lower())\n# Seed in-memory events table and test constrained metric queries\nif __name__==\"__main__\":\n    db=sqlite3.connect(\":memory:\")\n    db.execute(\"create table events(owner text,resolved int)\")\n    # Seed synthetic tenant rows and run allowlisted queries\n    db.executemany(\"insert into events values(?,?)\",[(\"north\",0),(\"north\",1),(\"south\",0)])\n    for q in [\"How many cases\",\"How many open cases\"]:\n        print(q,metric(db,\"north\",intent(q)))",
          "lang": "python",
          "label": "orbitdesk/analytics.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "A join doubles the count. How do you localize the bug?",
          "solution": "Write down the grain of both tables. Check row count and distinct case IDs before and after the join. Aggregate many events to a case first. Test a case with zero events and a case with two."
        },
        {
          "bridge": "inference:3",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.python.org/3/library/sqlite3.html"
          ]
        },
        {
          "iq": [
            {
              "q": "A join doubles the count. How do you localize the bug?",
              "a": "Write down the grain of both tables. Check row count and distinct case IDs before and after the join. Aggregate many events to a case first. Test a case with zero events and a case with two."
            }
          ]
        }
      ],
      "check": [
        "Should a model supply the tenant from its prompt?",
        "No, take scope from the session",
        "Yes, if JSON validates",
        "Write down the grain of both tables. Check row count and distinct case IDs before and after the join. Aggregate many events to a case first. Test a case with zero events and a case with two. The fixture inserts two north rows and one south row.",
        0
      ],
      "quiz": [
        "Build a constrained text-to-SQL assistant",
        [
          "Word error rate divides the minimum count of insertions, deletions and substitutions by the reference length.",
          "Automatic speech recognition converts a waveform into text. A dual encoder maps text and images into a shared comparison space. Both can lose details needed by the user.",
          "A semantic layer maps a user's vocabulary to approved metric definitions. Parameter binding passes values separately from the statement structure."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "15": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "5": "Evaluate {'total': 'SELECT COUNT(*) FROM events WHERE owner=?', 'unresol… before assigning statements. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Stop the normal path with ValueError('unknown metric'). Follow the nearest matching handler and check what state has already been written.",
          "9": "Return db.execute(statements[label], (tenant,)).fetchone()[0] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Return {'how many cases': 'total', 'how many open cases': 'unresolved'… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Evaluate the arguments to sqlite3.connect and call it before binding db. Check the returned type. A function that mutates in place may return None.",
          "17": "Call db.execute and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Call db.executemany and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Bind q to each item of ['How many cases', 'How many open cases']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Transcribe a request and retrieve a page by meaning",
      "definition": "Automatic speech recognition converts a waveform into text. A dual encoder maps text and images into a shared comparison space. Both can lose details needed by the user.",
      "mins": 26,
      "tags": [
        "Analytics, speech and multimodal applications",
        "Transcribe a request and retrieve a page by meaning"
      ],
      "blocks": [
        {
          "p": "Start with an approved recording and three non-sensitive page images. The voice path converts signed samples to small floats and transcribes them before routing. The page path compares one query with each image. The best visual match may have a similar layout while showing the wrong account number. Confirm identifiers against extracted text."
        },
        {
          "fold": "Model setup · installation, memory and offline mode"
        },
        {
          "h": "Before running a model"
        },
        {
          "p": "Start in the extracted Field Kit folder with Python 3.13. Keep model packages in their own environment. The first command installs pinned top-level packages. The smoke test imports the text, vision and embedding adapters without downloading model weights."
        },
        {
          "field": "models",
          "cmd": "uv run --no-project --python 3.13 --with-requirements models.txt python smoke_models.py"
        },
        {
          "table": {
            "head": [
              "Path",
              "Rough weight floor",
              "First check"
            ],
            "rows": [
              [
                "135M decoder",
                "270 MB at 16 bits",
                "Use short prompts and batch one on CPU."
              ],
              [
                "MiniLM 23M",
                "92 MB at 32 bits",
                "Check the embedding dimension before indexing."
              ],
              [
                "Whisper tiny 39M",
                "156 MB at 32 bits",
                "Check mono PCM and sample rate."
              ],
              [
                "CLIP base 150M",
                "600 MB at 32 bits",
                "Test one small image first."
              ]
            ]
          }
        },
        {
          "p": "These estimates cover weights only. Reserve space for packages, caches and intermediate tensors. A CPU with 8 GB of free RAM and 10 GB of free disk is a starting budget for the small demos. Measure the real process before increasing batch size. The first from_pretrained call can download a checkpoint. Record an approved revision and reuse its local snapshot."
        },
        {
          "steps": [
            "Expect CPU tensor 2.0. CUDA False is fine for the small CPU paths. For a missing module compare sys.executable and the interpreter selected by your editor.",
            "Save a snippet as example.py in this folder. Replace smoke_models.py in the command with example.py. For an import from orbitdesk use the project commands in README.md.",
            "To force offline reuse in PowerShell set $env:HF_HUB_OFFLINE=\"1\" before Python starts. If a snapshot is absent, use the local excerpt path, lexical baseline or the no-download adapter lesson.",
            "If memory runs out, halve sequence length first, then batch size. Reproduce one request before loading a second encoder. Keep incompatible provider packages in separate environments."
          ]
        },
        {
          "endfold": true
        },
        {
          "flow": [
            [
              "Stage 1",
              "Validate media"
            ],
            [
              "Stage 2",
              "Encode"
            ],
            [
              "Stage 3",
              "Rank or route"
            ],
            [
              "Stage 4",
              "Verify"
            ],
            [
              "Stage 5",
              "Confirm"
            ]
          ]
        },
        {
          "field": "media",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.media --wav sample.wav"
        },
        {
          "h": "Follow the data"
        },
        {
          "p": "Run one mode at a time using the field guide. Compare the transcript with a hand label and then replay the corrected transcript through the same policy engine. This separates a recognition error from a retrieval error. For image search, add a near-duplicate page and record the rank of the truly relevant page. Treat model scores as rankings until calibrated."
        },
        {
          "code": "\"\"\"Optional local speech transcription, text routing and page retrieval.\"\"\"\n# Read mono 16 kHz PCM WAV audio and transcribe locally with Whisper\ndef voice(path):\n    from transformers import pipeline\n    from wave import open as wav_open\n    # Import wave and numpy for local PCM decoding\n    import numpy as np\n    # Validate mono 16 kHz 16-bit PCM WAV header before decoding\n    with wav_open(path) as w:\n        if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,16000):\n            raise ValueError(\"need mono 16 kHz signed 16-bit PCM\")\n        # Convert 16-bit little-endian PCM bytes to float32 waveform\n        waveform=np.frombuffer(w.readframes(w.getnframes()),dtype=\"<i2\").astype(\"float32\")/32768\n    # Normalize int16 PCM samples to [-1, 1] before running ASR pipeline\n    transcribe=pipeline(\"automatic-speech-recognition\",model=\"openai/whisper-tiny\",device=-1)\n    return transcribe(waveform)[\"text\"]\n# Rank document page images by CLIP text-image similarity score\ndef pages(query,paths):\n    from transformers import CLIPModel,AutoProcessor\n    from PIL import Image\n    # Import PIL and PyTorch for CLIP image-text scoring\n    import torch\n    # Load CLIP vision-language model and image processor in eval mode\n    checkpoint=\"openai/clip-vit-base-patch32\"\n    model=CLIPModel.from_pretrained(checkpoint).eval()\n    proc=AutoProcessor.from_pretrained(checkpoint)\n    # Load page images as RGB before batching into CLIP processor\n    files=[Image.open(p).convert(\"RGB\") for p in paths]\n    # Compute logits_per_text in inference mode and sort pages descending\n    with torch.inference_mode():\n        score=model(**proc(text=[query],images=files,return_tensors=\"pt\",padding=True)).logits_per_text[0]\n    return sorted(zip(paths,score.tolist()),key=lambda x:-x[1])\n# Dispatch CLI to either WAV transcription + QA or CLIP page search\nif __name__==\"__main__\":\n    import argparse\n    from .policy import answer\n    # Create CLI parser for optional audio or page inputs\n    p=argparse.ArgumentParser()\n    p.add_argument(\"--wav\")\n    # Register CLI flags for audio path, text query, and page images\n    p.add_argument(\"--query\")\n    # Parse CLI arguments for audio/image inputs\n    p.add_argument(\"--pages\",nargs=\"+\")\n    a=p.parse_args()\n    # Transcribe WAV input and route text to policy QA\n    if a.wav:\n        question=voice(a.wav)\n        print(question,answer(\"north\",question))\n    # Otherwise rank page images against the text query\n    elif a.pages and a.query: print(pages(a.query,a.pages))\n    # Require either --wav or --query paired with --pages\n    else: p.error(\"provide --wav or --query and --pages\")",
          "lang": "python",
          "label": "orbitdesk/media.py"
        },
        {
          "h": "Change one assumption"
        },
        {
          "task": "A date changes from fifteen to fifty in speech. What evidence locates the fault?",
          "solution": "Compare the waveform label, raw transcript, normalized slots and final lookup. Track critical-field accuracy separately from word error rate. Ask the user to confirm dates and amounts before any consequential operation."
        },
        {
          "bridge": "inference:3",
          "name": "the prerequisite",
          "source": [
            "Chapter reference",
            "https://docs.python.org/3/library/sqlite3.html"
          ]
        },
        {
          "iq": [
            {
              "q": "A date changes from fifteen to fifty in speech. What evidence locates the fault?",
              "a": "Compare the waveform label, raw transcript, normalized slots and final lookup. Track critical-field accuracy separately from word error rate. Ask the user to confirm dates and amounts before any consequential operation."
            }
          ]
        }
      ],
      "check": [
        "Does a high similarity score verify a page total?",
        "No, inspect the source field",
        "Yes, the rank certifies its text",
        "Compare the waveform label, raw transcript, normalized slots and final lookup. Track critical-field accuracy separately from word error rate. Ask the user to confirm dates and amounts before any consequential operation. Run one mode at a time using the field guide.",
        0
      ],
      "quiz": [
        "Transcribe a request and retrieve a page by meaning",
        [
          "Automatic speech recognition converts a waveform into text. A dual encoder maps text and images into a shared comparison space. Both can lose details needed by the user.",
          "A semantic layer maps a user's vocabulary to approved metric definitions. Parameter binding passes values separately from the statement structure.",
          "Word error rate divides the minimum count of insertions, deletions and substitutions by the reference length."
        ],
        0
      ],
      "workshop": {
        "block": 13,
        "line": 9,
        "guide": {
          "33": "Enter this branch only if __name__ == '__main__' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Evaluate the arguments to pipeline and call it before binding transcribe. Check the returned type. A function that mutates in place may return None.",
          "15": "Return transcribe(waveform)['text'] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "23": "Evaluate 'openai/clip-vit-base-patch32' before assigning checkpoint. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate the arguments to CLIPModel.from_pretrained(checkpoint).eval and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to AutoProcessor.from_pretrained and call it before binding proc. Check the returned type. A function that mutates in place may return None.",
          "27": "Build files by iterating over paths. Follow one retained item through each filter and into the output.",
          "31": "Return sorted(zip(paths, score.tolist()), key=lambda x: -x[1]) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Evaluate the arguments to argparse.ArgumentParser and call it before binding p. Check the returned type. A function that mutates in place may return None.",
          "38": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "40": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Call p.add_argument and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "43": "Evaluate the arguments to p.parse_args and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "45": "Enter this branch only if a.wav is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Enter this branch only if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2… is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Compute np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype… and 32768 before applying Div. Track units or tensor dimensions, then write the result beside waveform.",
          "30": "Evaluate model(**proc(text=[query], images=files, return_tensors='pt', p… before assigning score. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "46": "Evaluate the arguments to voice and call it before binding question. Check the returned type. A function that mutates in place may return None.",
          "47": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "49": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Stop the normal path with ValueError('need mono 16 kHz signed 16-bit PCM'). Follow the nearest matching handler and check what state has already been written.",
          "51": "Call p.error and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Evaluate a speech correction",
      "definition": "Word error rate divides the minimum count of insertions, deletions and substitutions by the reference length.",
      "mins": 22,
      "tags": [
        "Analytics, speech and multimodal applications",
        "Evaluate a speech correction"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "Compare changing a single amount with adding two harmless words. Which is worse for the user?"
        },
        {
          "p": "Trace the supplied inputs by hand. Write your own solution from the brief, then compare the result with the reference. Save one failing case before repairing your version."
        },
        {
          "setup": "productstudio"
        },
        {
          "code": "# Compute Word Error Rate via dynamic-programming edit distance\ndef wer(reference, heard):\n    a,b = reference.split(), heard.split()\n    if not a: raise ValueError('empty reference')\n    # Initialize Levenshtein DP row for word-level edit distance\n    row = list(range(len(b)+1))\n    for i,x in enumerate(a,1):\n        nxt = [i]\n        # Take min of insertion, deletion, and substitution costs\n        for j,y in enumerate(b,1):\n            nxt.append(min(nxt[-1]+1,row[j]+1,row[j-1]+(x!=y)))\n        # Advance DP row and normalize edits by reference word count\n        row = nxt\n    return row[-1]/len(a)\nprint(wer('pay fifteen now','pay fifty now'))\n# Verify 2 word insertions yield WER of 2.0 on 1-word ref\nassert wer('send','please send it') == 2",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "0.3333333333333333"
        },
        {
          "h": "Review the result"
        },
        {
          "task": "Compare changing a single amount with adding two harmless words. Which is worse for the user?",
          "solution": "A smaller edit rate can hide the more serious error. Measure exact agreement on amount and recipient and require confirmation for consequential actions. A long inserted phrase can push word error rate above one."
        },
        {
          "iq": [
            {
              "q": "Compare changing a single amount with adding two harmless words. Which is worse for the user?",
              "a": "A smaller edit rate can hide the more serious error. Measure exact agreement on amount and recipient and require confirmation for consequential actions. A long inserted phrase can push word error rate above one."
            }
          ]
        }
      ],
      "check": [
        "Can word error rate exceed 100 percent?",
        "Yes, insertions can outnumber reference words",
        "No, it measures accuracy",
        "A smaller edit rate can hide the more serious error. Measure exact agreement on amount and recipient and require confirmation for consequential actions. A long inserted phrase can push word error rate above one.",
        1
      ],
      "quiz": [
        "Evaluate a speech correction",
        [
          "Automatic speech recognition converts a waveform into text. A dual encoder maps text and images into a shared comparison space. Both can lose details needed by the user.",
          "Word error rate divides the minimum count of insertions, deletions and substitutions by the reference length.",
          "A semantic layer maps a user's vocabulary to approved metric definitions. Parameter binding passes values separately from the statement structure."
        ],
        1
      ],
      "transfer": [
        "A transcript substitutes 2 words, inserts 1 and deletes 1 against 20 reference words. What is WER in percent?",
        "Sum edit counts before dividing.",
        20.0,
        "(2+1+1)/20 = 20%. Inspect the actual edits. Losing the word “no” may matter more than several harmless fillers."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "The invariant is wer('send', 'please send it') == 2. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate (reference.split(), heard.split()) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Stop the normal path with ValueError('empty reference'). Follow the nearest matching handler and check what state has already been written.",
          "5": "Evaluate the arguments to list and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "6": "Bind (i, x) to each item of enumerate(a, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Return row[-1] / len(a) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Evaluate [i] before assigning nxt. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Bind (j, y) to each item of enumerate(b, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Bind row to the same object as nxt. Rebinding one name and changing a shared object have different effects.",
          "10": "Call nxt.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
