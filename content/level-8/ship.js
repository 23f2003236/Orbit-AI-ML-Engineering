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
          "code": "\"\"\"Small CPU experiment. Fit a tiny encoder from scratch, freeze it and adapt its output.\"\"\"\n# Seed PyTorch deterministically and define synthetic policy intent splits\nimport torch\nfrom torch import nn\nfrom torch.nn.functional import cross_entropy\n# Import pathlib and tempfile for adapter save/load verification\nfrom pathlib import Path\nfrom tempfile import TemporaryDirectory\n\n# Fix random seed and restrict threads for reproducible CPU runs\ntorch.manual_seed(19)\ntorch.set_num_threads(1)\n# Define base training pairs across returns, shipping, and password\nbase=[(\"return item\",0),(\"return parcel\",0),(\"send back\",0),(\"ship item\",1),\n      (\"ship parcel\",1),(\"deliver box\",1),(\"change password\",2),(\"reset password\",2),(\"recover login\",2)]\n# Define shifted/new-domain pairs for low-rank adaptation\ntrain=[(\"send back\",0),(\"return box\",0),(\"change password\",2),(\"recover login\",2),\n       (\"ship box\",1),(\"deliver parcel\",1),(\"reset parcel\",1),(\"reset item\",1)]\n# Hold out unseen combinations to evaluate generalization\nheld=[(\"reset box\",1),(\"reset parcel now\",1),(\"return item now\",0),\n      (\"change login\",2),(\"recover password\",2),(\"deliver item\",1)]\n# Build word-to-ID vocabulary and zero-padded batch tensor helper\nvocab={w:i+1 for i,w in enumerate(sorted({w for x,y in base+train for w in x.split()}))}\n# Convert tokenized texts to zero-padded 3-token tensors\ndef batch(data):\n    ids=[[vocab.get(w,0) for w in text.split()] for text,_ in data]\n    return torch.tensor([row+[0]*(3-len(row)) for row in ids]),torch.tensor([y for x,y in data])\n\n# Tiny Transformer encoder + linear classification head\nclass Small(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Embed tokens, run 2-head Transformer encoder, and linear head\n        self.emb=nn.Embedding(len(vocab)+1,16,padding_idx=0)\n        self.block=nn.TransformerEncoderLayer(16,2,32,dropout=0,batch_first=True)\n        self.head=nn.Linear(16,3)\n    # Mask padding tokens and mean-pool encoder hidden states\n    def encode(self,x):\n        mask=x.eq(0)\n        hidden=self.block(self.emb(x),src_key_padding_mask=mask)\n        # Mean-pool non-padding token embeddings across sequence length\n        return (hidden*(~mask).unsqueeze(-1)).sum(1)/(~mask).sum(1,keepdim=True)\n    def forward(self,x):return self.head(self.encode(x))\n\n# Train network with AdamW and cross-entropy loss\ndef fit(net,x,y,steps):\n    # Optimize cross-entropy loss with AdamW over fixed step count\n    opt=torch.optim.AdamW(net.parameters(),lr=.02)\n    for _ in range(steps):\n        # Zero gradients and evaluate cross-entropy on batch\n        opt.zero_grad()\n        loss=cross_entropy(net(x),y)\n        # Backpropagate gradients and update model parameters\n        loss.backward()\n        opt.step()\n    return round(loss.item(),4)\n# Pretrain base model on base split, then freeze all base weights\nmodel=Small()\nprint(\"pretrain loss\",fit(model,*batch(base),80))\nmodel.eval().requires_grad_(False)\n# Learn a rank-two update to an existing weight matrix. Keep the base unchanged.\n# Low-rank (r=2) residual adapter initialized to zero output delta\nclass Adapter(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Factorize weight delta into 16->2 and 2->3 zero-init matrices\n        self.down=nn.Linear(16,2,bias=False)\n        self.up=nn.Linear(2,3,bias=False)\n        nn.init.zeros_(self.up.weight)\n    # Add low-rank adapter residual to frozen linear head\n    def forward(self,h):\n        return model.head(h)+self.up(self.down(h))\n# Train only the rank-2 adapter on shifted/adapted training examples\nx,y=batch(train)\ndelta=Adapter()\nprint(\"adapter loss\",fit(delta,model.encode(x),y,60))\n# Save/reload adapter weights safely with weights_only=True\nwith TemporaryDirectory() as tmp:\n    path=Path(tmp)/\"head.pt\"\n    torch.save(delta.state_dict(),path)\n    # Reload state dict securely and verify exact output parity\n    restored=Adapter()\n    restored.load_state_dict(torch.load(path,weights_only=True))\n    test,gold=batch(held)\n    # Encode held-out batch and assert exact saved/reloaded parity\n    h=model.encode(test)\n    assert torch.allclose(delta(h),restored(h))\n    # Compare against prompt-rewrite and nearest-neighbor baselines\n    template=[(t.replace(\"reset\",\"ship\"),y) for t,y in held]\n    neighbors=model.encode(x)\n    normalize=nn.functional.normalize\n    # Find nearest training neighbor by cosine similarity\n    nearest=y[(normalize(h)@normalize(neighbors).T).argmax(1)]\n    # Compare frozen base, rewrite, kNN retrieval, and rank-2 adapter\n    # Evaluate frozen, rewrite, kNN, and rank-2 predictions on held-out\n    for name,output in [(\"frozen\",model.head(h).argmax(1)),\n                        (\"explicit rewrite\",model(batch(template)[0]).argmax(1)),\n                        (\"example retrieval\",nearest),(\"rank two\",restored(h).argmax(1))]:\n        # Report accuracy out of 6 held-out cases for each baseline\n        print(name,output.tolist(),int((output==gold).sum()),\"/\",len(gold))\n    # Check sentinel query to confirm base capability was not forgotten\n    print(\"sentinel for forgetting\",model(batch([(\"reset password\",2)])[0]).argmax(1).item(),\n          restored(model.encode(batch([(\"reset password\",2)])[0])).argmax(1).item())",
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
      ],
      "workshop": {
        "block": 5,
        "line": 41,
        "guide": {
          "10": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call torch.set_num_threads and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Evaluate [('return item', 0), ('return parcel', 0), ('send back', 0), ('… before assigning base. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate [('send back', 0), ('return box', 0), ('change password', 2), (… before assigning train. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate [('reset box', 1), ('reset parcel now', 1), ('return item now',… before assigning held. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Build vocab by iterating over enumerate(sorted({w for x, y in base + train for w in x.split()…. Follow one retained item through each filter and into the output.",
          "57": "Evaluate the arguments to Small and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "58": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "59": "Call model.eval().requires_grad_ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "73": "Evaluate the arguments to batch and call it before binding (x, y). Check the returned type. A function that mutates in place may return None.",
          "74": "Evaluate the arguments to Adapter and call it before binding delta. Check the returned type. A function that mutates in place may return None.",
          "75": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Build ids by iterating over data. Follow one retained item through each filter and into the output.",
          "26": "Return (torch.tensor([row + [0] * (3 - len(row)) for row in ids]), tor… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "47": "Evaluate the arguments to torch.optim.AdamW and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "48": "Bind _ to each item of range(steps). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "55": "Return round(loss.item(), 4) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "78": "Compute Path(tmp) and 'head.pt' before applying Div. Track units or tensor dimensions, then write the result beside path.",
          "79": "Call torch.save and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "81": "Evaluate the arguments to Adapter and call it before binding restored. Check the returned type. A function that mutates in place may return None.",
          "82": "Call restored.load_state_dict and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "83": "Evaluate the arguments to batch and call it before binding (test, gold). Check the returned type. A function that mutates in place may return None.",
          "85": "Evaluate the arguments to model.encode and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "86": "The invariant is torch.allclose(delta(h), restored(h)). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "88": "Build template by iterating over held. Follow one retained item through each filter and into the output.",
          "89": "Evaluate the arguments to model.encode and call it before binding neighbors. Check the returned type. A function that mutates in place may return None.",
          "90": "Evaluate nn.functional.normalize before assigning normalize. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "92": "Evaluate y[(normalize(h) @ normalize(neighbors).T).argmax(1)] before assigning nearest. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "95": "Bind (name, output) to each item of [('frozen', model.head(h).argmax(1)), ('explicit rewrite', mode…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "101": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate the arguments to nn.Embedding and call it before binding self.emb. Check the returned type. A function that mutates in place may return None.",
          "34": "Evaluate the arguments to nn.TransformerEncoderLayer and call it before binding self.block. Check the returned type. A function that mutates in place may return None.",
          "35": "Evaluate the arguments to nn.Linear and call it before binding self.head. Check the returned type. A function that mutates in place may return None.",
          "38": "Evaluate the arguments to x.eq and call it before binding mask. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate the arguments to self.block and call it before binding hidden. Check the returned type. A function that mutates in place may return None.",
          "41": "Return (hidden * (~mask).unsqueeze(-1)).sum(1) / (~mask).sum(1, keepdi… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "42": "Return self.head(self.encode(x)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "50": "Call opt.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "51": "Evaluate the arguments to cross_entropy and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "53": "Call loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "54": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "64": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "66": "Evaluate the arguments to nn.Linear and call it before binding self.down. Check the returned type. A function that mutates in place may return None.",
          "67": "Evaluate the arguments to nn.Linear and call it before binding self.up. Check the returned type. A function that mutates in place may return None.",
          "68": "Call nn.init.zeros_ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "71": "Return model.head(h) + self.up(self.down(h)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "99": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Stage a failed release and roll it back",
      "definition": "A rollback restores a known working combination of application, model, configuration and evidence revision.",
      "mins": 40,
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
          "code": "\"\"\"Blue/green exercise using two disposable databases and the actual FastAPI routes.\"\"\"\n# Stage blue/green SQLite stores and test promotion via TestClient\nimport os,tempfile,sqlite3\nfrom contextlib import closing\n# Import Path, TestClient, and local OrbitDesk service modules\nfrom pathlib import Path\nfrom fastapi.testclient import TestClient\n# Import FastAPI service, knowledge store, and benchmark gate helpers\nfrom .service import app\nfrom .knowledge import connect,ingest,revoke,publish,DOCS\n# Import evaluation loader, reporter, and release gate\nfrom .benchmark import load_cases,report,passes\nfrom .policy import baseline\n\ndef main():\n    # Configure synthetic demo keys and excerpt provider in env\n    os.environ.update(DEMO_NORTH=\"n-demo\",DEMO_SOUTH=\"s-demo\",DEMO_REVIEWER=\"r-demo\",DEMO_PROVIDER=\"excerpt\")\n    with tempfile.TemporaryDirectory() as tmp, TestClient(app) as client:\n        # Load evaluation suite and define TestClient replay helper\n        rows=load_cases(\"documents/review.jsonl\")\n        def replay(tenant,q):\n            key={\"north\":\"n-demo\",\"south\":\"s-demo\"}[tenant]\n            # Send authenticated /ask request and extract cited source ID\n            r=client.post(\"/ask\",headers={\"x-demo-key\":key},json={\"question\":q})\n            r.raise_for_status()\n            # Return cited source ID from /ask JSON response\n            return r.json()[\"source\"]\n        # Point app store to blue or green DB and run full evaluation report\n        def route(slot):\n            os.environ[\"DEMO_STORE\"]=str(Path(tmp)/(slot+\".db\"))\n            # Verify /ready health endpoint before scoring active slot DB\n            assert client.get(\"/ready\").status_code==200\n            counts=report(rows,replay)\n            # Print slot evaluation counts and return metrics dict\n            print(slot,counts)\n            return counts\n        # Populate identical blue and green SQLite stores from fixtures\n        for slot in [\"blue\",\"green\"]:\n            with closing(connect(Path(tmp)/(slot+\".db\"))) as db:ingest(db,\"documents/sources.jsonl\")\n        # Establish passing blue baseline, then break green by revoking N1\n        blue=route(\"blue\")\n        with closing(connect(Path(tmp)/\"green.db\")) as db:revoke(db,\"north\",\"N1\")\n        bad=route(\"green\")\n        # Confirm release gate catches broken green DB and holds traffic\n        if passes(blue,bad,.9):raise RuntimeError(\"gate missed a broken release\")\n        print(\"hold, route back\")\n        # Verify rolling back to blue restores baseline supported count\n        assert route(\"blue\")[\"supported\"]==blue[\"supported\"]\n        # Repair green store and confirm release gate passes after re-publish\n        with closing(connect(Path(tmp)/\"green.db\")) as db:publish(db,DOCS)\n        assert passes(blue,route(\"green\"),.9)\n        # Report green slot recovery after republishing valid DOCS\n        print(\"repaired candidate eligible for review\")\nif __name__==\"__main__\":main()",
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
          "h": "Rehearse a rollback with a schema change"
        },
        {
          "p": "An application rollback can fail when a migration removed a column the old build still reads. Expand the schema first, deploy compatible readers and dual writes, backfill in bounded batches, verify counts, and switch reads. Remove the old column only after the rollback window closes."
        },
        {
          "p": "In a disposable staging environment, inspect the Terraform plan for replacement or deletion. Pin the image digest. Watch rollout status, then test a real synthetic request through the service. Record the database revision, model, prompt and index snapshot alongside the image. A successful readiness probe alone cannot validate retrieval quality."
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "The new reader fails after 20% of rows were backfilled. Which state do you restore?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Route traffic to the compatible previous reader, pause the backfill, keep both columns and reconcile writes made after cutover. Avoid overwriting live rows with an old snapshot. Replay an old and a new request, then measure time until the release and data agree."
        },
        {
          "endfold": true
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
      ],
      "workshop": {
        "block": 5,
        "line": 26,
        "guide": {
          "53": "Call main and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call os.environ.update and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Evaluate the arguments to load_cases and call it before binding rows. Check the returned type. A function that mutates in place may return None.",
          "37": "Bind slot to each item of ['blue', 'green']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "40": "Evaluate the arguments to route and call it before binding blue. Check the returned type. A function that mutates in place may return None.",
          "42": "Evaluate the arguments to route and call it before binding bad. Check the returned type. A function that mutates in place may return None.",
          "44": "Stop the normal path with RuntimeError('gate missed a broken release'). Follow the nearest matching handler and check what state has already been written.",
          "45": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "47": "The invariant is route('blue')['supported'] == blue['supported']. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "50": "The invariant is passes(blue, route('green'), 0.9). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "52": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Evaluate {'north': 'n-demo', 'south': 's-demo'}[tenant] before assigning key. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to client.post and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "24": "Call r.raise_for_status and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "26": "Return r.json()['source'] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "29": "Evaluate the arguments to str and call it before binding os.environ['DEMO_STORE']. Check the returned type. A function that mutates in place may return None.",
          "31": "The invariant is client.get('/ready').status_code == 200. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "32": "Evaluate the arguments to report and call it before binding counts. Check the returned type. A function that mutates in place may return None.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "35": "Return counts to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "41": "Call revoke and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "49": "Call publish and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "38": "Call ingest and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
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
          "code": "# Compute group-level accuracy across common vs rare slices before shipping\nrows = [(\"common\",True,True)]*95 + [(\"rare\",True,False)]*2 + [(\"rare\",False,True)]*3\nfor group in [\"common\",\"rare\",\"all\"]:\n    # Filter rows by slice name or compute aggregate over all rows\n    sample = [r for r in rows if group==\"all\" or r[0]==group]\n    scores = [sum(r[i] for r in sample)/len(sample) for i in (1,2)]\n    print(group, len(sample), scores)\n# Hold release if overall or slice accuracy falls below 99%\nprint(\"hold\" if scores[1] < .99 else \"review\")",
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
      ],
      "transfer": [
        "A release improves 18 cases and breaks 6 on a paired set of 120. What is the net gain in percentage points?",
        "Use the full paired denominator.",
        10.0,
        "(18 − 6)/120 = 10 percentage points. Examine all six regressions by risk. A single unauthorized action can veto this release."
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "1": "Compute [('common', True, True)] * 95 + [('rare', True, False)] * 2 and [('rare', False, True)] * 3 before applying Add. Track units or tensor dimensions, then write the result beside rows.",
          "2": "Bind group to each item of ['common', 'rare', 'all']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Build sample by iterating over rows. Follow one retained item through each filter and into the output.",
          "5": "Build scores by iterating over (1, 2). Follow one retained item through each filter and into the output.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
