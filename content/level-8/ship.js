registerChapter({
  "id": "ship",
  "name": "Model experiments and release engineering",
  "level": "L8",
  "icon": "",
  "desc": "Run a small training experiment on CPU, stage a faulty candidate, recover and present a release decision with measurements.",
  "intro": [
    "Run a small training experiment on CPU, stage a faulty candidate, recover and present a release decision with measurements.",
    "Hand a clean checkout to a peer. Record which instructions they needed to ask for.",
    "Build → Test → Explain → Hand over",
    "relay:0",
    "opsstudio:0"
  ],
  "lessons": [
    {
      "title": "Train a rank-two adapter on CPU",
      "definition": "A low-rank update learns two small matrices whose product changes an existing weight matrix while the original weights stay frozen.",
      "mins": 35,
      "tags": [
        "Model experiments and release engineering",
        "Train a rank-two adapter on CPU"
      ],
      "blocks": [
        {
          "p": "In this synthetic language the word reset normally signals password support. A new product uses reset parcel to request a delivery change. A fixed rewrite, retrieving nearby examples and changing model weights are three candidate solutions. Compare them on the same six held-out inputs. A seventh sentinel checks whether the old password behaviour survives."
        },
        {
          "flow": [
            [
              "Step 1",
              "Fit base"
            ],
            [
              "Step 2",
              "Freeze"
            ],
            [
              "Step 3",
              "Train update"
            ],
            [
              "Step 4",
              "Save"
            ],
            [
              "Step 5",
              "Reload"
            ],
            [
              "Step 6",
              "Compare"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "The tiny Transformer has width 16 and three output classes. The head has 48 weights excluding bias. The two factors need 16 × 2 + 2 × 3 = 38 trainable weights. Starting the second factor at zero preserves the original predictions before optimization. The first backward pass can update that factor while the gradient of the first factor starts at zero. This is an output-head demonstration. Full LLM adaptation typically targets internal projections and requires a separate memory study."
        },
        {
          "field": "adapt",
          "cmd": "uv run --no-project --python 3.13 --with-requirements models.txt python src/orbitdesk/adapt.py"
        },
        {
          "lang": "python",
          "code": "\"\"\"Small CPU experiment. Fit a tiny encoder from scratch, freeze it and adapt its output.\"\"\"\nimport torch\nfrom torch import nn\nfrom torch.nn.functional import cross_entropy\nfrom pathlib import Path\nfrom tempfile import TemporaryDirectory\n\ntorch.manual_seed(19)\ntorch.set_num_threads(1)\nbase=[(\"return item\",0),(\"return parcel\",0),(\"send back\",0),(\"ship item\",1),\n      (\"ship parcel\",1),(\"deliver box\",1),(\"change password\",2),(\"reset password\",2),(\"recover login\",2)]\ntrain=[(\"send back\",0),(\"return box\",0),(\"change password\",2),(\"recover login\",2),\n       (\"ship box\",1),(\"deliver parcel\",1),(\"reset parcel\",1),(\"reset item\",1)]\nheld=[(\"reset box\",1),(\"reset parcel now\",1),(\"return item now\",0),\n      (\"change login\",2),(\"recover password\",2),(\"deliver item\",1)]\nvocab={w:i+1 for i,w in enumerate(sorted({w for x,y in base+train for w in x.split()}))}\ndef batch(data):\n    ids=[[vocab.get(w,0) for w in text.split()] for text,_ in data]\n    return torch.tensor([row+[0]*(3-len(row)) for row in ids]),torch.tensor([y for x,y in data])\n\nclass Small(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.emb=nn.Embedding(len(vocab)+1,16,padding_idx=0)\n        self.block=nn.TransformerEncoderLayer(16,2,32,dropout=0,batch_first=True)\n        self.head=nn.Linear(16,3)\n    def encode(self,x):\n        mask=x.eq(0)\n        hidden=self.block(self.emb(x),src_key_padding_mask=mask)\n        return (hidden*(~mask).unsqueeze(-1)).sum(1)/(~mask).sum(1,keepdim=True)\n    def forward(self,x):return self.head(self.encode(x))\n\ndef fit(net,x,y,steps):\n    opt=torch.optim.AdamW(net.parameters(),lr=.02)\n    for _ in range(steps):\n        opt.zero_grad()\n        loss=cross_entropy(net(x),y)\n        loss.backward()\n        opt.step()\n    return round(loss.item(),4)\nmodel=Small()\nprint(\"pretrain loss\",fit(model,*batch(base),80))\nmodel.eval().requires_grad_(False)\n# Learn a rank-two update to an existing weight matrix. Keep the base unchanged.\nclass Adapter(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.down=nn.Linear(16,2,bias=False)\n        self.up=nn.Linear(2,3,bias=False)\n        nn.init.zeros_(self.up.weight)\n    def forward(self,h):\n        return model.head(h)+self.up(self.down(h))\nx,y=batch(train)\ndelta=Adapter()\nprint(\"adapter loss\",fit(delta,model.encode(x),y,60))\nwith TemporaryDirectory() as tmp:\n    path=Path(tmp)/\"head.pt\"\n    torch.save(delta.state_dict(),path)\n    restored=Adapter()\n    restored.load_state_dict(torch.load(path,weights_only=True))\n    test,gold=batch(held)\n    h=model.encode(test)\n    assert torch.allclose(delta(h),restored(h))\n    template=[(t.replace(\"reset\",\"ship\"),y) for t,y in held]\n    neighbors=model.encode(x)\n    normalize=nn.functional.normalize\n    nearest=y[(normalize(h)@normalize(neighbors).T).argmax(1)]\n    for name,output in [(\"frozen\",model.head(h).argmax(1)),\n                        (\"explicit rewrite\",model(batch(template)[0]).argmax(1)),\n                        (\"example retrieval\",nearest),(\"rank two\",restored(h).argmax(1))]:\n        print(name,output.tolist(),int((output==gold).sum()),\"/\",len(gold))\n    print(\"sentinel for forgetting\",model(batch([(\"reset password\",2)])[0]).argmax(1).item(),\n          restored(model.encode(batch([(\"reset password\",2)])[0])).argmax(1).item())",
          "label": "CPU experiment · no pretrained download"
        },
        {
          "table": {
            "head": [
              "Local CPU run",
              "Correct on six",
              "What to inspect"
            ],
            "rows": [
              [
                "Frozen",
                "4",
                "The new product phrase is ambiguous."
              ],
              [
                "Explicit rewrite",
                "6",
                "Check collateral damage on reset password."
              ],
              [
                "Nearest example",
                "6",
                "Near-duplicates make the test easy."
              ],
              [
                "Rank two",
                "6",
                "The held-out sample is too small for a performance claim."
              ]
            ]
          }
        },
        {
          "p": "IDs 0, 1 and 2 mean returns, shipping and login. The tokenizer maps unseen words to padding and the encoder has no positional encoding. Reversing two words can be indistinguishable. With a new vocabulary, make unknown and padding distinct. Freeze the data split before comparing a second rank. The explicit rewrite is a rule baseline. A generative prompt experiment should replay the same text with a pinned model, parse only the three IDs and charge invalid responses as errors."
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Should the adapter ship because it beats the frozen model?",
          "solution": "Compare with the equally accurate simpler methods, then evaluate unseen phrase families, both meanings of reset, abstentions and latency. A six-row tie gives little reason to pay for additional training or deployment."
        },
        {
          "iq": [
            {
              "q": "Should the adapter ship because it beats the frozen model?",
              "a": "Compare with the equally accurate simpler methods, then evaluate unseen phrase families, both meanings of reset, abstentions and latency. A six-row tie gives little reason to pay for additional training or deployment."
            }
          ]
        }
      ],
      "check": [
        "Which weights must change during adaptation?",
        "The two small factors only",
        "Every weight in the original encoder",
        "The base is frozen with requires_grad disabled.",
        0
      ],
      "quiz": [
        "Train a rank-two adapter on CPU",
        [
          "A rollback restores a known working combination of application, model, configuration and evidence revision.",
          "A low-rank update learns two small matrices whose product changes an existing weight matrix while the original weights stay frozen.",
          "A release record captures the baseline, candidate, frozen acceptance criteria, observed exceptions, owner and recovery procedure."
        ],
        1
      ]
    },
    {
      "title": "Stage a failed release and roll it back",
      "definition": "A rollback restores a known working combination of application, model, configuration and evidence revision.",
      "mins": 35,
      "tags": [
        "Model experiments and release engineering",
        "Stage a failed release and roll it back"
      ],
      "blocks": [
        {
          "p": "Create two temporary databases behind the same FastAPI test client. Blue is the reference. Green is missing the north return source. Replay the identical labelled cases through HTTP handlers. Restore blue immediately after a hold, repair the missing record, then rerun the candidate."
        },
        {
          "flow": [
            [
              "Step 1",
              "Smoke test"
            ],
            [
              "Step 2",
              "Replay"
            ],
            [
              "Step 3",
              "Block"
            ],
            [
              "Step 4",
              "Restore"
            ],
            [
              "Step 5",
              "Verify"
            ],
            [
              "Step 6",
              "Repair"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Run rehearsal from the kit root. Watch coverage fall from eight supported answers to seven. Seven divided by eight is 0.875, below the predeclared 0.90 floor. A healthy readiness endpoint alone misses the broken index. This local exercise swaps a database path between sequential test runs. Never change process environment per live request. Production routing needs separate deployment revisions and a controlled traffic switch."
        },
        {
          "field": "rehearsal",
          "cmd": "uv run --frozen --no-sync python -m orbitdesk.rehearsal"
        },
        {
          "lang": "python",
          "code": "\"\"\"Blue/green exercise using two disposable databases and the actual FastAPI routes.\"\"\"\nimport os,tempfile,sqlite3\nfrom contextlib import closing\nfrom pathlib import Path\nfrom fastapi.testclient import TestClient\nfrom .service import app\nfrom .knowledge import connect,ingest,revoke,publish,DOCS\nfrom .benchmark import load_cases,report,passes\nfrom .policy import baseline\n\ndef main():\n    os.environ.update(DEMO_NORTH=\"n-demo\",DEMO_SOUTH=\"s-demo\",DEMO_REVIEWER=\"r-demo\",DEMO_PROVIDER=\"excerpt\")\n    with tempfile.TemporaryDirectory() as tmp, TestClient(app) as client:\n        rows=load_cases(\"documents/review.jsonl\")\n        def replay(tenant,q):\n            key={\"north\":\"n-demo\",\"south\":\"s-demo\"}[tenant]\n            r=client.post(\"/ask\",headers={\"x-demo-key\":key},json={\"question\":q})\n            r.raise_for_status()\n            return r.json()[\"source\"]\n        def route(slot):\n            os.environ[\"DEMO_STORE\"]=str(Path(tmp)/(slot+\".db\"))\n            assert client.get(\"/ready\").status_code==200\n            counts=report(rows,replay)\n            print(slot,counts)\n            return counts\n        for slot in [\"blue\",\"green\"]:\n            with closing(connect(Path(tmp)/(slot+\".db\"))) as db:ingest(db,\"documents/sources.jsonl\")\n        blue=route(\"blue\")\n        with closing(connect(Path(tmp)/\"green.db\")) as db:revoke(db,\"north\",\"N1\")\n        bad=route(\"green\")\n        if passes(blue,bad,.9):raise RuntimeError(\"gate missed a broken release\")\n        print(\"hold, route back\")\n        assert route(\"blue\")[\"supported\"]==blue[\"supported\"]\n        with closing(connect(Path(tmp)/\"green.db\")) as db:publish(db,DOCS)\n        assert passes(blue,route(\"green\"),.9)\n        print(\"repaired candidate eligible for review\")\nif __name__==\"__main__\":main()",
          "label": "orbitdesk/rehearsal.py"
        },
        {
          "table": {
            "head": [
              "Incident timeline",
              "Evidence to save"
            ],
            "rows": [
              [
                "T+0",
                "Release digest, source manifest and control report"
              ],
              [
                "T+1",
                "Affected case, expected N1 and failed coverage gate"
              ],
              [
                "T+2",
                "Old route restored and north plus south checks rerun"
              ],
              [
                "T+3",
                "Repaired source revision and regression test"
              ]
            ]
          }
        },
        {
          "bridge": "opsstudio:2",
          "name": "trace and dashboard exercise"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Your green schema removed a column read by blue. Why might rollback fail?",
          "solution": "The earlier code still reads the removed column. Expand schema first, backfill and support both readers. Move traffic and wait through the rollback window before removing the old column."
        },
        {
          "iq": [
            {
              "q": "Your green schema removed a column read by blue. Why might rollback fail?",
              "a": "The earlier code still reads the removed column. Expand schema first, backfill and support both readers. Move traffic and wait through the rollback window before removing the old column."
            }
          ]
        }
      ],
      "check": [
        "Does a successful readiness check prove policy coverage?",
        "No, replay labelled requests",
        "Yes, the service returned 200",
        "Readiness cannot validate every source.",
        1
      ],
      "quiz": [
        "Stage a failed release and roll it back",
        [
          "A low-rank update learns two small matrices whose product changes an existing weight matrix while the original weights stay frozen.",
          "A release record captures the baseline, candidate, frozen acceptance criteria, observed exceptions, owner and recovery procedure.",
          "A rollback restores a known working combination of application, model, configuration and evidence revision."
        ],
        2
      ]
    },
    {
      "title": "Lab · Write a release decision under uncertainty",
      "definition": "A release record captures the baseline, candidate, frozen acceptance criteria, observed exceptions, owner and recovery procedure.",
      "mins": 45,
      "tags": [
        "Model experiments and release engineering",
        "Lab · Write a release decision under uncertainty"
      ],
      "blocks": [
        {
          "p": "Compare two releases on the same attempts. A cheap candidate misses its most important user group. Inspect the slice before writing the release note."
        },
        {
          "flow": [
            [
              "Step 1",
              "Freeze thresholds"
            ],
            [
              "Step 2",
              "Compare pairs"
            ],
            [
              "Step 3",
              "Inspect slices"
            ],
            [
              "Step 4",
              "Decide"
            ],
            [
              "Step 5",
              "Document recovery"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Write the result without using the words better or worse. State exact denominators, which invariant failed, who owns the fix and which test proves recovery. Save one counterexample before changing the model."
        },
        {
          "setup": "ship"
        },
        {
          "lang": "python",
          "code": "rows = [(\"common\",True,True)]*95 + [(\"rare\",True,False)]*2 + [(\"rare\",False,True)]*3\nfor group in [\"common\",\"rare\",\"all\"]:\n    sample = [r for r in rows if group==\"all\" or r[0]==group]\n    scores = [sum(r[i] for r in sample)/len(sample) for i in (1,2)]\n    print(group, len(sample), scores)\nprint(\"hold\" if scores[1] < .99 else \"review\")",
          "label": "Aggregate accuracy and loss on two previously working cases",
          "out": "common 95 [1.0, 1.0]\nrare 5 [0.4, 0.6]\nall 100 [0.97, 0.98]\nhold"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "The rare slice improves from two correct to three, yet both formerly correct cases regress. What should you ask?",
          "solution": "Ask which failures are critical. Compare identities, severity and downstream effects. Include paired wins and losses alongside the mean and keep the fixed threshold. A different mix can conceal critical errors."
        },
        {
          "iq": [
            {
              "q": "The rare slice improves from two correct to three, yet both formerly correct cases regress. What should you ask?",
              "a": "Ask which failures are critical. Compare identities, severity and downstream effects. Include paired wins and losses alongside the mean and keep the fixed threshold. A different mix can conceal critical errors."
            }
          ]
        }
      ],
      "check": [
        "How many rare cases moved from correct to incorrect?",
        "Two",
        "Zero",
        "The mean hides which customers regressed.",
        0
      ],
      "quiz": [
        "Lab · Write a release decision under uncertainty",
        [
          "A release record captures the baseline, candidate, frozen acceptance criteria, observed exceptions, owner and recovery procedure.",
          "A low-rank update learns two small matrices whose product changes an existing weight matrix while the original weights stay frozen.",
          "A rollback restores a known working combination of application, model, configuration and evidence revision."
        ],
        0
      ]
    }
  ]
});
