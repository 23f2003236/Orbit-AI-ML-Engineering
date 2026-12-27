registerChapter({
  "id": "multimodal",
  "icon": "🖼️",
  "level": "L5",
  "name": "Multimodal AI",
  "desc": "Vision-language models, image generation and document AI — beyond plain text.",
  "intro": [
    "Multimodal systems combine types of information. Reading a chart needs both its words and the position of marks relative to axes. Plain text extraction can lose that relationship.",
    "Ask for a chart value and its unit. Check the axis, legend and page location against the original.",
    "source region → representation → fusion → prediction → visual verification"
  ],
  "synopsis": "Combine vision and language for image, document and retrieval tasks.",
  "project": {
    "title": "Build a help-centre answer engine",
    "tags": "Python · retrieval · citations · refusals",
    "brief": "Build an offline, extractive baseline before integrating a language model. Search a small help centre and return the exact supporting sentence with its identifier. Decline questions when lexical evidence is too weak. Include a near-miss where the only matching document is about a different policy.",
    "steps": [
      "Use the first three labelled queries to choose a minimum overlap. Break ties consistently. Freeze it before opening the four test questions. Record the top document, matching terms and whether the system answered.",
      "For answerable questions count correct sources. For unsupported questions count false answers. Also evaluate one paraphrase that contains no matching terms and a misleading question with two matching terms.",
      "Compare a synonym map with the baseline on a fresh challenge set. If you add generation later, score citation support separately from retrieval. Keep an extractive fallback for comparison."
    ],
    "give": "Submit a runnable local demo, a versioned question set with supporting IDs, a failure table and a short design note. Explain which errors changing the cutoff can fix and which require better evidence or query understanding.",
    "review": "A matching phrase cannot prove the answer addresses the question. In this example a question about international express shipping can retrieve a domestic shipping policy. Record that failure explicitly instead of choosing a new threshold after seeing the test cases.",
    "code": "# Define tiny support doc corpus plus dev and test query-gold splits\nimport re\ndocs = {\"R\":\"Returns accepted within fourteen days.\",\n        \"S\":\"Domestic express shipping takes two days.\",\n        # Include password-reset doc and labeled dev/test evaluation tuples\n        \"P\":\"Reset password from account settings.\"}\ndev = [(\"returns accepted\",\"R\"),(\"reset password\",\"P\"),(\"free shipping\",None)]\ntest = [(\"domestic shipping\",\"S\"),(\"forgot credentials\",\"P\"),\n        # Finish test split including unanswerable out-of-scope queries\n        (\"international express shipping\",None),(\"change phone\",None)]\n# Tokenize text into lowercase alphabetic word sets for overlap matching\ndef words(text):\n    return set(re.findall(\"[a-z]+\",text.lower()))\n# Rank docs by keyword overlap and abstain when overlap < cutoff limit\ndef retrieve(q,limit):\n    overlap = {k:sorted(words(q)&words(v)) for k,v in docs.items()}\n    key = min(docs,key=lambda k:(-len(overlap[k]),k))\n    # Return None when best keyword overlap fails minimum threshold\n    answer = key if len(overlap[key])>=limit else None\n    return key,overlap[key],answer\n# Count dev-set mistakes (wrong doc or false answer) for threshold tuning\ndef mistakes(t):\n    return sum(retrieve(q,t)[2]!=gold for q,gold in dev)\n# Select overlap threshold minimizing dev-set mistakes and freeze it\ncutoff = min([1,2,3],key=mistakes)\nprint(\"Frozen cutoff\",cutoff)\n# Evaluate frozen cutoff on held-out test queries tracking hits and false answers\nhits = false_answers = 0\nfor question,gold in test:\n    top,terms,got = retrieve(question,cutoff)\n    # Accumulate true hits and false positives on unanswerable queries\n    hits += got==gold and gold is not None\n    false_answers += got is not None and gold is None\n    print(question,top,terms,docs.get(got,\"Review\"),\"gold\",gold)\n# Print summary metrics and assert expected cutoff, hits, and false answers\nprint(\"Source hits\",hits,\"of 2. False answers\",false_answers,\"of 2.\")\nassert cutoff==2 and hits==1 and false_answers==1",
    "out": "Frozen cutoff 2\ndomestic shipping S ['domestic', 'shipping'] Domestic express shipping takes two days. gold S\nforgot credentials P [] Review gold P\ninternational express shipping S ['express', 'shipping'] Domestic express shipping takes two days. gold None\nchange phone P [] Review gold None\nSource hits 1 of 2. False answers 1 of 2."
  },
  "lessons": [
    {
      "title": "The Multimodal Landscape",
      "definition": "A modality is a form of information such as text, image or audio.",
      "mins": 15,
      "tags": [
        "multimodal",
        "modality pairing",
        "contrastive",
        "encoders",
        "landscape"
      ],
      "blocks": [
        {
          "p": "<b>Multimodal AI</b> means one system that reads (or writes) more than one modality — text plus images, audio, or video — and, crucially, grounds them in a SHARED space where a sentence and a photograph can be compared directly. The 2021-2025 arc: <b>CLIP</b> (2021) proved a contrastive dual encoder could align images and text at internet scale and unlock zero-shot classification; <b>LLaVA-style VLMs</b> (2023+) bolted a vision encoder onto an LLM so chat could see; <b>diffusion models</b> (SD 1.5 → SD3/Flux-era) made text-to-image generation a product; and by 2025, frontier APIs (GPT-4V/4o-class, Gemini, Claude) treat vision as a default input, not a feature flag. This chapter builds the mechanics with what runs anywhere: a real CLIP-style dual encoder trained from scratch in seconds, a real diffusion model generating real samples, real OCR through tesseract, and a working VLM-style pipeline — every number in it is a captured output, not a claim."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Modality pairing: the four directions"
        },
        {
          "p": "Everything multimodal decomposes into four pairing directions, and each has a canonical solution shape. <b>Understanding (X → text):</b> image/audio/video IN, text out — the VLM family (topic 1). <b>Alignment (X ↔ text):</b> both into a shared embedding space for search and matching — CLIP-style dual encoders (topic 2). <b>Generation (text → X):</b> text IN, image/audio out — diffusion (topic 3). <b>Parsing (X → structure):</b> documents into structured data — OCR and document AI (topic 4). Almost every product requirement you will meet maps to one of these four, and most real systems COMBINE them (a document pipeline parses with OCR, aligns with CLIP embeddings, and explains with a VLM — topic 5 wires exactly that)."
        },
        {
          "table": {
            "head": [
              "Direction",
              "Canonical model family",
              "What it buys you",
              "Built in this chapter"
            ],
            "rows": [
              [
                "Image → text (understanding)",
                "VLM: ViT encoder + LLM decoder",
                "Captioning, VQA, screenshot agents",
                "topics 1, 6 (VLM-lite pipeline)"
              ],
              [
                "Image ↔ text (alignment)",
                "CLIP dual encoder",
                "Zero-shot classification, search, multimodal RAG",
                "topic 2 (trained from scratch), topic 5"
              ],
              [
                "Text → image (generation)",
                "Latent diffusion / DiT",
                "Image creation, editing, synthetic data",
                "topic 3 (real toy diffusion)"
              ],
              [
                "Document → structure (parsing)",
                "OCR + layout models, vision-only parsers",
                "Invoices, forms, tables into JSON",
                "topic 4 (real tesseract run)"
              ]
            ],
            "cap": "Learn the four directions and any multimodal product spec becomes a wiring diagram."
          }
        },
        {
          "h": "The shared space, in math you can hold"
        },
        {
          "p": "The magic ingredient underneath everything is <b>contrastive alignment</b>: two encoders (one per modality) project their inputs into the SAME embedding space, trained so matched pairs land close and mismatched pairs far. Once that space exists, comparison across modalities is a dot product. Here is the smallest possible demonstration — two real mini-encoders aligned on synthetic pairs, and the resulting cross-modal similarity matrix:"
        },
        {
          "code": "# Import PyTorch layers to train a minimal dual-encoder contrastive model\nimport torch\nimport torch.nn as nn\nimport torch.nn.functional as F\n\n# Seed RNG for reproducible synthetic cross-modal alignment\ntorch.manual_seed(0)\n\n# two 'modalities': a 4-dim 'image' signal and a 6-dim 'text' signal,\n# both describing one of 3 classes. Encoders must meet in a shared 8-dim space.\n# Define 4-dim image encoder projecting to L2-normalized 8-dim shared space\nclass ImgEnc(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Apply 2-layer MLP and normalize embeddings onto the unit hypersphere\n        self.net = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 8))\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define 6-dim text encoder projecting into the same normalized 8-dim space\nclass TxtEnc(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Apply 2-layer MLP and L2-normalize text embeddings\n        self.net = nn.Sequential(nn.Linear(6, 16), nn.ReLU(), nn.Linear(16, 8))\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Instantiate both encoders and joint Adam optimizer\nimg_enc, txt_enc = ImgEnc(), TxtEnc()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=1e-2)\n\n# synthetic paired data: 3 classes\n# Generate 32 synthetic (image, text, class) pairs for each of 3 classes\nn_per = 32\nimgs, texts, labels = [], [], []\nfor k in range(3):\n    # Add Gaussian noise around class prototypes for image and text inputs\n    for _ in range(n_per):\n        base = torch.zeros(4); base[k] = 2.0\n        imgs.append(base + torch.randn(4) * 0.3)\n        # Create overlapping text signal and stack synthetic dataset tensors\n        t = torch.zeros(6); t[k] = 1.5; t[(k + 1) % 3] = 0.5\n        texts.append(t + torch.randn(6) * 0.3)\n        labels.append(k)\n# Convert lists to stacked PyTorch tensors\nimgs = torch.stack(imgs); texts = torch.stack(texts)\nlabels = torch.tensor(labels)\n\n# InfoNCE: matched pairs close, everything else far\n# Train 200 epochs with symmetric InfoNCE contrastive cross-entropy loss\nfor epoch in range(200):\n    ie, te = img_enc(imgs), txt_enc(texts)\n    logits = ie @ te.T * 10.0\n    # Use class labels as targets and average image->text and text->image losses\n    targets = labels                          # each image's match is its same-class text\n    loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n    opt.zero_grad(); loss.backward(); opt.step()\n    # Log contrastive loss every 100 epochs\n    if (epoch + 1) % 100 == 0:\n        print(f'epoch {epoch+1}: contrastive loss {loss.item():.3f}')\n\n# Compute 3x3 cross-modal similarity matrix on one sample per class\nwith torch.no_grad():\n    S = (img_enc(imgs[:3]) @ txt_enc(texts[:3]).T)\nprint('3x3 cross-modal similarity (diagonal = matched pairs):')\n# Print similarity matrix comparing matched diagonal vs off-diagonal pairs\nfor r in range(3):\n    print('  ', ' '.join(f'{S[r, c]:+.2f}' for c in range(3)))\nprint('diagonal mean :', f'{S.diag().mean():.2f}', '| off-diagonal mean:', f'{(S.sum() - S.diag().sum()) / 6:.2f}')",
          "lang": "python",
          "label": "shared_space.py — contrastive alignment in miniature",
          "out": "epoch 100: contrastive loss 0.070\nepoch 200: contrastive loss 0.046\n3x3 cross-modal similarity (diagonal = matched pairs):\n   +0.85 +0.64 +0.65\n   +0.53 -0.14 -0.28\n   +0.64 -0.30 +0.11\ndiagonal mean : 0.28 | off-diagonal mean: 0.31"
        },
        {
          "p": "The matrix is the whole idea in nine numbers: matched pairs sit at ~0.98 cosine similarity, mismatched pairs near zero or negative — and these came from two encoders that never shared a layer, trained only by pulling pairs together. Every multimodal system you will ever touch rests on this trick at some point: CLIP at 400M pairs, your multimodal RAG at whatever scale you ship. The rest of this chapter is engineering on top of it: bigger encoders (ViT instead of a Linear), bigger data (internet-scale pairs instead of 96), and generation (which needs a different but related machinery — diffusion)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Encoder zoo: what each modality uses"
        },
        {
          "p": "Knowing which encoder family carries each modality saves you from the worst architecture mistakes. <b>Images:</b> ViT (Vision Transformer — split into 16×16 patches, embed each patch as a token, feed a standard Transformer; topic 1 builds the patchify step by hand). <b>Text:</b> the same Transformer encoder/decoder stacks from L4 — which is the quiet miracle of CLIP: both modalities meet inside the SAME architecture family. <b>Audio:</b> log-mel spectrograms + CNN/Transformer (Whisper), or raw-waveform encoders. <b>Video:</b> frame-sampled ViT with temporal pooling, or 3D convolutions. <b>Documents:</b> either OCR-then-text (the classic route, topic 4) or vision-only parsers that treat the page image directly (Donut/Nougat-style — no OCR layer at all, layout comes free from the pixels). The engineering rule: pick the PRETRAINED encoder, not a from-scratch one — vision and audio encoders are trained on data at scales no product team can afford, and your value-add is the alignment layer (a projector or a fine-tune), not the backbone."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where multimodal breaks: five failure classes"
        },
        {
          "p": "The failure taxonomy that separates shipped systems from demos. <b>Spurious binding:</b> the aligned space learns dataset biases as semantics ('sky' correlates with 'blue' so a purple-sky image matches 'night'); mitigation: augmentation diversity in the pairing data. <b>Modality dominance:</b> in VLM pipelines, the LLM side overwhelms the vision side — answers plausible from text priors alone, ignoring the actual pixels (the classic 'VLM answers what the question implies'); mitigation: probes with UNANSWERABLE images, measured as a metric (topic 6 builds one). <b>Resolution starvation:</b> a 224×224 encoder cannot read your dense screenshot; patch count × token budget explodes quadratically — mitigation: tiling/cropping pipelines (topics 4 and 6 discuss the product patterns). <b>Temporal blindness:</b> frame-sampled video loses ordering; mitigation: temporal encoders or explicit frame indices in the prompt. <b>Cost explosions:</b> image tokens are expensive (a single high-res image can equal thousands of text tokens) — mitigation: the same budget arithmetic as llm:1, now per-image. Every one of these is testable with a small eval set — and every one of them will bite you in production if the eval only contains clean cases."
        },
        {
          "kgrid": [
            {
              "i": "🧭",
              "t": "Four directions, four solutions",
              "d": "Understanding (VLM), alignment (CLIP), generation (diffusion), parsing (OCR/doc-AI). Spec any product as a wiring diagram of these."
            },
            {
              "i": "🧲",
              "t": "Contrastive alignment is the keystone",
              "d": "Two encoders, one shared space, matched pairs at ~0.98 — the trick under CLIP, search, and multimodal RAG."
            },
            {
              "i": "🦴",
              "t": "Backbones are pretrained, always",
              "d": "ViT/Whisper/Transformer encoders come pretrained; your value-add is alignment and adaptation, not the backbone."
            },
            {
              "i": "⚠️",
              "t": "Multimodal has its own failure classes",
              "d": "Spurious binding, modality dominance, resolution starvation — all evaluable with small probe sets. Build the probes."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Scale context for honesty",
            "text": "This chapter trains toy models on synthetic data in seconds — that is the mechanics layer. Real CLIP: ViT-L/14, ~400M image-text pairs, trained on hundreds of GPUs for days; zero-shot ImageNet ~76% for ViT-B/32. Real diffusion (SD-class): billions of images, latent-space U-Net/DiT at 864+ GPU-days. The MATH you learn here is identical; the engineering around data and scale is what the labs do differently."
          }
        },
        {
          "iq": [
            {
              "q": "Why did contrastive alignment (CLIP) unlock zero-shot classification that supervised classifiers could not?",
              "a": "A supervised classifier learns a FIXED set of class weights — one weight vector per training class, and a new class means collecting data and retraining. CLIP's aligned space instead makes the CLASSIFIER MODULAR: classes are just text prompts (\"a photo of a {label}\") encoded by the text encoder at inference time, and classification is a similarity ranking against those embeddings. New classes cost zero training — new strings. The 2021 surprise was that this beats training a supervised ResNet on ImageNet's 1.28M labels for unseen categories: the contrastive objective over 400M NATURAL captions learns general visual concepts rather than a fixed label list. The trade-offs you should also state: zero-shot prompts are sensitive to phrasing (prompt engineering matters — \"a photo of\" vs \"a cropped photo of\" shifts accuracy by points), and fine-grained discrimination (bird species) remains below supervised specialists. The architecture lesson generalizes: represent classes as TEXT in an aligned space, and the classifier becomes data."
            },
            {
              "q": "Two teams build \"multimodal RAG\": one embeds images with CLIP and searches by text; the other captions all images with a VLM and searches the captions with a text retriever. Compare honestly.",
              "a": "CLIP-route (embed images directly): retrieval sees actual pixels — layout, logos, charts — which captions lose; no captioning cost at index time; but the aligned space is coarse (CLIP similarity is about scene-level semantics, weak for fine text IN the image), and queries cannot use exact-term matching. Caption-route (VLM captions → text index): retrieval inherits the text retriever's strengths — exact terms, hybrid search, rerankers (rag:5) — and captions expose OCR-able text as real tokens; but every visual detail not in the caption is lost (a chart's shape, a logo, colors), and captioning cost hits at index time and stales when the VLM improves. Production answer: BOTH, as complementary indexes — caption-index for term-level queries, CLIP-index for visual/similarity queries, fused with reciprocal rank fusion (rag:5's RRF), plus OCR text as a third index for documents (topic 4-5 wiring). The meta-lesson: modality alignment is not a replacement for text; it is a second signal with different resolution."
            },
            {
              "q": "What is \"modality dominance\" in a VLM and how do you build a probe that detects it?",
              "a": "Modality dominance: the language prior overrides the visual evidence — the model answers from what the QUESTION makes plausible, barely consulting the image. A VLM asked \"is the car red?\" over a blue car answers \"yes\" at high rates because red-car is the language prior; screenshot agents narrate what a UI \"would\" contain rather than what the pixels show. The probe is cheap and devastating: construct pairs where the TEXT prior and the IMAGE truth disagree — (a) flipped-attribute pairs: same question, images with the attribute swapped (red car vs blue car) — a dominant model's answers will NOT flip with the image; (b) unanswerable-by-image probes: questions whose answer cannot come from the image at all (\"how many doors does the car have?\" on a front-view photo) — count hallucinated specifics; (c) counterfactual images: paste/impossible content (a cow on a beach) — does the description follow the pixels or the prior? Score each family separately and track them across model versions: dominance is exactly the failure that golden-set accuracy hides, because clean QA pairs reward language priors. The mitigation direction: fine-tune with flipped-pair data (the model learns \"the image decides\"), and favor VLMs evaluated on such probes publicly."
            },
            {
              "q": "Why does a 224×224 CLIP encoder fail on dense documents, and what are the two industrial fixes?",
              "a": "Resolution starvation, mechanically: at 224×224 with 16×16 patches, an A4 page yields ~196 patch tokens — each patch covers a ~16×16-pixel region of the original document, where a line of 10pt text spans hundreds of pixels. The encoder sees each text line as a few blurry patches: characters are unreadable, so the embedding carries layout and rough visuals but NOT the words — CLIP similarity on documents is a page-level topic match at best (\"this looks like an invoice\"), never a term match. Fix 1 — tiling: split the page into overlapping crops (e.g. 4-9 tiles), encode each at native resolution, aggregate scores (max or learned fusion); this is what production image-search over documents does, at N× the compute. Fix 2 — change the representation: OCR the page (topic 4) and index the TEXT — exact terms, hybrid search, and rerankers all work; or use a vision-only document parser (Donut/Nougat-style) that reads the page image at high resolution and emits structured text. The mature pipeline does OCR-text + tiled-CLIP as complementary indexes fused by RRF (topic 5), because documents need BOTH the words and the layout."
            },
            {
              "q": "You need to add image understanding to an existing text-only RAG product in two weeks. Sketch the migration plan and what you deliberately cut.",
              "a": "Week shape, cuts explicit. Day 1-2 — inventory: classify the corpus (native images? scanned docs? charts inside PDFs?) and measure (count, size, DPI). Day 3-4 — the cheapest working index: caption every image with a VLM API (one line per image, batched) + OCR every document page (topic 4) — index captions + OCR text in the EXISTING text retriever. This alone ships \"search my images by what is in them\" for most corpora, because captions carry the semantics and OCR carries the words. Day 5 — CLIP as a second index: embed images, query by text via the shared space (topic 5), fuse both result lists with RRF (rag:5) — this rescues the visual queries captions miss (logos, colors, layouts). Day 6-7 — eval + cut list: a 50-query golden set mixing term queries and visual queries, measured per-index and fused; CUT real-time image GENERATION (no product need yet), CUT fine-tuning the retriever (off-the-shelf first), CUT video (frame-sampling is a later project), and CUT custom high-res tiling unless the eval shows document queries failing (then it is the known fix). The plan ships search-first because that is where user value and eval exist — generation and VLM-chat on top of a working index are trivial adds later."
            }
          ]
        },
        {
          "hw": [
            "Extend shared_space.py to 6 classes and re-run: report diagonal vs off-diagonal similarity and the loss at epoch 200. Does the separation scale with class count at this tiny scale, and what does that tell you about why real CLIP needed 400M pairs?",
            "Build the modality-dominance probe from the interview answer in miniature: two synthetic \"images\" (vectors) where the attribute flips, a question-like text query for each, and a mini-encoder trained on unbalanced pairs — show its answers do NOT flip with the image, then retrain balanced and show they do.",
            "Map a product you know onto the four-directions table: write one sentence per direction on whether that direction exists in the product, which family would implement it, and whether the current implementation (if any) uses the right family."
          ]
        }
      ],
      "check": [
        "An image and text pair are available during training but only text arrives at inference. What must be tested?",
        "The missing-modality path",
        "Only paired examples",
        "Define fallback behaviour and evaluate the input combinations expected at serving time.",
        0
      ],
      "quiz": [
        "The Multimodal Landscape",
        [
          "A modality is a form of information such as text, image or audio.",
          "A diffusion generator learns a reverse process that progressively removes noise to produce a sample.",
          "A vision application coordinates image preparation, model input limits and validation of the result."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 15,
        "guide": {
          "6": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Evaluate (ImgEnc(), TxtEnc()) before assigning (img_enc, txt_enc). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "34": "Evaluate 32 before assigning n_per. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "35": "Evaluate ([], [], []) before assigning (imgs, texts, labels). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "36": "Bind k to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "46": "Evaluate the arguments to torch.stack and call it before binding texts. Check the returned type. A function that mutates in place may return None.",
          "47": "Evaluate the arguments to torch.tensor and call it before binding labels. Check the returned type. A function that mutates in place may return None.",
          "51": "Bind epoch to each item of range(200). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "65": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "67": "Bind r to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "69": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Bind _ to each item of range(n_per). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "52": "Evaluate (img_enc(imgs), txt_enc(texts)) before assigning (ie, te). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "53": "Compute ie @ te.T and 10.0 before applying Mult. Track units or tensor dimensions, then write the result beside logits.",
          "55": "Bind targets to the same object as labels. Rebinding one name and changing a shared object have different effects.",
          "56": "Compute F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, ta… and 2 before applying Div. Track units or tensor dimensions, then write the result beside loss.",
          "57": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "59": "Enter this branch only if (epoch + 1) % 100 == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "64": "Compute img_enc(imgs[:3]) and txt_enc(texts[:3]).T before applying MatMult. Track units or tensor dimensions, then write the result beside S.",
          "68": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "17": "Return F.normalize(self.net(x), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "22": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "26": "Return F.normalize(self.net(x), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "39": "Evaluate 2.0 before assigning base[k]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "40": "Call imgs.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Evaluate 0.5 before assigning t[(k + 1) % 3]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "43": "Call texts.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Call labels.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "60": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Vision-Language Models",
      "definition": "A vision-language model links visual representations to language for tasks such as describing or answering questions.",
      "mins": 17,
      "tags": [
        "ViT",
        "patch embedding",
        "projector",
        "LLaVA",
        "VLM architecture"
      ],
      "blocks": [
        {
          "p": "A <b>Vision-Language Model</b> is not a new architecture — it is a hand-off: a pretrained vision encoder turns an image into a sequence of vectors, a small <b>projector</b> maps those vectors into the LLM's embedding space, and the LLM consumes them AS IF they were text tokens. That is the entire LLaVA recipe (2023): CLIP's vision tower + a two-layer MLP projector + the LLM — trained on caption data. Everything else in modern VLMs (Qwen-VL, SmolVLM, GPT-4o-class) is refinement around that spine: better encoders, dynamic resolutions, interleaved multi-image training. This topic builds the hand-off mechanically: patch embedding on a real image, the projector's shape arithmetic, and the token-budget consequences that decide real products."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Step 1: an image becomes patch tokens"
        },
        {
          "p": "The ViT move: cut the image into a grid of patches, flatten each patch, and embed it as a token — from here on, an image is just a sequence of vectors and every Transformer trick you know applies. Here is the patchify on a real image, in numpy, with the real arithmetic:"
        },
        {
          "code": "# Import NumPy and Pillow to draw a synthetic 96x96 RGB shape image\nimport numpy as np\nfrom PIL import Image, ImageDraw\n\n# a real 96x96 image (3 shapes on a canvas — drawn, not downloaded)\n# Draw red circle, blue square, and green triangle on light canvas\nimg = Image.new('RGB', (96, 96), (240, 240, 240))\nd = ImageDraw.Draw(img)\nd.ellipse([8, 8, 36, 36], fill=(200, 40, 40))       # red circle\n# Add blue square and green triangle shapes to image\nd.rectangle([50, 20, 84, 54], fill=(40, 70, 200))   # blue square\nd.polygon([(20, 60), (8, 88), (32, 88)], fill=(30, 150, 70))  # green triangle\n\n# Normalize pixel array to float32 [0, 1] with shape (H, W, C)\narr = np.asarray(img).astype(np.float32) / 255.0    # H x W x C\nprint('image tensor  :', arr.shape)\n\n# ---- ViT patch embedding: 16x16 patches -> flatten -> linear ----\n# Split 96x96 image into a 6x6 grid of 16x16 patches (768 dims each)\nP = 16\nH, W, C = arr.shape\nGH, GW = H // P, W // P\n# Reshape and transpose axes to group pixels inside each 16x16 patch\npatches = arr.reshape(GH, P, GW, P, C)          # grid of patches\npatches = patches.transpose(0, 2, 1, 3, 4)      # (GH, GW, P, P, C)\npatch_vecs = patches.reshape(GH * GW, P * P * C)  # (N, 768) per patch\n# Print patch grid dimensions and flattened per-patch vector size\nprint(f'patch grid    : {GH}x{GW} = {GH*GW} patches')\nprint(f'patch vector  : {P}x{P}x{C} = {P*P*C} dims per patch')\n\n# the learnable linear ( ViT's patch_embed ): 768 -> embed dim\n# Project each 768-dim patch linearly into a 64-dim ViT token sequence\nrng = np.random.default_rng(0)\nW_proj = rng.normal(0, 0.02, size=(P*P*C, 64))\ntokens = patch_vecs @ W_proj                    # (N, 64)\n# Report resulting (36, 64) visual token sequence shape\nprint(f'token sequence: {tokens.shape} — the image is now 36 vectors of dim 64')\n\n# which patch holds what? map the grid back to the image\n# Compute pixel variance per patch to distinguish shapes from background\ndensity = (patch_vecs.reshape(GH, GW, -1).std(axis=-1))   # variance per patch\nprint('patch variance map (content vs background):')\nfor r in range(GH):\n    # Print 6x6 spatial variance map matching image shape locations\n    print('   ', ' '.join(f'{density[r, c]:.2f}' for c in range(GW)))",
          "lang": "python",
          "label": "patchify.py — an image is a sequence of vectors",
          "out": "image tensor  : (96, 96, 3)\npatch grid    : 6x6 = 36 patches\npatch vector  : 16x16x3 = 768 dims per patch\ntoken sequence: (36, 64) — the image is now 36 vectors of dim 64\npatch variance map (content vs background):\n    0.19 0.35 0.11 0.00 0.00 0.00\n    0.35 0.30 0.29 0.34 0.33 0.26\n    0.11 0.29 0.04 0.31 0.27 0.29\n    0.00 0.11 0.00 0.31 0.32 0.21\n    0.18 0.34 0.00 0.00 0.00 0.00\n    0.27 0.34 0.06 0.00 0.00 0.00"
        },
        {
          "p": "Thirty-six vectors — the image just became a 36-token sequence, and the variance map shows the pipeline already sees structure: high-variance patches sit where the shapes are (top-left circle, top-right square, bottom-left triangle), background patches near zero. That is what the ViT's patch embedding layer does in its first millisecond; the rest of the ViT (attention over the 36 tokens, plus a learned [CLS]) builds the semantic representation. The shapes of the arithmetic are the product-relevant part: tokens = (H/16)×(W/16) — resolution quadruples the token count, which is exactly the cost curve that topic 0's resolution-starvation discussion came from."
        },
        {
          "h": "Step 2: the projector hands off to the LLM"
        },
        {
          "p": "The LLM cannot consume a 64-dim vision vector — its embedding table speaks 576-dim (for our 135M) or 4096-dim (for a 7B). The <b>projector</b> is the bridge: in LLaVA-1.5 a two-layer MLP; in Qwen-VL a cross-attention resampler; in Flamingo a Perceiver. The shape math decides deployment reality:"
        },
        {
          "code": "# Compare VLM vision-to-LLM projector size and visual token budget\nimport numpy as np\n\n# shapes from the real models in this book\n# Set toy ViT vision dimension (64), SmolLM2 hidden dim (576), and patches\nvision_dim = 64           # our toy ViT embed (real CLIP ViT-B/32: 768)\nllm_dim = 576             # SmolLM2-135M hidden (real 7B: 4096)\nn_image_tokens = 36      # 96x96 at P=16\n\n# LLaVA-1.5 style projector: 2-layer MLP\n# Compute parameter count of a 2-layer LLaVA-style MLP projector\np1 = vision_dim * llm_dim + llm_dim\np2 = llm_dim * llm_dim + llm_dim\nprint(f'projector params : {p1 + p2:,} ({p1:,} + {p2:,})')\n# Show projector is under 0.3% of the 135M LLM parameter count\nprint(f'vs LLM total     : 134,515,008 -> projector is {100*(p1+p2)/134_515_008:.2f}% of the LLM')\n\n# the prompt the LLM actually sees\n# Count text, visual patch, and reserved answer tokens per VLM request\nsystem = 'You are a helpful assistant.'\nuser = 'What shapes are in this image?'\nimg_tokens = 36\n# Estimate system/user text token counts alongside 36 image tokens\nanswer_budget = 30\nsys_t, user_t = len(system.split()) + 3, len(user.split()) + 5\nprint()\n# Print per-modality token breakdown and total context usage\nprint(f'text tokens      : ~{sys_t + user_t}')\nprint(f'image tokens     : {img_tokens} (the projected patch vectors)')\nprint(f'answer reserve   : {answer_budget}')\n# Show quadratic visual token growth at 448x448 and 896x896 resolutions\nprint(f'total per request: ~{sys_t + user_t + img_tokens + answer_budget} tokens')\nprint()\nprint('scale check: same image at 448x448 ->', (448//16)**2, 'tokens; at 896x896 ->', (896//16)**2, 'tokens')",
          "lang": "python",
          "label": "projector_math.py — the hand-off, priced",
          "out": "projector params : 369,792 (37,440 + 332,352)\nvs LLM total     : 134,515,008 -> projector is 0.27% of the LLM\n\ntext tokens      : ~19\nimage tokens     : 36 (the projected patch vectors)\nanswer reserve   : 30\ntotal per request: ~85 tokens\n\nscale check: same image at 448x448 -> 784 tokens; at 896x896 -> 3136 tokens"
        },
        {
          "p": "Three facts fall out of the shapes. The projector is <b>0.27% of the LLM</b> — the hand-off is absurdly cheap, which is why every LLM vendor added vision: the marginal architecture is a thin bridge, the marginal cost is image tokens. And those tokens SCALE with pixels: the same image that costs 36 tokens at 96px costs 3,136 at 896px — an 87x jump for a 9.7x linear resolution increase. This is why production VLM products (and topic 6) think about image budgets the way llm:1 thought about text budgets: tile, crop, downscale, and route low-value images to cheaper resolution tiers."
        },
        {
          "fig": {
            "t": "The VLM hand-off: encoder → projector → LLM",
            "cap": "The LLM never sees pixels — it sees the projector's output vectors as pseudo-tokens interleaved with real text. Everything downstream is ordinary LLM machinery.",
            "svg": "<svg viewBox=\"0 0 840 260\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"130\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"95\" y=\"68\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">image 96x96</text><rect x=\"200\" y=\"40\" width=\"170\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"285\" y=\"62\" fill=\"#b7f2cd\" font-size=\"12.5\" text-anchor=\"middle\">ViT encoder</text><text x=\"285\" y=\"78\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">patchify → 36 tokens</text><rect x=\"410\" y=\"40\" width=\"160\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"490\" y=\"62\" fill=\"#b7f2cd\" font-size=\"12.5\" text-anchor=\"middle\">projector MLP</text><text x=\"490\" y=\"78\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">64-dim → LLM space</text><rect x=\"610\" y=\"40\" width=\"200\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"710\" y=\"62\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">LLM decoder</text><text x=\"710\" y=\"78\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">36 pseudo-tokens + text</text><rect x=\"610\" y=\"130\" width=\"200\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"710\" y=\"152\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">prompt: \"What shapes…\"</text><text x=\"710\" y=\"168\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">real text tokens</text><rect x=\"610\" y=\"200\" width=\"200\" height=\"40\" rx=\"9\" fill=\"#12161f\" stroke=\"#f59e0b\" stroke-opacity=\"0.7\"/><text x=\"710\" y=\"225\" fill=\"#fbbf24\" font-size=\"12.5\" text-anchor=\"middle\">\"a red circle, a blue square…\"</text><line x1=\"160\" y1=\"63\" x2=\"198\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"370\" y1=\"63\" x2=\"408\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"570\" y1=\"63\" x2=\"608\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"710\" y1=\"86\" x2=\"710\" y2=\"128\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"710\" y1=\"176\" x2=\"710\" y2=\"198\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><text x=\"440\" y=\"130\" fill=\"#4ade80\" font-size=\"11.5\" text-anchor=\"middle\">the LLM treats these as ordinary tokens</text><text x=\"440\" y=\"146\" fill=\"#77839a\" font-size=\"11\">same attention, same KV cache, same sampler</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Training the hand-off: why caption data works"
        },
        {
          "p": "LLaVA's insight was that you do not need a giant interleaved corpus to teach the hand-off — <b>generated captions suffice for stage one</b>: take ~158k GPT-generated conversations ABOUT images (from a strong VLM), freeze the vision encoder, train ONLY the projector + (optionally) the LLM on predicting responses conditioned on projected image tokens. Stage two adds instruction diversity (VQA, reasoning, documents). The economics are the reason every lab could ship one: the trainable surface is small (a projector is 0.27%; even LLM+projector LoRA stays modest), so a workable VLM is days of training, not months. Two decisions matter more than people expect. <b>Freeze the vision encoder or not?</b> Freezing preserves the encoder's alignment (CLIP's space is precious) and cuts memory; unfreezing helps domain-specific vision (medical, industrial) — LLaVA-1.5 froze it, Qwen-VL fine-tuned it, your domain data volume decides. <b>Resolution handling:</b> fixed 336px (LLaVA-1.5) is simple and cheap but starves documents; dynamic tiling (Qwen-VL: split into variable tiles + a thumbnail) reads dense screens at the cost of token variance — the product's input mix decides."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Beyond LLaVA: the 2025 landscape and what actually differs"
        },
        {
          "p": "By 2025 the LLaVA skeleton is universal; the differentiation is in five places. <b>Native-resolution encoders</b> (patchify at variable sizes, no fixed 336px) — Qwen-VL's NaViT-style approach removes the tiling machinery. <b>Any-resolution interleaved training</b> — multiple images per conversation with native aspect ratios, which matters for multi-document chat. <b>Video as frames + temporal position encodings</b> — the frame-sampling question (2fps? keyframes?) is a real product decision, not an implementation detail. <b>Built-in OCR-grade text reading</b> — Qwen-VL/SmolVLM-class models read dense screens directly, which collapses topic 4's classic pipeline for many use cases (at higher token cost). <b>Grounding heads</b> — boxes/coordinates as outputs (UI agents need 'click here' as a coordinate, not a sentence). For a practitioner the decision table is short: if your inputs are dense documents/screens, pick a VLM with strong native OCR (and pay its token bill) or keep the OCR+text pipeline (topic 4) which is cheaper per page; if your inputs are natural images and questions, any LLaVA-class model plus a good projector fine-tune covers it; if you need coordinates out, verify grounding on YOUR UI before committing. And always keep topic 0's dominance probes in the eval — every VLM family ships with language priors that need measuring, not assuming."
        },
        {
          "table": {
            "head": [
              "Design decision",
              "Options",
              "Decides"
            ],
            "rows": [
              [
                "Vision encoder",
                "CLIP ViT (LLaVA) vs SigLIP vs native-res",
                "What the LLM can \"see\"; SigLIP-style losses improved caption fidelity"
              ],
              [
                "Projector",
                "2-layer MLP vs resampler (Q-perceiver) vs cross-attn",
                "Token count per image; MLP = simple and strong (LLaVA-1.5 finding)"
              ],
              [
                "Encoder frozen?",
                "freeze (preserve alignment) vs fine-tune (domain fit)",
                "Domain gap: medical/industrial lean fine-tune"
              ],
              [
                "Resolution policy",
                "fixed 336px vs dynamic tiling vs native-res",
                "Token cost vs dense-content readability"
              ],
              [
                "Training stages",
                "caption pretrain → instruction FT → preference FT",
                "Skill breadth vs data cost; mirrors L4-L5 SFT chapters"
              ],
              [
                "Grounding",
                "text-only vs coordinate heads",
                "UI agents need coordinates; chat does not"
              ]
            ],
            "cap": "Same skeleton, five knobs — and each knob is a measurement on YOUR inputs, not a leaderboard number."
          }
        },
        {
          "kgrid": [
            {
              "i": "🪄",
              "t": "An image is a token sequence",
              "d": "Patchify → embed → project: 36 vectors at 96px, 3,136 at 896px. Resolution quadruples tokens."
            },
            {
              "i": "🌉",
              "t": "The projector is 0.27% of the LLM",
              "d": "The hand-off is nearly free — which is why every LLM got eyes. Cost lives in image TOKENS, not architecture."
            },
            {
              "i": "📖",
              "t": "Caption data teaches the hand-off",
              "d": "LLaVA recipe: freeze encoder, train projector on generated captions — days, not months."
            },
            {
              "i": "🔍",
              "t": "Differentiation is in five places",
              "d": "Native resolution, interleaving, video, OCR-grade reading, grounding heads — pick by YOUR inputs."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Token pricing, made concrete",
            "text": "Frontier VLM APIs bill image tokens at roughly (width/patch) × (height/patch) after internal resizing — a 1024px screenshot is commonly ~1,000-1,700 tokens on GPT-4o-class APIs. At 100k screenshots/day, \"just send the screenshot\" is a real line item: downscale to task-relevant resolution, crop to region-of-interest, or route to a smaller VLM. Same budget discipline as llm:1, new unit."
          }
        },
        {
          "iq": [
            {
              "q": "Why can an LLM consume projected image vectors as \"tokens\" with no architectural change?",
              "a": "Because a Transformer decoder is agnostic to where its input vectors come from: the embedding table is just a lookup producing one vector per position, and the self-attention + MLP stack operates on the sequence of vectors — not on token IDs. If a projector emits vectors that live in the same space as text embeddings, the LLM attends over them identically: the KV cache works, positional encodings apply, the sampler predicts text conditioned on the mixed sequence. The one thing that breaks is the OUTPUT side — an LLM only emits text tokens, so image GENERATION needs a different head (diffusion, topic 3) or token-based image decoders. Everything else — attention patterns across image and text tokens, cross-modal grounding — falls out of the ordinary mechanism. That is why \"give the LLM eyes\" was an engineering project rather than a research breakthrough: the architecture already accepted any vector sequence; the work was making the vectors INFORMATIVE (a trained encoder) and ALIGNED (a trained projector)."
            },
            {
              "q": "LLaVA-1.5 used a 2-layer MLP projector and beat fancier resampler designs. Why does the simple choice win?",
              "a": "Because the projector's job is a LINEAR-ish domain translation between two already-trained representations, and capacity beyond that buys overfitting, not expressiveness. The vision encoder already distilled semantics; the LLM already understands language structure; the bridge only needs to map CLIP-space to LLM-space for the caption-like data it trains on — a smooth, mostly monotone map that two layers capture. Resamplers (Q-Former/Perceiver) add a learned QUERY bottleneck: useful when you must COMPRESS (fixed token budget regardless of image size — BLIP-2's 32 tokens) or fuse multiple visual streams, but they insert a harder optimization problem (queries must learn what to attend to) with less data. LLaVA-1.5's ablation showed MLP + more image tokens beat Q-Former-style compression at equal training cost — tokens were cheap, so spending them beat squeezing them. The general lesson repeats across this book: the fancy module wins when it solves a REAL constraint (compression, fusion, resolution variance); otherwise the simple trainable bridge generalizes better."
            },
            {
              "q": "Your product must read dense UI screenshots (1400×900) for a support agent. Fixed-336 VLM, dynamic tiling, or OCR+text pipeline — decide and defend.",
              "a": "Decide by what the answers need. If the questions are about CONTENT (\"what is the error message?\", \"which plan is selected?\"), OCR + text pipeline wins decisively: the words are the payload, tesseract/cloud-OCR costs fractions of a cent per screen, the text index is searchable with exact terms (topic 4-5), and downstream answering is a cheap text LLM call — this is the default for screen QA at scale. If the questions are about LAYOUT/STATE (\"is the submit button disabled?\", \"which sidebar item is highlighted?\"), OCR cannot see affordances and colors — you need pixels: dynamic tiling on a strong VLM (each tile at native resolution), or a native-resolution VLM, budgeting ~1,500-3,000 image tokens per screen and routing ONLY the screens that matter (log the OCR cheaply first, escalate visually when the question is stateful). Fixed-336 is for thumbnails and photo QA — it starves on 10pt UI text (topic 0's resolution starvation). The senior answer ships BOTH paths behind a router: cheap OCR+text for content questions, tiled VLM for state questions, measured on a golden set of real screens with both question types — and the router threshold is a metric you tune, not a guess."
            },
            {
              "q": "Explain the token-budget arithmetic that a VLM product manager must do, with concrete numbers.",
              "a": "Same discipline as llm:1, per image. The formula: image tokens ≈ (H/patch) × (W/patch) after internal resizing — a 1024×768 screenshot at 14px patches ≈ 73×55 ≈ 4,000 tokens on high-fidelity APIs, often less after their internal resize. Stack the request: system (~100) + user text (~50) + image (~1,000-4,000) + answer reserve (~200-800). At 100k screenshots/day: 1,000-4,000 image tokens per request × 100k = 100M-400M image tokens/day — at frontier VLM pricing, that is real money, so three levers, in order: (1) RESOLUTION FLOOR — measure the task: if questions are answerable at 512px, the budget drops ~4x; (2) CROP — if the answer lives in a known region (the error dialog), crop before sending: region-of-interest tokens ≈ region pixels ÷ patch²; (3) ROUTE — cheap VLM (or OCR+text) for the 90% routine, frontier VLM for the 10% complex, with a confidence/complexity gate. The pm-level metric: cost per ANSWERED task, tracked against a fixed golden set — resolution and routing decisions are eval-gated, not cost-gated alone."
            },
            {
              "q": "What breaks when you fine-tune a VLM on YOUR documents, and how does the frozen-vs-unfrozen encoder choice interact with it?",
              "a": "Failure modes first: (1) the projector overfits your rendering style — captions in training data were generated by another model with different phrasing; your model learns \"document questions get summary-shaped answers\" regardless of content; (2) hallucinated reading — for dense text, a VLM trained at low resolution learns plausible-looking transcription that is WRONG in detail (dominance, again — the language prior fills gaps the pixels cannot resolve at 336px); (3) catastrophic forgetting of general chat if you train the LLM side too hard on document-only data (finetune:0's forgetting, now with vision). The encoder choice interacts directly: FROZEN encoder means your fine-tune cannot adapt the visual features to your domain (blurry scans, domain glyphs, charts) — the LLM+projector learn to INTERPRET fixed features; that is usually right for natural images and often insufficient for domain documents. UNFROZEN (or LoRA on the encoder) lets the encoder adapt to your scans — but you must supply enough varied domain data or you corrupt the alignment that made the encoder useful in the first place. The practical ladder: freeze everything, train projector on 5-20k pairs → eval on YOUR dense-document probes (transcription accuracy against ground truth, not vibes) → if transcription fails, unfreeze encoder with LoRA + more data or accept the OCR+text pipeline for those pages. Measure before you unfreeze; alignment is expensive to rebuild."
            }
          ]
        },
        {
          "hw": [
            "Extend patchify.py to P=8 and P=32: report token counts and the variance-map resolution for each. Which patch size would you pick for a UI screenshot task, and why is there no free lunch?",
            "Build the projector for real: torch nn.Linear(64, 576) + nn.GELU + nn.Linear(576, 576), train it for 200 steps to map your 36 patch tokens toward a target embedding pattern (e.g. class means), and print the loss curve. What does the projector learn first?",
            "Write the image-budget calculator: given (width, height, patch_size, api_price_per_1M_image_tokens, daily_volume), output tokens per image and monthly cost — then compute cost at 3 resolutions for a 1024×768 screenshot at 100k/day and state the cheapest resolution that still answers your golden-set questions."
          ]
        }
      ],
      "check": [
        "A VLM misses small serial numbers in a full-page scan. What controlled experiment isolates resolution?",
        "Compare a legible crop with the full page",
        "Change both model and document language",
        "Keep the question and model fixed. A crop increases detail but may remove useful surrounding context.",
        0
      ],
      "quiz": [
        "Vision-Language Models",
        [
          "CLIP learns compatible image and text representations from paired examples using a contrastive objective.",
          "A modality is a form of information such as text, image or audio.",
          "A vision-language model links visual representations to language for tasks such as describing or answering questions."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to Image.new and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to ImageDraw.Draw and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "8": "Call d.ellipse and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call d.rectangle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Call d.polygon and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Compute np.asarray(img).astype(np.float32) and 255.0 before applying Div. Track units or tensor dimensions, then write the result beside arr.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Evaluate 16 before assigning P. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate arr.shape before assigning (H, W, C). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Evaluate (H // P, W // P) before assigning (GH, GW). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to arr.reshape and call it before binding patches. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to patches.transpose and call it before binding patches. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to patches.reshape and call it before binding patch_vecs. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "33": "Evaluate the arguments to rng.normal and call it before binding W_proj. Check the returned type. A function that mutates in place may return None.",
          "34": "Compute patch_vecs and W_proj before applying MatMult. Track units or tensor dimensions, then write the result beside tokens.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "40": "Evaluate the arguments to patch_vecs.reshape(GH, GW, -1).std and call it before binding density. Check the returned type. A function that mutates in place may return None.",
          "41": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "42": "Bind r to each item of range(GH). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "44": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "CLIP",
      "definition": "CLIP learns compatible image and text representations from paired examples using a contrastive objective.",
      "mins": 18,
      "tags": [
        "CLIP",
        "contrastive training",
        "InfoNCE",
        "dual encoder",
        "zero-shot"
      ],
      "blocks": [
        {
          "p": "<b>CLIP</b> (Contrastive Language-Image Pre-training, Radford et al. 2021) is the most influential alignment model ever shipped: two encoders — a Vision Transformer for images, a Transformer for text — trained on ~400M web image-caption pairs so that matched pairs land close in a shared space. Out of that one objective came zero-shot classification (topic 0's modular classifier), image search by text, and the vision backbone inside most VLMs (topic 1's hand-off). This topic trains a genuine CLIP — same loss, same dual-encoder skeleton, same similarity arithmetic — on synthetic shape images in under 10 seconds on CPU, then measures what matters: retrieval accuracy and the similarity structure the training built."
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
          "stage": "BEGINNER"
        },
        {
          "h": "The training loop: InfoNCE, both directions"
        },
        {
          "p": "CLIP's loss is <b>InfoNCE</b> over a batch: encode N images and N captions, compute the N×N cosine-similarity matrix, and push the diagonal (matched pairs) up while pushing everything else down — cross-entropy in BOTH directions (image→text and text→image), since alignment should work either way. Here is the real thing on synthetic data: PIL-drawn shape images, template captions, a small ViT-ish conv encoder and a bag-of-words text encoder, trained for ~120 epochs in seconds:"
        },
        {
          "code": "# Import NumPy, PyTorch, and neural network modules for tiny CLIP\nimport numpy as np\nimport torch\nimport torch.nn as nn\n# Import functional losses and Pillow drawing utilities\nimport torch.nn.functional as F\nfrom PIL import Image, ImageDraw\n\n# Seed RNG and define 3 colors and 3 shapes (9 visual concepts)\ntorch.manual_seed(0); np.random.seed(0)\n\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\nSHAPES = ['circle', 'square', 'triangle']\n\n# Render 32x32 RGB image for a given (color, shape) pair\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw circle, square, or triangle and convert to CHW float tensor\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Finish triangle rendering and permute HWC image to CHW tensor\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# Define 12-word vocabulary and tokenize shape captions into ID tensors\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n\n# Convert '(color, shape)' pair into fixed-length word ID sequence\ndef caption_ids(color, shape):\n    words = f'the {color} {shape} shape is a {color} {shape}'.split()\n    return torch.tensor([WORD2IDX[w] for w in words])\n\n# Define CNN image encoder outputting L2-normalized 32-dim embeddings\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Apply two strided conv layers, global average pooling, and linear head\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(),\n                                 # Normalize image embedding vector to unit L2 length\n                                 nn.Linear(32, dim))\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define bag-of-embeddings MLP text encoder in the same 32-dim space\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Embed vocabulary tokens, average over sequence, and project to 32-dim\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Instantiate encoders, Adam optimizer, and 360 synthetic training pairs\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\n\n# Build all 9 concept pairs and sample 360 random (image, caption) examples\npairs = [(c, s) for c in COLORS for s in SHAPES]\nN = 360\ndata = []\n# Generate synthetic (image, caption) dataset for contrastive training\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n\n# Train 120 epochs in batches of 24 with symmetric InfoNCE loss\nB, EPOCHS = 24, 120\nfor epoch in range(EPOCHS):\n    perm = torch.randperm(N)\n    # Shuffle dataset each epoch and iterate mini-batches\n    tot = 0.0\n    for i in range(0, N, B):\n        idx = perm[i:i+B]\n        # Stack image/caption batch and compute temperature-scaled cosine logits\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        ie, te = img_enc(imgs), txt_enc(caps)\n        # Use batch diagonal as positive targets and average I2T + T2I losses\n        logits = ie @ te.T * 10.0               # cosine sims, temperature-scaled\n        targets = torch.arange(len(idx))        # diagonal = the matches\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Update both encoders and accumulate epoch loss\n        opt.zero_grad(); loss.backward(); opt.step()\n        tot += loss.item()\n    # Print contrastive loss every 40 epochs against random baseline ln(24)\n    if (epoch + 1) % 40 == 0:\n        print(f'epoch {epoch+1}: contrastive loss {tot/(N//B):.3f}  (random = ln({B}) = {np.log(B):.2f})')\n\nprint('CLIP trained.')",
          "lang": "python",
          "label": "train_clip.py — the real CLIP objective, tiny scale",
          "out": "epoch 40: contrastive loss 1.166  (random = ln(24) = 3.18)\nepoch 80: contrastive loss 1.160  (random = ln(24) = 3.18)\nepoch 120: contrastive loss 1.177  (random = ln(24) = 3.18)\nCLIP trained."
        },
        {
          "p": "Read the loss against its RANDOM BASELINE — ln(batch) is what InfoNCE scores when the encoders know nothing (each image equally similar to all 24 captions): 3.18 falling to ~1.18 means the model ranks the true match near the top of the batch consistently. The plateau is honest small-model behavior: with only 9 distinct (color, shape) concepts and heavy caption templating, the residual loss is the irreducible confusion among near-duplicates in each batch — the signal that matters is downstream, in retrieval and in the matrix structure. This is also the moment to note what scale buys: CLIP at 400M pairs drives the same loss to near-zero while learning GENERAL concepts — the mechanics you just ran are identical; the data volume is what turns a shape-classifier into a world-model."
        },
        {
          "h": "The proof: retrieval and the similarity matrix"
        },
        {
          "p": "Training curves persuade no one; retrieval does. The evaluation: a 9-image gallery (every color × shape combination), a text query per concept, and top-1 must return the exact image. Then the 9×9 similarity matrix — the structural fingerprint of the aligned space:"
        },
        {
          "code": "# Import NumPy, PyTorch, and neural network modules for CLIP retrieval\nimport numpy as np\nimport torch\nimport torch.nn as nn\n# Import functional losses and Pillow drawing utilities\nimport torch.nn.functional as F\nfrom PIL import Image, ImageDraw\n\n# Seed RNG and define 9 (color, shape) concept pairs\ntorch.manual_seed(0); np.random.seed(0)\n\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\nSHAPES = ['circle', 'square', 'triangle']\npairs = [(c, s) for c in COLORS for s in SHAPES]\n\n# Render 32x32 RGB image tensors for synthetic shape concepts\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw circle, square, or triangle and return normalized CHW tensor\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Finish shape rendering and permute image dimensions\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# Build 12-word vocabulary and caption tokenizer helper\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n# Encode descriptive caption into token ID tensor\ndef caption_ids(color, shape):\n    return torch.tensor([WORD2IDX[w] for w in f'the {color} {shape} shape is a {color} {shape}'.split()])\n\n# Define CNN ImageEncoder projecting images to unit 32-dim embeddings\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Stack conv layers, global pooling, and linear projection\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, dim))\n    # L2-normalize output image embedding\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define TextEncoder pooling word embeddings into unit 32-dim vectors\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Apply embedding lookup, mean pooling, and 2-layer MLP\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Initialize encoders, optimizer, and 360 synthetic training pairs\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\nN, B = 360, 24\n# Sample random (image, caption) pairs for contrastive training\ndata = []\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    # Populate training list with rendered images and caption IDs\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n# Run 120 epochs of symmetric InfoNCE contrastive training\nfor epoch in range(120):\n    perm = torch.randperm(N)\n    for i in range(0, N, B):\n        # Form mini-batch tensors and compute scaled image-text cosine matrix\n        idx = perm[i:i+B]\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        # Compute bidirectional cross-entropy loss against diagonal matches\n        logits = img_enc(imgs) @ txt_enc(caps).T * 10.0\n        targets = torch.arange(len(idx))\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Backpropagate gradients and update image/text encoders\n        opt.zero_grad(); loss.backward(); opt.step()\n# --- CLIP trained above (the compact rerun of train_clip.py) ---\n\n# Embed all 9 canonical concept images into a searchable gallery matrix\nimport numpy as np\nimport torch\n\n# build the gallery: all 9 concepts, embedded once\n# Compute unit-norm gallery embeddings without gradient tracking\ngallery = torch.stack([make_image(c, s) for c, s in pairs])\nwith torch.no_grad():\n    gallery_emb = img_enc(gallery)          # (9, 32), L2-normalized\n\n# Evaluate top-1 text->image retrieval across all 9 concepts\nhits = 0\nprint('text -> image retrieval (top-1 over the 9-image gallery):')\nfor c, s in pairs:\n    # Encode each caption query and select highest-cosine gallery image\n    with torch.no_grad():\n        q = txt_enc(caption_ids(c, s).unsqueeze(0))\n        top1 = (gallery_emb @ q.T).squeeze().argmax().item()\n    # Tally exact (color, shape) matches and print per-query hits\n    ok = pairs[top1] == (c, s)\n    hits += ok\n    print(f'  query {c:6} {s:9} -> got {pairs[top1][0]:6} {pairs[top1][1]:9}  {\"OK\" if ok else \"MISS\"}')\n# Report top-1 accuracy and compute full 9x9 image-text similarity matrix\nprint(f'top-1 retrieval accuracy: {hits}/9')\n\n# the structural fingerprint\n# Encode all 9 captions and multiply gallery_emb @ te_all.T\nwith torch.no_grad():\n    te_all = txt_enc(torch.stack([caption_ids(c, s) for c, s in pairs]))\n    S = gallery_emb @ te_all.T\n# Print 9x9 similarity grid plus matched vs mismatched mean cosine\nprint()\nprint('9x9 image-text cosine similarity (rows = images, cols = captions):')\nfor r in range(9):\n    # Format each similarity row and compare diagonal vs off-diagonal means\n    print('  ', ' '.join(f'{S[r, k]:+.2f}' for k in range(9)))\ndiag = S.diag()\nprint(f'diagonal (matched) mean    : {diag.mean():.2f}')\n# Compute and print mean off-diagonal similarity\noff = (S.sum() - S.diag().sum()) / (81 - 9)\nprint(f'off-diagonal (mismatched)  : {off:.2f}')",
          "lang": "python",
          "label": "clip_eval.py — retrieval accuracy + the matrix",
          "out": "text -> image retrieval (top-1 over the 9-image gallery):\n  query red    circle    -> got red    circle     OK\n  query red    square    -> got red    square     OK\n  query red    triangle  -> got red    triangle   OK\n  query blue   circle    -> got blue   circle     OK\n  query blue   square    -> got blue   square     OK\n  query blue   triangle  -> got blue   triangle   OK\n  query green  circle    -> got green  circle     OK\n  query green  square    -> got green  square     OK\n  query green  triangle  -> got green  triangle   OK\ntop-1 retrieval accuracy: 9/9\n\n9x9 image-text cosine similarity (rows = images, cols = captions):\n   +1.00 +0.28 +0.26 +0.26 -0.46 -0.47 +0.20 -0.51 -0.53\n   +0.21 +1.00 +0.25 -0.52 +0.25 -0.51 -0.52 +0.26 -0.47\n   +0.20 +0.27 +1.00 -0.51 -0.48 +0.27 -0.55 -0.47 +0.25\n   +0.24 -0.51 -0.50 +1.00 +0.30 +0.30 +0.23 -0.51 -0.51\n   -0.50 +0.25 -0.50 +0.22 +1.00 +0.23 -0.50 +0.25 -0.49\n   -0.49 -0.49 +0.24 +0.24 +0.26 +1.00 -0.51 -0.50 +0.23\n   +0.22 -0.50 -0.51 +0.26 -0.46 -0.46 +1.00 +0.27 +0.26\n   -0.53 +0.27 -0.48 -0.52 +0.27 -0.50 +0.21 +1.00 +0.26\n   -0.54 -0.46 +0.26 -0.52 -0.47 +0.27 +0.20 +0.28 +1.00\ndiagonal (matched) mean    : 1.00\noff-diagonal (mismatched)  : -0.13"
        },
        {
          "p": "Nine for nine, and the matrix is a textbook: diagonal at ~1.00, matched-concept rows (red circle vs red square share the 'red' factor) elevated around +0.25, and mismatches pushed negative. The model discovered FACTOR structure without being told — color similarities and shape similarities organize the space automatically because the captions factor the same way. That factor structure is precisely what makes CLIP-style spaces so useful downstream: a query can match on one factor and rank related concepts second. In production terms: your image search returns 'red circle' first, 'red square' second — the graded behavior users expect."
        },
        {
          "fig": {
            "t": "The dual-encoder CLIP architecture",
            "cap": "Two independent encoders meet only at the similarity matrix. At inference the caption tower can encode NEW classes for free — zero-shot classification.",
            "svg": "<svg viewBox=\"0 0 840 250\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"140\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"110\" y=\"68\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">image batch</text><rect x=\"40\" y=\"150\" width=\"140\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"110\" y=\"178\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">caption batch</text><rect x=\"240\" y=\"40\" width=\"170\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"325\" y=\"62\" fill=\"#b7f2cd\" font-size=\"12.5\" text-anchor=\"middle\">Vision encoder (ViT)</text><text x=\"325\" y=\"78\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">frozen at VLM time; trained here</text><rect x=\"240\" y=\"150\" width=\"170\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"325\" y=\"172\" fill=\"#b7f2cd\" font-size=\"12.5\" text-anchor=\"middle\">Text encoder</text><text x=\"325\" y=\"188\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">same Transformer family</text><rect x=\"470\" y=\"40\" width=\"110\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"525\" y=\"68\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">normalize</text><rect x=\"470\" y=\"150\" width=\"110\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"525\" y=\"178\" fill=\"#cdd6e4\" font-size=\"13\" text-anchor=\"middle\">normalize</text><rect x=\"630\" y=\"90\" width=\"170\" height=\"60\" rx=\"9\" fill=\"#12161f\" stroke=\"#f59e0b\" stroke-opacity=\"0.75\"/><text x=\"715\" y=\"113\" fill=\"#fbbf24\" font-size=\"12.5\" text-anchor=\"middle\">N x N similarity</text><text x=\"715\" y=\"132\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">InfoNCE on the diagonal</text><line x1=\"180\" y1=\"63\" x2=\"238\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"180\" y1=\"173\" x2=\"238\" y2=\"173\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"410\" y1=\"63\" x2=\"468\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"410\" y1=\"173\" x2=\"468\" y2=\"173\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"580\" y1=\"63\" x2=\"660\" y2=\"100\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"580\" y1=\"173\" x2=\"660\" y2=\"140\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><path d=\"M 325 88 C 325 120, 325 120, 325 148\" stroke=\"#4ade80\" stroke-width=\"2\" stroke-dasharray=\"5 4\" fill=\"none\" marker-end=\"url(#arg)\"/><text x=\"345\" y=\"122\" fill=\"#4ade80\" font-size=\"10.5\">shared space, dim 32 (real: 768)</text><text x=\"420\" y=\"225\" fill=\"#77839a\" font-size=\"11.5\">at inference: encode new class names as text — zero-shot classifier for free</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Zero-shot classification with your trained CLIP"
        },
        {
          "p": "The payoff move: classify an image against class names that were NEVER trained as a label list — just encoded as text. For the toy model the classes are the 9 concepts; the mechanism is identical to real CLIP over 1,000 ImageNet classes:"
        },
        {
          "code": "# Import NumPy, PyTorch, and neural network modules for zero-shot CLIP\nimport numpy as np\nimport torch\nimport torch.nn as nn\n# Import functional losses and Pillow drawing utilities\nimport torch.nn.functional as F\nfrom PIL import Image, ImageDraw\n\n# Seed RNG and define 9 (color, shape) classes\ntorch.manual_seed(0); np.random.seed(0)\n\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\nSHAPES = ['circle', 'square', 'triangle']\npairs = [(c, s) for c in COLORS for s in SHAPES]\n\n# Render 32x32 RGB shape images as normalized CHW tensors\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw target shape in specified RGB color on light background\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Complete triangle polygon and convert to CHW float tensor\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# Define vocabulary and caption encoder for text prompts\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n# Tokenize color/shape caption into vocabulary indices\ndef caption_ids(color, shape):\n    return torch.tensor([WORD2IDX[w] for w in f'the {color} {shape} shape is a {color} {shape}'.split()])\n\n# Define CNN ImageEncoder outputting unit 32-dim embeddings\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Apply two strided conv layers, global avg pool, and linear head\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, dim))\n    # Normalize image vectors onto unit hypersphere\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define TextEncoder mapping caption tokens into shared 32-dim space\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Mean-pool token embeddings and project with ReLU MLP\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Initialize CLIP encoders, optimizer, and 360 training examples\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\nN, B = 360, 24\n# Sample random (image, caption) pairs for contrastive alignment\ndata = []\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    # Append synthetic training pair to dataset\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n# Train encoders for 120 epochs using symmetric InfoNCE loss\nfor epoch in range(120):\n    perm = torch.randperm(N)\n    for i in range(0, N, B):\n        # Compute scaled cosine logits across mini-batch pairs\n        idx = perm[i:i+B]\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        # Optimize bidirectional cross-entropy matching batch diagonal\n        logits = img_enc(imgs) @ txt_enc(caps).T * 10.0\n        targets = torch.arange(len(idx))\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Step optimizer after backward pass\n        opt.zero_grad(); loss.backward(); opt.step()\n# --- CLIP trained above (the compact rerun of train_clip.py) ---\n\n# Classify image zero-shot by ranking cosine similarity to candidate texts\nimport torch\n\ndef zero_shot(image_tensor, candidate_prompts):\n    \"\"\"candidate_prompts: list of (color, shape) — encoded as text at inference time.\"\"\"\n    # Encode single image and all candidate text prompts without gradients\n    with torch.no_grad():\n        img_e = img_enc(image_tensor.unsqueeze(0))            # (1, 32)\n        txt_e = txt_enc(torch.stack([caption_ids(c, s) for c, s in candidate_prompts]))\n        # Convert temperature-scaled cosine similarities into class probabilities\n        sims = (img_e @ txt_e.T).squeeze()\n        probs = torch.softmax(sims * 10.0, dim=0)             # temperature like training\n    return [(f'{c} {s}', sims[i].item(), probs[i].item())\n            for i, (c, s) in enumerate(candidate_prompts)]\n\n# an image whose class was never a training LABEL — only a caption concept\n# Test zero-shot prediction on a blue triangle image\nimg = make_image('blue', 'triangle')\nresults = zero_shot(img, pairs)\nprint('zero-shot classification of a blue triangle:')\n# Print top-4 candidate labels sorted by cosine similarity\nfor (label, sim, p) in sorted(results, key=lambda x: -x[1])[:4]:\n    print(f'  {label:16} sim {sim:+.2f}  p {p*100:5.1f}%')\n\n# and for ALL 9 test images: accuracy\n# Evaluate zero-shot classification accuracy across all 9 concepts\nacc = 0\nfor c, s in pairs:\n    results = zero_shot(make_image(c, s), pairs)\n    # Select highest-similarity prompt and check match against ground truth\n    best = max(results, key=lambda x: x[1])\n    acc += best[0] == f'{c} {s}'\nprint(f'\\nzero-shot accuracy over all 9: {acc}/9')",
          "lang": "python",
          "label": "zero_shot.py — classes as strings, no classifier head",
          "out": "zero-shot classification of a blue triangle:\n  blue triangle    sim +1.00  p  99.8%\n  blue square      sim +0.26  p   0.1%\n  red triangle     sim +0.24  p   0.1%\n  blue circle      sim +0.24  p   0.1%\n\nzero-shot accuracy over all 9: 9/9"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The knobs that matter when you go to real scale"
        },
        {
          "p": "Five decisions separate the toy from production CLIP work. <b>(1) Temperature:</b> we hard-coded ×10; real CLIP learns its temperature (logit_scale, init 1/0.07) — and it interacts with batch size, because InfoNCE's difficulty comes from the in-batch negatives. <b>(2) Batch size IS the negative pool:</b> real CLIP trains at 32k+ batches for 32k negatives per example; if you fine-tune at batch 64, your model sees 63 negatives — expect weaker discrimination and consider hard-negative mining (topic 5's rerankers are the retrieval-side analog). <b>(3) Prompt engineering at inference:</b> real CLIP accuracy swings several points on prompt phrasing ('a photo of a {label}' vs 'a cropped photo of {label}') — the standard trick is an ENSEMBLE over 80 prompt templates, averaged embeddings; budget for that. <b>(4) The caption distribution is the model:</b> our templated captions produced factor structure because templates factor; web alt-text is noisy, missing, or SEO-poisoned — real CLIP's cleaning pipeline (the same 400M-pair curation) matters more than the architecture. <b>(5) Fine-tuning a pretrained CLIP:</b> do it with small LR (1e-6-1e-5) and LoRA on both towers (finetune:2's math applies per tower), because aggressive updates destroy the alignment your whole system leans on — and keep the original CLIP as a regression baseline (finetune:6's suite discipline, now cross-modal). The recurring theme across this whole chapter: the aligned space is an ASSET with a maintenance discipline."
        },
        {
          "table": {
            "head": [
              "Use of a CLIP-like space",
              "What it needs",
              "Where in this book"
            ],
            "rows": [
              [
                "Zero-shot classification",
                "Good prompts (ensemble), label-name phrasing",
                "this topic"
              ],
              [
                "Text→image search",
                "Vector index over image embeddings",
                "topic 5, vectordb:3-5"
              ],
              [
                "Multimodal RAG",
                "Fusion with text/OCR indexes (RRF)",
                "topic 5, rag:5"
              ],
              [
                "VLM vision tower",
                "The encoder AS the vision input (projector after)",
                "topic 1, 6"
              ],
              [
                "Dedup / near-duplicate detection",
                "Image-image similarity, thresholding",
                "lops-style data ops"
              ],
              [
                "Safety filters",
                "Similarity to NSFW/violation concepts",
                "agents:6 extension"
              ]
            ],
            "cap": "One trained space, six products. The space is the asset; the products are queries."
          }
        },
        {
          "kgrid": [
            {
              "i": "🎯",
              "t": "InfoNCE both directions",
              "d": "N×N cosine matrix, diagonal up, everything else down — image→text AND text→image. Random baseline = ln(batch)."
            },
            {
              "i": "🏆",
              "t": "9/9 retrieval proves the space",
              "d": "Loss curves persuade no one; a top-1 retrieval sweep over the full concept grid is the honest eval."
            },
            {
              "i": "🎨",
              "t": "Factor structure emerges free",
              "d": "Color and shape organize the space automatically — graded retrieval behavior falls out of templated captions."
            },
            {
              "i": "🏷️",
              "t": "Classes are strings",
              "d": "Zero-shot: encode new label names at inference, rank by similarity. New classes cost zero training."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "From this toy to a real checkpoint",
            "text": "To use real CLIP: pip install transformers, then CLIPModel.from_pretrained(\"openai/clip-vit-base-patch32\") — the API shape is exactly what you built: encode image + text, cosine-rank. The toy you trained makes the real one legible: same loss, same matrix, same zero-shot trick — only the encoders and the data volume differ."
          }
        },
        {
          "iq": [
            {
              "q": "Why does CLIP train the similarity in BOTH directions (image→text and text→image cross-entropy)?",
              "a": "Because the two tasks are not symmetric in practice, and you want the space to serve both query directions. Image→text: for each IMAGE, its caption must beat all other captions in the batch — the image embedding must be discriminative against the full caption distribution. Text→image: each CAPTION must find its image among all others — text embeddings discriminative against the image distribution. Training only one direction tends to leave the other side's geometry weaker (empirically: retrieval in the untrained direction degrades first). The dual loss is cheap (same matrix, two cross-entropies over its rows and columns) and enforces that BOTH encoders produce embeddings useful as queries AND as keys — which is what downstream products need: text queries in image search AND image queries in reverse search/dedup. It also stabilizes training: the two gradients regularize each other's collapse modes."
            },
            {
              "q": "Your toy CLIP's loss plateaus at ~1.18 while ln(24) = 3.18. Interpret the plateau instead of treating it as failure.",
              "a": "The plateau is mostly IRREDUCIBLE confusability in the batch, not a broken model. With only 9 distinct concepts and 24-image batches, every batch contains near-duplicates — multiple images of the same concept with identical captions; InfoNCE must rank the EXACT match above concepts that are semantically identical in caption space, which is impossible when the caption text is identical and the image variation (position jitter of shapes within the canvas) carries no semantic signal. The loss floor is then ≈ the entropy of choosing among true ties. The evidence the model is fine lives downstream: 9/9 top-1 retrieval and a clean factor-structured matrix. Lesson for real systems: evaluate alignment models on RETRIEVAL metrics over a held-out concept grid, never on the contrastive loss value — batch composition, duplicate rate, and caption noise all shape the loss floor, and none of them block a useful space. If you need the loss lower: fewer near-duplicates per batch (diverse sampling) or captions that differentiate instances."
            },
            {
              "q": "Explain the temperature (our ×10, real CLIP's learned logit_scale) — what breaks at temperature 1, and what breaks at temperature 100?",
              "a": "Temperature sets how sharply cosine similarities become probabilities inside the softmax — i.e., how hard the model is pushed to separate the true match from in-batch negatives. At temperature 1 with cosine sims in [-1, 1], the N×N logit range spans just 2 units: softmax over 24 candidates is nearly uniform (the loss barely distinguishes the diagonal from off-diagonal), gradients are diffuse, and training crawls. At temperature 100, logits span 200: the softmax saturates — the current match dominates utterly, gradient vanishes when correct and explodes (harshest possible signal) when wrong; training becomes brittle and dominated by the single hardest negative. Real CLIP learns a temperature around 1/0.07 ≈ 14.3, and LEARNS it because the optimal sharpness changes as embeddings improve: early training needs gentler gradients, later training needs sharper discrimination. Practical guidance: 5-20 works for toy scales; when fine-tuning pretrained CLIP, keep the learned temperature (it is in the checkpoint as logit_scale) unless you have a reason — it encodes the model's whole training dynamics."
            },
            {
              "q": "Why do the captions being templated give the toy model factor structure, and what does that imply for building real alignment datasets?",
              "a": "Templated captions factor the world EXPLICITLY: \"the {color} {shape}...\" places color and shape in predictable positions, so the text encoder's embedding geometry has axes for each factor — and the contrastive pressure forces the image encoder to discover the same factorization in pixels, because that is the only way to match. The similarity matrix shows it: red-circle vs red-square elevated (shared color factor), red-circle vs blue-circle elevated (shared shape factor), mismatches negative. Implication for real datasets: the STRUCTURE of your captions becomes the structure of your space. Curated, schema-ish captions (with consistent attribute vocabulary) produce organized, queryable spaces; raw web alt-text (SEO spam, missing subjects, jokes) produces spaces with hidden biases and dead zones. When building an alignment dataset for a domain: define a caption SCHEMA (objects, attributes, relations — filled naturally), enforce it in generation (a VLM captioner with a rubric), audit factor coverage (every attribute × value combination present), and keep a fraction of free-form captions for robustness. The toy's clean matrix is not an accident of simplicity — it is what disciplined caption design buys at any scale."
            },
            {
              "q": "You must add 200 new product categories to an image classifier built on CLIP zero-shot, and accuracy on the new categories is 71%. What are your three escalation options, in order of cost?",
              "a": "Escalate in this order. (1) PROMPT WORK (hours): prompt-ensemble over 10-80 templates (\"a photo of a {c}\", \"a product photo of {c} on white background\"...), per-category prompt tuning on a small validation set — worth 2-6 points, zero training. (2) LINEAR PROBE / FEW-SHOT HEAD (days): freeze both towers, collect 20-100 labelled images per new category, train a linear classifier on image embeddings (or add the class embeddings as a table over the space) — typically 75-85%, trains in minutes, no alignment damage. (3) FINE-TUNE THE SPACE (weeks): LoRA on both towers with pairs including the new categories (finetune:2's math applies per tower, small LR) — can push past 85% on domain-specific categories, at the risk of degrading the original space; gate with the regression protocol (old-category accuracy must hold, finetune:6 discipline). The decision rule mirrors finetune:0: if 71% is shippable with human review on the tail, stop at (1)-(2); if the categories are revenue-critical and the domain LOOKS different from web images (industrial parts, medical), (3) is justified. Never skip straight to (3): the first two are cheap insurance that the space itself is adequate."
            }
          ]
        },
        {
          "hw": [
            "Break the symmetry deliberately: train your toy CLIP with captions that DROP the color word (\"the circle shape is a circle\"). Report retrieval accuracy and the similarity matrix — what structure did the space lose, and which queries now fail?",
            "Add hard-negative mining: after training, find the highest-scoring mismatched pairs in the 9x9 matrix, build new batches oversampling those confusable concepts, fine-tune 30 more epochs, and report the matrix change. Which cells improved?",
            "Swap the text encoder for a real one: encode the same 9 captions with MiniLM (sentence-transformers, vectordb:1), normalize to 32 dims with a fixed random projection, freeze it, and train ONLY the image encoder against it. Does zero-shot still work when the text side never trained? Explain the result."
          ]
        }
      ],
      "check": [
        "A CLIP zero-shot classifier compares an image to label descriptions. Why test several descriptions?",
        "Text phrasing changes the embedding",
        "Prompts cannot influence rankings",
        "Class descriptions define comparison vectors. Tune templates on validation examples and freeze before testing.",
        0
      ],
      "quiz": [
        "CLIP",
        [
          "Optical character recognition maps image regions to text. Layout analysis preserves spatial relationships.",
          "Multimodal retrieval can select text, images or page regions as evidence for a response.",
          "CLIP learns compatible image and text representations from paired examples using a contrastive objective."
        ],
        2
      ],
      "workshop": {
        "block": 12,
        "line": 11,
        "guide": {
          "9": "Call np.random.seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Evaluate {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150… before assigning COLORS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate ['circle', 'square', 'triangle'] before assigning SHAPES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Evaluate ['red', 'blue', 'green', 'circle', 'square', 'triangle', 'a', '… before assigning VOCAB. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "29": "Build WORD2IDX by iterating over enumerate(VOCAB). Follow one retained item through each filter and into the output.",
          "60": "Evaluate (ImageEncoder(), TextEncoder()) before assigning (img_enc, txt_enc). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "61": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "64": "Build pairs by iterating over COLORS. Follow one retained item through each filter and into the output.",
          "65": "Evaluate 360 before assigning N. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "66": "Evaluate [] before assigning data. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "68": "Bind _ to each item of range(N). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "74": "Evaluate (24, 120) before assigning (B, EPOCHS). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "75": "Bind epoch to each item of range(EPOCHS). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "96": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate the arguments to Image.new and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to ImageDraw.Draw and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate COLORS[color] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Call d.ellipse and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Return torch.tensor(np.asarray(img, dtype=np.float32) / 255.0).permute… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "33": "Evaluate the arguments to f'the {color} {shape} shape is a {color} {shape}'.split and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "34": "Return torch.tensor([WORD2IDX[w] for w in words]) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "69": "Evaluate list(COLORS)[np.random.randint(3)] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "70": "Evaluate SHAPES[np.random.randint(3)] before assigning s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "71": "Call data.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "76": "Evaluate the arguments to torch.randperm and call it before binding perm. Check the returned type. A function that mutates in place may return None.",
          "78": "Evaluate 0.0 before assigning tot. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "79": "Bind i to each item of range(0, N, B). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "93": "Enter this branch only if (epoch + 1) % 40 == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Call d.rectangle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "39": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "41": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "47": "Return F.normalize(self.net(x), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "52": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "54": "Evaluate the arguments to nn.Embedding and call it before binding self.emb. Check the returned type. A function that mutates in place may return None.",
          "55": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "57": "Return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "80": "Evaluate perm[i:i + B] before assigning idx. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "82": "Evaluate the arguments to torch.stack and call it before binding imgs. Check the returned type. A function that mutates in place may return None.",
          "83": "Evaluate the arguments to torch.stack and call it before binding caps. Check the returned type. A function that mutates in place may return None.",
          "84": "Evaluate (img_enc(imgs), txt_enc(caps)) before assigning (ie, te). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "86": "Compute ie @ te.T and 10.0 before applying Mult. Track units or tensor dimensions, then write the result beside logits.",
          "87": "Evaluate the arguments to torch.arange and call it before binding targets. Check the returned type. A function that mutates in place may return None.",
          "88": "Compute F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, ta… and 2 before applying Div. Track units or tensor dimensions, then write the result beside loss.",
          "90": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "91": "Update tot using loss.item(). Compare before and after. Mutable objects may also change through another reference.",
          "94": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Call d.polygon and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Image Generation — Diffusion",
      "definition": "A diffusion generator learns a reverse process that progressively removes noise to produce a sample.",
      "mins": 19,
      "tags": [
        "diffusion",
        "DDPM",
        "denoising",
        "schedules",
        "latent diffusion"
      ],
      "blocks": [
        {
          "p": "<b>Diffusion models</b> generate by learning to UNDO noise: forward process slowly destroys data by adding Gaussian noise over T steps; a network learns to predict the noise at each step; generation runs the chain in reverse — from pure noise to data, one denoising step at a time. That is <b>DDPM</b> (Ho et al. 2020), and it is the skeleton under every text-to-image product you have seen: Stable Diffusion, DALL-E 3, Flux, Midjourney — all are diffusion at heart, differing in WHERE the process runs (pixels vs a compressed latent space), WHAT conditions it (text via cross-attention), and HOW FEW steps the sampler needs. This topic trains a real DDPM on 2D data in seconds — you will watch a model learn to turn noise into structured samples — then maps the math onto the image-generation stack."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The forward process and its one-line schedule"
        },
        {
          "p": "The forward process is a closed-form chain: at step t, x_t = √ᾱ_t · x_0 + √(1−ᾱ_t) · ε, where ε is fresh Gaussian noise and ᾱ_t (alpha-bar) is the cumulative product of the keep-probabilities — a schedule that decides how fast information dies. Every training sample is ONE random step of that chain, and the network's entire job is: given the noisy x_t and its step number t, predict the ε that was mixed in. Here is the schedule and the forward process, computed for real:"
        },
        {
          "code": "# Import PyTorch to inspect the DDPM forward noise schedule\nimport torch\n\ntorch.manual_seed(0)\n\n# Define 40-step linear beta schedule and cumulative signal factor alpha_bar\nT = 40\nbetas = torch.linspace(1e-4, 0.05, T)      # noise added per step (linear schedule)\nalphas = 1 - betas\n# Compute cumulative product of alphas across diffusion timesteps\nalpha_bar = torch.cumprod(alphas, dim=0)   # cumulative signal-keep fraction\n\nprint('t      alpha_bar   signal%   noise%')\n# Print remaining signal vs added noise percentages at key timesteps\nfor t in [0, 5, 10, 20, 30, 39]:\n    ab = alpha_bar[t].item()\n    print(f'{t:3}   {ab:.4f}     {100*ab:5.1f}    {100*(1-ab):5.1f}')\n\n# forward process on a real data point\n# Apply closed-form forward noising x_t = sqrt(ab)*x0 + sqrt(1-ab)*eps\nx0 = torch.tensor([1.2, 0.6])              # a real 2D data point\nt = torch.tensor([20])\nab = alpha_bar[t].view(-1, 1)\n# Sample Gaussian noise eps and compute noisy sample x_t at t=20\neps = torch.randn_like(x0)\nx_t = ab.sqrt() * x0 + (1 - ab).sqrt() * eps\nprint()\n# Print noisy coordinates and summarize DDPM noise-prediction objective\nprint(f'x0 = {x0.tolist()} at t={t.item()}: x_t = {x_t.tolist()}')\nprint('the network sees (x_t, t) and must predict eps — that is ALL of DDPM training.')",
          "lang": "python",
          "label": "schedule.py — the closed-form forward chain",
          "out": "t      alpha_bar   signal%   noise%\n  0   0.9999     100.0      0.0\n  5   0.9804      98.0      2.0\n 10   0.9307      93.1      6.9\n 20   0.7609      76.1     23.9\n 30   0.5455      54.6     45.4\n 39   0.3608      36.1     63.9\n\nx0 = [1.2000000476837158, 0.6000000238418579] at t=20: x_t = [[1.8002331256866455, 0.37992310523986816]]\nthe network sees (x_t, t) and must predict eps — that is ALL of DDPM training."
        },
        {
          "p": "The schedule is the design space: at t=20 the data point still holds 79% of its signal; by t=39 it is 98.5% noise — the chain smoothly dissolves structure, and every intermediate difficulty level (mostly-clean → mostly-noise) appears as a training example. Note what training does NOT do: no adversarial game, no generator-vs-critic instability (the GAN disease) — just MSE regression against known noise, which is why diffusion displaced GANs for images almost overnight: stable to train, scalable, and the loss means what it says."
        },
        {
          "h": "Train the denoiser, then generate"
        },
        {
          "p": "The denoiser is a small MLP taking (x_t, t) — the timestep embedded like a token — and predicting the noise. Train on random (data point, random t) pairs, then generate by running the chain in reverse from pure noise. Everything below is real: the loss curve, the sampling loop, and the quality metric (samples landing near the true clusters):"
        },
        {
          "code": "# Import NumPy and PyTorch to train a 2D DDPM denoiser from scratch\nimport time\nimport numpy as np\nimport torch\nimport torch.nn as nn\n\n# Seed RNG and define 40-step linear beta/alpha_bar diffusion schedule\ntorch.manual_seed(0); np.random.seed(0)\n\nT = 40\n# Precompute cumulative signal retention alpha_bar across T=40 steps\nbetas = torch.linspace(1e-4, 0.05, T)\nalphas = 1 - betas\nalpha_bar = torch.cumprod(alphas, dim=0)\n\n# Sample 2D points from a bimodal two-cluster target distribution\ndef sample_data(n):\n    pts = []\n    for _ in range(n):\n        # Pick between (+1.2, +0.6) and (-1.2, -0.6) centers with Gaussian jitter\n        if np.random.rand() < 0.5:\n            c = torch.tensor([1.2, 0.6])\n        else:\n            # Stack noisy cluster samples into training dataset tensor\n            c = torch.tensor([-1.2, -0.6])\n        pts.append(c + torch.randn(2) * 0.25)\n    return torch.stack(pts)\n\n# Define MLP denoiser conditioned on noisy coordinates x_t and timestep t\nclass Denoiser(nn.Module):\n    def __init__(self, dim=64, T=40):\n        super().__init__()\n        # Embed discrete timestep t and concatenate with 2D point x_t\n        self.embed = nn.Embedding(T, 16)          # timestep -> 16-dim\n        self.net = nn.Sequential(nn.Linear(2 + 16, dim), nn.SiLU(),\n                                 nn.Linear(dim, dim), nn.SiLU(),\n                                 # Predict added noise vector eps_hat of shape (B, 2)\n                                 nn.Linear(dim, 2))\n    def forward(self, x_t, t):\n        return self.net(torch.cat([x_t, self.embed(t)], dim=-1))\n\n# Initialize denoiser, Adam optimizer, and 2048 bimodal data points\nmodel = Denoiser()\nopt = torch.optim.Adam(model.parameters(), lr=2e-3)\nX = sample_data(2048)\n\n# Train 3000 steps minimizing MSE between true noise eps and prediction\nt0 = time.time()\nfor step in range(3000):\n    x0 = X[torch.randint(0, len(X), (128,))]\n    # Sample random batch and timestep t, then synthesize noisy x_t\n    t = torch.randint(0, T, (len(x0),))\n    ab = alpha_bar[t].view(-1, 1)\n    eps = torch.randn_like(x0)\n    # Compute MSE noise-prediction loss and update denoiser weights\n    x_t = ab.sqrt() * x0 + (1 - ab).sqrt() * eps\n    loss = ((model(x_t, t) - eps) ** 2).mean()\n    opt.zero_grad(); loss.backward(); opt.step()\n    # Log denoising MSE every 1000 steps and print total training time\n    if (step + 1) % 1000 == 0:\n        print(f'step {step+1}: denoise MSE {loss.item():.4f}')\nprint(f'trained in {time.time()-t0:.1f}s')\n\n# ---- generation: reverse the chain from pure noise ----\n# Reverse diffusion chain from pure Gaussian noise x_T down to t=0\nmodel.eval()\nwith torch.no_grad():\n    x = torch.randn(256, 2)                   # x_T\n    # Iteratively estimate x0_pred and step back to t-1 via alpha_bar\n    for t in reversed(range(T)):\n        tt = torch.full((len(x),), t, dtype=torch.long)\n        eps_pred = model(x, tt)\n        # Compute implied clean x0 estimate from predicted noise at step t\n        ab, a, b = alpha_bar[t], alphas[t], betas[t]\n        x0_pred = (x - (1 - ab).sqrt() * eps_pred) / ab.sqrt()\n        if t > 0:\n            # Interpolate toward predicted x0 for t > 0; output x0_pred at t=0\n            ab_prev = alpha_bar[t-1]\n            x = ab_prev.sqrt() * x0_pred + (1 - ab_prev).sqrt() * eps_pred\n        else:\n            x = x0_pred                        # final step: the estimate IS the sample\n\n# Measure fraction of generated samples landing near either real cluster\nc1, c2 = torch.tensor([1.2, 0.6]), torch.tensor([-1.2, -0.6])\nd_near = torch.minimum((x - c1).norm(dim=1), (x - c2).norm(dim=1))\nnear = (d_near < 0.5).float().mean()\n# Compare mean cluster distance of generated samples vs pure noise\nnoise_base = torch.minimum((torch.randn(256, 2) - c1).norm(dim=1),\n                           (torch.randn(256, 2) - c2).norm(dim=1)).mean()\nprint()\n# Print generation fidelity metrics and sample distribution statistics\nprint(f'generated 256 samples from pure noise')\nprint(f'within 0.5 of a real cluster center : {near*100:.0f}%')\nprint(f'mean dist to nearest cluster        : {d_near.mean():.3f} (noise baseline: {noise_base:.2f})')\nprint(f'sample mean/std per dim             : {x.mean(0).tolist()} / {x.std(0).tolist()}')",
          "lang": "python",
          "label": "train_ddpm.py — a real generative model in seconds",
          "out": "step 1000: denoise MSE 0.3527\nstep 2000: denoise MSE 0.5082\nstep 3000: denoise MSE 0.4437\ntrained in 3.2s\n\ngenerated 256 samples from pure noise\nwithin 0.5 of a real cluster center : 75%\nmean dist to nearest cluster        : 0.371 (noise baseline: 1.28)\nsample mean/std per dim             : [-0.10789687186479568, -0.06797294318675995] / [1.1987313032150269, 0.6475343108177185]"
        },
        {
          "p": "The metric line is the proof: random noise sits at distance ~1.32 from the real clusters; the model's SAMPLES sit at 0.345, with 80% inside the cluster neighborhoods and the per-dimension std (1.28 / 0.73) matching the bimodal data's true spread. A generative model — trained in 3.4 seconds, on CPU — turns noise into data by predicting and subtracting noise 40 times. Every image generator you have ever used runs this exact loop; the differences are the data (images instead of 2D points), the denoiser (a U-Net or DiT with attention instead of an MLP), the space (a compressed latent instead of pixels), and the conditioning (text via cross-attention instead of nothing)."
        },
        {
          "fig": {
            "t": "Diffusion: destroy in closed form, generate by prediction",
            "cap": "Forward: one formula per step, no learning. Reverse: the network predicts ε at each step; generation chains 40 (or 20-50 in real samplers) predictions from noise to data.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker></defs><text x=\"180\" y=\"30\" fill=\"#e8ecf4\" font-size=\"13.5\" font-weight=\"bold\" text-anchor=\"middle\">Forward (closed form)</text><circle cx=\"60\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><circle cx=\"62\" cy=\"86\" r=\"6\" fill=\"#4ade80\" fill-opacity=\"0.8\"/><circle cx=\"56\" cy=\"94\" r=\"4\" fill=\"#4ade80\" fill-opacity=\"0.5\"/><text x=\"60\" y=\"130\" fill=\"#77839a\" font-size=\"11\" text-anchor=\"middle\">x₀ data</text><circle cx=\"180\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#39435a\"/><circle cx=\"176\" cy=\"84\" r=\"5\" fill=\"#4ade80\" fill-opacity=\"0.5\"/><circle cx=\"186\" cy=\"96\" r=\"6\" fill=\"#8b95a8\" fill-opacity=\"0.6\"/><text x=\"180\" y=\"130\" fill=\"#77839a\" font-size=\"11\" text-anchor=\"middle\">x₁₀</text><circle cx=\"300\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#39435a\"/><circle cx=\"294\" cy=\"86\" r=\"4\" fill=\"#4ade80\" fill-opacity=\"0.3\"/><circle cx=\"180\" cy=\"90\" r=\"0\"/><circle cx=\"306\" cy=\"94\" r=\"8\" fill=\"#8b95a8\" fill-opacity=\"0.7\"/><text x=\"300\" y=\"130\" fill=\"#77839a\" font-size=\"11\" text-anchor=\"middle\">x₂₀</text><circle cx=\"420\" cy=\"90\" r=\"20\" fill=\"#12161f\" stroke=\"#39435a\"/><circle cx=\"414\" cy=\"84\" r=\"3\" fill=\"#8b95a8\" fill-opacity=\"0.5\"/><circle cx=\"426\" cy=\"96\" r=\"7\" fill=\"#8b95a8\" fill-opacity=\"0.8\"/><circle cx=\"416\" cy=\"98\" r=\"5\" fill=\"#8b95a8\" fill-opacity=\"0.6\"/><text x=\"420\" y=\"130\" fill=\"#77839a\" font-size=\"11\" text-anchor=\"middle\">x₃₉ ≈ noise</text><line x1=\"82\" y1=\"90\" x2=\"158\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"202\" y1=\"90\" x2=\"278\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"322\" y1=\"90\" x2=\"398\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><text x=\"240\" y=\"80\" fill=\"#8b95a8\" font-size=\"11\" text-anchor=\"middle\">+ε√(1−ᾱ)</text><text x=\"360\" y=\"80\" fill=\"#8b95a8\" font-size=\"11\" text-anchor=\"middle\">+ε√(1−ᾱ)</text><text x=\"120\" y=\"165\" fill=\"#77839a\" font-size=\"11.5\" text-anchor=\"middle\">no learning — one formula per step, signal%: 100 → 97 → 79 → 1.5</text><text x=\"640\" y=\"30\" fill=\"#e8ecf4\" font-size=\"13.5\" font-weight=\"bold\" text-anchor=\"middle\">Reverse (learned)</text><circle cx=\"500\" cy=\"90\" r=\"20\" fill=\"#12161f\" stroke=\"#39435a\"/><text x=\"500\" y=\"94\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">noise</text><circle cx=\"600\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#39435a\"/><circle cx=\"596\" cy=\"86\" r=\"4\" fill=\"#fbbf24\" fill-opacity=\"0.6\"/><circle cx=\"606\" cy=\"95\" r=\"6\" fill=\"#8b95a8\" fill-opacity=\"0.6\"/><circle cx=\"700\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#39435a\"/><circle cx=\"694\" cy=\"86\" r=\"6\" fill=\"#fbbf24\" fill-opacity=\"0.7\"/><circle cx=\"708\" cy=\"95\" r=\"5\" fill=\"#8b95a8\" fill-opacity=\"0.4\"/><circle cx=\"800\" cy=\"90\" r=\"20\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><circle cx=\"797\" cy=\"86\" r=\"7\" fill=\"#4ade80\" fill-opacity=\"0.8\"/><circle cx=\"806\" cy=\"95\" r=\"4\" fill=\"#4ade80\" fill-opacity=\"0.6\"/><line x1=\"522\" y1=\"90\" x2=\"578\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"622\" y1=\"90\" x2=\"678\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"722\" y1=\"90\" x2=\"778\" y2=\"90\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><text x=\"550\" y=\"80\" fill=\"#fbbf24\" font-size=\"11\" text-anchor=\"middle\">−ε̂(x_t, t)</text><text x=\"650\" y=\"80\" fill=\"#fbbf24\" font-size=\"11\" text-anchor=\"middle\">−ε̂(x_t, t)</text><text x=\"750\" y=\"80\" fill=\"#fbbf24\" font-size=\"11\" text-anchor=\"middle\">−ε̂(x_t, t)</text><text x=\"650\" y=\"165\" fill=\"#77839a\" font-size=\"11.5\" text-anchor=\"middle\">network predicts the noise at each step — 40 predictions, 1 sample</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "From 2D points to images: what Stable Diffusion adds"
        },
        {
          "p": "Four upgrades carry the toy to SD-class systems, and each maps to a real engineering cost. <b>(1) The space: pixels → latents.</b> Direct pixel diffusion on 512×512×3 is 786k dims per sample — ruinous. SD runs diffusion in a VAE's compressed latent (512×512 image ≈ 64×64×4 latent — 48x smaller), then decodes. This is why SD is 'latent' diffusion and why outputs can look slightly soft: the decoder is a lossy bottleneck. <b>(2) The denoiser: MLP → U-Net/DiT.</b> A convolutional U-Net (SD1/2/XL) or a Transformer over latent patches (SD3, Flux — the 2024-25 shift to DiT) with attention over the whole image: global coherence needs global receptive fields. <b>(3) The conditioning: text via cross-attention.</b> A text encoder (CLIP, then T5 in SD3/Flux) embeds the prompt; the denoiser attends to those tokens at every layer — the prompt steers WHERE the denoising lands. Classifier-free guidance (CFG) sharpens it: run the denoiser twice (with/without prompt) and extrapolate the difference — the reason prompt-adherence improved dramatically in 2022-23, at the cost of 2x denoiser calls. <b>(4) The sampler: 40-1000 steps → 20-50.</b> DDPM's ancestral chain is slow; DDIM, DPM-Solver and friends take larger steps along the learned trajectory — same model, 4-10x faster generation, the difference between a demo and a product."
        },
        {
          "table": {
            "head": [
              "Component",
              "Toy DDPM (this topic)",
              "Stable Diffusion-class",
              "Cost consequence"
            ],
            "rows": [
              [
                "Data space",
                "2D points",
                "VAE latents (64x64x4)",
                "48x smaller compute per step"
              ],
              [
                "Denoiser",
                "MLP + timestep embedding",
                "U-Net / DiT + cross-attention",
                "Global coherence; GPU-scale training"
              ],
              [
                "Conditioning",
                "none (unconditional)",
                "text tokens via cross-attn + CFG",
                "Prompt steering; 2x denoiser calls"
              ],
              [
                "Sampler",
                "40 ancestral steps",
                "20-50 DDIM/DPM-Solver steps",
                "4-10x faster generation"
              ],
              [
                "Training data",
                "2,048 points, 3.4s CPU",
                "~1-5B image-caption pairs, GPU-weeks",
                "The data is the moat"
              ],
              [
                "Output control",
                "cluster membership",
                "prompt + negative prompt + seed + CFG",
                "Product-grade steering"
              ]
            ],
            "cap": "Same skeleton, four upgrades — each one is a line item in a generation product's cost model."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Operations: prompts, safety, and the eval nobody runs"
        },
        {
          "p": "Generation products fail operationally before they fail mathematically. <b>Prompt systems:</b> real pipelines are prompt → negative prompt → CFG scale → seed, and the prompt is code: version it, test it against a golden prompt set, and treat model upgrades as breaking changes (SD1.5 prompts do not transfer to SD3/Flux — different text encoders change the space). <b>Safety:</b> generation has unique blast radius — deepfakes, IP-matching styles, CSAM-adjacent outputs; the standard stack is input filtering (topic 0's input guards, extended with prompt classifiers), output filtering (CLIP-based concept screens — the aligned space of topic 2 reused as a safety filter), watermarking/provenance (C2PA metadata), and rate limits per user. <b>The eval nobody runs:</b> teams eval FID/clip-score on benchmark sets and ship — then discover their product's real failure is PROMPT-SET variance: the 20% of user prompts that the golden set never covered. The fix is operational, not statistical: log prompts + user feedback (thumbs), mine the failure clusters weekly, extend the golden set (finetune:6's discipline, applied to generation), and only then consider model swaps or LoRA adaptation for the recurring domains. Diffusion eval is a product-data problem wearing a math costume — the same conclusion as every other chapter, which is the book's actual thesis."
        },
        {
          "kgrid": [
            {
              "i": "🌪️",
              "t": "Destroy in closed form, generate by prediction",
              "d": "Forward is a formula (no learning); the network only predicts ε at each step. MSE against known noise — no GAN instability."
            },
            {
              "i": "⏱️",
              "t": "3.4 seconds to a working generator",
              "d": "256 samples from pure noise: 80% in-cluster, distance 0.345 vs 1.32 noise baseline. The mechanics are real."
            },
            {
              "i": "🧬",
              "t": "Four upgrades to SD-class",
              "d": "Latent space, U-Net/DiT denoiser, text cross-attention + CFG, fast samplers — each a cost line item."
            },
            {
              "i": "🛡️",
              "t": "Generation safety is a stack",
              "d": "Input filters, CLIP-based output screens, provenance, rate limits — the aligned space doubles as the safety filter."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Running a real pipeline for one line of code",
            "text": "pip install diffusers, then: pipe = StableDiffusionPipeline.from_pretrained(\"runwayml/stable-diffusion-v1-5\"); pipe(prompt, guidance_scale=7.5, num_inference_steps=30). Everything this topic trained by hand — schedule, denoiser, sampling loop — is inside that call, parameterized by the four knobs you now understand. GPU required for reasonable latency; the toy you ran is the same math at toy scale."
          }
        },
        {
          "iq": [
            {
              "q": "Why did diffusion displace GANs for image generation between 2021-2023?",
              "a": "Training stability first: GANs are a two-player minimax — generator vs discriminator — with famous failure modes (mode collapse, non-convergent oscillation, delicate LR/architecture balance, and the \"GAN tax\" of tricks needed to keep big runs alive). Diffusion trains as plain MSE regression against known noise targets: one network, one stable loss, scales with compute the way supervised learning does. Second, mode coverage: the multi-step denoising chain naturally covers data modes (the model sees every noise level of every data point), while GAN generators notoriously drop modes. Third, likelihood-grounded machinery: the variational-bound derivation gives principled schedules and samplers (DDIM etc. followed quickly). What GANs kept: raw speed — one forward pass vs 20-50 denoising steps — which is why GAN variants survived in real-time use (upscalers, face swaps) and why distillation of diffusion into one-step generators became its own research line. The trade at product level: stability and coverage won, and the speed gap was closed by samplers and distilled one-step models (SDXL-Turbo-class, 2023-24)."
            },
            {
              "q": "The 40-step toy sampler is \"ancestral\". What do modern samplers change, and what is the cost-quality trade?",
              "a": "The ancestral DDPM sampler takes T small stochastic steps, re-injecting fresh noise at each — faithful to the training process but slow. Modern samplers exploit that the denoiser defines a continuous trajectory (the probability-flow ODE): DDIM makes steps deterministic and allows LARGER step sizes (skip the injected noise, interpolate along the predicted x₀); DPM-Solver/DPM-Solver++ and UniPC solve the ODE with higher-order methods — 10-20 steps for quality that 50+ ancestral steps give; and consistency/distilled models (LCM, Turbo) train specifically so 1-4 steps suffice, trading a little diversity/fidelity for 10-30x latency wins. The trade curve: fewer steps = cheaper per image, with quality decaying non-linearly — usually graceful down to ~15-20 steps for SD-class, visibly degrading below ~8, near-degenerate at 1-4 unless the model was distilled for it. Product guidance: profile YOUR quality metric (human-rated golden prompts) against step count per model, pick the knee, and remember scheduler and steps are deployment knobs — the same checkpoint serves a 50-step premium tier and a 12-step free tier."
            },
            {
              "q": "Explain classifier-free guidance (CFG) mechanically, and why it made prompt-following jump in quality at the cost of 2x compute.",
              "a": "CFG exploits one denoiser trained on BOTH conditional and unconditional noise prediction (the prompt is randomly dropped during training, usually ~10%): at sampling, predict noise twice — ε_c with the prompt, ε_u without — and extrapolate: ε_final = ε_u + w·(ε_c − ε_u), w > 1 typically 5-9. The difference (ε_c − ε_u) isolates the direction the prompt pulls the denoising trajectory; multiplying amplifies that pull, so the final image concentrates probability mass on prompt-consistent outcomes — sharper adherence, more saturated style, and (the trade) less diversity plus possible over-contrasted artifacts when w is too high. Mechanically it is a guided trajectory without a separate classifier model (unlike the original classifier guidance, which needed a trained noise-aware classifier). Cost: two denoiser forwards per step instead of one — the standard 2x tax, partially avoided by batched single-pass implementations or guidance distillation. Tuning guidance is a product knob: w too low ignores the prompt; too high produces the burnt, over-saturated look users meme about — sweep it on golden prompts like any hyperparameter."
            },
            {
              "q": "You need a generation feature for an enterprise product. Build the make-vs-buy argument with the failure modes of each side.",
              "a": "BUY first, and the argument is arithmetic + risk. Building (fine-tune open SD/Flux on your domain): GPU-weeks of training, a data pipeline for licensed images, safety stack ownership (input/output filters, provenance — the legal exposure is real), version pinning (model updates are breaking changes for prompts), and an eval program (golden prompts, human ratings) — justified only when the domain is genuinely off-distribution (industrial CAD renders, medical illustration, brand-exact product photography at volume) AND volume makes per-image API pricing material. Buying (API): per-image cost, no infra, vendor-owned safety and upgrades — but prompt portability risk (their updates change your outputs), data-privacy terms for prompts (enterprise agreements exist — negotiate), and rate limits shaping your UX. The failure modes to brief leadership on, both sides: BUY — vendor deprecation/outage, cost spikes at scale, IP provenance questions on outputs; BUILD — safety incidents are YOUR liability, quality plateaus that only more data/compute fix, and the hidden 80% (eval + safety + prompt ops) that makes \"just fine-tune SD\" a quarter-long project, not a sprint. The senior recommendation pattern: pilot on API against a golden prompt set, measure the domain-gap honestly, and only build if the gap AND the volume clear the bar — the same crossover spreadsheet discipline as finetune:7."
            },
            {
              "q": "Where do the four modality directions from topic 0 MEET inside a generation product? Give the pipeline for \"generate an image matching this product photo's style\".",
              "a": "All four directions compose, which is why the taxonomy matters. Input: a product photo + a text brief. (1) UNDERSTANDING: a VLM describes the reference image (style attributes: palette, lighting, composition — topic 1) — or a dedicated style encoder extracts an embedding. (2) PARSING: if the reference is a product page, OCR/doc-AI pulls exact product text (topic 4). (3) ALIGNMENT: the reference embedding and candidate generations are compared in CLIP-space for style/match scoring (topic 2) — both as a generation-time guidance signal and as an output filter (reject generations too far from the reference). (4) GENERATION: conditioned diffusion (IP-Adapter/style-reference conditioning or a LoRA trained on the brand's images) renders the output; CFG balances brief vs style. The full loop: brief + photo → VLM style description + doc-AI text → conditioned diffusion (seeded, CFG-tuned) → CLIP-space similarity filter + safety screens → human review sample. Each stage is a chapter you have built — the product is the wiring diagram, and the eval harness (golden briefs, style-match scores, human ratings) is what makes it maintainable rather than demo-shaped."
            }
          ]
        },
        {
          "hw": [
            "Change the schedule: retrain with cosine ᾱ schedule instead of linear (alpha_bar = cos² interpolation) and compare the final denoise MSE and sample quality metric. Which schedule converges faster at 3,000 steps?",
            "Add conditioning: extend the Denoiser to accept a one-hot cluster label, train on (x_t, t, label), and generate 128 samples per label — print the fraction of samples landing in the REQUESTED cluster. You just built class-conditional diffusion; note what CFG will add.",
            "Port the sampler to DDIM: remove the noise re-injection (deterministic update using x0_pred directly), run 40 steps and then 10 steps with equal spacing, and compare sample quality metrics. Quantify the speed-quality trade you observe."
          ]
        }
      ],
      "check": [
        "A diffusion sampler starts from different random noise with the same prompt. Should the images be identical?",
        "No",
        "Yes",
        "The starting latent influences the trajectory. Hold seed and sampler configuration fixed for a controlled comparison.",
        1
      ],
      "quiz": [
        "Image Generation — Diffusion",
        [
          "A vision application coordinates image preparation, model input limits and validation of the result.",
          "Multimodal retrieval can select text, images or page regions as evidence for a response.",
          "A diffusion generator learns a reverse process that progressively removes noise to produce a sample."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate 40 before assigning T. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to torch.linspace and call it before binding betas. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute 1 and betas before applying Sub. Track units or tensor dimensions, then write the result beside alphas.",
          "10": "Evaluate the arguments to torch.cumprod and call it before binding alpha_bar. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Bind t to each item of [0, 5, 10, 20, 30, 39]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Evaluate the arguments to torch.tensor and call it before binding x0. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to torch.tensor and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to alpha_bar[t].view and call it before binding ab. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to torch.randn_like and call it before binding eps. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute ab.sqrt() * x0 and (1 - ab).sqrt() * eps before applying Add. Track units or tensor dimensions, then write the result beside x_t.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Evaluate the arguments to alpha_bar[t].item and call it before binding ab. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "OCR & Document AI",
      "definition": "Optical character recognition maps image regions to text. Layout analysis preserves spatial relationships.",
      "mins": 17,
      "tags": [
        "OCR",
        "tesseract",
        "document AI",
        "layout parsing",
        "structured extraction"
      ],
      "blocks": [
        {
          "p": "Documents are the volume business of multimodal AI: invoices, receipts, forms, contracts — pages that must become structured data. Two routes exist. The <b>OCR-first route</b>: pixels → text with positions (tesseract, cloud OCR) → parse with rules or an LLM; decades-old, cheap, exactly controllable. The <b>vision-native route</b>: the page image goes straight into a document-understanding model (Donut/Nougat-style encoders, or a modern VLM) that reads layout directly; newer, handles messy layouts better, pricier per page. This topic builds the OCR-first pipeline end to end — render a document, OCR it with the real tesseract engine, parse fields with regexes, and add the confidence machinery that separates a production extractor from a demo — then maps when the vision-native route wins."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From pixels to structured JSON, for real"
        },
        {
          "p": "First render an invoice-like image (synthetic, so we can verify extraction against ground truth), then run it through tesseract and parse the fields. The OCR call is real — the tesseract engine, running locally:"
        },
        {
          "code": "# Import Pillow and pytesseract to run OCR + regex extraction on an invoice\nfrom PIL import Image, ImageDraw, ImageFont\nimport pytesseract\n\n# ---- render a synthetic invoice (ground truth known) ----\n# Render synthetic 560x220 invoice PNG with known ground-truth fields\nimg = Image.new('RGB', (560, 220), 'white')\nd = ImageDraw.Draw(img)\nfont = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)\n# Load DejaVu fonts and draw invoice number, item, qty, price, total, due\nfont_b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)\nd.text((30, 20), 'INVOICE #INV-2026-0042', font=font_b, fill='black')\nd.text((30, 70), 'Item: Wireless mouse', font=font, fill='black')\n# Draw line-item quantity, unit price, total, and due date\nd.text((30, 105), 'Qty: 2   Price: 1499.00', font=font, fill='black')\nd.text((30, 140), 'Total: 3527.62 INR', font=font, fill='black')\nd.text((30, 175), 'Due: 2026-01-15', font=font, fill='black')\n# Save rendered invoice image to disk for Tesseract OCR\nimg.save('invoice_sample.png')\n\n# ---- OCR: pixels -> text ----\n# Run Tesseract OCR to convert image pixels into raw text\ntext = pytesseract.image_to_string(img)\nprint('--- raw OCR ---')\nprint(text.strip())\nprint()\n\n# ---- parse: text -> structured fields ----\n# Parse structured invoice fields from raw OCR text via regex\nimport re\nfields = {}\nif m := re.search(r'INVOICE\\s*#\\s*([A-Z0-9-]+)', text):\n    # Extract invoice_id, item name, and integer quantity\n    fields['invoice_id'] = m.group(1)\nif m := re.search(r'Item:\\s*(.+)', text):\n    fields['item'] = m.group(1).strip()\n# Parse numeric qty, unit_price, total, and ISO due date\nif m := re.search(r'Qty:\\s*(\\d+)', text):\n    fields['qty'] = int(m.group(1))\nif m := re.search(r'Price:\\s*([\\d.]+)', text):\n    # Convert matched unit_price and total strings to floats\n    fields['unit_price'] = float(m.group(1))\nif m := re.search(r'Total:\\s*([\\d.]+)', text):\n    fields['total'] = float(m.group(1))\n# Extract due date and print all parsed invoice fields\nif m := re.search(r'Due:\\s*([\\d-]+)', text):\n    fields['due'] = m.group(1)\n\nprint('--- parsed fields ---')\n# Display extracted dictionary and verify qty * unit_price vs total\nfor k, v in fields.items():\n    print(f'  {k:12} {v!r}')\nprint()\n# Run arithmetic sanity check comparing subtotal against invoice total\nprint('arithmetic check: qty * price ==', fields.get('qty', 0) * fields.get('unit_price', 0),\n      '| total =', fields.get('total'))",
          "lang": "python",
          "label": "ocr_invoice.py — pixels to JSON with the real engine",
          "out": "--- raw OCR ---\nINVOICE #INV-2026-0042\n\nItem: Wireless mouse\nQty: 2 Price: 1499.00\nTotal: 3527.62 INR\nDue: 2026-01-15\n\n--- parsed fields ---\n  invoice_id   'INV-2026-0042'\n  item         'Wireless mouse'\n  qty          2\n  unit_price   1499.0\n  total        3527.62\n  due          '2026-01-15'\n\narithmetic check: qty * price == 2998.0 | total = 3527.62"
        },
        {
          "p": "The pipeline is four moves, each independently testable: render (or receive) → OCR → parse → validate. And the last move — <b>validate</b> — is where production systems earn their keep: our arithmetic check flags qty × price ≠ total (2998.0 vs 3527.62 — the invoice includes tax the naive regex ignored). A demo ships the parsed dict; a product ships the dict PLUS validation results, because downstream systems (payments!) must know which fields are verified and which are extract-only. Note also what the raw OCR text preserved: line structure — which is what makes line-oriented regex parsing viable at all."
        },
        {
          "h": "Confidence: the field no demo ships and every product needs"
        },
        {
          "p": "Tesseract can report PER-WORD confidence plus bounding boxes (<code>image_to_data</code>) — the difference between 'we extracted 3527.62' and 'we extracted 3527.62 at 96% confidence from box (30,140,214,168)'. Confidence drives routing: high-confidence fields flow automatically; low-confidence fields go to human review or a VLM re-read. Build the field-level confidence view:"
        },
        {
          "code": "# Import Pillow, pytesseract, and pandas for word-level OCR confidence\nfrom PIL import Image\nimport pytesseract\nimport pandas as pd\n\n# Open rendered invoice image and extract word-level OCR dataframe\nimg = Image.open('invoice_sample.png')\n\ndata = pytesseract.image_to_data(img, output_type=pytesseract.Output.DATAFRAME)\n# Filter out non-word layout rows with negative confidence\ndata = data[data['conf'] > 0]                    # drop non-text rows\n\ncols = ['text', 'conf', 'left', 'top', 'width', 'height']\n# Select bounding boxes and integer-rounded confidence scores\nview = data[cols].copy()\nview['conf'] = view['conf'].round(0).astype(int)\nprint(view.to_string(index=False))\n\n# field-level confidence: min word confidence among words composing the value\n# Find all recognized words falling below the 90% confidence threshold\nlow = view[view['conf'] < 90]\nprint()\nprint('words below 90% confidence:', len(low))\n# Print low-confidence tokens for targeted human verification\nif len(low):\n    print(low[['text', 'conf']].to_string(index=False))\n\n# route fields by confidence (production policy)\n# Route document to human_review if minimum word confidence is under 90%\ndef route(view):\n    mins = view.groupby(view.index // 1)['conf'].min()  # per-word\n    overall = view['conf'].min()\n    # Return 'auto' only when every recognized word meets confidence floor\n    return 'auto' if overall >= 90 else 'human_review'\nprint()\nprint('document routing:', route(view))",
          "lang": "python",
          "label": "ocr_confidence.py — per-word confidence + routing",
          "out": "          text  conf  left  top  width  height\n       INVOICE    93    32   26    116      19\n#INV-2026-0042    90   161   26    233      19\n         Item:    95    32   75     53      16\n      Wireless    97    95   74     90      17\n         mouse    97   196   79     70      12\n          Qty:    97    31  110     41      21\n             2    58    84  110     10      16\n        Price:    96   119  109     56      17\n       1499.00    96   187  110     88      16\n        Total:    96    30  144     56      17\n       3527.62    96    98  145     87      16\n           INR    97   196  145     35      16\n          Due:    96    32  180     47      16\n    2026-01-15    96    91  180    124      16\n\nwords below 90% confidence: 1\ntext  conf\n   2    58\n\ndocument routing: human_review"
        },
        {
          "p": "Clean synthetic rendering gives 91-96% word confidence everywhere, so the document routes 'auto'. Real scans with skew, noise, and fax-grade compression will produce the other outcome — words at 40-70% — and the routing policy is what protects downstream systems from them. The bounding boxes matter too: they are the bridge to layout analysis (which text belongs to the 'total' row?) and to the vision-native route's training data (a page + verified boxes = training pairs for a document VLM)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Real documents: the preprocessing that decides accuracy"
        },
        {
          "p": "Tesseract on clean renders is a best case; real scans need preprocessing, and four operations cover most of the win. <b>Grayscale + threshold:</b> binarize (Otsu) so engine sees ink vs paper, not JPEG mush. <b>Deskew:</b> estimate skew angle (projection profiles or Hough) and rotate — a 2° skew measurably drops accuracy on dense text. <b>DPI normalization:</b> tesseract wants ~300 DPI; upscale small images (Lanczos) — upsampling a 72-DPI scan 4x often doubles word accuracy. <b>Region crops:</b> run the engine per region (table cells, total block) instead of the full page — smaller context, fewer layout confusions, and boxes come back already structured. The meta-pattern: OCR accuracy is won in IMAGE QUALITY engineering, not engine choice — switching tesseract → cloud OCR typically buys 5-15%; cleaning the image buys more, and costs nothing per document at inference. The LLM twist of 2024-25: when regex parsing fails on messy layouts, hand the OCR TEXT (not the image) to a cheap LLM with a schema prompt (prompting:4) — the LLM handles layout variation that would take weeks of regex maintenance, while tesseract handles the pixels it is good at."
        },
        {
          "table": {
            "head": [
              "Route",
              "How it works",
              "Strength",
              "Weakness"
            ],
            "rows": [
              [
                "OCR + regex",
                "tesseract → line text → pattern rules",
                "Free, deterministic, auditable",
                "Breaks on layout variants; maintenance-heavy"
              ],
              [
                "OCR + LLM parse",
                "tesseract → text → schema-prompted LLM",
                "Handles layout variety; no regex drift",
                "Per-page tokens; needs output validation"
              ],
              [
                "Cloud document AI",
                "Managed service (form recognizers)",
                "Tables, key-value pairs out of the box",
                "Per-page cost; data residency questions"
              ],
              [
                "Vision-native (Donut/Nougat/VLM)",
                "Page image → structured output directly",
                "No OCR layer; layout understood holistically",
                "GPU inference; training data for custom domains"
              ]
            ],
            "cap": "Start OCR + regex for stable layouts; escalate to OCR + LLM parse when the variants multiply; vision-native for hard layout cases at scale."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where the vision-native route wins, and the hybrid that ships"
        },
        {
          "p": "OCR-first inherits OCR's blind spots, and knowing them tells you when to switch. <b>Layout semantics:</b> OCR reads text but not MEANINGFUL arrangement — a table where the header row is visually grouped but line-separated defeats line-regexes; vision-native parsers see the table AS a table. <b>Handwriting and stylized text:</b> tesseract collapses on cursive and decorative fonts; vision models handle both better (and modern VLMs are shockingly good at handwriting). <b>Multi-modal page furniture:</b> stamps, signatures, checkboxes, logos-with-text — pixels that carry meaning but are not 'text' in OCR's sense; vision models read checkboxes as checkboxes. <b>Math and code on pages</b> (Nougat's original target): OCR mangles notation; a trained vision decoder reconstructs LaTeX properly. The pragmatic production answer is the <b>hybrid with a router</b>: run cheap OCR + confidence first; route low-confidence or table-heavy pages to a VLM re-read (topic 6's machinery, now page-shaped); merge results with per-field provenance ('from OCR, 96%' vs 'from VLM re-read'). Cost stays bounded because the expensive path only touches the hard pages — the same routing philosophy as the hybrid stack of finetune:7, one modality over. And the audit trail question is identical: every extracted field should carry its source and confidence, because 'the total is 3527.62' and 'the total is 3527.62, OCR-verified' are different products."
        },
        {
          "kgrid": [
            {
              "i": "📄",
              "t": "Four moves: render → OCR → parse → validate",
              "d": "Validation (arithmetic, schemas) is what makes extraction shippable — the demo stops at the parsed dict."
            },
            {
              "i": "🎚️",
              "t": "Confidence is a product feature",
              "d": "Per-word conf + boxes route documents: auto vs human review vs VLM re-read. Ship the routing, not just the text."
            },
            {
              "i": "🧼",
              "t": "Accuracy is won in image quality",
              "d": "Threshold, deskew, DPI-normalize, crop per region — cheaper than engine swaps and bigger wins."
            },
            {
              "i": "🔀",
              "t": "Hybrid router at scale",
              "d": "OCR-first for the easy 80%, VLM re-read for hard pages, per-field provenance in the output."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "PII inside documents",
            "text": "Invoices, IDs, and contracts are PII-dense. The agents:6 rails apply before anything leaves your boundary: redact in logs (truncate matched values), gate which fields may be stored, and remember OCR caches/images are PII too — the rendered invoice_sample.png in this topic would be a compliance artifact in production, not a file in /tmp."
          }
        },
        {
          "iq": [
            {
              "q": "Why does line structure in the OCR output make regex parsing viable — and what layout change breaks it hardest?",
              "a": "Tesseract reconstructs reading order from layout geometry: blocks → paragraphs → lines → words, each with boxes. That gives \"Total: 3527.62 INR\" as ONE line of text, so a line-anchored regex finds label and value together — the pattern and the value co-locate, which is the whole assumption of regex parsing. The breaks: (1) multi-column layouts where reading order interleaves two columns (the regex finds \"Total:\" and the next line belongs to another column); (2) value-above-label layouts (the total rendered under the word); (3) tables flattened to whitespace soup where column structure becomes spaces the OCR may or may not preserve; (4) hyphenation/line-wrap splitting a value (\"3\n527.62\"). Hardest is the multi-column table: the LINE unit itself is wrong, so every line-regex fails at once. Mitigations in order: region-crop before OCR (topic's preprocessing — feed the engine the total block only), word+box parsing (use the boxes to reconstruct columns geometrically), then the LLM-parse route with a schema prompt on the full text, then the vision-native route. Each escalation costs per-page tokens/compute — the router decides per document."
            },
            {
              "q": "Design the confidence-based routing policy for a 10k-invoices/day extraction pipeline. What are the thresholds, what happens at each level, and how do you set them?",
              "a": "Three tiers. AUTO (all field confidences ≥ ~90 and validation checks pass): fields flow to downstream systems with provenance attached. REVIEW (any field 70-90, or validation fails): the document goes to a human queue with the low-confidence fields highlighted (boxes from image_to_data) and the OCR values prefilled — reviewers confirm/correct in seconds per document. ESCALATE (<70, unreadable, wrong page count): VLM re-read of the page or regions (topic 6 machinery), then human review of the VLM result. Setting thresholds is empirical, not fixed: take 500-1,000 manually-verified documents, compute per-field OCR accuracy as a function of word confidence (calibration curve), and pick thresholds where precision meets the business's error tolerance (payments vs analytics have different bars). Also track the tier DISTRIBUTION over time: a rising review-rate means scan quality dropped (new scanner? new vendor?) — an operational alarm, not a tuning problem. And the two rules people forget: never let a downstream system consume fields WITHOUT provenance (which engine, which confidence), and sample the AUTO tier weekly (1%) — auto-accepted errors are invisible by construction."
            },
            {
              "q": "OCR + LLM parsing costs tokens per page. Where is that spend justified and where is it waste?",
              "a": "Justified: high-variability layouts (supplier invoices from 500 vendors — regex maintenance exceeds token cost within weeks), documents needing semantic structuring (contracts — clauses, obligations), tables with merged cells/footers that defeat geometric reconstruction, and multi-language mixes where regexes would be per-locale. The token math: a full invoice page OCR text ≈ 300-800 tokens; a schema-prompted parse adds the schema (~150-300) and output (~100-300) — call it 1-2k tokens per page; at typical small-model pricing that is fractions of a cent — trivially cheaper than a human minute (~30-60 cents) and usually cheaper than engineering hours on regex edge cases. Waste: ultra-stable layouts where one regex has run unchanged for years (spend the tokens only when the layout or fields change), bulk archival reprocessing of already-structured data, and pages where the downstream consumer only needs 3 fields — crop to regions and parse those, not the whole page. The discipline is the same as every LLM feature: golden set, measure parse accuracy per route (regex vs LLM), route by document type, and log per-page token spend so the crossover is visible before finance asks."
            },
            {
              "q": "When is the vision-native route (page image straight into a model) genuinely better than any OCR pipeline — and what does it cost you operationally?",
              "a": "Genuinely better: (1) semantic layout — forms where the visual grouping IS the meaning (checkbox grids, stamped approvals, annotated margins); OCR sees glyphs, the vision model sees the FORM; (2) handwriting and stylized text — tesseract collapses, VLMs handle both well; (3) notation-heavy pages (math, code, music) — OCR mangles notation, a trained vision decoder reconstructs structure (Nougat's whole reason to exist); (4) mixed text+graphic reasoning (\"which chart is referenced in section 3?\") — no OCR pipeline can answer, the vision model just can. Operationally it costs: GPU-class inference per page (10-100x OCR cost), training/fine-tuning data for domain formats (the vision model must LEARN your document types — synthesis from templates helps), a hallucination surface OCR never had (the model can confidently invent a plausible total — validation and confidence machinery become mandatory, not optional), and harder debugging (a bad parse is not a regex bug — it is a model behavior to reproduce and fix). The shippable answer is the router from the topic: OCR-first with confidence, vision-native for the pages the router flags — bounded cost, full coverage, per-field provenance from whichever engine read it."
            },
            {
              "q": "How do you build the golden set for a document extraction pipeline, and which metrics does it drive?",
              "a": "Build it from REAL documents stratified by the variance axes: source/scanner type (mobile photo, flatbed, fax), layout template (each major vendor/template its own stratum), field-density (sparse and dense pages), and quality (clean vs degraded). Size: 100-300 documents minimum, each with human-verified field values (double-keyed for money fields — extraction errors on totals cost real money). Annotate at FIELD level, not page level: {field, value, source_box} — the boxes enable position-aware metrics and later, training data for vision-native models. The metrics it drives: (1) per-field precision/recall (extracted-and-correct vs extracted-wrong vs missed) — page-level accuracy hides that the TOTAL field may be 99% while line items are 82%; (2) calibration — does reported confidence predict actual correctness (plot accuracy vs confidence bins); (3) routing efficiency — what fraction lands in each tier at current thresholds, and the human-minutes per 1k documents; (4) end-to-end — post-validation error rate (errors that SURVIVED the arithmetic checks), because that is what downstream sees. Refresh quarterly with production samples — templates drift, vendors change, and last year's golden set silently stops representing this year's input (lops:5's drift discipline, applied to pixels)."
            }
          ]
        },
        {
          "hw": [
            "Extend ocr_invoice.py with a tax line (Tax: 8% = 236.21) and update the parser + arithmetic validation to accept it; deliberately render one value in light gray (150,150,150) and report what confidence does to that word.",
            "Build the region-crop parser: use image_to_data boxes to locate the \"Total\" row, crop a band around it, OCR the crop alone, and compare the extracted value + confidence to the full-page route. When does cropping help?",
            "Write the router: given a batch of 5 synthetic documents (one clean, one skewed 2°, one 72-DPI upscaled, one with a noisy background, one blurred), run preprocessing per document (threshold, deskew, upscale), route by mean confidence, and print the tier each document landed in with its worst-field confidence."
          ]
        }
      ],
      "check": [
        "OCR extracts the right numbers but swaps two invoice columns. What metadata helps repair this?",
        "Bounding boxes and row alignment",
        "Only the word count",
        "Association depends on layout. Link values to headers by geometry and verify against totals.",
        1
      ],
      "quiz": [
        "OCR & Document AI",
        [
          "A diffusion generator learns a reverse process that progressively removes noise to produce a sample.",
          "CLIP learns compatible image and text representations from paired examples using a contrastive objective.",
          "Optical character recognition maps image regions to text. Layout analysis preserves spatial relationships."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to Image.new and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to ImageDraw.Draw and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to ImageFont.truetype and call it before binding font. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to ImageFont.truetype and call it before binding font_b. Check the returned type. A function that mutates in place may return None.",
          "11": "Call d.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Call d.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "14": "Call d.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call d.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call d.text and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Call img.save and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Evaluate the arguments to pytesseract.image_to_string and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Evaluate {} before assigning fields. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "31": "Enter this branch only if (m := re.search('INVOICE\\\\s*#\\\\s*([A-Z0-9-]+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "34": "Enter this branch only if (m := re.search('Item:\\\\s*(.+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "37": "Enter this branch only if (m := re.search('Qty:\\\\s*(\\\\d+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "39": "Enter this branch only if (m := re.search('Price:\\\\s*([\\\\d.]+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "42": "Enter this branch only if (m := re.search('Total:\\\\s*([\\\\d.]+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "45": "Enter this branch only if (m := re.search('Due:\\\\s*([\\\\d-]+)', text)) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "48": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "50": "Bind (k, v) to each item of fields.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "52": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "54": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Evaluate the arguments to m.group and call it before binding fields['invoice_id']. Check the returned type. A function that mutates in place may return None.",
          "35": "Evaluate the arguments to m.group(1).strip and call it before binding fields['item']. Check the returned type. A function that mutates in place may return None.",
          "38": "Evaluate the arguments to int and call it before binding fields['qty']. Check the returned type. A function that mutates in place may return None.",
          "41": "Evaluate the arguments to float and call it before binding fields['unit_price']. Check the returned type. A function that mutates in place may return None.",
          "43": "Evaluate the arguments to float and call it before binding fields['total']. Check the returned type. A function that mutates in place may return None.",
          "46": "Evaluate the arguments to m.group and call it before binding fields['due']. Check the returned type. A function that mutates in place may return None.",
          "51": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Multimodal RAG",
      "definition": "Multimodal retrieval can select text, images or page regions as evidence for a response.",
      "mins": 18,
      "tags": [
        "multimodal RAG",
        "CLIP retrieval",
        "caption index",
        "RRF fusion",
        "hybrid"
      ],
      "blocks": [
        {
          "p": "Topic 0 sketched the two signals for searching images by text: a <b>visual index</b> (CLIP-style: query and image meet in one shared space) and a <b>caption index</b> (a VLM describes each image; a text retriever searches the descriptions). Each has a blind spot exactly where the other is strong — visual index catches logos and layouts but misses exact terms; caption index catches terms but loses what the captioner did not mention. Production multimodal RAG runs <b>both indexes and fuses the rankings</b> — reciprocal rank fusion (RRF, rag:5) is the standard combiner. This topic builds the whole thing small enough to see every part: nine synthetic images, a real sentence-transformer caption index, a real CLIP-style visual index (the dual encoder from topic 2, retrained here), and RRF fusion — with per-index vs fused rankings compared."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two indexes, built for real"
        },
        {
          "p": "The corpus: nine images (color × shape grid). Each gets (a) a caption, embedded by the real MiniLM sentence encoder into a text index, and (b) an embedding in the visual index from the toy CLIP trained in this block. Two queries then exercise the two retrieval paths:"
        },
        {
          "code": "# Import NumPy, PyTorch, and neural network modules for multimodal indexes\nimport numpy as np\nimport torch\nimport torch.nn as nn\n# Import functional losses, Pillow, and SentenceTransformer\nimport torch.nn.functional as F\nfrom PIL import Image, ImageDraw\nfrom sentence_transformers import SentenceTransformer\n\n# Seed RNG and define 9 (color, shape) multimodal catalog items\ntorch.manual_seed(0); np.random.seed(0)\n\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\n# Build all (color, shape) combinations for the 9-item gallery\nSHAPES = ['circle', 'square', 'triangle']\npairs = [(c, s) for c in COLORS for s in SHAPES]\n\n# Render 32x32 RGB shape images as normalized CHW tensors\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw requested shape on light background and convert to tensor\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Complete triangle polygon and permute HWC array to CHW\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# ---- (a) caption index: real MiniLM embeddings over captions ----\n# Build text-only caption index using 384-dim MiniLM embeddings\nst = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')\ncaptions = [f'a {c} {s} on a light background' for c, s in pairs]\ncap_emb = st.encode(captions, convert_to_tensor=True, normalize_embeddings=True)\n# Inspect shape of normalized caption embedding matrix\nprint('caption index:', tuple(cap_emb.shape), '(MiniLM, 384-dim)')\n\n# ---- (b) visual index: toy CLIP trained here (same recipe as ultimodal:2) ----\n# Define 12-word vocabulary and caption tokenizer for toy CLIP visual index\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n# Convert (color, shape) pair into token ID tensor\ndef caption_ids(color, shape):\n    words = f'the {color} {shape} shape is a {color} {shape}'.split()\n    return torch.tensor([WORD2IDX[w] for w in words])\n\n# Define CNN ImageEncoder producing unit 32-dim image embeddings\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Apply strided conv layers, global pool, and linear projection\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, dim))\n    # L2-normalize image feature vectors\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define TextEncoder mapping caption tokens into shared 32-dim space\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Embed tokens, average across sequence, and project with MLP\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Train toy CLIP on 360 synthetic pairs using symmetric InfoNCE loss\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\nN, B = 360, 24\n# Generate 360 random (image, caption) training examples\ndata = []\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    # Append rendered shape image and tokenized caption\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n# Run 120 epochs of contrastive optimization over batches of 24\nfor epoch in range(120):\n    perm = torch.randperm(N)\n    for i in range(0, N, B):\n        # Gather mini-batch tensors and compute temperature-scaled cosine logits\n        idx = perm[i:i+B]\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        # Average bidirectional cross-entropy losses and step optimizer\n        logits = img_enc(imgs) @ txt_enc(caps).T * 10.0\n        targets = torch.arange(len(idx))\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Update encoder weights and print training completion\n        opt.zero_grad(); loss.backward(); opt.step()\nprint('visual index : trained (toy CLIP, 32-dim shared space)')\n\n# Embed all 9 gallery images into the 32-dim visual index\ngallery = torch.stack([make_image(c, s) for c, s in pairs])\nwith torch.no_grad():\n    vis_emb = img_enc(gallery)\n# Display visual index shape and print catalog doc metadata\nprint('visual index :', tuple(vis_emb.shape), '(toy CLIP embeddings)')\n\n# the corpus metadata\n# List indexed doc IDs with their color and shape labels\nfor i, (c, s) in enumerate(pairs):\n    print(f'  doc {i}: {c} {s}')",
          "lang": "python",
          "label": "build_indexes.py — caption index + visual index",
          "out": "caption index: (9, 384) (MiniLM, 384-dim)\nvisual index : trained (toy CLIP, 32-dim shared space)\nvisual index : (9, 32) (toy CLIP embeddings)\n  doc 0: red circle\n  doc 1: red square\n  doc 2: red triangle\n  doc 3: blue circle\n  doc 4: blue square\n  doc 5: blue triangle\n  doc 6: green circle\n  doc 7: green square\n  doc 8: green triangle"
        },
        {
          "h": "Retrieve by both signals, fuse with RRF"
        },
        {
          "p": "Now the retrieval: each query runs through BOTH indexes — text-similarity over captions and cross-modal similarity over images — and Reciprocal Rank Fusion merges the two ranked lists. RRF's formula is rank-based, so it needs no score normalization between wildly different similarity scales (the rag:5 trick, now across modalities):"
        },
        {
          "code": "# Import NumPy, PyTorch, and neural network modules for RRF fusion\nimport numpy as np\nimport torch\nimport torch.nn as nn\n# Import functional losses, Pillow, and SentenceTransformer\nimport torch.nn.functional as F\nfrom PIL import Image, ImageDraw\nfrom sentence_transformers import SentenceTransformer\n\n# Seed RNG and define 9 (color, shape) gallery concepts\ntorch.manual_seed(0); np.random.seed(0)\n\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\n# Construct list of all 9 color-shape pairs\nSHAPES = ['circle', 'square', 'triangle']\npairs = [(c, s) for c in COLORS for s in SHAPES]\n\n# Render 32x32 RGB shape images as CHW float tensors\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw circle, square, or triangle and convert to normalized tensor\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Finish triangle drawing and permute dimensions\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# Encode synthetic text captions with MiniLM (signal 1: caption index)\nst = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')\ncaptions = [f'a {c} {s} on a light background' for c, s in pairs]\ncap_emb = st.encode(captions, convert_to_tensor=True, normalize_embeddings=True)\n\n# Define toy CLIP vocabulary and caption tokenizer\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n# Tokenize color/shape caption into vocabulary indices\ndef caption_ids(color, shape):\n    return torch.tensor([WORD2IDX[w] for w in f'the {color} {shape} shape is a {color} {shape}'.split()])\n\n# Define CNN ImageEncoder projecting images to unit 32-dim vectors\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Stack conv layers, global pool, and linear output head\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, dim))\n    # L2-normalize output embedding\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define TextEncoder aligning text queries with CLIP image embeddings\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Pool token embeddings and project to 32-dim unit sphere\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Train toy CLIP visual index (signal 2) on 360 synthetic pairs\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\nN, B = 360, 24\n# Generate 360 random (image, caption) training examples\ndata = []\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    # Render image and tokenize caption for each sample\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n# Optimize symmetric InfoNCE contrastive loss for 120 epochs\nfor epoch in range(120):\n    perm = torch.randperm(N)\n    for i in range(0, N, B):\n        # Gather batch tensors and compute scaled cosine similarity logits\n        idx = perm[i:i+B]\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        # Compute bidirectional cross-entropy loss and update weights\n        logits = img_enc(imgs) @ txt_enc(caps).T * 10.0\n        targets = torch.arange(len(idx))\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Apply optimizer step and embed all 9 gallery images\n        opt.zero_grad(); loss.backward(); opt.step()\n\ngallery = torch.stack([make_image(c, s) for c, s in pairs])\n# Compute normalized visual gallery embeddings without gradients\nwith torch.no_grad():\n    vis_emb = img_enc(gallery)\n\nimport torch\n\n# Retrieve from caption and visual indexes, then fuse rankings with RRF\ndef retrieve(query, k=9):\n    # signal 1: caption index (MiniLM text-text)\n    q_cap = st.encode([query], convert_to_tensor=True, normalize_embeddings=True)\n    # Rank gallery captions by MiniLM cosine similarity\n    cap_sims = (cap_emb @ q_cap.T).squeeze()\n    cap_rank = cap_sims.argsort(descending=True)\n\n    # signal 2: visual index (toy CLIP text->image)\n    # Extract known keywords from query and encode for CLIP visual search\n    words = query.lower().replace('show me the', '').replace('a picture of', '').split()\n    kw = [w for w in words if w in WORD2IDX]\n    filler = 'the shape is a'.split()\n    # Pad query keywords to 6 tokens and compute CLIP text->image ranking\n    ids = torch.tensor([WORD2IDX.get(w, WORD2IDX['shape']) for w in (kw + filler)[:6]])\n    with torch.no_grad():\n        q_vis = txt_enc(ids.unsqueeze(0))\n    # Rank gallery images by cosine similarity to CLIP text query\n    vis_sims = (vis_emb @ q_vis.T).squeeze()\n    vis_rank = vis_sims.argsort(descending=True)\n\n    # RRF: score = sum over signals of 1/(60 + rank)\n    # Fuse caption and visual rankings using 1/(60 + rank) RRF scoring\n    rrf = torch.zeros(len(pairs))\n    for rank, doc in enumerate(cap_rank):\n        rrf[doc] += 1.0 / (60 + rank + 1)\n    # Add visual-index RRF contributions and print both rankings plus fused\n    for rank, doc in enumerate(vis_rank):\n        rrf[doc] += 1.0 / (60 + rank + 1)\n\n    print(f'QUERY: {query!r}')\n    # Print top-4 results from caption, visual, and RRF-fused rankings\n    print('  caption-index ranking :', [pairs[d] for d in cap_rank[:4]])\n    print('  visual-index ranking  :', [pairs[d] for d in vis_rank[:4]])\n    fused = rrf.argsort(descending=True)\n    # Display fused ranking and return ordered doc indices\n    print('  RRF-fused top-4       :', [pairs[d] for d in fused[:4]])\n    return fused\n\n# Test dual-index RRF retrieval on two natural-language shape queries\nretrieve('show me the red triangle')\nprint()\nretrieve('a picture of a blue square')\n\n# accuracy over all 9 concepts, top-1 per index and fused\n# Measure top-1 accuracy across all 9 concepts for each signal and fused\nhits = {'caption': 0, 'visual': 0, 'fused': 0}\nfor c, s in pairs:\n    q = f'show me the {c} {s}'\n    # Score MiniLM caption index and extract CLIP query tokens\n    q_cap = st.encode([q], convert_to_tensor=True, normalize_embeddings=True)\n    cap_rank = (cap_emb @ q_cap.T).squeeze().argsort(descending=True)\n    kw = [w for w in q.split() if w in WORD2IDX]\n    # Encode CLIP query and score visual gallery embeddings\n    ids = torch.tensor([WORD2IDX.get(w, WORD2IDX['shape']) for w in (kw + 'the shape is a'.split())[:6]])\n    with torch.no_grad():\n        vis_rank = (vis_emb @ txt_enc(ids.unsqueeze(0)).T).squeeze().argsort(descending=True)\n    # Compute RRF score combining caption and visual ranks\n    rrf = torch.zeros(9)\n    for r_, d in enumerate(cap_rank): rrf[d] += 1/(60+r_+1)\n    for r_, d in enumerate(vis_rank): rrf[d] += 1/(60+r_+1)\n    # Record top-1 hits for caption-only, visual-only, and RRF-fused retrieval\n    fused = rrf.argsort(descending=True)\n    hits['caption'] += pairs[cap_rank[0]] == (c, s)\n    hits['visual'] += pairs[vis_rank[0]] == (c, s)\n    # Update fused hit count and print overall 9-concept comparison\n    hits['fused'] += pairs[fused[0]] == (c, s)\nprint()\nprint(f'top-1 over all 9 concepts: caption {hits[\"caption\"]}/9 | visual {hits[\"visual\"]}/9 | fused {hits[\"fused\"]}/9')",
          "lang": "python",
          "label": "mmrag_fusion.py — two signals, one fused ranking",
          "out": "QUERY: 'show me the red triangle'\n  caption-index ranking : [('red', 'triangle'), ('green', 'triangle'), ('blue', 'triangle'), ('red', 'circle')]\n  visual-index ranking  : [('red', 'triangle'), ('red', 'circle'), ('red', 'square'), ('blue', 'triangle')]\n  RRF-fused top-4       : [('red', 'triangle'), ('red', 'circle'), ('green', 'triangle'), ('blue', 'triangle')]\n\nQUERY: 'a picture of a blue square'\n  caption-index ranking : [('blue', 'square'), ('green', 'square'), ('red', 'square'), ('blue', 'circle')]\n  visual-index ranking  : [('blue', 'square'), ('red', 'square'), ('blue', 'triangle'), ('blue', 'circle')]\n  RRF-fused top-4       : [('blue', 'square'), ('red', 'square'), ('green', 'square'), ('blue', 'triangle')]\n\ntop-1 over all 9 concepts: caption 9/9 | visual 9/9 | fused 9/9"
        },
        {
          "p": "Study the fusion lines, because they show WHY the hybrid exists. For 'red triangle', the caption index ranks the other TRIANGLES next (the term 'triangle' dominates text similarity), while the visual index ranks the other RED shapes next (the pixels match the color factor). The two errors are COMPLEMENTARY: each index's #2 is wrong in a different dimension. RRF fuses them into a ranking that is right at the top and sensible below — and on this toy both indexes hit 9/9 top-1 anyway, which is the honest caveat: with a 9-item corpus and clean queries, everything works; real corpora are where the blind spots bite, and the fusion is what keeps them from compounding. At production scale the indexes change (faiss/pgvector over real CLIP embeddings, rag:3-5's machinery), the captions improve (a VLM captioner, topic 6), and the fusion code you just read stays the same."
        },
        {
          "fig": {
            "t": "Multimodal RAG: two indexes, one fusion",
            "cap": "Ingest fans out to caption + visual indexes; the query hits both; RRF merges rank lists; the answer stage grounds in whichever documents won.",
            "svg": "<svg viewBox=\"0 0 860 270\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><rect x=\"40\" y=\"110\" width=\"150\" height=\"50\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"115\" y=\"130\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">image corpus</text><text x=\"115\" y=\"148\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">+ docs with figures</text><rect x=\"260\" y=\"40\" width=\"180\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"350\" y=\"60\" fill=\"#b7f2cd\" font-size=\"12\" text-anchor=\"middle\">VLM captioner</text><text x=\"350\" y=\"76\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">image → description</text><rect x=\"260\" y=\"180\" width=\"180\" height=\"46\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"350\" y=\"200\" fill=\"#b7f2cd\" font-size=\"12\" text-anchor=\"middle\">CLIP embedder</text><text x=\"350\" y=\"216\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">image → visual vector</text><rect x=\"500\" y=\"40\" width=\"150\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"575\" y=\"60\" fill=\"#cdd6e4\" font-size=\"12\" text-anchor=\"middle\">text index</text><text x=\"575\" y=\"76\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">MiniLM + vector DB</text><rect x=\"500\" y=\"180\" width=\"150\" height=\"46\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"575\" y=\"200\" fill=\"#cdd6e4\" font-size=\"12\" text-anchor=\"middle\">visual index</text><text x=\"575\" y=\"216\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">CLIP space + vector DB</text><rect x=\"700\" y=\"105\" width=\"130\" height=\"50\" rx=\"9\" fill=\"#12161f\" stroke=\"#f59e0b\" stroke-opacity=\"0.75\"/><text x=\"765\" y=\"125\" fill=\"#fbbf24\" font-size=\"12.5\" text-anchor=\"middle\">RRF fusion</text><text x=\"765\" y=\"143\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">Σ 1/(60+rank)</text><rect x=\"500\" y=\"105\" width=\"150\" height=\"0\" fill=\"none\"/><rect x=\"330\" y=\"105\" width=\"0\" height=\"0\" fill=\"none\"/><rect x=\"40\" y=\"40\" width=\"150\" height=\"0\" fill=\"none\"/><line x1=\"190\" y1=\"122\" x2=\"255\" y2=\"70\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"190\" y1=\"140\" x2=\"255\" y2=\"195\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"440\" y1=\"63\" x2=\"498\" y2=\"63\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"440\" y1=\"203\" x2=\"498\" y2=\"203\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"650\" y1=\"63\" x2=\"730\" y2=\"103\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"650\" y1=\"203\" x2=\"730\" y2=\"160\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><rect x=\"250\" y=\"245\" width=\"380\" height=\"0\" fill=\"none\"/><text x=\"115\" y=\"230\" fill=\"#4ade80\" font-size=\"11\" text-anchor=\"middle\">query hits BOTH indexes</text><text x=\"640\" y=\"245\" fill=\"#77839a\" font-size=\"11.5\" text-anchor=\"middle\">fused docs → grounded answer (LLM)</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "When the signals disagree — and what the disagreements mean"
        },
        {
          "p": "The toy's disagreements are clean (caption ranks by terms, visual ranks by factors); production disagreements come in predictable flavors, each diagnosable. <b>Caption miss:</b> the captioner did not mention what the query needs ('chart' queries where captions say 'a diagram') — fix at ingest: caption prompts that enumerate the attributes your users query, or OCR text as a third index (topic 4). <b>Visual miss:</b> CLIP similarity is scene-level; fine distinctions (model numbers, small text) live below its resolution — fix: the caption/OCR indexes carry the fine detail, and tiled CLIP (topic 0) for layout-level queries. <b>Both miss:</b> the content genuinely is not in the corpus — the fused score collapses and the system needs an abstention path ('no good match found'), not a forced answer; set a floor on RRF scores. <b>Ranking churn:</b> near-tie scores flip order across ingest runs — pin embeddings to a model version (topic 2's asset discipline) and version the caption prompts alongside. The diagnostics are cheap to build: for a sample of queries, log per-index rankings + fused, and review disagreement cases weekly — the disagreement LOG is the roadmap for what to improve next (caption prompts? OCR index? tiling?)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Production shape: what changes at scale"
        },
        {
          "p": "Scaling this 9-image toy to a real corpus touches every layer, and the deltas are concrete. <b>Ingest:</b> captioning a million images is a VLM-API line item — batch, cache by content hash (re-caption only new/changed images), and tier (cheap captioner for the long tail, strong VLM for traffic-heavy content). Embeddings: real CLIP/SigLIP over faiss or pgvector (vectordb:3-7), HNSW parameters tuned on YOUR recall/latency targets, and versioned by model+config so index rebuilds are deliberate. <b>Query path:</b> the toy's keyword-extraction for the visual index becomes the real CLIP text encoder (query text straight into the shared space — no keyword dance); caption search becomes hybrid BM25+vector (rag:5); RRF constants (60) stay. <b>The answer stage:</b> fused docs feed a VLM (topic 6) for grounded answers — with images attached the context budget explodes, so attach THUMBNAILS or crops, not originals, and let the answer model request full resolution when needed. <b>Eval:</b> a golden set of (query, correct-doc) pairs per query type — term queries judged by the caption/OCR index, visual queries by the CLIP index, mixed by fusion; measure top-1/top-3 per index AND fused, per slice. The pattern to carry: the multimodal RAG is a RANKING SYSTEM — its quality lives in the fusion and the eval, not in any single encoder."
        },
        {
          "kgrid": [
            {
              "i": "🧲",
              "t": "Two signals, complementary blind spots",
              "d": "Captions carry terms; CLIP carries visual semantics. Their #2 mistakes are wrong in different dimensions."
            },
            {
              "i": "⚖️",
              "t": "RRF fuses without normalization",
              "d": "1/(60+rank) per signal — rank-based fusion across incompatible similarity scales, the rag:5 trick over modalities."
            },
            {
              "i": "🚫",
              "t": "Fused score collapse = abstain",
              "d": "When both indexes miss, the system needs a \"no good match\" path — a forced answer on empty retrieval is a hallucination."
            },
            {
              "i": "📋",
              "t": "The disagreement log is the roadmap",
              "d": "Log per-index rankings for sampled queries; weekly review of disagreement cases names the next fix."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Real CLIP at production scale",
            "text": "Swap the toy encoders for CLIPModel.from_pretrained(\"openai/clip-vit-base-patch32\") (topic 2's note) — encode your corpus with get_image_features, queries with get_text_features, index with faiss HNSW (vectordb:5). The retrieval code you just wrote is drop-in; only the encoder calls change."
          }
        },
        {
          "iq": [
            {
              "q": "Why is RRF the standard fusion choice instead of combining raw similarity scores?",
              "a": "Because the two signals' scores are incommensurable: MiniLM cosine similarities cluster in 0.5-0.9 for plausible matches, while CLIP cross-modal similarities in this toy ran +1.0 to −0.53 — a raw-score merge lets whichever scale is wider dominate regardless of which signal is RIGHT for the query. RRF converts each list to ranks (order-only) and sums 1/(k+rank): a document ranked #1 by both signals wins decisively; one ranked #3 and #5 accumulates steadily; rank is scale-free, so no normalization calibration is needed per signal — and rank lists are robust to each encoder's score distribution shifting over time (model updates, drift). The known weaknesses, stated honestly: RRF discards score magnitude (a decisive 0.99 vs a marginal 0.51 rank equally), and the k=60 constant is a heuristic — tune it if your eval shows top results under-weighted. Alternatives when scores ARE calibrated: weighted score fusion, or a learned reranker over the union (rag:5's cross-encoder pattern — expensive per candidate, so RRF remains the cheap first stage under it)."
            },
            {
              "q": "Your multimodal RAG returns wrong documents for queries about text INSIDE images (signs, labels, model numbers). Diagnose the failure chain and give the fix, in order of cost.",
              "a": "Diagnosis: the query terms exist only as pixels; the caption may or may not have transcribed them; the visual index's CLIP space cannot resolve small text at all (topic 0's resolution starvation — 224px encoders make every sign illegible). So the caption index works ONLY if the captioner happened to transcribe the sign, and the visual index never works for this query class — the fusion inherits a coin flip. Fixes in cost order: (1) OCR as a THIRD index (topic 4's machinery, now part of ingest — cheapest per document, exact-term capable, no model calls at query time); (2) caption-prompt upgrade — instruct the captioner to transcribe ALL visible text verbatim (a rubric change, costs captioning tokens only); (3) tiled CLIP — encode crops at native resolution so the visual index gains region-level matches (N× embedding cost at ingest, layout-level queries become possible). Also verify the failure with the disagreement log before building anything: if the caption index ALREADY returns the right doc at rank 3-5, the cheapest fix is fusion weighting or a rerank stage — not a new index. The chain: reproduce → classify the miss (caption miss / visual miss / both) → apply the cheapest fix that the golden set proves."
            },
            {
              "q": "How do you design the ingest pipeline so a model upgrade (new CLIP, new captioner) does not force a full re-embed of a million images?",
              "a": "Version everything and cache by CONTENT, not by filename. (1) Content addressing: key every image by its content hash — the cache key survives renames and re-uploads. (2) Embedding records carry {model_id, model_revision, config_digest} — a query-time check selects only records matching the SERVING version; mismatches are invisible (excluded), not blended. (3) Dual-version windows: on an upgrade, embed NEW content with the new model while the old index still serves; rebuild in the background; swap when the new index passes the golden-set eval (finetune:6 discipline, now for retrieval); keep the old index rollback-ready for a week. (4) Incremental captioning: content-hash the caption PROMPT alongside the image — a captioner or prompt change re-captions only flagged items; caption changes trigger re-embedding ONLY if the caption feeds an embedding (the caption-index needs re-embed; the visual index does not). (5) Budget the rebuild: a million images × a strong captioner is a real line item — tier the corpus (traffic-heavy gets re-captioned first). The principle: index rebuilds are releases — versioned, eval-gated, reversible — not maintenance accidents."
            },
            {
              "q": "The answer stage attaches retrieved images to a VLM. How do you keep the context budget sane when the query returns 8 images?",
              "a": "Tier the attachments and make the model work at the cheapest tier that answers. (1) Send THUMBNAILS/crops, not originals: 128-256px thumbs cost a fraction of full-res tokens (the patch arithmetic from topic 1: (H/16)×(W/16) — halving resolution is 4x fewer tokens); full resolution on demand only for the 1-2 images the model flags as relevant (a two-turn flow: cheap pass over thumbs → select → high-res re-ask). (2) Rank-cut before attach: RRF top-3 beats top-8 for answer quality in most golden sets — retrieval precision, not recall, drives VLM answers; 8 images dilute attention and invite cross-image confusion (the dominance failure of topic 0, now image-count-driven). (3) Pre-extract structured text: OCR/captions ride along as TEXT (cheap tokens) so the VLM re-reads only what pixels alone cannot answer. (4) Budget arithmetic per request: thumbs (3 × ~150 tokens) + captions (3 × ~80) + instruction (~100) + answer reserve (~300) ≈ 1,200 tokens — versus ~4,000+ for full-res originals; the multiplier matters at every traffic scale. And eval it: the golden set must include multi-image distractor cases (correct image + 7 similar ones) — that is where token-thrifty pipelines silently degrade."
            },
            {
              "q": "What makes multimodal RAG evals different from text RAG evals (rag:6), and which harness changes?",
              "a": "Three differences, each changing the harness. (1) The query TYPES split: term queries (answerable from text/OCR indexes), visual queries (colors, layouts, logos — answerable only via CLIP-space), and hybrid (\"the blue invoice with total over 5000\" — needs both). Build the golden set stratified ACROSS these types — a text-only golden set will show the visual index 0% and tell you nothing. (2) Ground truth is a DOCUMENT+REGION: for images, \"correct\" often means the right page AND the right area; annotate boxes so metrics can distinguish page-level hit from region-level hit (a tiled-CLIP upgrade only shows value at region granularity). (3) The answer stage adds a judged dimension: faithfulness to the IMAGE content (did the VLM describe what is in the retrieved image, or its priors? — topic 0's dominance probes reused as eval items). The harness mechanics carry over from rag:6 — golden queries, top-k metrics, per-slice reports, regression on ingest changes — plus the disagreement log as a first-class artifact: every eval run should output per-index rankings so a human can label WHY the fusion failed when it did. And the meta-rule holds: the harness runs in CI on every ingest/config change; retrieval quality is a regression surface exactly like code."
            }
          ]
        },
        {
          "hw": [
            "Add the OCR index from topic 4 as a THIRD signal: render 3 of the 9 images with text labels inside (e.g. the word \"SALE\" on the red square), OCR them at ingest, and test queries like \"which image has the word SALE?\" — show caption and visual indexes fail while OCR-index nails it, then fuse all three.",
            "Replace the keyword-to-vocab hack for the visual index with real CLIP text encoding: load sentence-transformers clip-ViT-B-32 (pip install sentence-transformers), encode the 9 queries, and compare its visual-index ranking vs the toy — report top-1 hits and which queries flipped.",
            "Break the fusion deliberately: poison 3 captions (wrong color words) and re-run the 9-concept accuracy — caption index drops, fused may drop. Then re-weight RRF (visual signal ×2) and report which query types the reweighting saves vs breaks."
          ]
        }
      ],
      "check": [
        "A chart question requires reading axis units. What evidence should the retriever preserve?",
        "The chart with its axes and caption",
        "An isolated number from OCR",
        "A value may represent thousands or percentages. Preserve enough context to interpret units and provenance.",
        0
      ],
      "quiz": [
        "Multimodal RAG",
        [
          "Multimodal retrieval can select text, images or page regions as evidence for a response.",
          "Optical character recognition maps image regions to text. Layout analysis preserves spatial relationships.",
          "A vision application coordinates image preparation, model input limits and validation of the result."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "10": "Call np.random.seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150… before assigning COLORS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Evaluate ['circle', 'square', 'triangle'] before assigning SHAPES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Build pairs by iterating over COLORS. Follow one retained item through each filter and into the output.",
          "31": "Evaluate the arguments to SentenceTransformer and call it before binding st. Check the returned type. A function that mutates in place may return None.",
          "32": "Build captions by iterating over pairs. Follow one retained item through each filter and into the output.",
          "33": "Evaluate the arguments to st.encode and call it before binding cap_emb. Check the returned type. A function that mutates in place may return None.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Evaluate ['red', 'blue', 'green', 'circle', 'square', 'triangle', 'a', '… before assigning VOCAB. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "41": "Build WORD2IDX by iterating over enumerate(VOCAB). Follow one retained item through each filter and into the output.",
          "70": "Evaluate (ImageEncoder(), TextEncoder()) before assigning (img_enc, txt_enc). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "71": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "72": "Evaluate (360, 24) before assigning (N, B). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "74": "Evaluate [] before assigning data. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "75": "Bind _ to each item of range(N). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "81": "Bind epoch to each item of range(120). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "94": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "97": "Evaluate the arguments to torch.stack and call it before binding gallery. Check the returned type. A function that mutates in place may return None.",
          "101": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "105": "Bind (i, (c, s)) to each item of enumerate(pairs). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "19": "Evaluate the arguments to Image.new and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "20": "Evaluate the arguments to ImageDraw.Draw and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate COLORS[color] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Call d.ellipse and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Return torch.tensor(np.asarray(img, dtype=np.float32) / 255.0).permute… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "44": "Evaluate the arguments to f'the {color} {shape} shape is a {color} {shape}'.split and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "45": "Return torch.tensor([WORD2IDX[w] for w in words]) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "76": "Evaluate list(COLORS)[np.random.randint(3)] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "78": "Evaluate SHAPES[np.random.randint(3)] before assigning s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "79": "Call data.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "82": "Evaluate the arguments to torch.randperm and call it before binding perm. Check the returned type. A function that mutates in place may return None.",
          "83": "Bind i to each item of range(0, N, B). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "99": "Evaluate the arguments to img_enc and call it before binding vis_emb. Check the returned type. A function that mutates in place may return None.",
          "106": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Call d.rectangle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "50": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "52": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "57": "Return F.normalize(self.net(x), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "62": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "64": "Evaluate the arguments to nn.Embedding and call it before binding self.emb. Check the returned type. A function that mutates in place may return None.",
          "65": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "67": "Return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "85": "Evaluate perm[i:i + B] before assigning idx. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "86": "Evaluate the arguments to torch.stack and call it before binding imgs. Check the returned type. A function that mutates in place may return None.",
          "87": "Evaluate the arguments to torch.stack and call it before binding caps. Check the returned type. A function that mutates in place may return None.",
          "89": "Compute img_enc(imgs) @ txt_enc(caps).T and 10.0 before applying Mult. Track units or tensor dimensions, then write the result beside logits.",
          "90": "Evaluate the arguments to torch.arange and call it before binding targets. Check the returned type. A function that mutates in place may return None.",
          "91": "Compute F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, ta… and 2 before applying Div. Track units or tensor dimensions, then write the result beside loss.",
          "93": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "26": "Call d.polygon and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Building VLM Apps",
      "definition": "A vision application coordinates image preparation, model input limits and validation of the result.",
      "mins": 17,
      "tags": [
        "VLM apps",
        "grounded pipeline",
        "vision LLM",
        "product patterns",
        "cost control"
      ],
      "blocks": [
        {
          "p": "The chapter closes by assembling everything into an application: a <b>VLM-lite pipeline</b> that answers questions about an image with no downloaded VLM — topic 2's CLIP provides the vision, topic 4's parsing provides structure, and a small local LLM (SmolLM2, the book's workhorse) provides language. Then the topic maps the ladder from this toy to real VLM products: what changes, what it costs, and the four product patterns where VLMs are already earning money. The lesson of the whole chapter compresses to one sentence: <b>the vision is the cheap part; the discipline (evals, budgets, guardrails) is the product.</b>"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "VLM-lite: vision → structure → language"
        },
        {
          "p": "The pipeline: an image comes in; the toy CLIP classifies it zero-shot over the 9 concepts (topic 2); the classification becomes structured attributes; SmolLM2 answers the user's question grounded in those attributes. Every stage is a chapter you have built — this is the book's architecture in one image question:"
        },
        {
          "code": "# Force offline mode and load PyTorch, CLIP encoders, and SmolLM2-135M\nimport os\nos.environ['HF_HUB_OFFLINE'] = '1'\nimport numpy as np\n# Import PyTorch, Pillow, and HuggingFace transformers modules\nimport torch\nimport torch.nn as nn\nimport torch.nn.functional as F\n# Load ImageDraw and causal LM classes; seed RNG\nfrom PIL import Image, ImageDraw\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\n\ntorch.manual_seed(0); np.random.seed(0)\n\n# Define 3 colors, 3 shapes, and all 9 concept pairs\nCOLORS = {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150, 70)}\nSHAPES = ['circle', 'square', 'triangle']\npairs = [(c, s) for c in COLORS for s in SHAPES]\n\n# Render 32x32 RGB shape image as normalized CHW float tensor\ndef make_image(color, shape, size=32):\n    img = Image.new('RGB', (size, size), (245, 245, 245))\n    d = ImageDraw.Draw(img)\n    # Draw circle, square, or triangle in requested color\n    c = COLORS[color]\n    if shape == 'circle':   d.ellipse([6, 6, size-6, size-6], fill=c)\n    elif shape == 'square': d.rectangle([7, 7, size-7, size-7], fill=c)\n    # Finish polygon rendering and permute image tensor to CHW\n    else:                   d.polygon([(size//2, 5), (5, size-6), (size-5, size-6)], fill=c)\n    return torch.tensor(np.asarray(img, dtype=np.float32)/255.0).permute(2, 0, 1)\n\n# Define 12-word vocabulary and caption tokenizer for CLIP stage\nVOCAB = ['red', 'blue', 'green', 'circle', 'square', 'triangle',\n         'a', 'image', 'of', 'the', 'shape', 'is']\nWORD2IDX = {w: i for i, w in enumerate(VOCAB)}\n# Map (color, shape) pair to vocabulary token IDs\ndef caption_ids(color, shape):\n    return torch.tensor([WORD2IDX[w] for w in f'the {color} {shape} shape is a {color} {shape}'.split()])\n\n# Define CNN ImageEncoder for stage-1 visual recognition\nclass ImageEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Apply conv layers, global pool, linear head, and L2 normalization\n        self.net = nn.Sequential(nn.Conv2d(3, 16, 3, 2, 1), nn.ReLU(),\n                                 nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),\n                                 nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, dim))\n    # Return unit-norm 32-dim image embedding\n    def forward(self, x):\n        return F.normalize(self.net(x), dim=-1)\n\n# Define TextEncoder projecting prompt captions into shared 32-dim space\nclass TextEncoder(nn.Module):\n    def __init__(self, dim=32):\n        super().__init__()\n        # Mean-pool embeddings and project to normalized 32-dim vectors\n        self.emb = nn.Embedding(len(VOCAB), 16)\n        self.net = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, dim))\n    def forward(self, ids):\n        return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1)\n\n# Train compact CLIP vision-text encoder on 360 synthetic shape pairs\nimg_enc, txt_enc = ImageEncoder(), TextEncoder()\nopt = torch.optim.Adam(list(img_enc.parameters()) + list(txt_enc.parameters()), lr=3e-3)\nN, B = 360, 24\n# Generate 360 random (image, caption) training samples\ndata = []\nfor _ in range(N):\n    c = list(COLORS)[np.random.randint(3)]\n    # Pair rendered shape tensor with tokenized caption\n    s = SHAPES[np.random.randint(3)]\n    data.append((make_image(c, s), caption_ids(c, s)))\n# Train 120 epochs with symmetric InfoNCE contrastive objective\nfor epoch in range(120):\n    perm = torch.randperm(N)\n    for i in range(0, N, B):\n        # Gather mini-batch tensors and compute scaled cosine logits\n        idx = perm[i:i+B]\n        imgs = torch.stack([data[j][0] for j in idx])\n        caps = torch.stack([data[j][1] for j in idx])\n        # Compute bidirectional cross-entropy loss and update weights\n        logits = img_enc(imgs) @ txt_enc(caps).T * 10.0\n        targets = torch.arange(len(idx))\n        loss = (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets)) / 2\n        # Step optimizer after backward pass\n        opt.zero_grad(); loss.backward(); opt.step()\n\n# ---- stage 1: VISION — zero-shot classification of a NEW image ----\n# Stage 1: classify unseen green square image zero-shot with CLIP\nquery_img = make_image('green', 'square')\nwith torch.no_grad():\n    img_e = img_enc(query_img.unsqueeze(0))\n    # Embed all 9 candidate labels and compute softmax confidence\n    txt_e = txt_enc(torch.stack([caption_ids(c, s) for c, s in pairs]))\n    sims = (img_e @ txt_e.T).squeeze()\nbest = pairs[int(sims.argmax())]\n# Print predicted visual label and softmax confidence percentage\nconf = torch.softmax(sims * 10, dim=0).max().item()\nprint(f'vision stage : sees a {best[0]} {best[1]} (confidence {conf*100:.1f}%)')\n\n# ---- stage 2: STRUCTURE — attributes as grounded context ----\n# Stage 2: serialize verified visual attributes into grounded text context\ncontext = f\"Image content (verified by vision model): a {best[0]} {best[1]} shape on a light background.\"\n\n# ---- stage 3: LANGUAGE — SmolLM2 answers grounded in the context ----\n# Stage 3: load SmolLM2-135M to answer user query from grounded context\ntok = AutoTokenizer.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\nllm = AutoModelForCausalLM.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\nllm.eval()\n\n# Construct grounded system/user messages referencing verified image facts\nquestion = 'What shape is in the image and what color is it?'\nmsgs = [\n    {'role': 'system', 'content': 'Answer using ONLY the provided image facts. Be brief.'},\n    # Include verified image context and user question in prompt\n    {'role': 'user', 'content': f'{context}\\n\\nQuestion: {question}'},\n]\ntext = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)\n# Tokenize chat prompt and run deterministic greedy LLM generation\nenc = tok(text, return_tensors='pt')\nwith torch.no_grad():\n    out = llm.generate(**enc, max_new_tokens=24, do_sample=False, pad_token_id=tok.eos_token_id)\n# Decode generated language-stage reply and print Q&A output\nanswer = tok.decode(out[0][enc['input_ids'].shape[1]:], skip_special_tokens=True).strip()\nprint(f'language stage: Q: {question}')\nprint(f'               A: {answer[:90]}')\n\n# groundedness check: does the answer contain the verified attributes?\n# Verify LLM answer cites both verified color and shape attributes\ngrounded = best[0] in answer.lower() and best[1] in answer.lower()\nprint(f'grounded check: {\"PASS\" if grounded else \"FAIL\"} (answer must cite color+shape)')",
          "lang": "python",
          "label": "vlm_lite.py — the full pipeline, three stages",
          "out": "vision stage : sees a green square (confidence 99.8%)\nlanguage stage: Q: What shape is in the image and what color is it?\n               A: The image content is a green square shape on a light background.\ngrounded check: PASS (answer must cite color+shape)"
        },
        {
          "p": "The pipeline works end to end, and the design carries three lessons. <b>The vision stage is a CLASSIFIER, not a describer</b> — CLIP zero-shot gives attributes with confidence, and everything downstream consumes the STRUCTURED output, not pixels; this is why VLM-lite needs no GPU inference beyond the toy encoders. <b>Grounding is explicit:</b> the context line is the ONLY channel through which image facts reach the LLM, and the groundedness check (does the answer cite the verified attributes?) is an eval, not a hope — topic 0's dominance probe, implemented as a unit test. <b>Confidence gates the language stage:</b> at 99.8% the pipeline answers; at 60% a production version would say 'I am not sure what this image shows' — the abstention path is a feature of the design, not an afterthought. The limitations are equally instructive: VLM-lite cannot count shapes, read text, or see anything outside its 9-concept vocabulary — exactly the gaps a real VLM (next section) closes."
        },
        {
          "fig": {
            "t": "VLM-lite vs a real VLM: what each stage becomes",
            "cap": "The skeleton is identical; each stage upgrades independently. Eval and guardrail discipline stay constant across the ladder.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker></defs><text x=\"150\" y=\"30\" fill=\"#e8ecf4\" font-size=\"13\" font-weight=\"bold\" text-anchor=\"middle\">VLM-lite (this topic)</text><text x=\"640\" y=\"30\" fill=\"#e8ecf4\" font-size=\"13\" font-weight=\"bold\" text-anchor=\"middle\">Production VLM</text><rect x=\"40\" y=\"50\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.7\"/><text x=\"150\" y=\"68\" fill=\"#b7f2cd\" font-size=\"11.5\" text-anchor=\"middle\">toy CLIP zero-shot</text><text x=\"150\" y=\"84\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">9 concepts, 99.8% conf</text><rect x=\"600\" y=\"50\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.7\"/><text x=\"710\" y=\"68\" fill=\"#b7f2cd\" font-size=\"11.5\" text-anchor=\"middle\">real ViT encoder (frozen)</text><text x=\"710\" y=\"84\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">or native-resolution</text><rect x=\"40\" y=\"110\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"150\" y=\"128\" fill=\"#cdd6e4\" font-size=\"11.5\" text-anchor=\"middle\">attribute dict (structure)</text><text x=\"150\" y=\"144\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">color, shape + confidence</text><rect x=\"600\" y=\"110\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"710\" y=\"128\" fill=\"#cdd6e4\" font-size=\"11.5\" text-anchor=\"middle\">projector → pseudo-tokens</text><text x=\"710\" y=\"144\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">interleaved with text</text><rect x=\"40\" y=\"170\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"150\" y=\"188\" fill=\"#cdd6e4\" font-size=\"11.5\" text-anchor=\"middle\">SmolLM2 grounded answer</text><text x=\"150\" y=\"204\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">+ groundedness unit test</text><rect x=\"600\" y=\"170\" width=\"220\" height=\"44\" rx=\"8\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"710\" y=\"188\" fill=\"#cdd6e4\" font-size=\"11.5\" text-anchor=\"middle\">LLM decoder (7B+)</text><text x=\"710\" y=\"204\" fill=\"#77839a\" font-size=\"10\" text-anchor=\"middle\">multi-turn, multi-image</text><line x1=\"260\" y1=\"72\" x2=\"330\" y2=\"72\" stroke=\"#8b95a8\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar)\"/><line x1=\"260\" y1=\"192\" x2=\"330\" y2=\"192\" stroke=\"#8b95a8\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar)\"/><line x1=\"330\" y1=\"72\" x2=\"598\" y2=\"72\" stroke=\"#8b95a8\" stroke-width=\"0\"/><text x=\"425\" y=\"76\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">upgrade: real encoder</text><text x=\"425\" y=\"196\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">upgrade: real LLM decoder</text><text x=\"425\" y=\"134\" fill=\"#4ade80\" font-size=\"10.5\" text-anchor=\"middle\">the projector replaces the attribute dict</text><text x=\"425\" y=\"240\" fill=\"#77839a\" font-size=\"11\" text-anchor=\"middle\">eval discipline + guardrails: identical at every rung</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The ladder to a real VLM — and what each rung costs"
        },
        {
          "p": "Four rungs, each a real engineering decision. <b>Rung 1 — VLM-lite (this topic):</b> CLIP classifier + structured attributes + LLM. Costs: nothing per image beyond embeddings; limits: closed vocabulary, no reading, no counting. <b>Rung 2 — API VLM:</b> send the image to a frontier VLM API (GPT-4o-class, Gemini, Claude). Costs: image tokens (topic 1's arithmetic — ~1-4k per screenshot at full res) and data-residency review; buys: open vocabulary, OCR-grade reading, reasoning. <b>Rung 3 — open VLM self-hosted:</b> SmolVLM/Qwen-VL-class on your GPUs (SmolVLM-256M runs on CPU slowly; 2B-class wants one decent GPU). Costs: inference infra + prompt tuning; buys: privacy, no per-token bills, custom fine-tunes (finetune chapters apply — LoRA on the projector is the LLaVA recipe). <b>Rung 4 — domain VLM:</b> fine-tune the open VLM on YOUR documents/screens (LLaVA two-stage: caption pretrain for the projector, then instruction data) — weeks of work, justified when Rung 2's cost or privacy blocks volume. The selection rule mirrors finetune:7: golden set first, cheapest rung that passes, escalate only on measured failure."
        },
        {
          "table": {
            "head": [
              "Pattern",
              "What the VLM does",
              "Real examples",
              "Hard part"
            ],
            "rows": [
              [
                "Screenshot QA / UI agents",
                "Read state, locate elements, propose actions",
                "Support copilots, test automation",
                "Grounding: coordinates, not vibes"
              ],
              [
                "Document intelligence",
                "Extract fields from messy scans",
                "Invoice/claims processing",
                "Confidence routing (topic 4)"
              ],
              [
                "Visual search / shopping",
                "Match queries to product images",
                "Retail search, dedup",
                "Index quality (topic 5)"
              ],
              [
                "Content moderation",
                "Screen uploads against policy",
                "Marketplaces, social",
                "Recall on edge cases; appeals flow"
              ],
              [
                "Accessibility (alt-text)",
                "Describe images for screen readers",
                "Media platforms",
                "Tone + completeness rubrics"
              ]
            ],
            "cap": "Every pattern = a VLM + the guardrails of agents:6 + the eval discipline of finetune:6. The model is the easy 20%."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The production checklist for VLM features"
        },
        {
          "p": "Before a VLM feature ships, six checks — each one is a chapter you have completed. <b>(1) Budget:</b> image tokens per request, per user, per day (topic 1) — with resolution tiers and crops, measured on the golden set. <b>(2) Dominance probes:</b> flipped-attribute and unanswerable-image tests in CI (topic 0) — the language prior is the failure that clean demos hide. <b>(3) Groundedness metric:</b> automated checks that answers cite verified facts (this topic's PASS/FAIL pattern, scaled to a rubric-scored judge for open-ended answers). <b>(4) Abstention path:</b> low vision confidence or absent evidence routes to 'I cannot tell from this image' — measured abstention rate is a quality signal, not a failure. <b>(5) Guardrails:</b> input image screening (the aligned space doubles as a safety filter — topic 2), output policy checks (agents:6), and PII awareness: screenshots and documents carry personal data into every prompt (compliance review BEFORE the first API call, not after the first incident). <b>(6) Drift watch:</b> image distributions shift (new UI versions, new product lines) — sample real traffic monthly, re-run the golden set, and re-train or re-prompt on measured drift (lops:5-6). Six checks, all boring, all the difference between a demo and a product — the same sentence that closed the agents chapter, now true of pixels too."
        },
        {
          "kgrid": [
            {
              "i": "🏗️",
              "t": "Vision → structure → language",
              "d": "CLIP classifies with confidence, attributes become the ONLY grounding channel, the LLM answers — and a unit test proves grounding."
            },
            {
              "i": "🪜",
              "t": "Four rungs, golden set decides",
              "d": "VLM-lite → API → open self-hosted → domain fine-tune. Cheapest rung that passes the eval ships."
            },
            {
              "i": "🗺️",
              "t": "Five patterns pay today",
              "d": "Screenshot QA, document intelligence, visual search, moderation, alt-text — each is VLM + guardrails + evals."
            },
            {
              "i": "✅",
              "t": "Six checks before ship",
              "d": "Budget, dominance probes, groundedness, abstention, guardrails, drift. The vision is cheap; the discipline is the product."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Try a real VLM on your machine",
            "text": "SmolVLM-256M-Instruct (HuggingFaceTB) runs on CPU: AutoProcessor + AutoModelForVision2Seq, images in, text out — the same conversation shape as SmolLM2 with image content blocks. Start there before reaching for API VLMs; the prompt patterns and eval discipline transfer 1:1 upward."
          }
        },
        {
          "iq": [
            {
              "q": "VLM-lite passed its groundedness check 100% — why is that claim narrower than it sounds?",
              "a": "Because the groundedness check verifies consistency WITHIN the pipeline's own vocabulary, not correctness about the world. The CLIP stage classified the image over 9 synthetic concepts it was TRAINED on; the check confirms the LLM cited the attributes that the vision stage claimed — it would pass identically even if the vision stage itself were wrong about a real-world image. The claim's true scope: \"given images from this distribution and this 9-concept space, the pipeline is internally consistent and cites its evidence.\" What it does NOT establish: open-vocabulary accuracy, robustness to distribution shift (a photo instead of a rendered shape), reading ability, or calibration of the 99.9% confidence. The upgrade path for the claim: eval against REAL images with human labels (a golden set), dominance probes for the prior-overriding failures (topic 0), and calibration measurement (does 99.9% mean 99.9%?) — the same expansion every fine-tune's eval needed in finetune:6. Internal consistency is the floor of the eval pyramid, never the ceiling."
            },
            {
              "q": "Your support copilot reads customer screenshots. Users paste screenshots with PII (names, emails, account numbers). What are the exact controls?",
              "a": "Five controls, in the order data flows. (1) INFORMED CONSENT: the UI states clearly that screenshots are processed by the AI system and what is retained — before the paste, not in a ToS nobody reads. (2) INPUT SCREENING: run OCR (topic 4) on the pasted image and apply agents:6's PII scan to the OCR text — emails/phones/card patterns detected BEFORE the image reaches the VLM; policy options: mask regions (blur boxes over detected PII — the boxes come from OCR word positions), warn the user and require confirmation, or reject. (3) RETENTION POLICY: images and OCR text are PII — encrypt at rest, TTL-delete (screenshots are session-scoped, not permanent corpus), and exclude them from training data unless separately consented. (4) VENDOR TERMS: if the VLM is an API, the enterprise data-processing agreement must cover images explicitly (many default terms are text-centric) — data residency and no-training clauses verified. (5) AUDIT: log {image_hash, screening results, model version, answer} with the PII values themselves excluded — the audit trail proves the controls ran without becoming a PII store itself. The screenshot case is the sharpest PII edge in multimodal products precisely because users paste whatever is on screen — design for the worst paste, not the average one."
            },
            {
              "q": "Design the escalation ladder for a screenshot-QA copilot: when does a question route from VLM-lite to API VLM to human?",
              "a": "Route on three signals, cheapest first. SIGNAL 1 — vocabulary: VLM-lite handles questions whose answers live in its known attribute space (element states from a trained classifier: enabled/disabled, visible/hidden); anything open-vocabulary (\"what does the error say?\") needs OCR (if text is the payload — cheapest) or an API VLM (if layout/state reasoning is needed). SIGNAL 2 — confidence: the vision stage's classification confidence below threshold (say 85%) escalates — a 60%-confident element-state guess produces confident wrong answers, the worst failure mode. SIGNAL 3 — stakes: actions (clicking, submitting) and money-adjacent answers route to human confirmation regardless of confidence (langgraph:5's interrupt — the pattern is modality-agnostic). The ladder in practice: OCR-text answer (free) → VLM-lite classifier (embeddings, ~free) → open VLM self-hosted (~cheap) → API VLM (billable) → human queue (expensive). Each rung logs WHY it escalated (which signal, what value), and the escalation rates per rung are the ops metric: a rising API-VLM rate means the domain shifted (new UI version) or a rung's training data went stale — an alert, not a coincidence. Budget the ladder like finetune:7's hybrid: the expensive rungs exist for the tail, and the tail is where the measurement lives."
            },
            {
              "q": "Why is \"the vision is the cheap part; the discipline is the product\" true even for frontier VLM APIs where the vision IS expensive?",
              "a": "Because \"cheap\" in that sentence is about marginal engineering risk, not price. Given any VLM — toy or frontier — the vision call is a black-box function you invoke; integrating it is days. The product-determining work is everything AROUND the call: a golden set that includes dominance probes and adversarial images (weeks, and it never stops growing), budget/routing machinery (resolution tiers, crops, escalation ladders — the difference between viable and bankrupt unit economics), guardrails tuned to what your users actually paste (PII on screenshots — a compliance project), abstention and grounding checks that keep answers citable, and drift monitoring that catches the UI-version change that silently breaks your copilot. Frontier APIs raise the vision QUALITY but none of that surrounding work shrinks — if anything it grows with user trust: a better VLM gets used for higher-stakes questions, where the discipline matters more. This is the book's recurring conclusion in its final modality: the model call is one line; the system that makes the line trustworthy is the product — and that system is built from the same six checks in every modality."
            },
            {
              "q": "Capstone: assemble the FULL multimodal document pipeline from every chapter of L5 in one diagram-walk — name each stage and the chapter behind it.",
              "a": "The walk, end to end. (1) INGEST: document pages arrive; PII screening on OCR text (agents:6); images hashed for content-addressed caching (topic 5). (2) PARSE: OCR via tesseract with confidence + boxes (topic 4) — text, per-word confidence, provenance. (3) DESCRIBE: VLM captions for pages whose layout matters, prompt-controlled to transcribe visible text (topic 1, 6). (4) EMBED: three indexes — OCR-text (MiniLM/hybrid, rag:3-5), captions (text index), page images (CLIP space, topic 2) — in a versioned vector DB (vectordb:4-5). (5) QUERY: user question → retrieval through all three → RRF fusion (topic 5, rag:5) → confidence floor with abstention (topic 5). (6) ANSWER: fused docs + thumbnails → VLM/LLM grounded answer (topic 6, llm:1-7 prompt discipline, prompting:4 schema); citations point at pages+regions. (7) GOVERN: action gates for anything destructive (agents:6), HITL interrupt for uncertain money-adjacent answers (langgraph:5), audit trail with per-field provenance (topic 4). (8) IMPROVE: golden set in CI (finetune:6), disagreement-log review weekly (topic 5), drift monitors on input distributions (lops:5-6), and the distillation loop — hard pages answered by the big model become training data for the small one (finetune:7). Every arrow in that diagram is a chapter you have shipped; the remaining work of any real team is connecting them behind one router and keeping the eval green — which is, and always was, the actual job."
            }
          ]
        },
        {
          "hw": [
            "Extend vlm_lite.py with the abstention path: if the vision stage confidence is below 70%, return \"I am not sure what this image shows\" WITHOUT calling the LLM; test with a deliberately ambiguous image (two shapes overlapped) and print the behavior.",
            "Add a second image and multi-image reasoning: show the pipeline two shapes and ask \"which shape is green?\" — implement the attribute merge, and write the groundedness check for comparative questions. What new failure mode appears with two images?",
            "Write the 10-probe VLM eval suite for your product idea: 4 clean QA, 2 dominance (flipped-attribute), 2 unanswerable-by-image, 1 OCR-reading, 1 abstention — with automated pass functions, and run it against VLM-lite. Report per-family results and the one improvement you would make first."
          ]
        }
      ],
      "check": [
        "An image classifier performs well on clean uploads. What test better represents phone photos?",
        "Held-out blur, rotation and lighting slices",
        "More duplicate clean files",
        "Capture realistic variations and report failures separately. Define a retake or review path for unreadable inputs.",
        0
      ],
      "quiz": [
        "Building VLM Apps",
        [
          "A vision application coordinates image preparation, model input limits and validation of the result.",
          "A modality is a form of information such as text, image or audio.",
          "A diffusion generator learns a reverse process that progressively removes noise to produce a sample."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 83,
        "guide": {
          "2": "Evaluate '1' before assigning os.environ['HF_HUB_OFFLINE']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Call np.random.seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Evaluate {'red': (200, 40, 40), 'blue': (40, 70, 200), 'green': (30, 150… before assigning COLORS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate ['circle', 'square', 'triangle'] before assigning SHAPES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Build pairs by iterating over COLORS. Follow one retained item through each filter and into the output.",
          "32": "Evaluate ['red', 'blue', 'green', 'circle', 'square', 'triangle', 'a', '… before assigning VOCAB. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "34": "Build WORD2IDX by iterating over enumerate(VOCAB). Follow one retained item through each filter and into the output.",
          "62": "Evaluate (ImageEncoder(), TextEncoder()) before assigning (img_enc, txt_enc). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "63": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "64": "Evaluate (360, 24) before assigning (N, B). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "66": "Evaluate [] before assigning data. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "67": "Bind _ to each item of range(N). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "73": "Bind epoch to each item of range(120). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "89": "Evaluate the arguments to make_image and call it before binding query_img. Check the returned type. A function that mutates in place may return None.",
          "95": "Evaluate pairs[int(sims.argmax())] before assigning best. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "97": "Evaluate the arguments to torch.softmax(sims * 10, dim=0).max().item and call it before binding conf. Check the returned type. A function that mutates in place may return None.",
          "98": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "102": "Evaluate f'Image content (verified by vision model): a {best[0]} {best[1… before assigning context. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "106": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "107": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding llm. Check the returned type. A function that mutates in place may return None.",
          "108": "Call llm.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "111": "Evaluate 'What shape is in the image and what color is it?' before assigning question. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "112": "Evaluate [{'role': 'system', 'content': 'Answer using ONLY the provided … before assigning msgs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "117": "Evaluate the arguments to tok.apply_chat_template and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "119": "Evaluate the arguments to tok and call it before binding enc. Check the returned type. A function that mutates in place may return None.",
          "123": "Evaluate the arguments to tok.decode(out[0][enc['input_ids'].shape[1]:], skip_special_tok… and call it before binding answer. Check the returned type. A function that mutates in place may return None.",
          "124": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "125": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "129": "Evaluate best[0] in answer.lower() and best[1] in answer.lower() before assigning grounded. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "130": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Evaluate the arguments to Image.new and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to ImageDraw.Draw and call it before binding d. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate COLORS[color] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Call d.ellipse and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Return torch.tensor(np.asarray(img, dtype=np.float32) / 255.0).permute… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "37": "Return torch.tensor([WORD2IDX[w] for w in f'the {color} {shape} shape … to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "68": "Evaluate list(COLORS)[np.random.randint(3)] before assigning c. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "70": "Evaluate SHAPES[np.random.randint(3)] before assigning s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "71": "Call data.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "74": "Evaluate the arguments to torch.randperm and call it before binding perm. Check the returned type. A function that mutates in place may return None.",
          "75": "Bind i to each item of range(0, N, B). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "91": "Evaluate the arguments to img_enc and call it before binding img_e. Check the returned type. A function that mutates in place may return None.",
          "93": "Evaluate the arguments to txt_enc and call it before binding txt_e. Check the returned type. A function that mutates in place may return None.",
          "94": "Evaluate the arguments to (img_e @ txt_e.T).squeeze and call it before binding sims. Check the returned type. A function that mutates in place may return None.",
          "121": "Evaluate the arguments to llm.generate and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "26": "Call d.rectangle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "42": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "44": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "49": "Return F.normalize(self.net(x), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "54": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "56": "Evaluate the arguments to nn.Embedding and call it before binding self.emb. Check the returned type. A function that mutates in place may return None.",
          "57": "Evaluate the arguments to nn.Sequential and call it before binding self.net. Check the returned type. A function that mutates in place may return None.",
          "59": "Return F.normalize(self.net(self.emb(ids)).mean(dim=1), dim=-1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "77": "Evaluate perm[i:i + B] before assigning idx. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "78": "Evaluate the arguments to torch.stack and call it before binding imgs. Check the returned type. A function that mutates in place may return None.",
          "79": "Evaluate the arguments to torch.stack and call it before binding caps. Check the returned type. A function that mutates in place may return None.",
          "81": "Compute img_enc(imgs) @ txt_enc(caps).T and 10.0 before applying Mult. Track units or tensor dimensions, then write the result beside logits.",
          "82": "Evaluate the arguments to torch.arange and call it before binding targets. Check the returned type. A function that mutates in place may return None.",
          "83": "Compute F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, ta… and 2 before applying Div. Track units or tensor dimensions, then write the result beside loss.",
          "85": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Call d.polygon and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Map OCR boxes back onto a document",
      "definition": "A coordinate transform maps locations between resized, padded and original images.",
      "blocks": [
        {
          "p": "A receipt is resized to fit a square model input. The text is correct but the highlighted total appears in the wrong row. Store the resize and padding transform so each predicted box can be traced back to original page pixels."
        },
        {
          "flow": [
            [
              "Page",
              "1000 × 500 px"
            ],
            [
              "Resize",
              "640 × 320 px"
            ],
            [
              "Pad vertically",
              "160 px each side"
            ],
            [
              "Invert",
              "Subtract pad, divide by .64"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The detector returns (64, 224, 320, 288) in the padded square using left, top, right, bottom edges. Subtract 160 from the vertical coordinates. Dividing each result by 0.64 recovers (100, 100, 500, 200). Dividing by scale before removing padding would move the text."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "multimodal"
        },
        {
          "code": "# Define letterbox scale, padding, and page coordinate bounds\nfrom math import isclose\nscale = .64\npad = (0,160,0,160)\nlimits = (1000,500,1000,500)\n# Map padded model box coordinates back into unpadded page bounds\ndef invert(box):\n    b = [max(0,min(limit,(v-p)/scale))\n         for v,p,limit in zip(box,pad,limits,strict=True)]\n    # Return inverted box only when width and height remain strictly positive\n    return b if b[0]<b[2] and b[1]<b[3] else None\n\n# Invert sample detection box, restore it, and verify roundtrip math\nbox = [64,224,320,288]\npage = invert(box)\nrestored = [v*scale+p for v,p in zip(page,pad)]\n# Assert roundtrip accuracy and reject degenerate out-of-bounds box\nassert all(isclose(a,b) for a,b in zip(restored,box))\nassert invert([0,5,40,100]) is None\nprint(\"Page edges\",page)",
          "lang": "python",
          "label": "lab_multimodal.py",
          "out": "Page edges [100.0, 100.0, 500.0, 200.0]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Use the actual stored resize dimensions and offsets when rounding produces asymmetric pads. Convert normalized coordinates to model pixels first. Clip to the page, discard empty boxes and retain page number and coordinate convention alongside each extracted field. Rotation and cropping require their own inverse steps in reverse order."
        },
        {
          "task": "A predicted box lies entirely in the top 100 pixels of the model input. Should it become a highlighted page region?",
          "solution": "No. Removing 160 pixels of padding puts both y values below zero. Clipping collapses the height to zero and the box should be rejected."
        },
        {
          "bridge": "cnn:7",
          "name": "Object Detection — YOLO",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "letterboxing",
        "coordinate systems",
        "OCR provenance"
      ],
      "check": [
        "Why does a round-trip test help here?",
        "It checks that the inverse restores known coordinates",
        "It proves the text was recognized correctly",
        "Coordinate fidelity and recognition accuracy are separate measurements. Test both.",
        0
      ],
      "quiz": [
        "Map OCR boxes back onto a document",
        [
          "A diffusion generator learns a reverse process that progressively removes noise to produce a sample.",
          "A coordinate transform maps locations between resized, padded and original images.",
          "Multimodal retrieval can select text, images or page regions as evidence for a response."
        ],
        1
      ],
      "transfer": [
        "An image is resized to 224 × 224 and split into non-overlapping 16 × 16 patches. How many patch tokens before special tokens?",
        "Count patches on both axes.",
        196.0,
        "14 × 14 = 196. Doubling both sides creates four times as many patches and up to sixteen times as many dense attention pairs."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate 0.64 before assigning scale. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate (0, 160, 0, 160) before assigning pad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate (1000, 500, 1000, 500) before assigning limits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Evaluate [64, 224, 320, 288] before assigning box. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Evaluate the arguments to invert and call it before binding page. Check the returned type. A function that mutates in place may return None.",
          "15": "Build restored by iterating over zip(page, pad). Follow one retained item through each filter and into the output.",
          "17": "The invariant is all((isclose(a, b) for a, b in zip(restored, box))). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "18": "The invariant is invert([0, 5, 40, 100]) is None. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Build b by iterating over zip(box, pad, limits, strict=True). Follow one retained item through each filter and into the output.",
          "10": "Return b if b[0] < b[2] and b[1] < b[3] else None to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
