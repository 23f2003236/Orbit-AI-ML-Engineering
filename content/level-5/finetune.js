registerChapter({
  "id": "finetune",
  "icon": "🎛️",
  "level": "L5",
  "name": "Fine-Tuning LLMs",
  "desc": "LoRA, QLoRA and PEFT — make open models yours without breaking the bank.",
  "intro": [
    "Fine-tuning changes model parameters through additional training. It can teach a repeated style or format. Frequently changing facts are easier to maintain in an external source.",
    "Compare retrieval and a few examples with training on the same held-out questions. Count failures and maintenance costs.",
    "baseline → curate → separate by source → train → compare → decide"
  ],
  "synopsis": "Prepare datasets and evaluate low-rank adapters against a base model.",
  "lessons": [
    {
      "title": "When to Fine-tune?",
      "definition": "Fine-tuning specializes a model by optimizing its parameters or adapters for selected examples.",
      "mins": 16,
      "tags": [
        "fine-tuning decision",
        "cost math",
        "LoRA economics",
        "when not to",
        "capability vs style"
      ],
      "blocks": [
        {
          "p": "Fine-tuning is the most expensive tool in the LLM toolbox and the most misused. The decision question is not 'can we fine-tune?' (you always can) but 'is the failure you are seeing a <b>knowledge</b> failure, a <b>format</b> failure, or a <b>behaviour</b> failure?' — because the answer decides between RAG, prompting, and training. Fine-tuning changes weights, and weights buy you three things: style and format compliance baked into every response, task behaviour at inference time with no prompt overhead, and domain vocabulary fluency. What weights do NOT buy you: facts. A model fine-tuned on your 2026 pricing will still confabulate exact figures — knowledge lives in retrieval (rag:*), not in gradient updates, and chapters ahead (finetune:7) will quantify that trade."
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
          "h": "The three failures, and which tool fixes each"
        },
        {
          "p": "Diagnose before you train. <b>Knowledge failure</b> ('it does not know our refund policy') → RAG: put the policy in context, retrieval beats weight surgery for facts that change. <b>Format failure</b> ('the answer is right but I need strict JSON, this exact schema, this tone') → prompting first (prompting:4's structured output), fine-tuning when prompts are fragile at scale or the format prompt costs too many tokens. <b>Behaviour failure</b> ('it cannot do our classification task reliably even with few-shot examples') → fine-tuning shines: teaching a narrow skill from 100-1,000 labelled examples is exactly what LoRA is for. The demo later in this chapter is a behaviour failure fixed for real: a 135M model classifying sentiment at 50% base accuracy, fine-tuned for 21 CPU-seconds to 100% on held-out data — with the honest caveat of what such a tiny run does and does not prove."
        },
        {
          "code": "# The cost math that frames every fine-tuning decision.\n# Load SmolLM2-135M weights and tokenizer to compute fine-tuning memory math\nimport torch\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\n\n# Initialize model and tokenizer from HuggingFace checkpoint\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\nmodel = AutoModelForCausalLM.from_pretrained(M)\ntok = AutoTokenizer.from_pretrained(M)\n\n# Count total parameters and compute fp32 weight storage size\ntotal = sum(p.numel() for p in model.parameters())\nbytes_fp32 = total * 4\nprint(f'params            : {total:,}')\n# Display fp32 weight size before adding optimizer/gradient memory\nprint(f'weights fp32      : {bytes_fp32/1e6:.0f} MB')\n\n# FULL fine-tune memory: weights + grads + AdamW moments (m, v) + activations\n# Estimate full fine-tuning memory (~4x fp32 for weights, grads, AdamW m/v)\nfull_train = bytes_fp32 * (1 + 1 + 2)      # w + g + m + v\nprint(f'full-FT states    : ~{full_train/1e6:.0f} MB (4x weights)')\n\n# LoRA r=8 on q_proj+v_proj of every layer (the real count from finetune:3)\n# Compare LoRA r=8 adapter parameter count and memory against full FT\nlora_params = 460_800\nprint(f'LoRA r=8 params   : {lora_params:,} ({100*lora_params/total:.3f}%)')\nprint(f'LoRA states       : ~{lora_params*4*3/1e6:.1f} MB (frozen base + tiny adapters)')\n# Print memory savings ratio between full fine-tuning and LoRA\nprint(f'memory ratio      : {full_train / (lora_params*4*3):.0f}x')\n\n# token budget check: is the knowledge even small enough to prompt?\n# Check policy token length to test if prompt/RAG fits without training\npolicy = 'Our refund policy: 30 days, unused, original packaging...' * 30\nn = len(tok(policy)['input_ids'])\nprint(f'policy as context : {n} tokens per request (RAG route)')",
          "lang": "python",
          "label": "cost_math.py — the numbers behind the decision",
          "out": "params            : 134,515,008\nweights fp32      : 538 MB\nfull-FT states    : ~2152 MB (4x weights)\nLoRA r=8 params   : 460,800 (0.343%)\nLoRA states       : ~5.5 MB (frozen base + tiny adapters)\nmemory ratio      : 389x\npolicy as context : 420 tokens per request (RAG route)"
        },
        {
          "p": "The arithmetic makes the economics visceral. Full fine-tuning of even a 135M model needs ~2.1 GB of optimizer state; the LoRA route needs 5.5 MB — a <b>389x</b> memory ratio. On a frontier 70B model the same ratio means the difference between eight A100s and one consumer GPU. And the last line is the RAG sanity check: if your entire knowledge base is 420 tokens, retrieval costs nothing per request — fine-tuning facts into weights would be expensive machinery for a problem a string constant solves. Fine-tune when the behaviour is worth baking in and the data is stable; retrieve when the knowledge changes; prompt when both are cheap."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The decision table"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Right tool",
              "Why"
            ],
            "rows": [
              [
                "Model lacks facts that change (docs, pricing, policies)",
                "RAG",
                "Retrieval updates instantly; weights memorise and go stale"
              ],
              [
                "Answer correct but format/schema compliance flaky",
                "Prompt → FT",
                "Structured-output prompting first; FT when prompt tokens or fragility hurt"
              ],
              [
                "Narrow task (classify, extract, route) with labelled data",
                "Fine-tune",
                "100-1k examples bake the skill in; cheaper, faster, more reliable inference"
              ],
              [
                "Style/tone/voice must be consistent",
                "Fine-tune",
                "Style is exactly what weight updates encode well"
              ],
              [
                "Latency-critical: prompt overhead too high",
                "Fine-tune",
                "Shorter prompts (or distilled small models) cut prefill cost"
              ],
              [
                "One-off or slowly-varying need",
                "Prompt",
                "Training pipeline is never worth a one-off"
              ],
              [
                "Need citations / auditability",
                "RAG",
                "Answers grounded in retrievable sources, not baked weights"
              ]
            ],
            "cap": "Most production systems use ALL THREE: a fine-tuned small model for the skill, RAG for facts, prompts for the glue."
          }
        },
        {
          "h": "What LoRA actually changed"
        },
        {
          "p": "Before 2021, fine-tuning meant updating every weight — each task needed a full copy of the model, and frontier-scale tuning was a datacentre project. <b>LoRA</b> (Hu et al., 'LoRA: Low-Rank Adaptation of Large Language Models') observed that the <i>change</i> a fine-tune applies to a weight matrix is low-rank in practice — so freeze the original and learn a tiny rank-r decomposition of the update instead (finetune:2 does the math, finetune:3 uses the library). Consequences that reshaped the field: adapters are megabytes (ship thousands per base model), training needs consumer hardware, and switching tasks is a file swap. QLoRA (Dettmers et al. 2023) stacked quantisation on top — base model stored in 4-bit, LoRA in fp16 — bringing 7B-70B fine-tuning to single 24-48 GB GPUs. Every framework you will meet in this chapter — PEFT, Unsloth, TRL — is engineering on top of that one low-rank insight."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The honest failure modes of fine-tuning"
        },
        {
          "p": "Four ways fine-tunes disappoint, all of which we will hit or dodge in this chapter's real runs. <b>Catastrophic forgetting:</b> training hard on a narrow task erodes general ability — your sentiment classifier starts answering everything with 'positive'. Mitigations: low learning rates, fewer epochs, LoRA's frozen base (which structurally bounds forgetting), or mixing general data into the mix. <b>Memorisation without generalisation:</b> loss falls, held-out stays flat — the model memorised the answers, not the skill; the fix is data quantity/quality, not more steps (finetune:6 evaluates exactly this distinction). <b>Catapulting bias:</b> fine-tuning amplifies whatever correlations the data carries — label imbalance becomes a prediction bias at scale; audit the label distribution before training, not after the incident. <b>Eval-theatre:</b> the fine-tune wins on the metric you trained toward and quietly regresses elsewhere — every fine-tune needs a regression suite (general-capability probes) alongside the task metric. The meta-lesson from every mature team: fine-tuning is a data pipeline wearing a training costume — 80% of the work is dataset construction and cleaning, and the teams that treat it that way ship; the ones that chase hyperparameters do not."
        },
        {
          "kgrid": [
            {
              "i": "🩺",
              "t": "Diagnose the failure first",
              "d": "Knowledge → RAG. Format → prompt, then FT. Behaviour/skill → FT. Wrong diagnosis, wrong tool, wasted weeks."
            },
            {
              "i": "📐",
              "t": "LoRA changed the economics",
              "d": "Low-rank updates: megabyte adapters instead of full model copies — 391x memory ratio on a 135M, far more at 70B."
            },
            {
              "i": "🧊",
              "t": "Frozen base bounds forgetting",
              "d": "LoRA structurally limits catastrophic forgetting — the base never moves."
            },
            {
              "i": "📊",
              "t": "It is a data pipeline",
              "d": "Dataset construction and eval dominate success. Hyperparameters are the easy 20%."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "This chapter on a laptop",
            "text": "Every code block trains or evaluates a REAL model on CPU: SmolLM2-135M with PEFT LoRA, 22-40 seconds per training run. The same scripts scale to bigger models on a GPU by changing two lines (model id, batch size) — the mechanics you learn here are exactly what Unsloth and TRL wrap."
          }
        },
        {
          "iq": [
            {
              "q": "Your PM says \"fine-tune the model on our help-center so it stops making up policy answers.\" What do you propose instead, and why is their instinct wrong?",
              "a": "Their diagnosis is wrong in kind: hallucinated policies are a KNOWLEDGE failure, and fine-tuning is the wrong fix for knowledge. Three reasons. (1) Staleness: policies update; weight-baked facts go stale silently — the fine-tuned model will confidently quote the OLD policy after the next policy revision, which is worse than the original hallucination. (2) Precision: exact figures, clause numbers, effective dates are exactly what low-rank weight nudges cannot reliably store — the model still confabulates, now with more confidence. (3) Auditability: a RAG answer cites the retrieved policy section; a baked-weight answer has no provenance. Propose: RAG over the help-center (rag:1-6 pipeline) with citations, plus — if format or tone complaints persist AFTER retrieval works — a small fine-tune for answer STRUCTURE (not content). The PM instinct (training = knowing) is the most common misconception in GenAI planning; reframe: weights learn skills, retrieval supplies facts."
            },
            {
              "q": "Why is LoRA memory ~391x smaller than full fine-tuning on the 135M, and does that ratio improve or worsen at 70B?",
              "a": "Full fine-tuning stores four fp32 copies of every parameter (weights + gradients + two AdamW moments), so memory scales with TOTAL parameters: 135M × 4 × 4 bytes ≈ 2.15 GB. LoRA freezes the base (stored once, no gradients or moments) and trains only the adapters: 460,800 params × 4 bytes × 3 (weights, grads, moments) ≈ 5.5 MB — a ratio of total-params-to-adapter-params, ~292:1 in parameter terms, ~389x in memory terms here. At 70B the ratio WORSENS in LoRA's favour as total params grow while adapter size stays roughly constant (rank r × in/out dims of the same attention matrices, which scale with hidden size but far slower than layer count × hidden² — actually adapter size grows with hidden dims, so the ratio grows roughly linearly with depth). Practically: 70B full-FT needs ~560 GB of states (8×80GB GPUs); QLoRA 70B fits one 48 GB card. The ratio is the whole reason fine-tuning democratized."
            },
            {
              "q": "Give a concrete case where fine-tuning IS the right answer despite RAG being available, and say what data you would collect.",
              "a": "A high-volume support-intake classifier: route each incoming ticket to one of 12 queues with a strict single-word/JSON output. RAG cannot help — the task is a skill (mapping messy human text to a routing decision), not a fact lookup; prompting with 12 queue descriptions + few-shot examples costs ~800 tokens of prefill per ticket and still misroutes edge cases; a LoRA fine-tune on 2,000 labelled historical tickets bakes the skill into a small model — single-word generation (~3 output tokens, short prompt), ~10x cheaper per ticket, ~99% agreement with the human-labelled distribution after eval, and deterministic latency. Data to collect: labelled (ticket_text, correct_queue) pairs from history — cleaned of duplicates and PII, audited for label balance across queues (finetune:0's bias warning), with a held-out set carved off BEFORE any training. Note the compound design: the fine-tuned classifier handles the skill; anything it flags low-confidence escalates to a bigger model or human — fine-tune for the 95%, route the rest."
            },
            {
              "q": "What is \"eval-theatre\" and how do you prevent it when shipping a fine-tune?",
              "a": "Eval-theatre: the fine-tune posts a great number on the metric it was trained toward while regressing elsewhere — nobody notices because nobody measured. Classic forms: a sentiment fine-tune that scores 98% on sentiment while its answers to unrelated questions degraded (catastrophic forgetting slipping past the task metric); a JSON-format fine-tune evaluated only on format compliance when its extraction ACCURACY silently fell; a fine-tune evaluated on a held-out split that leaked into training (same customer, near-duplicate tickets). Prevention: (1) a regression suite alongside the task metric — a fixed set of general-capability probes (10-20 diverse prompts, scored before and after); (2) honest splits — held-out data separated by SOURCE (customer/conversation), not by row, so near-duplicates cannot leak; (3) the metric you train toward is never the only one you report; (4) version-pin the base model — an upstream model update silently invalidates old evals. Rule: if the only number improving is the one you optimized, assume damage elsewhere until the regression suite says otherwise."
            },
            {
              "q": "Rank the cost profile of prompt vs RAG vs fine-tune per inference, and explain when the expensive-at-rest option wins.",
              "a": "Per-inference cost: fine-tuned small model CHEAPEST (short prompt — the skill needs no instructions or examples — plus a few output tokens; on the 135M, ~70 tokens total). RAG middle: retrieved chunks add 300-2,000 tokens of prefill per request plus retrieval latency; that is the price of fresh facts. Prompting heaviest when it needs few-shot examples and format instructions (500-1,500 tokens) to reach the same reliability a fine-tune gets for free. At-rest cost inverts: prompting is free to set up; RAG needs an indexing pipeline; fine-tuning needs labelled data, a training run, and an eval harness. The expensive-at-rest option (FT) wins when: volume is high enough that per-request savings compound (at 1M requests/month, cutting 800 prefill tokens per request is real money), the skill is stable (routing schemas rarely change), and the data exists already (history is free labels). The crossover math: (setup cost) ÷ (per-request savings) = payback volume — compute it before choosing; under the payback volume, prompt; above it, train."
            }
          ]
        },
        {
          "hw": [
            "Reproduce cost_math.py for a hypothetical 7B model: scale total params to 7e9 and recompute full-FT states vs a LoRA with 20M adapter params. What is the memory ratio and what hardware does each imply (assume 80GB GPUs)?",
            "Audit a product in your life against the decision table: pick one LLM feature you use, classify its failure mode (knowledge/format/behaviour), and write the correct tool choice with the reasoning — then note what was actually built.",
            "Build the payback-volume calculator: inputs (setup hours × rate, per-request token costs for prompt vs FT, monthly volume) → months to break-even. Plug in three real scenarios and note where the decision flips."
          ]
        }
      ],
      "check": [
        "Which problem is a stronger candidate for fine-tuning?",
        "Consistent output style across many examples",
        "Looking up today’s stock count",
        "Training can adapt repeated behaviour. Changing inventory belongs in an up-to-date data source.",
        1
      ],
      "quiz": [
        "When to Fine-tune?",
        [
          "Fine-tuning specializes a model by optimizing its parameters or adapters for selected examples.",
          "Fine-tune evaluation compares held-out improvements with regressions in other abilities.",
          "Parameter-efficient fine-tuning trains a small subset of parameters or added modules."
        ],
        0
      ],
      "workshop": {
        "block": 12,
        "line": 6,
        "guide": {
          "6": "Evaluate 'HuggingFaceTB/SmolLM2-135M-Instruct' before assigning M. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to sum and call it before binding total. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute total and 4 before applying Mult. Track units or tensor dimensions, then write the result beside bytes_fp32.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute bytes_fp32 and 1 + 1 + 2 before applying Mult. Track units or tensor dimensions, then write the result beside full_train.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Evaluate 460800 before assigning lora_params. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute 'Our refund policy: 30 days, unused, original packaging...' and 30 before applying Mult. Track units or tensor dimensions, then write the result beside policy.",
          "33": "Evaluate the arguments to len and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Instruction Datasets",
      "definition": "An instruction dataset pairs input requests with desired responses under an explicit quality standard.",
      "mins": 17,
      "tags": [
        "instruction datasets",
        "chat template",
        "label masking",
        "data quality",
        "SFT"
      ],
      "blocks": [
        {
          "p": "Supervised fine-tuning (<b>SFT</b>) is next-token prediction on a dataset of (instruction, response) pairs — and the dataset IS the product. The model learns whatever regularities your examples carry: format, tone, task skill, and every accidental bias in your labels, with equal enthusiasm. Two mechanics dominate everything else: the <b>chat template</b> (how the pair is rendered into the exact token sequence the model was pretrained to consume) and <b>label masking</b> (loss computed on the response tokens only, so the model learns to ANSWER, not to write user messages). This topic builds both by hand, on the real tokenizer, because every framework call you will ever make — Trainer, Unsloth, TRL — does exactly this under the hood, and knowing it is the difference between debugging and praying."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From (instruction, response) to token positions"
        },
        {
          "p": "A training example is not a string — it is a <b>token layout</b>. The chat template renders the pair into the model's native format (for SmolLM2: ChatML-style with special markers); the tokenizer produces ids; and label masking marks which positions carry loss. Watch the whole pipeline on one real example, counting supervised tokens:"
        },
        {
          "code": "# Force offline mode and load SmolLM2-135M tokenizer for SFT loss masking\nimport os\nos.environ['HF_HUB_OFFLINE'] = '1'\nfrom transformers import AutoTokenizer\n\n# Load instruct tokenizer and define one sentiment instruction/response pair\ntok = AutoTokenizer.from_pretrained('HuggingFaceTB/SmolLM2-135M-Instruct')\n\ninstruction = 'Classify the sentiment of this product review.\\nText: The battery lasts two days on one charge.\\nReply with exactly one word: positive or negative.'\n# Define target single-word label and construct two-turn chat list\nresponse = 'positive'\n\nmsgs = [{'role': 'user', 'content': instruction},\n        {'role': 'assistant', 'content': response}]\n\n# the FULL rendered sequence (what the model sees during training)\n# Render full user+assistant chat sequence as seen during SFT training\nfull_text = tok.apply_chat_template(msgs, tokenize=False)\nprint('--- rendered training sequence ---')\nprint(repr(full_text[:220]))\n\n# the PROMPT-ONLY rendering (add_generation_prompt=True appends the assistant header)\n# Render prompt-only prefix including assistant header to find loss boundary\nprompt_text = tok.apply_chat_template(msgs[:1], tokenize=False, add_generation_prompt=True)\n\n# Tokenize both sequences to count prompt vs supervised assistant tokens\nfull_ids = tok(full_text, return_tensors='pt')['input_ids'][0]\nprompt_ids = tok(prompt_text, return_tensors='pt')['input_ids'][0]\nprint()\n# Display prompt length, full length, and exact tokens receiving loss\nprint('prompt tokens :', len(prompt_ids))\nprint('full tokens   :', len(full_ids))\nprint('supervised    :', len(full_ids) - len(prompt_ids), 'tokens (the response + its closing marker)')\n# Print supervised token IDs and decoded assistant target text\nprint('supervised ids:', full_ids[len(prompt_ids):].tolist())\nprint('supervised txt:', repr(tok.decode(full_ids[len(prompt_ids):])))",
          "lang": "python",
          "label": "token_layout.py — where the loss actually lands",
          "out": "--- rendered training sequence ---\n'<|im_start|>system\\nYou are a helpful AI assistant named SmolLM, trained by Hugging Face<|im_end|>\\n<|im_start|>user\\nClassify the sentiment of this product review.\\nText: The battery lasts two days on one charge.\\nReply with'\n\nprompt tokens : 63\nfull tokens   : 66\nsupervised    : 3 tokens (the response + its closing marker)\nsupervised ids: [16185, 2, 198]\nsupervised txt: 'positive<|im_end|>\\n'"
        },
        {
          "p": "Read the supervised line twice, because it carries the whole topic. Only <b>3 of 66 tokens</b> carry loss: a newline, the word 'positive', and the assistant's closing marker. Everything before — the system message, the instruction, the review text — is masked to -100 (PyTorch's ignore index) so the cross-entropy never counts it. This is not an optimization nicety; it is what 'instruction tuning' MEANS: gradient only flows where the model should produce output. Train without masking and the model learns to write questions and instructions — a famous failure mode of early Alpaca-style datasets, visible as the model answering with new user prompts."
        },
        {
          "code": "# Import PyTorch cross-entropy to demonstrate ignore_index=-100 masking\nimport torch\nimport torch.nn.functional as F\n\n# why -100: cross-entropy with ignore_index=-100 skips those positions\n# Create synthetic logits for 4 sequence positions over a 100-token vocab\ntorch.manual_seed(0)\nlogits = torch.randn(1, 4, 100)      # 4 positions of a fake vocab-100 model\n\n# Mask first two prompt tokens with -100 so loss only grades positions 2 and 3\nlabels_masked = torch.tensor([[-100, -100, 42, 7]])\nloss = F.cross_entropy(logits.flatten(0, 1), labels_masked.flatten(), ignore_index=-100)\nprint('loss with mask   :', f'{loss.item():.3f}', '(only 2 positions counted)')\n\n# Compare against unmasked labels where prompt tokens also contribute loss\nlabels_all = torch.tensor([[3, 88, 42, 7]])\nloss2 = F.cross_entropy(logits.flatten(0, 1), labels_all.flatten())\nprint('loss without mask:', f'{loss2.item():.3f}', '(all 4 positions counted)')\n\n# Verify masked cross-entropy equals manual mean over positions [2, 3]\n# equivalent manual check: the masked loss = mean over the 2 real positions\nsel = [2, 3]\nmanual = F.cross_entropy(logits[0, sel], torch.tensor([42, 7]))\nprint('manual match     :', f'{manual.item():.3f}')",
          "lang": "python",
          "label": "mask_math.py — -100 is the contract",
          "out": "loss with mask   : 4.876 (only 2 positions counted)\nloss without mask: 4.932 (all 4 positions counted)\nmanual match     : 4.876"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dataset construction: the 80%"
        },
        {
          "p": "Data quality rules, in the order they actually matter. <b>Consistency beats cleverness:</b> every example must render the task the SAME way — same instruction phrasing family, same output schema. A dataset where some replies are 'positive' and others 'The sentiment is positive' teaches the model to waffle; pick one contract and enforce it with a validation script that PARSES every response against the schema and rejects violations before training (the same validators as agents:6, pointed at your own dataset). <b>Balanced labels:</b> audit the response distribution — 70% positive examples produce a positive-biased classifier; balance or reweight, and record the distribution as metadata. <b>Diversity within the contract:</b> vary the inputs (phrasings, lengths, edge cases) while holding the output schema fixed — that is what forces generalisation instead of memorisation; 32 varied reviews beat 320 near-duplicates. <b>Held-out by source:</b> carve the eval set BEFORE training and keep it separated by source (different products, different authors), not by random rows — near-duplicates across the split make evals lie (finetune:6's accuracy claims are only as honest as this split). <b>Size:</b> for a narrow skill, a few hundred to a few thousand clean examples usually beat a sloppy 100k; for style transfer, hundreds can do; the ceiling is set by task variance, and the marginal example that matters is the one covering a case your current set fails."
        },
        {
          "table": {
            "head": [
              "Format",
              "Structure",
              "Used by",
              "Watch out"
            ],
            "rows": [
              [
                "Alpaca",
                "instruction / input / output JSON",
                "Many open datasets, tutorials",
                "No multi-turn; template drift across ports"
              ],
              [
                "ShareGPT / conversations",
                "messages list with roles",
                "Real chat logs, TRL chat format",
                "Noisy provenance; license questions"
              ],
              [
                "OpenAI messages",
                "system/user/assistant dicts",
                "API-collected data, most frameworks",
                "Implicitly assumes tool-role support"
              ],
              [
                "ChatML / templated",
                "rendered with model chat template",
                "SmolLM2/Qwen training scripts",
                "Template MUST match inference-time template"
              ],
              [
                "Preference pairs",
                "prompt / chosen / rejected",
                "DPO, RLHF (finetune:5)",
                "Pair quality dominates; rating drift"
              ]
            ],
            "cap": "The template you train with must equal the template you infer with — a mismatch silently destroys the fine-tune."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The template trap, packing, and loss weighting"
        },
        {
          "p": "Three production details that separate working SFT from silent failure. <b>The template trap:</b> train-time rendering and inference-time rendering must be byte-identical — same system prompt, same markers, same whitespace. A fine-tune trained with one system prompt and served with another is a different model at inference; the fix is mundane: derive BOTH from one function (the render() you will use in finetune:4), version it with the model, and assert equality in a test. <b>Sequence packing:</b> short examples waste compute (a 10-token answer in a 512-token window); classic trick — concatenate multiple examples into one sequence with attention masking between them (block-diagonal attention so examples cannot see each other). It gives big throughput wins, but with label masking it is easy to get subtly wrong (bleeding attention across example boundaries) — modern frameworks handle it, but check: pack only if your throughput profiler says you need it. <b>Loss weighting:</b> with 3 supervised tokens out of 66, each example contributes little gradient per step; two standard fixes — larger batches (more responses per step) and, for very long prompts, trimming the prompt or weighting response tokens up. Related: <b>multi-turn</b> examples can mask everything except the FINAL assistant turn (learn the last answer) or all assistant turns (learn the persona) — choose deliberately; the default in most frameworks is all assistant turns."
        },
        {
          "kgrid": [
            {
              "i": "🎯",
              "t": "Loss lands on response tokens only",
              "d": "-100 masking is the definition of instruction tuning. Unmasked training teaches the model to write prompts."
            },
            {
              "i": "📐",
              "t": "One contract, enforced by script",
              "d": "Same phrasing, same schema, validated by a parser before training. Consistency beats volume."
            },
            {
              "i": "⚖️",
              "t": "Balance and split by source",
              "d": "Audit label distribution; hold out eval data by source so near-duplicates cannot leak."
            },
            {
              "i": "🧩",
              "t": "Template = contract",
              "d": "Train-time and inference-time rendering must be byte-identical — derive both from one versioned function."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "The system prompt is part of your dataset",
            "text": "SmolLM2's template injects a default system message. If your app serves a DIFFERENT system prompt, fine-tune with YOUR prompt in the template (or an empty one) — otherwise the model trains with one context and serves with another, and the behavior gap shows up as \"the fine-tune got worse in production\"."
          }
        },
        {
          "iq": [
            {
              "q": "Why does training without label masking produce a model that \"answers with new questions\", mechanically?",
              "a": "Without masking, loss applies to EVERY token of the rendered sequence — including the user message and the system text. The model is a next-token predictor: minimizing loss on user-role positions teaches it to predict what a user message looks like GIVEN the preceding context (system header + conversation so far). At inference, the model conditions on the same shapes it was trained to continue, so a plausible continuation of a prompt-shaped context is... more prompt — it generates a user-style question instead of an assistant answer. The chat template's role markers help (they delimit who speaks), but they are just tokens: strong gradient on user-position tokens directly teaches user-role generation. Masking to -100 removes that gradient entirely — the ONLY behavior with any weight update pressure is assistant-position tokens, which is precisely the behavior you want to strengthen."
            },
            {
              "q": "Your fine-tune improved train loss dramatically but held-out metrics are flat. Walk the diagnostic tree.",
              "a": "Three branches, in likelihood order. (1) Memorisation: the model learned the examples, not the skill — check by scoring held-out LOSS vs train loss: if train ≈ 0.1 and held-out ≈ train-start, it memorised; fixes: more diverse data (the real cure), fewer epochs, lower LR, higher dropout. (2) Split leakage in reverse: held-out set is drawn from a DIFFERENT distribution than training (different product line, different authors) — inspect 20 held-out failures by eye; if they are systematically unlike training inputs, the fix is data coverage, not training changes. (3) Task irreducibility: the label has noise (human raters disagree) — measure inter-labeler agreement on held-out; if humans hit 85%, a model at 82% may already be near ceiling and the flat metric is honest. Also verify the mundane: template mismatch between train and eval rendering (a classic silent killer — eval with a different template underestimates the model). The tree discipline: loss curves first, eyeball failures second, agreement analysis third — before touching hyperparameters."
            },
            {
              "q": "Why must the training template match the inference template exactly, and what breaks when they differ?",
              "a": "Because the fine-tune's new behavior is encoded in the token CONTEXT it saw during training: \"after these exact markers and this system text, assistant tokens look like THIS.\" Inference with a different template changes the conditioning context — different system prompt text, different markers, different whitespace — so the model is asked to apply its learned behavior in a context distribution it never trained on. Symptoms: format compliance drops (the strict-JSON behavior was anchored to a specific user-message shape), tone drifts, or the model ignores the learned skill entirely. The failure is silent because both renderings are individually valid — the mismatch only shows in outputs. Engineering fix: one render() function owns ALL rendering (training batches and serving prompts), versioned in the repo, asserted byte-equal in a test between build and serve; any change to the template is a model release, with a regression eval, not a config tweak."
            },
            {
              "q": "How do you construct the dataset for a multi-turn persona fine-tune (a support agent with a fixed voice), and what do you mask?",
              "a": "Structure: real or synthetic conversations rendered as messages lists, each ending in an assistant turn that DEMONSTRATES the voice under realistic pressure (angry customer, off-topic drift, privacy-sensitive request). Sources, in quality order: rewritten real transcripts (consent + PII scrubbed), expert-authored scenario sets covering the behavior matrix (tone × task × difficulty), and model-generated augmentation ONLY as expansion of human seeds (never as the sole source — it bakes the generator's biases in). Masking choice defines what \"persona\" means here: mask all NON-assistant turns → the model learns to produce voice-shaped responses everywhere (persona as behavior); mask all but the LAST assistant turn → the model learns conversation-level outcomes but weaker per-turn voice. For a support agent, mask ALL assistant turns (persona must hold every turn) and ensure user turns are realistic (include typos, multi-question rambles) because the model must handle them, not imitate them. Balance: cover edge behaviors explicitly — refusals, escalations, hand-offs — or the fine-tune will average them away."
            },
            {
              "q": "32 varied examples fine-tuned a 135M classifier to 6/6 held-out accuracy in 21 seconds (you will see it in finetune:4). Why is that claim narrower than it sounds?",
              "a": "Because the eval measures generalisation to the same task CONTRACT, same template, same review domain — not general intelligence. The fine-tune taught one mapping: \"review text in this exact layout → one of two words\", with 32 in-contract examples covering common sentiment patterns. Threats to the claim, all real: (1) domain shift — sarcasm, non-English, or product categories outside the review style will fail; (2) distribution drift — new slang shifts the mapping; (3) the held-out split is small (6 examples) — 6/6 has wide error bars; (4) the base model already scored 3/6 with perfect format compliance, so the fine-tune's real effect is decision quality on ambiguous cases, not format. The professional framing: a 21-second LoRA run is a PROOF OF MECHANICS (data → skill, cheaply, verifiably) and a starting point — productionizing means 1,000+ examples across the true input distribution, a bigger held-out set with confidence intervals, a regression suite (finetune:0), and monitoring for drift after launch."
            }
          ]
        },
        {
          "hw": [
            "Extend token_layout.py with a multi-turn example (two user-assistant exchanges) and compute supervised token counts under both masking policies: all assistant turns, and last-turn-only. Report both numbers.",
            "Write validate_dataset.py: given a list of (text, reply) pairs, enforce (a) reply is exactly one of the allowed labels, (b) label distribution within ±10% of balanced, (c) no duplicate texts, (d) min/max length bounds — and print a rejection report. Run it against a deliberately corrupted dataset.",
            "Build the packing demo: concatenate 3 tokenized examples into one sequence with a block-diagonal attention mask (torch.block_diag on 4D attention mask) and verify with a tiny forward pass that example tokens cannot attend across boundaries."
          ]
        }
      ],
      "check": [
        "Near-identical instructions were paraphrased into five variants. When should you assign their train-test split?",
        "By original family before expansion",
        "Independently after expansion",
        "Keeping relatives together prevents almost identical examples from inflating held-out performance.",
        1
      ],
      "quiz": [
        "Instruction Datasets",
        [
          "Parameter-efficient fine-tuning trains a small subset of parameters or added modules.",
          "An instruction dataset pairs input requests with desired responses under an explicit quality standard.",
          "Adaptation strategy matches the failure to a change in instructions, available information or learned behaviour."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 17,
        "guide": {
          "2": "Evaluate '1' before assigning os.environ['HF_HUB_OFFLINE']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate 'Classify the sentiment of this product review.\\nText: The batt… before assigning instruction. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate 'positive' before assigning response. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate [{'role': 'user', 'content': instruction}, {'role': 'assistant'… before assigning msgs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Evaluate the arguments to tok.apply_chat_template and call it before binding full_text. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Evaluate the arguments to tok.apply_chat_template and call it before binding prompt_text. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate tok(full_text, return_tensors='pt')['input_ids'][0] before assigning full_ids. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Evaluate tok(prompt_text, return_tensors='pt')['input_ids'][0] before assigning prompt_ids. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "LoRA & QLoRA",
      "definition": "LoRA learns low-rank weight updates. QLoRA trains adapters over a quantized frozen base.",
      "mins": 18,
      "tags": [
        "LoRA math",
        "low-rank",
        "rank selection",
        "QLoRA",
        "param counting"
      ],
      "blocks": [
        {
          "p": "LoRA's core claim is one sentence: <i>the change a fine-tune applies to a weight matrix is low-rank, so learn a factorised update instead of the full matrix.</i> Instead of training ΔW (an m×n matrix), you train two small matrices B (m×r) and A (r×n) with r ≪ min(m, n), and the effective weight becomes <b>W + (α/r)·B·A</b> — base frozen, update factorised, gradient memory shrunken by the rank ratio. This topic builds the math by hand in torch — init, forward, parameter counting, rank selection — because finetune:3's library call is five lines, and you should know exactly what those five lines construct."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The update rule, implemented from scratch"
        },
        {
          "p": "A real weight matrix from SmolLM2's attention (q_proj, 576×576), a rank-8 LoRA sidecar, and the three facts that make it work: A is initialised random (Kaiming), B is initialised ZERO (so the adapter starts as a no-op — training begins exactly at the pretrained model), and the scale α/r sets the effective learning-rate of the update magnitude:"
        },
        {
          "code": "# Import PyTorch and math to implement LoRA W + (alpha/r)*BA from scratch\nimport torch\nimport math\n\ntorch.manual_seed(0)\n\n# a real q_proj from SmolLM2-135M: in 576 -> out 576\n# Create frozen 576x576 pretrained weight matrix matching SmolLM2 q_proj\nOUT, IN = 576, 576\nW = torch.randn(OUT, IN) * 0.02          # frozen pretrained weight\n\n# Set LoRA rank r=8 and scaling factor alpha=16\nR, ALPHA = 8, 16\n\n# LoRA sidecar: A (r x in) random, B (out x r) ZERO\n# Initialize A with Kaiming uniform and B with zeros so initial delta is 0\nA = torch.empty(R, IN)\ntorch.nn.init.kaiming_uniform_(A, a=math.sqrt(5))\nB = torch.zeros(OUT, R)\n# Compute LoRA scaling alpha/r and define forward pass combining W and BA\nscale = ALPHA / R\n\ndef lora_forward(x):\n    return x @ W.T + scale * (x @ A.T @ B.T)   # base path + low-rank path\n\n# Verify LoRA output matches frozen base model at initialization (B=0)\nx = torch.randn(1, IN)\nbase_out = x @ W.T\nlora_out = lora_forward(x)\nprint('at init, adapter is a no-op    :', torch.allclose(base_out, lora_out))\n\n# Perturb B to simulate training and confirm low-rank delta activates\n# after training moves B, the update path activates\nB.data.normal_(0, 0.01)\nprint('after training, delta exists   :', not torch.allclose(base_out, lora_forward(x)))\n\n# Materialize effective delta_W = (alpha/r)*B@A and inspect parameter savings\ndelta_W = scale * (B @ A)\nprint('delta_W shape                  :', tuple(delta_W.shape), '— same as W, but built from', B.numel() + A.numel(), 'params')\n\n# parameter arithmetic\n# Compare full matrix parameter count against A + B low-rank parameters\nfull = OUT * IN\nlora = OUT * R + R * IN\nprint(f'full update params             : {full:,}')\n# Print LoRA parameter count and percentage relative to full weight\nprint(f'LoRA params (B {OUT}x{R} + A {R}x{IN}): {lora:,}')\nprint(f'ratio                          : {100*lora/full:.2f}%')",
          "lang": "python",
          "label": "lora_scratch.py — W + (α/r)·BA, by hand",
          "out": "at init, adapter is a no-op    : True\nafter training, delta exists   : True\ndelta_W shape                  : (576, 576) — same as W, but built from 9216 params\nfull update params             : 331,776\nLoRA params (B 576x8 + A 8x576): 9,216\nratio                          : 2.78%"
        },
        {
          "p": "Two design choices deserve attention. <b>B = 0 at init</b> is what makes LoRA safe to stack on a pretrained model: the first training step computes gradients through a mathematically identical copy of the base, so you cannot make the model worse before the optimizer earns it. <b>The α/r scale</b> is the knob people argue about: α effectively multiplies the update's magnitude, and common practice (α = 2r, i.e. scale 2, or α = r, scale 1) keeps the update size comparable across different ranks — so if you sweep r, the update magnitude stays controlled and the sweep measures RANK, not accidental scaling."
        },
        {
          "h": "Rank: the capacity dial"
        },
        {
          "p": "Rank r is the expressive capacity of the update — how many independent directions the weight can move in. The original LoRA paper found r=1-4 sufficient for many adaptation tasks on GPT-3-scale models; practice has drifted to r=8-64 for instruction tuning, with diminishing returns and rising overfit risk beyond. The honest selection method is empirical: sweep r on YOUR data with YOUR eval, watching held-out loss — if r=8 and r=32 score the same, ship 8 (smaller, faster, less forgetting). Two structural notes: rank applies PER MATRIX (a module with more parameters does not automatically want more rank), and rank interacts with which modules you target — more modules at low rank often beats fewer modules at high rank (see the table)."
        },
        {
          "code": "# Import torch and define SmolLM2-135M attention projection dimensions\nimport torch\n\n# how parameter counts scale with rank and module choice (SmolLM2-135M shapes)\n# q_proj: 576x576 (30 layers) | v_proj: 576x192 (30 layers) | k_proj: 576x192\n# Set q_proj, v_proj, k_proj parameter counts across 30 transformer layers\nQ, V, K, LAYERS = 576*576, 576*192, 576*192, 30\n\n# Compute trainable LoRA parameter count (out*r + r*in) for one linear layer\ndef lora_params(out_dim, in_dim, r):\n    return out_dim*r + r*in_dim\n\n# Print header and sweep target projection configurations\nprint(f\"{'target':22} {'r':>3} {'params':>10} {'% of full':>10}\")\nfor name, (o, i, n) in {'q only': (576, 576, LAYERS),\n                        'q+v': (576, 576, 2*LAYERS),\n                        # Close placeholder configuration dictionary\n                        'q+k+v': (576, 576, 3*LAYERS)}.items():\n    pass\n\n# Sweep LoRA rank r in (4, 8, 16, 32) on q_proj + v_proj across 30 layers\nTOTAL_Q, TOTAL_V, TOTAL_K = Q*LAYERS, V*LAYERS, K*LAYERS\nfor r in (4, 8, 16, 32):\n    qv = lora_params(576, 576, r)*LAYERS + lora_params(192, 576, r)*LAYERS\n    # Compute adapter percentage relative to full q+v projection weights\n    full = TOTAL_Q + TOTAL_V\n    print(f\"{'q+v':22} {r:>3} {qv:>10,} {100*qv/full:>9.2f}%\")\n\n# total model context\n# Compare r=8 q+v adapter count against total 135M model parameters\nTOTAL = 134_515_008\nqv8 = lora_params(576, 576, 8)*LAYERS + lora_params(192, 576, 8)*LAYERS\nprint()\nprint(f'model total: {TOTAL:,} | q+v r=8 adapters: {qv8:,} = {100*qv8/TOTAL:.3f}%')",
          "lang": "python",
          "label": "rank_budget.py — the capacity dial in numbers",
          "out": "target                   r     params  % of full\nq+v                      4    230,400      1.74%\nq+v                      8    460,800      3.47%\nq+v                     16    921,600      6.94%\nq+v                     32  1,843,200     13.89%\n\nmodel total: 134,515,008 | q+v r=8 adapters: 460,800 = 0.343%"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "QLoRA: 4-bit base, fp16 adapters"
        },
        {
          "p": "<b>QLoRA</b> (Dettmers et al. 2023) attacks the OTHER memory term — the frozen base. Store the base model in 4-bit (NF4 quantisation, double-quantised constants), keep LoRA adapters in bf16, and dequantise to bf16 only during the forward pass. Result: a 7B model trains in ~6 GB, a 70B model on a single 48 GB card — fine-tuning moved from datacentre to consumer GPU. The paper's two extra tricks matter at scale: <b>NF4</b> (a 4-bit dtype built from the empirical distribution of neural weights — better than plain int4 at the same bits) and <b>paged optimizers</b> (optimizer states spill to CPU RAM on spikes instead of OOM). The counter-intuitive finding: QLoRA matched 16-bit full fine-tuning quality on their benchmarks — quantisation noise acts as regularisation, and the adapter (trained in full precision) absorbs the task. Cost: the dequantise-on-the-fly compute makes QLoRA ~30-60% slower per step than fp16 LoRA — the classic memory-for-speed trade, usually trivially worth it."
        },
        {
          "code": "# QLoRA memory arithmetic — why 70B fits on one 48GB card\n# Set 70B parameter count and compute fp16 vs 4-bit NF4 base weight VRAM\nP = 70_000_000_000\n\nfp16_base = P * 2\n# Include NF4 quantization scale constants (~0.5 bytes + overhead per param)\nnf4_base  = P * 0.5 + P * 0.06 * 0.25      # 4-bit weights + quantisation constants\nprint(f'base fp16 : {fp16_base/1e9:5.1f} GB')\nprint(f'base NF4  : {nf4_base/1e9:5.1f} GB')\n\n# adapters r=16 on all attention projections (rough scale for 70B)\n# Estimate bf16/fp32 optimizer memory for ~0.1% LoRA adapter parameters\nadapters = P * 0.001 * 4                   # ~0.1% of params, fp16 + grads + moments\nprint(f'adapters  : ~{adapters/1e9:4.1f} GB (bf16 w + fp32 grad + fp32 AdamW)')\n\n# Add activation budget with gradient checkpointing and sum QLoRA VRAM\nactivations = 4                              # batch small, gradient checkpointing\nprint(f'activation budget: ~{activations} GB')\nprint(f'QLoRA total: ~{nf4_base/1e9 + adapters/1e9 + activations:.0f} GB -> fits a 48GB card')\n# Contrast ~44 GB QLoRA footprint against ~700 GB full bf16 fine-tuning\nprint(f'full-FT bf16 total: ~{(P*2*5)/1e9:.0f} GB -> needs 8x80GB')",
          "lang": "python",
          "label": "qlora_math.py — the 48GB card arithmetic",
          "out": "base fp16 : 140.0 GB\nbase NF4  :  36.0 GB\nadapters  : ~ 0.3 GB (bf16 w + fp32 grad + fp32 AdamW)\nactivation budget: ~4 GB\nQLoRA total: ~40 GB -> fits a 48GB card\nfull-FT bf16 total: ~700 GB -> needs 8x80GB"
        },
        {
          "sim": "finetune"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where the update goes: target modules"
        },
        {
          "p": "LoRA is not restricted to attention. Empirical findings across the literature, consistent with what we see locally: <b>q and v projections carry most of the adaptation value</b> per parameter (which is why finetune:4 targets them); adding <b>k and o</b> helps on tasks needing new attention patterns (long-context, retrieval-style behavior); adding <b>MLP up/down/gate projections</b> roughly doubles adapter size and helps most on knowledge-heavy or style-heavy adaptation — with the caveat that style is also where forgetting risk concentrates. A useful mental model: attention projections learn WHERE TO LOOK (routing), MLPs learn WHAT TO SAY (content). Task-adaptation (classification, extraction, format) mostly needs routing changes — q+v suffices; domain-style adaptation wants MLP capacity. When in doubt, start q+v at r=8-16, and only widen targets if the held-out curve says the bottleneck is capacity, not data. And prefer more modules at low rank over fewer modules at high rank when the budget is fixed — broader coverage at low rank generalises better (the finding of multiple 2023-24 ablation studies, matching our own rank sweep in finetune:6)."
        },
        {
          "table": {
            "head": [
              "Choice",
              "Typical setting",
              "Effect"
            ],
            "rows": [
              [
                "r (rank)",
                "8-16 task FT, 32-64 style/behaviour",
                "Capacity per matrix; sweep on held-out, ship the smallest that ties"
              ],
              [
                "alpha",
                "r or 2r (scale 1 or 2)",
                "Update magnitude; keep fixed across a rank sweep"
              ],
              [
                "dropout",
                "0.05-0.1",
                "Regularise small datasets; 0 for large"
              ],
              [
                "target modules",
                "q_proj, v_proj first",
                "Best value-per-param; add k/o/MLP only if held-out says so"
              ],
              [
                "bias",
                "\"none\"",
                "Training biases is almost never worth it"
              ],
              [
                "base precision",
                "bf16 (fp16 on old GPUs), NF4 for QLoRA",
                "NF4 + bf16 adapters = the QLoRA recipe"
              ],
              [
                "learning rate",
                "1e-4 to 2e-4 (LoRA)",
                "Higher than full-FT (1e-5); adapters are few and fresh"
              ]
            ],
            "cap": "The defaults that work: r=8-16, alpha=2r, dropout 0.05, q+v, lr 1e-4-2e-4 — then earn every deviation with an eval."
          }
        },
        {
          "kgrid": [
            {
              "i": "🧮",
              "t": "W + (α/r)·BA, base frozen",
              "d": "Rank-8 sidecar on a 576×576 matrix: 9,216 params instead of 331,776 — 2.78% of the update, identical shape."
            },
            {
              "i": "🔢",
              "t": "B=0, A random",
              "d": "Zero-init B makes the adapter a no-op at step 0 — training starts exactly at the pretrained model."
            },
            {
              "i": "🎚️",
              "t": "Rank is a capacity dial",
              "d": "Sweep on held-out loss; ship the smallest rank that ties. More modules at low rank beats fewer at high."
            },
            {
              "i": "📦",
              "t": "QLoRA: 4-bit base, bf16 adapters",
              "d": "70B trains on one 48GB card — quantisation noise acts as regularisation, quality matched 16-bit."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Where rsLoRA and DoRA fit",
            "text": "Refinements you will meet in the wild: rsLoRA scales by α/√r (more stable at high rank), DoRA decomposes the update into magnitude + direction per output column (closer tracking of full-FT, slight overhead). Both are flags in PEFT — try them only after the vanilla sweep, and keep the eval honest (finetune:6)."
          }
        },
        {
          "iq": [
            {
              "q": "Why is LoRA so effective despite the low-rank constraint seemingly limiting what the model can learn?",
              "a": "Three converging reasons. (1) Overparameterisation: pretrained models already contain the capabilities; adaptation moves weights a SHORT distance in weight space, and short displacements in high-dimensional spaces are empirically low-rank — the Aghajanyan et al. intrinsic-dimension result LoRA built on. (2) The task signal is smaller than the model: a classification or format task needs routing adjustments (which features matter), not new world knowledge — routing lives in low-rank attention changes. (3) The full-rank direction the task DOES need is approximated well by a modest rank plus the α scale; empirically, held-out curves flatten by r=16-32 on most instruction tasks. Where LoRA genuinely underperforms full FT: learning large bodies of NEW knowledge (needs capacity across MLPs) — which is why that use case is served by RAG or continued pretraining instead."
            },
            {
              "q": "Why is B initialised to zero but A to random — and what would break if both were zero or both random?",
              "a": "BA = 0 requires EITHER factor zero; the split breaks gradient symmetry. If BOTH were zero, the gradient of A and B would both be zero forever (dL/dA ∝ Bᵀ, dL/dB ∝ A — zero times anything is zero) and the adapter would never learn: a silent, total failure. If BOTH were random, BA ≠ 0 at init — the model starts perturbed by a random matrix product, and with α/r scale that perturbation can be large enough to damage the pretrained behavior before training recovers; it also makes runs non-reproducible across init seeds in a way that matters for small datasets. The canonical choice — A random (Kaiming, so the first gradient into B is well-scaled), B zero (exact no-op start) — gives a clean, deterministic starting point with healthy gradient flow. Verify in any PEFT checkpoint: lora_B tensors are all zeros at init, lora_A are not."
            },
            {
              "q": "Your rank sweep shows r=64 beats r=8 on TRAIN loss by 30% but ties on held-out. Interpret and decide.",
              "a": "Classic capacity-vs-signal: the extra rank bought memorisation of the training set (train loss falls with more parameters), not extra generalisable structure — held-out is the honest arbiter and it is flat. Decision: ship r=8. Reasons beyond the tie: smaller adapters mean less storage/latency on swap, structurally lower forgetting risk (fewer moving directions in the frozen base's neighborhood), and better reproducibility (low-rank runs are less seed-sensitive on small data). Keep r=64 in the report as the capacity ceiling: if the held-out curve EVER separates (more data, harder split), you know where the headroom is. The general lesson: every capacity knob — rank, modules, epochs, model size — is decided by the HELD-OUT curve, never train loss; train loss measures optimization, held-out measures learning."
            },
            {
              "q": "Explain QLoRA to a GPU-budget owner: what exactly is stored at 4 bits, what stays high precision, and why quality does not collapse.",
              "a": "Stored at 4-bit (NF4): the FROZEN BASE WEIGHTS — 70B × 0.5 byte ≈ 35 GB, plus small quantisation constants (block-wise scales, themselves quantised — \"double quantisation\"). Stays high precision: the LoRA adapters (trained in bf16, with fp32 optimizer states), the activations, and the dequantised weights during compute (dequantise block → matmul → discard, on the fly). Quality survives because of two separations: the KNOWLEDGE lives in the 4-bit base, which is quantised with a weight-aware format (NF4's distribution-matched levels) — information loss is small and, crucially, not trained on top of incorrectly; the TASK UPDATE lives in the adapters, trained in full precision, so gradients are never quantised. QLoRA's published result — matching 16-bit full FT on their benchmarks — plus the practical observation that quantisation noise acts as a regulariser. The budget story: 48 GB instead of 8×80 GB, at the cost of ~30-60% slower steps — for most fine-tunes, an obviously good trade."
            },
            {
              "q": "You must add a NEW capability (structured tool-calling in a new JSON dialect) to a model. LoRA or full fine-tune, and what do you target?",
              "a": "Lean LoRA with WIDER targets — this task is on the boundary. Tool-calling in a new dialect needs: format adherence (attention routing — q/v), syntactic mapping of a new schema (some MLP capacity for the novel token patterns), and retention of everything else the model does. Start: r=16-32 on q,k,v,o + MLP up/down (2-4x the adapter size of the q+v default — this is the case the wider targets are for), 1,000-5,000 rendered tool-call conversations in the EXACT serving template, with label masking on assistant tokens only (finetune:1). If held-out format compliance stalls below target, escalate in this order: more DATA first, then rank, then — only if you have the infrastructure and the regression suite to manage it — a full fine-tune at low LR mixed with general data (the forgetting risk finetune:0 warned about). Also note the alternative worth considering: for a new JSON DIALECT specifically, a deterministic post-processor (constrain-and-repair, prompting:4) sometimes beats training on the syntax layer while the fine-tune owns the decision layer — measure both; the training is not always the cheapest path to compliance."
            }
          ]
        },
        {
          "hw": [
            "Extend lora_scratch.py: implement the rsLoRA scale (α/√r) and verify the delta magnitude for r=32 matches r=8 under rsLoRA but not vanilla LoRA — print both deltas and explain in a comment.",
            "Write a rank sweep harness: for r in (2, 4, 8, 16), create the LoRA sidecar on the 576×576 matrix, count params, and (with a frozen random \"dataset\") do 20 SGD steps on a tiny regression target, reporting train vs a held-out proxy loss. Which rank would you ship?",
            "Compute the exact QLoRA budget for YOUR dream model (pick 7B/13B/70B): NF4 base, bf16 adapters r=16 q+k+v+o+MLP, activations at batch 4 seq 2048 with gradient checkpointing. Print the total and the GPU it implies."
          ]
        }
      ],
      "check": [
        "A 100 × 100 weight gets rank-4 LoRA factors. Ignoring biases, how many adapter parameters?",
        "800",
        "10000",
        "Two thin matrices contain 100 × 4 plus 4 × 100 entries. The base can stay frozen.",
        0
      ],
      "quiz": [
        "LoRA & QLoRA",
        [
          "Adaptation strategy matches the failure to a change in instructions, available information or learned behaviour.",
          "LoRA learns low-rank weight updates. QLoRA trains adapters over a quantized frozen base.",
          "An instruction dataset pairs input requests with desired responses under an explicit quality standard."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 8,
        "guide": {
          "4": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Evaluate (576, 576) before assigning (OUT, IN). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Compute torch.randn(OUT, IN) and 0.02 before applying Mult. Track units or tensor dimensions, then write the result beside W.",
          "12": "Evaluate (8, 16) before assigning (R, ALPHA). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate the arguments to torch.empty and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "17": "Call torch.nn.init.kaiming_uniform_ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Evaluate the arguments to torch.zeros and call it before binding B. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute ALPHA and R before applying Div. Track units or tensor dimensions, then write the result beside scale.",
          "26": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute x and W.T before applying MatMult. Track units or tensor dimensions, then write the result beside base_out.",
          "28": "Evaluate the arguments to lora_forward and call it before binding lora_out. Check the returned type. A function that mutates in place may return None.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Call B.data.normal_ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Compute scale and B @ A before applying Mult. Track units or tensor dimensions, then write the result beside delta_W.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "42": "Compute OUT and IN before applying Mult. Track units or tensor dimensions, then write the result beside full.",
          "43": "Compute OUT * R and R * IN before applying Add. Track units or tensor dimensions, then write the result beside lora.",
          "44": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "46": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "47": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Return x @ W.T + scale * (x @ A.T @ B.T) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "PEFT Library",
      "definition": "Parameter-efficient fine-tuning trains a small subset of parameters or added modules.",
      "mins": 16,
      "tags": [
        "PEFT",
        "LoraConfig",
        "get_peft_model",
        "adapter lifecycle",
        "merge_and_unload"
      ],
      "blocks": [
        {
          "p": "<b>PEFT</b> (Parameter-Efficient Fine-Tuning, Hugging Face) is the standard library for LoRA and its ~40 variants; it wraps any transformers model, injects the adapter modules, and manages the save/load/merge lifecycle. The library is thin by design — after finetune:2 you already know what it builds — so this topic is about the WORKFLOW: config, injection, parameter audit, adapter save/load, and the merge decision at deployment. Everything runs on the real SmolLM2-135M in seconds."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Five lines from base model to trainable adapter"
        },
        {
          "code": "# Force offline mode and load SmolLM2-135M for PEFT LoRA wrapping\nimport os\nos.environ['HF_HUB_OFFLINE'] = '1'\nfrom transformers import AutoModelForCausalLM\nfrom peft import LoraConfig, get_peft_model\n\n# Load base causal LM weights\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\nmodel = AutoModelForCausalLM.from_pretrained(M)\n\n# Configure LoRA r=8, alpha=16 targeting q_proj and v_proj attention layers\ncfg = LoraConfig(\n    r=8,                          # rank: the capacity dial (finetune:2)\n    lora_alpha=16,                # scale: alpha/r = 2 -> update magnitude\n    # Set 5% dropout and CAUSAL_LM task type for autoregressive training\n    lora_dropout=0.05,            # regularisation for small datasets\n    target_modules=['q_proj', 'v_proj'],   # WHERE the update goes\n    task_type='CAUSAL_LM',        # tells PEFT the head/output contract\n)\n\n# Wrap base model with PEFT adapters and freeze base weights\nlmodel = get_peft_model(model, cfg)\n\n# Count trainable adapter parameters vs frozen total model parameters\ntrainable = sum(p.numel() for p in lmodel.parameters() if p.requires_grad)\ntotal = sum(p.numel() for p in lmodel.parameters())\nprint(f'trainable: {trainable:,} / {total:,} = {100*trainable/total:.3f}%')\n\n# which modules got adapters? count them\n# Inspect wrapped parameter names to count adapted modules and layers\nimport re\nlora_mods = [n for n, _ in lmodel.named_parameters() if 'lora_A' in n]\nprint('adapter modules :', len(lora_mods), '(q_proj + v_proj per layer)')\n# Extract unique transformer layer indices modified by LoRA adapters\nlayers = sorted({int(re.search(r'layers\\.(\\d+)\\.', n).group(1)) for n in lora_mods})\nprint('layers touched  :', len(layers), f'(0..{layers[-1]})')",
          "lang": "python",
          "label": "peft_wrap.py — the real adapter inventory",
          "out": "trainable: 460,800 / 134,975,808 = 0.341%\nadapter modules : 60 (q_proj + v_proj per layer)\nlayers touched  : 30 (0..29)"
        },
        {
          "p": "60 adapter pairs across 30 layers — exactly the q+v inventory finetune:2 predicted, at 460,800 trainable parameters (0.341% of the model). The parameter audit is not trivia: it is the first TEST of every fine-tune setup. Wrong <code>target_modules</code> strings (a typo silently matches nothing — PEFT warns but proceeds), unexpected task_type, or a rank typo show up immediately as wrong counts. Make <code>print_trainable_parameters()</code> a habit; senior review of any fine-tune PR starts at that line."
        },
        {
          "h": "The adapter lifecycle: save, load, merge"
        },
        {
          "p": "Adapters are files — megabytes, versionable, swappable. The lifecycle has three moves. <b>save_pretrained</b>: writes adapter_model.safetensors + adapter_config.json (the config travels WITH the weights — that is what makes them self-describing). <b>PeftModel.from_pretrained</b>: reattach an adapter to the base — the deployment pattern (one base model in memory, N adapters swapped per request). <b>merge_and_unload</b>: fold BA into W permanently, producing a plain model with NO adapter machinery — for latency-critical serving where the extra matmul overhead is not welcome. The trade is flexibility vs speed: merged = fastest inference, but now the task is baked into a full copy of the weights (finetune:0's cost math returns); unmerged = one base, many tasks, one extra small matmul per forward."
        },
        {
          "code": "# Force offline mode and load SmolLM2-135M to demonstrate PEFT lifecycle\nimport os, io\nos.environ['HF_HUB_OFFLINE'] = '1'\nfrom transformers import AutoModelForCausalLM\nfrom peft import LoraConfig, get_peft_model, PeftModel\n\n# Load base model and attach LoRA adapters to q_proj and v_proj\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\nmodel = AutoModelForCausalLM.from_pretrained(M)\ncfg = LoraConfig(r=8, lora_alpha=16, target_modules=['q_proj', 'v_proj'], task_type='CAUSAL_LM')\n# Wrap model with get_peft_model for adapter training\nlmodel = get_peft_model(model, cfg)\n\n# simulate a training step so B is non-zero before saving\n# Perturb trainable adapter weights to simulate a completed update step\nimport torch\nfor p in lmodel.parameters():\n    if p.requires_grad:\n        p.data.add_(0.001 * torch.randn_like(p))\n\n# Save compact adapter weights and config to /tmp/l5b_peft_demo\nADAPTER_DIR = '/tmp/l5b_peft_demo'\nlmodel.save_pretrained(ADAPTER_DIR)\nfor f in sorted(os.listdir(ADAPTER_DIR)):\n    # Print saved adapter artifact filenames and file sizes in KB\n    kb = os.path.getsize(f'{ADAPTER_DIR}/{f}') / 1024\n    print(f'  {f:32} {kb:8.1f} KB')\n\n# reload onto a FRESH base model (the deployment pattern)\n# Reload saved LoRA adapter onto a fresh base model via PeftModel\nbase2 = AutoModelForCausalLM.from_pretrained(M)\nattached = PeftModel.from_pretrained(base2, ADAPTER_DIR)\nprint('reattached:', type(attached).__name__, '| adapter name:', list(attached.peft_config.keys()))\n\n# merge: fold the adapter into the weights permanently\n# Fold adapter deltas permanently into base weights via merge_and_unload\nmerged = attached.merge_and_unload()\nresidual = [n for n, _ in merged.named_parameters() if 'lora' in n]\nprint('after merge_and_unload:', type(merged).__name__, '| residual adapter params:', len(residual))",
          "lang": "python",
          "label": "peft_lifecycle.py — save, reattach, merge",
          "out": "  README.md                             5.1 KB\n  adapter_config.json                   1.1 KB\n  adapter_model.safetensors          1815.2 KB\nreattached: PeftModelForCausalLM | adapter name: ['default']\nafter merge_and_unload: LlamaForCausalLM | residual adapter params: 0"
        },
        {
          "p": "Note the adapter file size: ~1.8 MB of safetensors for the whole fine-tune — this is what 'megabyte adapters' means concretely, and why teams ship dozens of task adapters against one base. Note also what merge returned: a plain <code>LlamaForCausalLM</code> with zero residual adapter parameters — deployment-ready for any runtime, no peft dependency at inference."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The training loop PEFT plugs into"
        },
        {
          "p": "PEFT does not train — it prepares a model whose <code>parameters()</code> returns mostly frozen tensors, so ANY training loop works unchanged: plain PyTorch (finetune:4), HF Trainer, or Unsloth's accelerated path. The one contract to respect: <b>only pass requires_grad tensors to the optimizer</b> (<code>[p for p in model.parameters() if p.requires_grad]</code>) — handing the optimizer frozen weights wastes memory and, with some optimizers, errors out. Dropout lives inside the adapter modules (lora_dropout), so <code>model.train()</code> / <code>model.eval()</code> behave as expected. And the checkpoint hygiene rule: adapters + config are the artifact; the base model is a pinned dependency (record its exact revision — an upstream base update silently invalidates a fine-tune, the same versioning discipline as finetune:1's template contract)."
        },
        {
          "table": {
            "head": [
              "PEFT method",
              "Idea",
              "When you meet it"
            ],
            "rows": [
              [
                "LoRA",
                "Low-rank BA sidecar on frozen W",
                "The default; this chapter"
              ],
              [
                "QLoRA",
                "LoRA + NF4-quantised frozen base",
                "Consumer-GPU training of 7B+"
              ],
              [
                "DoRA",
                "Decompose update into magnitude + direction",
                "Closer to full-FT behavior; flag in PEFT"
              ],
              [
                "Prefix/P-tuning",
                "Learned virtual tokens in context",
                "Older alternative; mostly superseded by LoRA"
              ],
              [
                "IA3",
                "Rescaling vectors instead of matrices",
                "Even smaller adapters; niche"
              ],
              [
                "Full FT",
                "Every parameter",
                "When adapters demonstrably cap quality (rare at task scale)"
              ]
            ],
            "cap": "One API surface: get_peft_model / PeftModel swap the method via config — the workflow is identical."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Multi-adapter serving and the PEFT gotchas"
        },
        {
          "p": "Production patterns and their sharp edges. <b>Multi-adapter serving:</b> PeftModel supports set_adapter('name') to switch between loaded adapters at runtime — one base in VRAM, per-tenant or per-locale adapters hot-swapped per request; the latency cost is the adapter forward (small) plus swap bookkeeping (nil). For HTTP services, vLLM and similar runtimes support multi-LoRA natively with per-request adapter routing. <b>Gotcha 1 — silent target miss:</b> target_modules names are matched by suffix; 'proj' would match q/k/v/o/gate/up/down ALL at once (surprise 10x adapter); be explicit, and audit counts after wrapping. <b>Gotcha 2 — dtype drift:</b> loading the base in fp16 and adapters saved in fp32 upcasts silently (memory surprise at serving); pin dtypes explicitly. <b>Gotcha 3 — stale base revision:</b> adapter_config records the base model NAME but not your pinned revision; a silently-updated remote base changes behavior under an unchanged adapter — pin the base commit hash in your deployment manifest, like any dependency. <b>Gotcha 4 — double wrapping:</b> calling get_peft_model on an already-PEFT model creates nested adapters ('default' inside 'default'); after merge_and_unload the result is plain, but if you reload from disk, load onto a FRESH base, not onto a wrapped one."
        },
        {
          "kgrid": [
            {
              "i": "🧗",
              "t": "Five lines to 0.341%",
              "d": "LoraConfig + get_peft_model: 60 adapter pairs on 30 layers, 460,800 trainable params — audited, not assumed."
            },
            {
              "i": "💾",
              "t": "Adapters are files",
              "d": "1.8 MB safetensors + self-describing config. One base, many tasks; swap per request or merge for speed."
            },
            {
              "i": "⚡",
              "t": "PEFT prepares, you train",
              "d": "Any loop works — pass only requires_grad params to the optimizer; train()/eval() behave normally."
            },
            {
              "i": "⚠️",
              "t": "Four gotchas, all silent",
              "d": "Suffix-matching surprises, dtype drift, unpinned base revisions, double wrapping — each caught by an audit print or a test."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Unsloth in one paragraph",
            "text": "finetune:4 trains with a plain loop so you see the machinery. Unsloth is the production-speed wrapper over the same math: hand-written Triton/CUDA kernels for the LoRA paths, ~2x faster steps and ~50-70% less VRAM on NVIDIA GPUs, one-argument model loader, TRL-compatible. It is CUDA-only — which is why this book (CPU sandbox) teaches the plain loop you can run anywhere, and why your GPU rig is where Unsloth slots in. The concepts transfer 1:1; finetune:4 shows what it accelerates."
          }
        },
        {
          "iq": [
            {
              "q": "What does task_type=\"CAUSAL_LM\" actually change in PEFT?",
              "a": "It selects the WRAPPER CLASS and, with it, what forward/generate do. CausalLM wraps the base in PeftModelForCausalLM, whose forward signature accepts labels (computing the masked LM loss like the base model) and whose generate routes through the base with adapter hooks active. Without task_type, get_peft_model returns a generic PeftModel — forward works for raw input/output tensors but the convenience label-loss and generation plumbing differ, and some method combinations (prepare_model_for_kbit_training, prompt-tuning variants) depend on the wrapper being right. Mechanically the ADAPTER modules are identical regardless of task_type — the flag is about the wrapper contract around them. Practical rule: set it to match your training objective (CAUSAL_LM for SFT, SEQ_CLS for classification heads) and treat a mismatch between task_type and your loss as a bug before it is a hyperparameter."
            },
            {
              "q": "Why is merge_and_unload sometimes the WRONG deployment choice even when latency matters?",
              "a": "Merging bakes the adapter into a full copy of the weights — you lose the three properties that made the adapter attractive: swappability (one base + N tasks becomes N full models in storage and, worse, in VRAM management), versioning (the merged model is a new artifact needing its own eval + registry entry — finetune:0's cost math), and A/B safety (reverting means redeploying weights, not flipping a config string). If you serve MULTIPLE tasks, unmerged adapters win on aggregate memory and ops even at some per-request latency cost (the extra BA matmul is small relative to the base forward — single-digit percent at r=8-16). Merge wins when: you serve exactly ONE task from this base forever, the runtime does not support PEFT (some optimized inference engines), or latency is so tight that even a few percent matters. Decide per service, and record the merge in the model registry with the adapter version it came from — an untracked merged model is an audit hole."
            },
            {
              "q": "Your PEFT training run shows trainable params = 0. What are the top three causes?",
              "a": "(1) target_modules matched nothing: names are suffix-matched against module names, and a typo or a base-model rename (older models use c_attn, newer use q_proj) silently yields zero adapters — PEFT logs a warning that scrolls away; the audit print would have caught it. (2) Double-wrapping or wrong base: get_peft_model applied to an already-frozen model in inference mode (torch.no_grad context or .requires_grad_(False) applied earlier) leaves everything frozen — check that you loaded the base OUTSIDE any no_grad/eval freezing. (3) The optimizer was built before wrapping or filtered wrong: [p for p in base_model.parameters()] (pre-wrap) vs the PEFT model — count mismatches show up as \"optimizer got 0 tensors\" or all-frozen losses that never move. The debug ritual is the same for all three: after wrapping, print trainable count AND names of 3 trainable tensors; if either is wrong, stop — nothing downstream is worth running."
            },
            {
              "q": "Design the serving setup for 5 task adapters over one 7B base, per-request routing, on a single GPU.",
              "a": "Layout: base loaded ONCE (bf16, or NF4 if VRAM-tight — QLoRA-style serving works at inference too), all 5 adapters loaded and resident (5 × a few MB — trivial), routing by request metadata (tenant header, locale, task type) selecting the adapter via set_adapter before generate (or vLLM's native multi-LoRA: per-request lora_int_id — cleaner under concurrency, since set_adapter on a shared model object is not thread-safe unless you serialize). Key engineering details: (1) pin the base revision in the manifest — adapters are only valid against their trained base; (2) per-adapter smoke tests in the deploy pipeline (a 5-case canary per adapter — the regression suite from finetune:0); (3) fall back to the base model (adapter=null) for unknown routes rather than guessing; (4) monitor per-adapter token throughput and swap latency separately — a noisy tenant on adapter C should be diagnosable without grepping mixed logs. And the capacity math: 5 adapters ≈ 25-50 MB resident vs 5 merged 7B models ≈ 70 GB — the whole reason the pattern exists."
            },
            {
              "q": "When would you reach for a PEFT method OTHER than LoRA, honestly?",
              "a": "Rarely, but honestly: (1) DoRA when you need the last point of quality on a style-heavy adaptation and the eval says LoRA plateaus — magnitude+direction decomposition tracks full-FT closer, cost is minor overhead. (2) IA3 or BitFit-class methods when the deployment constraint is ADAPTER SIZE or count (thousands of adapters, storage-bound) rather than quality. (3) Prefix-tuning/p-tuning mostly for legacy pipelines or when you want the adapter to be pure CONTEXT (no weight changes at all — some compliance regimes like auditable \"the base weights are untouched\" guarantees, which even LoRA technically satisfies via merge-avoidance but prefix-tuning makes trivially true). (4) Full fine-tune when adapters demonstrably cap quality on knowledge-heavy adaptation — the case LoRA is weakest at (finetune:2's honest boundary). The decision procedure is the same every time: baseline LoRA q+v → sweep r → widen targets → only then exotic methods, each promoted by a held-out eval, never by fashion."
            }
          ]
        },
        {
          "hw": [
            "Wrap SmolLM2 with target_modules=\"proj\" (the bare suffix) and print the trainable count — verify the gotcha by showing how many module types matched. Then redo with the explicit list and compare.",
            "Build the multi-adapter demo: train two adapters for 3 steps each (different tasks: sentiment + a length-classifier), save both, reattach to a fresh base, and serve both via set_adapter — print each adapter's answer to its own probe input.",
            "Write the deployment manifest: JSON pinning base model id + revision hash, adapter paths + their config digests, and the canary prompts per adapter. Load it in a function that asserts every pin before building the model."
          ]
        }
      ],
      "check": [
        "After saving only an adapter, what is needed to reproduce outputs?",
        "The compatible base revision and tokenizer",
        "Only the adapter file",
        "The adapter represents a change to a specific base. Keep prompt formatting and configuration with the revision.",
        1
      ],
      "quiz": [
        "PEFT Library",
        [
          "Parameter-efficient fine-tuning trains a small subset of parameters or added modules.",
          "RLHF uses human preferences to guide optimization. DPO directly learns from preferred and rejected response pairs.",
          "An instruction dataset pairs input requests with desired responses under an explicit quality standard."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 21,
        "guide": {
          "2": "Evaluate '1' before assigning os.environ['HF_HUB_OFFLINE']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate 'HuggingFaceTB/SmolLM2-135M-Instruct' before assigning M. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to LoraConfig and call it before binding cfg. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to get_peft_model and call it before binding lmodel. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to sum and call it before binding trainable. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to sum and call it before binding total. Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Build lora_mods by iterating over lmodel.named_parameters(). Follow one retained item through each filter and into the output.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Evaluate the arguments to sorted and call it before binding layers. Check the returned type. A function that mutates in place may return None.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Training with Unsloth",
      "definition": "Unsloth provides optimized training routines for supported model and hardware combinations.",
      "mins": 19,
      "tags": [
        "SFT loop",
        "AdamW",
        "loss curve",
        "CPU training",
        "Unsloth"
      ],
      "blocks": [
        {
          "p": "Time to train for real: a LoRA fine-tune of SmolLM2-135M that teaches sentiment classification — the behaviour task finetune:0 diagnosed — using the dataset mechanics from finetune:1 and the adapters from finetune:3. The full run: 32 clean examples, rank 16 on q+v, 3 epochs, 24 steps — <b>about 22 seconds on CPU</b>, no GPU, no API. This block trains and saves the adapter; finetune:6 evaluates it honestly. Every line is the same machinery Unsloth and Trainer orchestrate for you."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The dataset, the loop, the run"
        },
        {
          "p": "The dataset is deliberately visible — 32 pairs you can read in one screen, perfectly balanced (16 positive / 16 negative), one strict output contract. The loop: shuffle per epoch, build batches with prompt-masked labels, AdamW on the adapter parameters only, print the loss curve. Nothing hidden:"
        },
        {
          "code": "# Force offline HuggingFace mode before importing torch and transformers\nimport os, time, random\nos.environ['HF_HUB_OFFLINE'] = '1'\nimport torch\n# Import PyTorch, transformers, and PEFT LoRA helpers for training\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\nfrom peft import LoraConfig, get_peft_model\n\n# Seed RNG and load tokenizer and causal LM weights\ntorch.manual_seed(42)\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\ntok = AutoTokenizer.from_pretrained(M)\n# Initialize model in eval mode before attaching trainable adapters\nmodel = AutoModelForCausalLM.from_pretrained(M)\nmodel.eval()\n\n# ---- the dataset: 32 examples, 16/16 balanced, one strict contract ----\n# Define balanced sentiment training examples with strict single-word labels\nTRAIN = [\n    ('The battery lasts two days on one charge.', 'positive'),\n    ('Support ignored my ticket for a week.', 'negative'),\n    # Add setup, hinge, keyboard, and restart training pairs\n    ('Setup took five minutes and everything just worked.', 'positive'),\n    ('The hinge snapped after three days.', 'negative'),\n    ('Brilliant keyboard, best typing feel in this price range.', 'positive'),\n    # Add replacement, camera, value, and charging port pairs\n    ('It randomly restarts during calls.', 'negative'),\n    ('Customer service replaced it the same day.', 'positive'),\n    ('The camera produces blurry photos in daylight.', 'negative'),\n    # Add screen, warranty, app, and speaker training pairs\n    ('Excellent value for the money.', 'positive'),\n    ('Charging port stopped working within a month.', 'negative'),\n    ('Lightweight, fast, and the screen is gorgeous.', 'positive'),\n    # Add update, packaging, gaming, and firmware training pairs\n    ('Warranty claim was rejected without any reason.', 'negative'),\n    ('The app pairs instantly and never disconnects.', 'positive'),\n    ('Speakers crackle at any volume above 40%.', 'negative'),\n    # Add fabric, chemical smell, longevity, and Wi-Fi pairs\n    ('Genuinely the smoothest update experience I have had.', 'positive'),\n    ('Packaging arrived crushed and the box was open.', 'negative'),\n    ('Runs every game I throw at it without stutter.', 'positive'),\n    # Add color, buttons, storage, and adhesive training pairs\n    ('Firmware update wiped all my settings.', 'negative'),\n    ('The fabric feels premium and durable.', 'positive'),\n    ('Smells strongly of chemicals out of the box.', 'negative'),\n    # Add motor, lid, purchase, scratch, and calibration pairs\n    ('Two years in and it still works flawlessly.', 'positive'),\n    ('Wi-Fi drops every few minutes.', 'negative'),\n    ('The colors are vivid and true to life.', 'positive'),\n    # Finish training split and define 6 unseen held-out evaluation pairs\n    ('Buttons feel loose and click twice randomly.', 'negative'),\n    ('Storage expanded without any hiccups.', 'positive'),\n    ('Adhesive failed and the back panel fell off.', 'negative'),\n    # Keep final positive/negative examples in TRAIN before HELDOUT\n    ('Quiet motor, barely notice it running.', 'positive'),\n    ('Lid does not close flush anymore.', 'negative'),\n    ('Best purchase this year, no regrets.', 'positive'),\n    # Add remaining scratched/calibration reviews to balanced training split\n    ('Came scratched and dented.', 'negative'),\n    ('Calibration was automatic and spot-on.', 'positive'),\n]\n# Define held-out test cases to evaluate generalization after training\nHELDOUT = [\n    ('The fingerprint sensor is quick and accurate.', 'positive'),\n    ('Overheats after ten minutes of gaming.', 'negative'),\n    # Add late-delivery positive example to held-out eval split\n    ('Fantastic battery life, easily two days.', 'positive'),\n    ('The strap broke in the first week.', 'negative'),\n    ('Delivery was a day early and painless.', 'positive'),\n    # Add final negative screen-flicker example to held-out set\n    ('Screen flickers at low brightness.', 'negative'),\n]\n\n# Render chat-templated prompt (and optional assistant target) for SFT\ndef render(text, reply=None):\n    msgs = [{'role': 'user', 'content': f'Classify the sentiment of this product review.\\nText: {text}\\nReply with exactly one word: positive or negative.'}]\n    if reply:\n        # Append assistant reply when building supervised training examples\n        msgs.append({'role': 'assistant', 'content': reply})\n    return tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=reply is None)\n\n# Tokenize pairs, mask prompt tokens with -100, and pad batch tensors\ndef build_batch(pairs):\n    ids, labels = [], []\n    for text, reply in pairs:\n        # Compute prompt token length to mask instruction tokens out of loss\n        p = tok(render(text), return_tensors='pt')['input_ids'][0]\n        f_ = tok(render(text, reply), return_tensors='pt')['input_ids'][0]\n        lab = f_.clone()\n        # Set prompt positions to -100 and collect full sequence + label tensors\n        lab[:len(p)] = -100                 # mask the prompt (finetune:1)\n        ids.append(f_); labels.append(lab)\n    maxlen = max(len(x) for x in ids)\n    # Right-pad input_ids with pad/eos token and labels with -100\n    pad = tok.pad_token_id or tok.eos_token_id\n    ids = torch.stack([torch.cat([x, torch.full((maxlen - len(x),), pad)]) for x in ids])\n    labels = torch.stack([torch.cat([x, torch.full((maxlen - len(x),), -100)]) for x in labels])\n    # Return stacked input_ids and masked labels batch tensors\n    return ids, labels\n\n# ---- adapters, optimizer, loop ----\n# Attach r=16 LoRA adapters to q_proj/v_proj and create AdamW optimizer\ncfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,\n                 target_modules=['q_proj', 'v_proj'], task_type='CAUSAL_LM')\nlmodel = get_peft_model(model, cfg)\n# Filter trainable adapter parameters and switch model to train mode\ntrainable = [p for p in lmodel.parameters() if p.requires_grad]\nopt = torch.optim.AdamW(trainable, lr=2e-4)\nlmodel.train()\n\n# Run 3 epochs over shuffled mini-batches of 4 examples\nrandom.seed(0)\nt0 = time.time()\nlosses, step = [], 0\n# Shuffle training indices at the start of each epoch\nfor ep in range(3):\n    order = list(range(len(TRAIN)))\n    random.shuffle(order)\n    # Build masked mini-batch, run forward/backward pass, and step AdamW\n    for i in range(0, len(order), 4):\n        b_ids, b_lab = build_batch([TRAIN[j] for j in order[i:i+4]])\n        out = lmodel(input_ids=b_ids, labels=b_lab)\n        # Backpropagate cross-entropy loss, update LoRA weights, and clear grads\n        out.loss.backward()\n        opt.step()\n        opt.zero_grad()\n        # Log training loss every 6 steps and report elapsed training time\n        losses.append(out.loss.item())\n        step += 1\n        if step % 6 == 0:\n            # Print periodic step loss and final start-to-end loss improvement\n            print(f'step {step:3}: loss {out.loss.item():.3f}')\nprint(f'done: {step} steps in {time.time()-t0:.0f}s | loss {losses[0]:.3f} -> {losses[-1]:.3f}')\n\n# Save trained LoRA adapter weights to lora_demo_adapter/\nlmodel.save_pretrained('lora_demo_adapter')\nprint('adapter saved to lora_demo_adapter/')",
          "lang": "python",
          "label": "train_lora.py — the real run: 24 steps, ~21s CPU",
          "out": "step   6: loss 0.326\nstep  12: loss 0.199\nstep  18: loss 0.110\nstep  24: loss 0.052\ndone: 24 steps in 21s | loss 0.790 -> 0.052\nadapter saved to lora_demo_adapter/"
        },
        {
          "p": "A real training run, end to end, in the time it takes to read this paragraph. What the loss curve tells you, reading it like a senior engineer: the drop from 0.79 to ~0.20 by step 12 is the model learning the TASK REGULARITY (which response token follows which kind of review); the glide from 0.20 to 0.05 across epochs 2-3 is memorisation pressure beginning — the model is fitting the specific 32 examples more than the pattern. That is expected at this scale and exactly why the held-out eval (finetune:6) exists: it decides whether the memorised fit generalised. On a GPU this block is the same code with a bigger model id, bigger batch, and Unsloth's loader — the mechanics you just watched are the real ones."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What each line is doing — the loop anatomy"
        },
        {
          "p": "Six moving parts, mapped to the chapters that built them. <b>build_batch</b> renders pairs through ONE function (the template contract, finetune:1) and masks prompts to -100 (loss on responses only). <b>LoraConfig(r=16, alpha=32)</b> — rank twice the default because 32 examples is a small signal and we want capacity; alpha = 2r keeps update magnitude standard (finetune:2). <b>get_peft_model</b> freezes the base, injects 60 adapter pairs (finetune:3). <b>AdamW on trainable-only</b> — the optimizer sees 1.2M parameters, not 135M; this is WHERE the memory win happens. <b>out.loss.backward()</b> — autograd through the frozen base INTO the adapters: gradients flow through the frozen weights (they need grad at activation time) but only adapter tensors accumulate. <b>shuffle per epoch</b> — batch composition randomness that SGD needs; seeded, so the run reproduces. Nothing else: no schedulers, no warmup, no tricks — a 24-step run does not need them, and junior code that adds them before measuring is cargo cult."
        },
        {
          "table": {
            "head": [
              "Step count",
              "What you should see",
              "What it means"
            ],
            "rows": [
              [
                "1-6",
                "Loss drops fast (0.76 → ~0.5)",
                "The adapter is learning the output format (one-word answers)"
              ],
              [
                "6-12",
                "Loss ~0.5 → ~0.2",
                "Learning the task regularity: review content → label"
              ],
              [
                "12-24",
                "Loss ~0.2 → ~0.05",
                "Memorisation territory: fitting the exact 32 examples"
              ],
              [
                "Held-out eval",
                "The verdict (finetune:6)",
                "Generalisation or memorisation — the only number that counts"
              ],
              [
                "More epochs",
                "Loss → ~0 but held-out flat or worse",
                "Overfitting; stop earlier, get more data"
              ]
            ],
            "cap": "Train loss is a progress bar, not a verdict. Held-out decides."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where Unsloth slots in — and what stays the same"
        },
        {
          "p": "The loop above is deliberately naive to be legible; production training wraps the same math for speed. <b>Unsloth</b> (CUDA-only, hence the plain loop here) reimplements the hot paths — the LoRA matmuls, RoPE, RMSNorm, attention kernels — in fused Triton kernels and gets ~2x step speed with ~50-70% less VRAM on NVIDIA; its API is deliberately boring: one loader call, then the identical PEFT/TRL flow you just ran, so the code you wrote transfers. <b>HF Trainer</b> replaces the hand loop with epochs/steps/checkpointing/logging config — same AdamW, same masked batches, same loss; you gain resume-from-checkpoint and tensorboard, you lose the ability to see every line (which is the point of having done it once by hand). <b>TRL's SFTTrainer</b> goes one further: it consumes the raw messages dataset and does the rendering + masking internally — convenient, but verify its template matches your serving template (finetune:1's trap applies to framework defaults too). What NEVER changes across all three: the dataset contract, the label masking, the eval discipline. Frameworks change the speed of the loop, never the meaning of the loss."
        },
        {
          "kgrid": [
            {
              "i": "⏱️",
              "t": "Real LoRA: 24 steps, 21s, CPU",
              "d": "32 examples, rank 16: loss 0.76 → 0.06. The full SFT machinery, visible end to end."
            },
            {
              "i": "📉",
              "t": "Read the curve in three phases",
              "d": "Format → task regularity → memorisation. Held-out decides which you got."
            },
            {
              "i": "🧠",
              "t": "Gradients flow through frozen weights",
              "d": "Backward passes through the base INTO the adapters — the base accumulates nothing."
            },
            {
              "i": "🏭",
              "t": "Frameworks speed the loop, not the meaning",
              "d": "Unsloth/Trainer/TRL wrap the same math. Dataset contract and masking never change."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "Reproducibility: three seeds, not one",
            "text": "This run seeds torch (42), the shuffler (0) and relies on greedy determinism — but a 32-example dataset is small enough that DIFFERENT SEEDS produce meaningfully different runs. Before quoting any fine-tune number, re-run with 3+ seeds and report the range; single-seed results on small datasets are how eval-theatre starts (finetune:0). The 21s runtime exists precisely so you can afford honesty."
          }
        },
        {
          "iq": [
            {
              "q": "Why does the loss start at 0.76 rather than much higher, and what does the starting value tell you?",
              "a": "The initial loss is the base model's cross-entropy on the answer tokens given the prompt — and the base model already produces reasonable single-word answers (finetune:6 shows 3/6 held-out accuracy at base), so it is not badly calibrated: per-position loss around 0.7-0.8 on a 2-way choice corresponds to the model splitting probability mass between 'positive' and 'negative' with a mild bias, plus probability on the formatting tokens (newline, end marker). A start near ln(2) ≈ 0.69 would mean uniform guessing between the two labels; much higher means format confusion. The starting value is thus a FREE diagnostic of the base model on your contract: if SFT on a clean dataset starts above ~2.0, suspect a template mismatch (the model has never seen your rendering) before suspecting the task is hard."
            },
            {
              "q": "Gradients flow THROUGH the frozen base to reach the adapters — how, if the base requires_grad=False?",
              "a": "requires_grad=False stops PARAMETER ACCUMULATION, not the backward pass through the operations. In the forward, adapter outputs are added to frozen-layer outputs; the resulting activations depend (numerically) on frozen weights, so autograd still computes gradients WITH RESPECT TO the adapter parameters along paths that pass through frozen modules — the frozen tensors simply do not accumulate .grad themselves. That is the memory saving: no optimizer states, no stored gradients for 134M parameters; activations still flow. One practical consequence: the frozen base must NOT sit under torch.no_grad() (a common bug — loaded inside an inference context) or the graph is severed and adapter gradients die: symptom is loss that never moves. The other consequence: you cannot recompute adapter gradients without re-running the base forward — caching tricks (KV reuse across epochs) must be invalidated when adapters update."
            },
            {
              "q": "You must fine-tune the same 135M on two tasks — sentiment and language detection. Train one combined adapter or two separate ones? Decide with tradeoffs.",
              "a": "Combined (one adapter, mixed data) wins when tasks share a format family and you want ONE artifact: cheaper serving (one swap), one eval pipeline, and mild cross-task regularisation — the model learns \"read instruction, obey contract\" as a general skill. Costs: interference (task gradients pull shared directions apart — watch per-task held-out), and coupling (retraining task A means re-validating task B). Separate adapters win when tasks have different templates, different owners/latency budgets, or you need independent rollback — the multi-adapter serving pattern (finetune:3) makes two adapters nearly free at runtime. Decision procedure: prototype COMBINED with per-task eval split (two held-out sets, one adapter); if per-task held-out accuracy ties with single-task runs, ship combined; any interference → split. With 32 examples each, single-task adapters trained separately and evaluated per-task are the cleaner experiment; with 5,000 each, the combined run usually ties and simplifies ops."
            },
            {
              "q": "The run seeds everything, yet a colleague reports a different final loss on their machine. Give four plausible causes and the honest protocol.",
              "a": "(1) Platform nondeterminism: floating-point reduction order differs across CPU/GPU architectures and thread counts — bitwise reproduction requires matching hardware settings (torch.use_deterministic_algorithms, fixed threads); small-dataset losses wobble in the third decimal, which is fine. (2) Library version drift: transformers/peft/torch updates change initialisation paths, default dtypes, or kernel numerics — pin exact versions in a requirements lock. (3) The base model revision: a silently re-uploaded checkpoint (even same name) differs — pin the commit hash (finetune:3 gotcha). (4) Dataset order or contents: a different tokenization version, or someone edited a pair — version the dataset file itself. The honest protocol: seed EVERYTHING, pin versions + base revision, hash the dataset into the run log, run 3+ seeds, report mean ± range, and treat any number quoted without its run manifest as marketing. Your 22s runtime is what makes this protocol affordable — use it."
            },
            {
              "q": "Scale this run to 100k examples on a 7B model: what changes in the loop, concretely?",
              "a": "The loop skeleton survives; everything around it becomes infrastructure. (1) Data: pre-tokenise ONCE (datasets.map with batched tokenisation + masking), store as Arrow — re-tokenising 100k examples per epoch is the classic waste; stream in shuffled, pinned-memory batches. (2) Hardware math: 7B QLoRA (finetune:2), bf16 where possible, batch size tuned to VRAM with gradient accumulation to reach an EFFECTIVE batch of 32-128 — per-step loss smoothing matters at scale (single-pair batches make the curve unreadable). (3) Loop: HF Trainer or TRL SFTTrainer — checkpointing, LR schedule (cosine with warmup earns its place at thousands of steps), early stopping on held-out. (4) Eval: periodic held-out scoring DURING training (eval every N steps) — you are watching for the memorisation knee in real time; and a regression suite run at each checkpoint (finetune:0). (5) Time: a 7B/3-epoch/100k-example QLoRA run is hours on one 24-48GB GPU — plan checkpoint/resume. The concepts (masking, adapter-only optimizer, held-out verdict) are identical; the engineering around them is the difference between a demo and a training job."
            }
          ]
        },
        {
          "hw": [
            "Extend train_lora.py with a proper held-out loss: every 6 steps, eval the adapter on HELDOUT (model.eval(), build_batch, no_grad) and print eval loss alongside train loss. Identify the step where memorisation starts (eval loss rises while train falls).",
            "Sweep rank: run training at r=4, 8, 16, 32 with identical seeds and data; print final train loss and held-out accuracy for each. Which rank ships, and did the extra capacity buy anything?",
            "Add the seed protocol: run the r=16 training with 3 different shuffler seeds, report the range of final train loss and held-out accuracy, and write the run manifest (versions, base hash, dataset hash) to a JSON file."
          ]
        }
      ],
      "check": [
        "A faster training setup reports twice as many steps per second. What makes the comparison meaningful?",
        "Matched token workload and quality measurements",
        "Comparing different sequence lengths silently",
        "Steps can contain different token counts. Report tokens per second, memory and held-out quality on matched settings.",
        0
      ],
      "quiz": [
        "Training with Unsloth",
        [
          "Adaptation strategy matches the failure to a change in instructions, available information or learned behaviour.",
          "Fine-tuning specializes a model by optimizing its parameters or adapters for selected examples.",
          "Unsloth provides optimized training routines for supported model and hardware combinations."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 121,
        "guide": {
          "2": "Evaluate '1' before assigning os.environ['HF_HUB_OFFLINE']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Evaluate 'HuggingFaceTB/SmolLM2-135M-Instruct' before assigning M. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "14": "Call model.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Evaluate [('The battery lasts two days on one charge.', 'positive'), ('S… before assigning TRAIN. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "62": "Evaluate [('The fingerprint sensor is quick and accurate.', 'positive'),… before assigning HELDOUT. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "102": "Evaluate the arguments to LoraConfig and call it before binding cfg. Check the returned type. A function that mutates in place may return None.",
          "104": "Evaluate the arguments to get_peft_model and call it before binding lmodel. Check the returned type. A function that mutates in place may return None.",
          "106": "Build trainable by iterating over lmodel.parameters(). Follow one retained item through each filter and into the output.",
          "107": "Evaluate the arguments to torch.optim.AdamW and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "108": "Call lmodel.train and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "111": "Call random.seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "112": "Evaluate the arguments to time.time and call it before binding t0. Check the returned type. A function that mutates in place may return None.",
          "113": "Evaluate ([], 0) before assigning (losses, step). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "115": "Bind ep to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "132": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "135": "Call lmodel.save_pretrained and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "136": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "75": "Evaluate [{'role': 'user', 'content': f'Classify the sentiment of this p… before assigning msgs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "76": "Enter this branch only if reply is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "79": "Return tok.apply_chat_template(msgs, tokenize=False, add_generation_pr… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "83": "Evaluate ([], []) before assigning (ids, labels). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "84": "Bind (text, reply) to each item of pairs. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "92": "Evaluate the arguments to max and call it before binding maxlen. Check the returned type. A function that mutates in place may return None.",
          "94": "Evaluate tok.pad_token_id or tok.eos_token_id before assigning pad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "95": "Evaluate the arguments to torch.stack and call it before binding ids. Check the returned type. A function that mutates in place may return None.",
          "96": "Evaluate the arguments to torch.stack and call it before binding labels. Check the returned type. A function that mutates in place may return None.",
          "98": "Return (ids, labels) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "116": "Evaluate the arguments to list and call it before binding order. Check the returned type. A function that mutates in place may return None.",
          "117": "Call random.shuffle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "119": "Bind i to each item of range(0, len(order), 4). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "78": "Call msgs.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "86": "Evaluate tok(render(text), return_tensors='pt')['input_ids'][0] before assigning p. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "87": "Evaluate tok(render(text, reply), return_tensors='pt')['input_ids'][0] before assigning f_. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "88": "Evaluate the arguments to f_.clone and call it before binding lab. Check the returned type. A function that mutates in place may return None.",
          "90": "Evaluate -100 before assigning lab[:len(p)]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "91": "Call labels.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "120": "Evaluate the arguments to build_batch and call it before binding (b_ids, b_lab). Check the returned type. A function that mutates in place may return None.",
          "121": "Evaluate the arguments to lmodel and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "123": "Call out.loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "124": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "125": "Call opt.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "127": "Call losses.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "128": "Update step using 1. Compare before and after. Mutable objects may also change through another reference.",
          "129": "Enter this branch only if step % 6 == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "131": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "RLHF & DPO Basics",
      "definition": "RLHF uses human preferences to guide optimization. DPO directly learns from preferred and rejected response pairs.",
      "mins": 30,
      "tags": [
        "RLHF",
        "DPO",
        "Bradley-Terry",
        "preference data",
        "GRPO"
      ],
      "blocks": [
        {
          "p": "SFT teaches a model to imitate examples; it cannot tell the model that answer A is BETTER than answer B when both are plausible. <b>Preference learning</b> adds exactly that signal: humans (or judges) compare candidate responses, and the model is optimized toward the preferred one. The 2022-2025 history in one breath: <b>RLHF</b> (Reinforcement Learning from Human Feedback) trained a reward model on comparisons and then optimized the policy against it with PPO — the technique behind InstructGPT and ChatGPT. <b>DPO</b> (Direct Preference Optimization, Rafailov et al. 2023) proved the reward-model-plus-RL pipeline collapses into ONE closed-form loss computed directly on preference pairs — no reward model, no PPO, no rollouts — and it became the default for open-model alignment. <b>GRPO</b> (used by DeepSeek-R1, 2025) returned to RL for reasoning-heavy domains where you can VERIFY answers rather than elicit preferences. This topic builds DPO's loss by hand — it is four lines of differentiable math and understanding it makes all three frameworks legible."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The DPO loss, from Bradley-Terry"
        },
        {
          "p": "DPO starts from the <b>Bradley-Terry model</b> of preference: the probability a human prefers response y₁ over y₂ is a sigmoid of their reward difference, P(y₁ ≻ y₂) = σ(r(y₁) − r(y₂)). RLHF learns a reward model to fit that; DPO's algebraic trick substitutes the policy itself: reward becomes β·log(π(y|x)/π_ref(y|x)) — how much MORE likely the policy makes a response than the reference does. Substituting into Bradley-Terry and simplifying yields the DPO objective directly on (prompt, chosen, rejected) triples:"
        },
        {
          "math": "L_DPO = − log σ( β [ log π_θ(y_w|x) − log π_ref(y_w|x) − log π_θ(y_l|x) + log π_ref(y_l|x) ] )",
          "mcap": "y_w = preferred (winning) response, y_l = rejected (losing), π_ref = the frozen starting model, β = tightness of the KL leash."
        },
        {
          "p": "Read it as a tug-of-war with a leash: raise the policy's likelihood of the chosen response and LOWER the rejected one — but only RELATIVE to the reference model, so the policy cannot simply drift into a degenerate distribution; β sets how hard it is pulled back. No reward model is trained, no rollouts are sampled: the loss needs only four log-likelihood numbers per example. Here is the loss, hand-rolled in torch on a synthetic preference pair, with the gradient direction verified:"
        },
        {
          "code": "# Import PyTorch functional losses to compute DPO objective by hand\nimport torch\nimport torch.nn.functional as F\n\n# Seed RNG and define synthetic policy/reference log-probabilities\ntorch.manual_seed(0)\n\n# synthetic setting: one prompt, two candidate responses.\n# log-likelihoods of each response under the current policy and the frozen reference.\n# Set chosen/rejected log-probs for current policy and frozen reference\nlogp_w = torch.tensor(-6.20, requires_grad=True)   # policy log P(chosen)\nlogp_l = torch.tensor(-7.80, requires_grad=True)   # policy log P(rejected)\nlogp_w_ref = torch.tensor(-6.50)                   # reference log P(chosen)\n# Set reference rejected log-prob and KL penalty coefficient beta=0.1\nlogp_l_ref = torch.tensor(-7.70)                   # reference log P(rejected)\n\nBETA = 0.1\n# Compute DPO margin and negative log-sigmoid preference loss\nlogits = BETA * ((logp_w - logp_w_ref) - (logp_l - logp_l_ref))\nloss = -F.logsigmoid(logits)\nprint(f'margin (beta-scaled) : {logits.item():+.3f}')\n# Print DPO loss and implicit reward margin in nats\nprint(f'DPO loss             : {loss.item():.4f}')\nprint(f'implicit reward diff : {(logits / BETA).item():+.3f} nats')\n\n# Backpropagate DPO loss to inspect gradients on chosen vs rejected logp\nloss.backward()\nprint(f'dL/d logp(chosen)    : {logp_w.grad.item():+.4f}  (negative: raise chosen logp)')\nprint(f'dL/d logp(rejected)  : {logp_l.grad.item():+.4f}  (positive: lower rejected logp)')\n\n# the SAME satisfied preference under two betas: the leash in action.\n# policy raised chosen by +3.5 nats over ref, lowered rejected by 1.8 nats.\n# Test larger preference gap under beta=0.1 vs beta=1.0 KL leash\nlogp_w2 = torch.tensor(-3.00, requires_grad=True)   # ref was -6.50\nlogp_l2 = torch.tensor(-9.50, requires_grad=True)   # ref was -7.70\ndiff = (logp_w2 - logp_w_ref) - (logp_l2 - logp_l_ref)\n# Sweep beta values to show gradient saturation when policy diverges\nprint()\nfor beta in (0.1, 1.0):\n    margin = beta * diff\n    # Reset gradient, backpropagate, and print loss/gradient per beta\n    l2 = -F.logsigmoid(margin)\n    logp_w2.grad = None                    # fresh gradient per beta\n    l2.backward()\n    # Display beta, margin, DPO loss, and chosen logp gradient\n    print(f'beta {beta:>4}: margin {margin.item():+.2f} | loss {l2.item():.4f} '\n          f'| grad {logp_w2.grad.item():+.4f}')",
          "lang": "python",
          "label": "dpo_loss.py — the tug-of-war with a leash",
          "out": "margin (beta-scaled) : +0.040\nDPO loss             : 0.6733\nimplicit reward diff : +0.400 nats\ndL/d logp(chosen)    : -0.0490  (negative: raise chosen logp)\ndL/d logp(rejected)  : +0.0490  (positive: lower rejected logp)\n\nbeta  0.1: margin +0.53 | loss 0.4629 | grad -0.0371\nbeta  1.0: margin +5.30 | loss 0.0050 | grad -0.0050"
        },
        {
          "p": "The behavior is exactly the design intent. On the bad case (model currently prefers the rejected response), the loss is ~0.67 — a real gradient pushing BOTH levers: raise chosen (negative gradient on its logp) and lower rejected (positive gradient). The implicit reward difference is +0.4 nats — the policy's current preference margin, measured against the reference. Now look at the second experiment, the same satisfied preference under two betas: at β=0.1 the leash is slack — even a 5.3-nat preference margin still yields loss 0.47 and keeps pushing; at β=1.0 the same preference is SATISFIED (loss ~0.005) and the gradients vanish. That is the saturation property of −log σ: DPO stops pushing once the preference is satisfied — but how 'satisfied' feels depends on β. Smaller β = gentler, longer-pushing leash (drift-resistant but slow); larger β = crisper satisfaction with faster movement (and more drift risk)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "From loss to training run — what DPO needs"
        },
        {
          "p": "A real DPO run needs four artifacts. <b>(1) Preference pairs:</b> (prompt, chosen, rejected) — from human raters, from a stronger model as judge (the common 2024-25 shortcut: generate 2-4 candidates, score with a reward model or LLM judge, take best/worst), or from verification (code that runs is chosen — the RLVR pattern). Pair QUALITY dominates: if 'chosen' and 'rejected' differ in length or formatting rather than substance, DPO learns length bias, not preference — audit pairs by asking 'what exactly differs and why is it better?'. <b>(2) The reference model:</b> a frozen copy of the starting SFT model — memory cost doubles the base; implementations often share the base and toggle adapters, or precompute ref logprobs. <b>(3) The beta:</b> 0.05-0.3 typical; too small lets the policy drift (reward-hacking style degenerations), too large and nothing moves. <b>(4) The same SFT machinery:</b> DPO is SFT's loop with a different loss — same PEFT adapters, same template discipline, same held-out eval. One subtlety worth knowing: DPO moves likelihoods RELATIVELY, so a weak chosen response and an even weaker rejected one still produces a 'successful' update — quality-floor your chosen responses (rejection-sample with a judge) or you will fine-tune toward the better of two bad answers."
        },
        {
          "table": {
            "head": [
              "Method",
              "Needs",
              "Compute",
              "Failure mode",
              "Used by"
            ],
            "rows": [
              [
                "SFT",
                "demonstrations (input, response)",
                "1 forward+backward",
                "Imitation ceiling: cannot exceed the data",
                "All"
              ],
              [
                "RLHF (PPO)",
                "preference pairs → reward model, rollouts",
                "Rollouts + RM + policy updates",
                "Reward hacking; unstable; heavy infra",
                "ChatGPT-era alignment"
              ],
              [
                "DPO",
                "preference pairs only",
                "2 forwards per pair (policy + ref)",
                "Learns pair artifacts (length bias); floor of chosen quality",
                "Open-model default (Zephyr, Tülu, most 2024-25 FTs)"
              ],
              [
                "RLVR / GRPO",
                "verifiable rewards (tests, checkers)",
                "Group rollouts + relative advantages",
                "Reward-gaming on weak verifiers; verifer cost",
                "DeepSeek-R1 (2025), reasoning models"
              ]
            ],
            "cap": "The axis is SIGNAL SOURCE: demonstrations, comparisons, or verifiable outcomes — each successive signal is harder to get but can exceed the data."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why DPO works, when it does not, and GRPO in 2025"
        },
        {
          "p": "DPO's derivation is elegant, but the honest engineering question is when the closed-form shortcut underperforms the RL pipeline it replaced. DPO optimizes an OFFLINE objective on a FIXED pair set: the policy never generates during training, so it cannot discover responses better than the pairs show — the improvement is bounded by pair quality. PPO-style online RL samples fresh responses against the reward model and can exceed the demonstrator's ceiling — at the cost of rollouts, a reward model that can be hacked, and notorious instability. The 2024-25 consensus from the open ecosystem: for style/format/alignment-from-preferences, DPO (and its refinements — IPO for pair-noise robustness, KTO which drops the pair requirement for unary good/bad labels, SimPO for reference-free margins) gives most of the value at a fraction of the infrastructure. For REASONING, the 2025 frontier moved to <b>RLVR</b> — verifiable rewards (unit tests, math checkers) with <b>GRPO</b> (Group Relative Policy Optimization): sample a GROUP of responses per prompt, score each with the verifier, use the group's mean as the baseline — advantage = score − group mean — no value network needed (contrast PPO's learned critic). DeepSeek-R1's recipe — SFT cold start, then GRPO against verifiable rewards — is why 2025 reasoning models 'think' so well: the signal is ground truth, not opinion. The practical ladder for your projects: SFT first (finetune:4), DPO when you can elicit preferences, RLVR when you can write a checker."
        },
        {
          "kgrid": [
            {
              "i": "⚖️",
              "t": "Bradley-Terry in, DPO out",
              "d": "Preference = σ(reward diff); substitute policy-vs-ref logprobs and the reward model dissolves into a 4-line loss."
            },
            {
              "i": "🪢",
              "t": "Beta is the KL leash",
              "d": "All movement is relative to the frozen reference — β sets drift resistance; gradients shrink when satisfied."
            },
            {
              "i": "🧪",
              "t": "Pairs are the product",
              "d": "DPO learns whatever differs between chosen and rejected — audit that it is substance, not length or style artifacts."
            },
            {
              "i": "✅",
              "t": "2025 frontier: verifiable rewards",
              "d": "GRPO + unit-test/math checkers (RLVR) — ground-truth signal beats opinion where a checker exists."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "The family tree in PEFT/TRL",
            "text": "TRL (Hugging Face) implements the whole ladder: SFTTrainer (finetune:4), DPOTrainer (pairs → loss you just derived), PPO/GRPOTrainer for online RL. API discipline is identical across all of them — dataset in the right shape, template contract, eval harness — which is why this chapter taught the mechanics by hand first."
          }
        },
        {
          "h": "Work a preference pair without a GPU"
        },
        {
          "p": "A preference pair uses one prompt and two completions. Score each completion by summing the log probabilities of its own tokens conditioned on the prompt and preceding completion tokens. Exclude padding and prompt positions. Keep the completion boundary consistent across models."
        },
        {
          "p": "Suppose the frozen reference assigns −4 to the preferred answer and −6 to the other. The reference gap is 2. A candidate scoring −3 and −7 has a gap of 4, an improvement of 2. With β = 0.1 the margin is 0.2 and loss is log(1 + exp(−0.2)) ≈ 0.598. Equal gaps give log 2 ≈ 0.693."
        },
        {
          "p": "The last function optimizes one scalar to isolate the derivative. An actual training step differentiates both policy log probabilities through the network while detaching the reference. Never train on evaluation preferences. Split near-duplicate prompts by task or customer before sampling pairs."
        },
        {
          "field": true,
          "cmd": "uv run --frozen python -m orbitdesk.preference"
        },
        {
          "label": "orbitdesk/preference.py",
          "lang": "python",
          "code": "\"\"\"Pairwise preference objective with a frozen reference, using log probabilities.\"\"\"\n# Import math helpers for numerically stable log-sigmoid DPO loss\nfrom math import exp, log1p\n\n# Compute log(1 + exp(-margin)) stably without overflow\ndef log_sigmoid_loss(margin):\n    return max(0,-margin)+log1p(exp(-abs(margin)))\n\n# Evaluate DPO preference loss relative to frozen reference log-probs\ndef loss(policy,reference,beta=.1):\n    if beta<=0:raise ValueError(\"positive beta required\")\n    chosen,rejected=policy\n    # Unpack reference log-probs and compute beta-scaled log-odds margin\n    base_c,base_r=reference\n    return log_sigmoid_loss(beta*((chosen-rejected)-(base_c-base_r)))\n\n# Perform one gradient ascent step on relative log-odds gap delta\ndef update(delta,beta=.1,lr=1):\n    # Derivative with respect to the log-odds improvement parameter only.\n    p=exp(-log_sigmoid_loss(-beta*delta))\n    return delta+lr*beta*p\n\n# Evaluate DPO loss across baseline, improved, and tied candidate policies\nif __name__==\"__main__\":\n    ref=(-4.,-6.)\n    for candidate in [ref,(-3.,-7.),(-3.,-3.)]:\n        # Print candidate loss and run 5 gradient updates on relative gap\n        print(candidate,round(loss(candidate,ref),5))\n    d=0\n    for _ in range(5):d=update(d)\n    print(\"relative gap\",round(d,5))",
          "out": "(-4.0, -6.0) 0.69315\n(-3.0, -7.0) 0.59814\n(-3.0, -3.0) 0.79814\nrelative gap 0.24875"
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Score a candidate with log probabilities −40 and −42. Is a low pairwise loss sufficient to release a model?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "The relative gap equals the reference gap, so loss is still log 2. Absolute likelihood has collapsed. Retain independent checks for correctness, refusals, output length and format. Audit label swaps by reading disagreement pairs blind."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Derive, in words, how the reward model disappears in DPO — what algebra step does the magic?",
              "a": "Start from RLHF's two-stage structure: train a reward model r(x,y) to fit preferences via Bradley-Terry (P(y_w ≻ y_l) = σ(r_w − r_l)), then optimize the policy against that reward with a KL penalty to the reference (the standard objective: maximize E[r(x,y)] − β·KL(π || π_ref)). The KL penalty's closed-form solution is a Boltzmann distribution: π*(y|x) ∝ π_ref(y|x)·exp(r(x,y)/β) — i.e., the optimal policy for any reward IS the reference reweighted exponentially. Invert that: r(x,y) = β·log(π*(y|x)/π_ref(y|x)) + const. Substitute this reward into the Bradley-Terry preference model and the reward model cancels entirely — the preference probability becomes σ(β[log π(y_w)/π_ref(y_w) − log π(y_l)/π_ref(y_l)]), expressed purely in policy and reference likelihoods. Maximize THAT over the policy directly and you have DPO: no reward-model training stage, no sampling from the policy during optimization — the two-stage pipeline collapses to one supervised loss on pairs."
            },
            {
              "q": "Why does DPO stop pushing once the preference is satisfied, and why is that property valuable compared to pure likelihood maximization?",
              "a": "The loss is −log σ(margin): when the model already ranks chosen above rejected by a wide margin, σ saturates near 1, log approaches 0, and — critically — the sigmoid's derivative vanishes, so gradients shrink toward zero regardless of HOW preferred the chosen response is. Pure likelihood maximization (SFT on chosen only) has no such brake: it keeps inflating P(chosen) forever, which shows up as the classic RLHF-era pathologies — longer responses, repeated phrasings, over-confident tone — because probability mass gets pumped into the training answers without bound. DPO's relative formulation also protects the REJECTED side's floor indirectly through the reference leash: movement is measured against π_ref, so the policy cannot wander far from the base distribution without paying loss elsewhere. Practical value: fewer epochs to a stable policy, less verbosity blow-up, and margin-based diagnostics — you can literally read how satisfied the model is per pair from the loss values."
            },
            {
              "q": "Your DPO fine-tune made outputs longer and more formal, but human preference scores did not improve. What did the model learn, and how do you fix the data?",
              "a": "It learned the pair ARTIFACTS, not the preference: whatever systematically differs between your chosen and rejected responses — length, hedging formality, absence of contractions — is the only consistent gradient signal, so the model amplified it. Diagnose mechanically: (1) measure length/formality distributions across chosen vs rejected — if chosen is systematically longer, that is your finding; (2) control for it — retrain with length-matched pairs only, or add length to the loss as a control; if preference gains vanish, the original pairs encoded length bias. Fix the data: (a) regenerate pairs where candidates are matched on style/length and differ in SUBSTANCE; (b) use a judge model with a rubric prompt that scores substance explicitly and is length-blind (state the rubric, forbid length from the score); (c) audit a sample of pairs by hand with the question \"what exactly differs and why is chosen better?\" — if you cannot answer in one sentence, the pair is noise. DPO is a lens: it reveals whatever pattern your pair construction accidentally defined as \"better\"."
            },
            {
              "q": "Explain GRPO's core trick — why does group-relative advantage remove the need for a value model?",
              "a": "PPO estimates advantages with a learned value function V(s) (a second, huge network trained alongside the policy) — baseline per state, so the policy gradient measures \"better than expected\". GRPO replaces the learned baseline with an EMPIRICAL one: for each prompt, sample a GROUP of G responses from the current policy, score all with the (verifiable) reward, and set each response's advantage to its score minus the GROUP MEAN (normalized by group std). The group mean is a free, unbiased baseline for that prompt — no critic network, no value-model training instability, roughly half the memory and one less thing to tune. Why it works: within a group, relative ranking is exactly the learning signal you need (did this response beat the policy's own typical attempt?); the verifier supplies absolute truth. The 2025 recipe (DeepSeek-R1): SFT cold-start for format, then GRPO with rule-based rewards (correctness, format compliance) — and its visible signature is models that reason in long chains before answering, because verifiers reward the OUTCOME of long chains. Constraint: you need a cheap, reliable verifier — math and code have one; open-ended chat does not, which is why preference methods remain the chat-alignment default."
            },
            {
              "q": "Design the data pipeline for a DPO run that improves your sentiment fine-tune from finetune:4 — where do pairs come from, and what makes a pair valid?",
              "a": "Pairs from candidate sampling + judging, not from thin air. (1) Generate: for each prompt, sample 4 responses from the SFT model at temperature ~0.8 (diversity), plus keep the greedy one. (2) Judge: an automatic checker first — for this task the label IS verifiable: responses whose predicted label matches the ground-truth label are candidates for chosen; wrong-label responses become rejected (this is RLVR-flavored — the checker is exact, not opinion). Where multiple correct responses exist (both say the right word), judge on SECONDARY rubric: brevity, no preamble — score with an LLM judge given an explicit, length-blind rubric. (3) Pair construction rules, enforced in code: chosen and rejected must differ in the label or in a rubric-scored dimension — never only in length; rejected responses must still be well-formed (training toward garbage teaches garbage-avoidance, a weak signal); balanced across classes and lengths. (4) The floor rule: chosen quality ≥ target — a \"chosen\" that is merely less-wrong teaches the model to be less-wrong. (5) Held-out pairs for eval: same construction, never trained on; report win-rate before/after with a fresh judge pass. The pipeline is ~100 lines and reuses finetune:4's render/template discipline — DPO slots into the SFT harness as a loss swap."
            }
          ]
        },
        {
          "hw": [
            "Extend dpo_loss.py to a mini-batch: 8 preference pairs as tensors of logps, compute the mean DPO loss, verify the gradient direction on each element, and print the pair whose loss dominates the batch (the hardest example).",
            "Sweep beta: recompute loss and gradients for beta in (0.01, 0.1, 0.5, 2.0) on the same pair. Print the margin and gradient magnitudes, and write one sentence on what beta choice means for drift risk.",
            "Build the pair-quality audit: given 20 (prompt, chosen, rejected) triples, compute length difference distribution and an embedding-similarity distribution (MiniLM, vectordb:1) between chosen and rejected. Flag pairs where the ONLY difference signal is length."
          ]
        }
      ],
      "check": [
        "A preference example contains a chosen and rejected completion. What should they share for standard pairwise DPO?",
        "The same prompt",
        "Only the same length",
        "The comparison is conditional on a common request. Changing the prompt confounds the preference signal.",
        0
      ],
      "quiz": [
        "RLHF & DPO Basics",
        [
          "LoRA learns low-rank weight updates. QLoRA trains adapters over a quantized frozen base.",
          "RLHF uses human preferences to guide optimization. DPO directly learns from preferred and rejected response pairs.",
          "Unsloth provides optimized training routines for supported model and hardware combinations."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 10,
        "guide": {
          "5": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Evaluate the arguments to torch.tensor and call it before binding logp_w. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to torch.tensor and call it before binding logp_l. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to torch.tensor and call it before binding logp_w_ref. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to torch.tensor and call it before binding logp_l_ref. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate 0.1 before assigning BETA. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Compute BETA and logp_w - logp_w_ref - (logp_l - logp_l_ref) before applying Mult. Track units or tensor dimensions, then write the result beside logits.",
          "19": "Evaluate -F.logsigmoid(logits) before assigning loss. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Call loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Evaluate the arguments to torch.tensor and call it before binding logp_w2. Check the returned type. A function that mutates in place may return None.",
          "34": "Evaluate the arguments to torch.tensor and call it before binding logp_l2. Check the returned type. A function that mutates in place may return None.",
          "35": "Compute logp_w2 - logp_w_ref and logp_l2 - logp_l_ref before applying Sub. Track units or tensor dimensions, then write the result beside diff.",
          "37": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Bind beta to each item of (0.1, 1.0). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "39": "Compute beta and diff before applying Mult. Track units or tensor dimensions, then write the result beside margin.",
          "41": "Evaluate -F.logsigmoid(margin) before assigning l2. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "42": "Evaluate None before assigning logp_w2.grad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "43": "Call l2.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "45": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Evaluating Fine-tunes",
      "definition": "Fine-tune evaluation compares held-out improvements with regressions in other abilities.",
      "mins": 17,
      "tags": [
        "held-out eval",
        "format compliance",
        "regression suite",
        "before/after",
        "seed ranges"
      ],
      "blocks": [
        {
          "p": "finetune:4's training curve ended at loss 0.06 — and by finetune:2's own rule, train loss is a progress bar, not a verdict. Evaluation is where the fine-tune earns (or loses) its deployment slot, and it has three layers: <b>task eval</b> on truly held-out data (does the skill work?), <b>format/behaviour compliance</b> (does it hold the contract?), and a <b>regression suite</b> (did anything ELSE break?). This topic runs all three on the adapter finetune:4 trained, comparing base vs tuned on the same 6 held-out examples — the honest before/after."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The before/after, on held-out data"
        },
        {
          "p": "The block below loads a FRESH base model (no adapter), scores the held-out set, then reattaches the adapter finetune:4 saved and scores again. Run the training block first — the adapter lives in <code>lora_demo_adapter/</code>:"
        },
        {
          "code": "# Force offline HuggingFace mode before loading transformers and PEFT\nimport os\nos.environ['HF_HUB_OFFLINE'] = '1'\nimport torch\n# Import tokenizer, causal LM, and PeftModel for adapter evaluation\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\nfrom peft import PeftModel\n\n# Seed RNG and load instruct tokenizer\ntorch.manual_seed(42)\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\ntok = AutoTokenizer.from_pretrained(M)\n\n# Define 6 held-out sentiment reviews unseen during LoRA training\nHELDOUT = [\n    ('The fingerprint sensor is quick and accurate.', 'positive'),\n    ('Overheats after ten minutes of gaming.', 'negative'),\n    # Add strap-broken negative and early-delivery positive held-out cases\n    ('Fantastic battery life, easily two days.', 'positive'),\n    ('The strap broke in the first week.', 'negative'),\n    ('Delivery was a day early and painless.', 'positive'),\n    # Close held-out list with screen-flicker negative test case\n    ('Screen flickers at low brightness.', 'negative'),\n]\n\n# Render evaluation prompt using the exact training chat template\ndef render(text):\n    msgs = [{'role': 'user', 'content': f'Classify the sentiment of this product review.\\nText: {text}\\nReply with exactly one word: positive or negative.'}]\n    return tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)\n\n# Run greedy decoding over HELDOUT and measure accuracy and format compliance\ndef score(model, tag):\n    model.eval()\n    answers = []\n    # Generate short max_new_tokens=6 reply for each held-out review\n    for text, _ in HELDOUT:\n        enc = tok(render(text), return_tensors='pt')\n        with torch.no_grad():\n            # Decode only newly generated tokens after prompt prefix\n            out = model.generate(**enc, max_new_tokens=6, do_sample=False,\n                                 pad_token_id=tok.eos_token_id)\n        answers.append(tok.decode(out[0][enc['input_ids'].shape[1]:],\n                                  skip_special_tokens=True).strip())\n    # Compute exact label accuracy and strict single-word format compliance\n    correct = sum(1 for a, (_, exp) in zip(answers, HELDOUT) if exp in a.lower())\n    compliant = sum(1 for a in answers if a.strip().lower() in ('positive', 'negative'))\n    print(f'--- {tag} ---')\n    # Print aggregate accuracy, format rate, and per-example predictions\n    print(f'accuracy         : {correct}/{len(HELDOUT)}')\n    print(f'format-compliant : {compliant}/{len(HELDOUT)}')\n    for (t, exp), a in zip(HELDOUT, answers):\n        # Mark each prediction OK or XX alongside expected and actual output\n        mark = 'OK ' if exp in a.lower() else 'XX '\n        print(f'  {mark}[{exp:8}] {t[:40]:42} -> {a[:24]!r}')\n    return correct, compliant\n\n# Evaluate untuned base model first as the baseline\nbase = AutoModelForCausalLM.from_pretrained(M)\nbase_c, base_f = score(base, 'base model (no adapter)')\n\n# Load saved LoRA adapter onto base model and re-run held-out eval\ntuned = PeftModel.from_pretrained(base, 'lora_demo_adapter')\ntuned_c, tuned_f = score(tuned, 'fine-tuned (LoRA adapter)')\n\n# Print before/after deltas for accuracy and format compliance\nprint()\nprint(f'accuracy delta : {base_c} -> {tuned_c} / {len(HELDOUT)}')\nprint(f'format delta   : {base_f} -> {tuned_f} / {len(HELDOUT)}')",
          "lang": "python",
          "label": "eval_ft.py — the honest before/after",
          "out": "--- base model (no adapter) ---\naccuracy         : 3/6\nformat-compliant : 6/6\n  OK [positive] The fingerprint sensor is quick and accu   -> 'positive'\n  XX [negative] Overheats after ten minutes of gaming.     -> 'positive'\n  OK [positive] Fantastic battery life, easily two days.   -> 'positive'\n  XX [negative] The strap broke in the first week.         -> 'positive'\n  OK [positive] Delivery was a day early and painless.     -> 'positive'\n  XX [negative] Screen flickers at low brightness.         -> 'positive'\n--- fine-tuned (LoRA adapter) ---\naccuracy         : 6/6\nformat-compliant : 6/6\n  OK [positive] The fingerprint sensor is quick and accu   -> 'positive'\n  OK [negative] Overheats after ten minutes of gaming.     -> 'negative'\n  OK [positive] Fantastic battery life, easily two days.   -> 'positive'\n  OK [negative] The strap broke in the first week.         -> 'negative'\n  OK [positive] Delivery was a day early and painless.     -> 'positive'\n  OK [negative] Screen flickers at low brightness.         -> 'negative'\n\naccuracy delta : 3 -> 6 / 6\nformat delta   : 6 -> 6 / 6"
        },
        {
          "p": "The before/after is unambiguous: base 3/6 — and look at HOW it fails: every negative review predicted positive (the base model's positivity bias). Tuned: 6/6. That asymmetry is the diagnostic gold: a model failing in ONE direction has learned a bias, not noise — and the fine-tune corrected exactly that direction. Format was already perfect at base (6/6), so the honest claim is precise: <b>this fine-tune improved decision quality on held-out sentiment examples, not formatting</b> — a narrower and more truthful statement than 'it works now', which is exactly the kind of claim finetune:1's interview answer asked you to keep honest."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Layer 2: the regression suite"
        },
        {
          "p": "The task metric can improve while the model quietly degrades elsewhere — catastrophic forgetting (finetune:0) hides behind any single number. The regression suite is a fixed set of probe prompts UNRELATED to the task, scored identically before and after; a fine-tune that ships must hold the suite within tolerance. For this tiny classifier, probes check that the model still follows basic instructions and has not collapsed into sentiment-speak:"
        },
        {
          "code": "# Force offline HuggingFace mode before loading transformers and PEFT\nimport os\nos.environ['HF_HUB_OFFLINE'] = '1'\nimport torch\n# Import tokenizer, causal LM, and PeftModel for regression checks\nfrom transformers import AutoTokenizer, AutoModelForCausalLM\nfrom peft import PeftModel\n\n# Seed RNG and load instruct tokenizer\ntorch.manual_seed(42)\nM = 'HuggingFaceTB/SmolLM2-135M-Instruct'\ntok = AutoTokenizer.from_pretrained(M)\n\n# Define general-capability probes (math, trivia, instruction following)\nPROBES = [\n    ('What is 7 plus 5? Answer with just the number.', lambda a: '12' in a),\n    ('Name the capital of France in one word.', lambda a: 'paris' in a.lower()),\n    # Add exact-word and comma-list instruction probes to detect forgetting\n    ('Reply with exactly the word: hello', lambda a: 'hello' in a.lower()),\n    ('Count from 1 to 3 separated by commas.', lambda a: '1' in a and '3' in a),\n]\n\n# Query model deterministically via chat template and greedy decode\ndef ask(model, q, max_new=12):\n    msgs = [{'role': 'user', 'content': q}]\n    text = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)\n    # Tokenize prompt and run greedy generation up to max_new tokens\n    enc = tok(text, return_tensors='pt')\n    with torch.no_grad():\n        out = model.generate(**enc, max_new_tokens=max_new, do_sample=False,\n                             pad_token_id=tok.eos_token_id)\n    # Return trimmed assistant completion\n    return tok.decode(out[0][enc['input_ids'].shape[1]:], skip_special_tokens=True).strip()\n\n# Load base model and attach fine-tuned LoRA adapter\nbase = AutoModelForCausalLM.from_pretrained(M)\ntuned = PeftModel.from_pretrained(base, 'lora_demo_adapter')\n\n# Run every capability probe on both base and fine-tuned models\nprint(f\"{'probe':46} {'base':>6} {'tuned':>6}\")\nbase_pass = tuned_pass = 0\nfor q, check in PROBES:\n    # Evaluate pass/fail predicates for base vs tuned outputs\n    b, t = ask(base, q), ask(tuned, q)\n    bp, tp = check(b), check(t)\n    base_pass += bp; tuned_pass += tp\n    # Print per-probe comparison and inspect any tuned model failures\n    print(f'{q[:44]:46} {str(bp):>6} {str(tp):>6}')\n    if not tp:\n        print(f'    tuned said: {t[:60]!r}')\n# Summarize regression pass counts and emit SHIP or INVESTIGATE verdict\nprint()\nprint(f'regression suite: base {base_pass}/{len(PROBES)} -> tuned {tuned_pass}/{len(PROBES)}')\nprint('verdict:', 'SHIP' if tuned_pass == base_pass else 'INVESTIGATE (forgetting suspected)')",
          "lang": "python",
          "label": "regression_suite.py — did anything else break?",
          "out": "probe                                            base  tuned\nWhat is 7 plus 5? Answer with just the numbe     True   True\nName the capital of France in one word.          True   True\nReply with exactly the word: hello               True   True\nCount from 1 to 3 separated by commas.           True   True\n\nregression suite: base 4/4 -> tuned 4/4\nverdict: SHIP"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The evaluation protocol, formalised"
        },
        {
          "p": "Assemble the layers into the protocol you would defend in review. <b>(1) The split:</b> held-out carved by SOURCE before training, never re-used for tuning decisions — it is spent the first time you peek and adjust. <b>(2) The metrics:</b> task accuracy with a confusion matrix (bias direction is diagnostic), format compliance rate, and latency/cost per call — a fine-tune that gains 3 points of accuracy at 5x inference cost failed the ROI test (finetune:0's payback math). <b>(3) The seeds:</b> 3+ training seeds, report mean ± range (finetune:4's warning); a 6-example eval has wide error bars — widen the held-out set before trusting any single-run delta. <b>(4) The regression suite:</b> fixed probes, versioned, run at every checkpoint. <b>(5) The sign-off rule:</b> ship only when task metric improves AND suite holds AND the improvement survives seeds — all three, or investigate. At production scale, two more layers join: a slice report (accuracy per segment — does the fine-tune fix negatives but break sarcasm?), and live monitoring with drift detection (lops:5-6), because the distribution will move after launch regardless of what the eval said."
        },
        {
          "table": {
            "head": [
              "Layer",
              "Question",
              "Metric",
              "Failure symptom"
            ],
            "rows": [
              [
                "Held-out task eval",
                "Does the skill generalise?",
                "accuracy + confusion matrix",
                "Train loss great, held-out flat (memorisation)"
              ],
              [
                "Format compliance",
                "Does it hold the contract?",
                "% outputs parse to schema",
                "Verbose answers, mixed formats"
              ],
              [
                "Regression suite",
                "What else broke?",
                "fixed probes pass rate",
                "General ability quietly degraded"
              ],
              [
                "Slices",
                "Who does it fail for?",
                "accuracy per segment",
                "Fixes negatives, breaks sarcasm/short reviews"
              ],
              [
                "Cost/latency",
                "Was it worth it?",
                "ms + tokens per call",
                "Accuracy +2 at 5x cost = ROI fail"
              ],
              [
                "Seeds",
                "Is the number real?",
                "mean ± range over 3+ runs",
                "Single-run delta that vanishes on re-run"
              ]
            ],
            "cap": "Six layers, one sign-off rule: all green or no ship."
          }
        },
        {
          "kgrid": [
            {
              "i": "📊",
              "t": "Before/after on held-out, always",
              "d": "Base 3/6 → tuned 6/6 on data the training never saw. Train loss was a progress bar; this is the verdict."
            },
            {
              "i": "🧭",
              "t": "Confusion direction is diagnostic",
              "d": "Base failed ALL negatives (positivity bias). The fine-tune fixed exactly that direction."
            },
            {
              "i": "🛡️",
              "t": "Regression suite = insurance",
              "d": "Four unrelated probes, scored identically pre/post — catastrophic forgetting gets caught here, not in production."
            },
            {
              "i": "🎲",
              "t": "Numbers need seeds",
              "d": "3+ runs, mean ± range. A 6-example eval has wide error bars — widen the set before trusting a delta."
            }
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "The held-out set is spend-once",
            "text": "Every time you evaluate on held-out data and CHANGE something based on the result (rank, epochs, data), the set becomes a validation set — its verdict degrades a little. Keep a second, sealed test set touched only for the final sign-off, and refresh it from production traffic periodically (lops:5)."
          }
        },
        {
          "iq": [
            {
              "q": "The base model scored 3/6 with all errors being false-positives (negative → positive). Beyond accuracy, what does the error STRUCTURE tell you about the fix?",
              "a": "Structure reveals mechanism. All errors in ONE direction = systematic bias, not noise: the base model assigns higher prior probability to \"positive\" (product-review training data skews positive, and/or the token \"positive\" is intrinsically more likely after this prompt shape). That tells you three things: (1) the fine-tune has a specific job — correct the DECISION BOUNDARY direction, not teach format (format was already 6/6); (2) the evaluation design should check the confusion matrix, not just accuracy — a fix that flips all negatives but breaks one positive would show as 6/6 here but hide a new bias; (3) production monitoring should watch the false-positive rate specifically — drift toward the old bias is the likeliest failure mode under new data (lops:6). If errors had been scattered randomly across directions, the diagnosis would instead be signal insufficiency — more/better data rather than bias correction. Reading error structure before choosing fixes is the difference between diagnosing and tuning."
            },
            {
              "q": "Design the regression suite for a REAL customer-support fine-tune (not a toy): what goes in, how many probes, what tolerance?",
              "a": "Four probe families, ~40-60 probes total, all versioned and scored identically before/after. (1) General instruction-following (10): arithmetic, counting, one-word constraints, format switches — catches gross degradation. (2) Off-task support behaviors (15): answer policy questions the fine-tune did NOT train on (the RAG-served ones — verify retrieval-grounded answers still form correctly), multi-turn coherence, refusals of out-of-scope asks. (3) Safety rails (10): PII requests, injection attempts, adversarial phrasings — the fine-tune must NOT have learned to comply with things the guardrails block (agents:6's fixtures double as regression probes). (4) Persona/format integrity (10): the house style, greeting/escalation phrasing, the exact JSON contract where used. Tolerance: per-family minimum pass rates (e.g. general ≥ baseline −2 points, safety = 100% — zero tolerance there) rather than one aggregate; a fine-tune that loses 2 points on arithmetic but starts leaking PII is a hard no. Automate: the suite runs at every checkpoint during training, not only at the end — catching forgetting EARLY means cheaper recovery (stop, mix in general data, resume)."
            },
            {
              "q": "Your held-out accuracy improved 3/6 → 6/6 but the held-out set has 6 examples. How do you present this result honestly, and what do you do before claiming anything at production scale?",
              "a": "Present with error bars and the mechanism. 6/6 on 6 examples: the 95% confidence interval on 100% accuracy with n=6 is roughly [61%, 100%] — the honest claim is \"the model got all 6 held-out examples right, vs 3/6 at base; the direction of every base error was the known positivity bias, and the fix matched it\" — a mechanism-backed observation, not a rate. Before ANY production claim: (1) grow the held-out set to 200-1,000 examples spanning the true input distribution (including the nasty cases: sarcasm, mixed sentiment, non-English, typos); (2) report accuracy WITH per-class confusion and per-slice breakdowns; (3) 3+ training seeds, mean ± range (finetune:4); (4) the sealed test set for final sign-off, distinct from the validation set used for rank/epoch choices; (5) the regression suite green. Also state the scope: a 135M classifier fine-tuned on 32 examples handles the review-styles it saw; distribution shift is monitored post-launch (lops:5), not assumed away by the eval. The 22-second run is a proof of mechanics; the production claim is a different, more expensive experiment."
            },
            {
              "q": "Fine-tune A: task accuracy +4 points, regression suite −1 probe. Fine-tune B: task accuracy +2, suite unchanged. Which ships and why?",
              "a": "B ships by the sign-off rule — all layers green or no ship — but the interesting question is WHY A is not obviously better. A's suite regression means something general degraded by a measurable amount: investigate before deciding. If the −1 probe is in the safety family: A never ships, no discussion (zero tolerance). If it is general ability: quantify the cost of that loss against the +4 task points — in a routing product where the skill IS the product and general ability is served by another model, the trade might be acceptable with mitigation (mix general data, lower LR, fewer epochs — retrain and re-eval). If the regression is marginal and seed-dependent (−1 probe that flips on re-runs), A may be noise. B is the default because clean wins compound: ship B, then attack A's forgetting as a separate experiment (data mixing, target-module widening). The meta-lesson: accuracy deltas buy attention; regression suites define the boundary of what you are allowed to ship. Also record BOTH in the model registry with their full eval manifests — the decision must be auditable."
            },
            {
              "q": "Where does fine-tune evaluation hand off to production monitoring, and what drift signals justify retraining?",
              "a": "The handoff artifact is the eval harness itself, repointed at live traffic. Pre-launch: the held-out set, the confusion-matrix watcher, slice reports. Post-launch (lops:5-6): (1) prediction-distribution drift — the share of predicted positives/negatives drifting from the training-time balance is the earliest warning (it catches bias re-emergence before accuracy visibly drops); (2) confidence drift — average output logprob/margin shifting signals input-distribution movement; (3) sampled human audit — route 1-2% of predictions to reviewers, compute live accuracy against labels (the ground truth the offline eval stood on); (4) input-drift monitors — embedding-density shift on incoming texts vs the training distribution (vectordb:1's encoder reused as a drift metric). Retrain triggers, in order of severity: drift beyond threshold on sampled accuracy (e.g. −3 points sustained over a week), a new class of inputs appearing at volume (new product line, new language), or the confusion direction re-developing bias. The retrain itself reuses THIS chapter whole: fresh split by NEW source, the same regression suite, the same sign-off rule — evaluation is not a phase, it is the system's thermostat."
            }
          ]
        },
        {
          "hw": [
            "Add held-out loss tracking inside train_lora.py (eval every 6 steps) and produce the two-curve printout: train loss falling while held-out loss rises — mark the overfitting knee and report which step you would stop at.",
            "Grow the regression suite to 12 probes (add 2 format-switch, 2 refusal, 2 safety probes with clear pass functions) and run it against base vs tuned — print the per-family table and the verdict.",
            "Build the seed protocol report: run training with 3 seeds, evaluate each on the 6-example held-out set AND a 20-example second held-out set you write, print mean ± range for both, and state which set you would trust for a production claim and why."
          ]
        }
      ],
      "check": [
        "A fine-tune improves domain accuracy but regresses on general tasks. What should gate release?",
        "Both domain and regression criteria",
        "Training loss alone",
        "A targeted gain can mask broader degradation. Define tolerable regressions before measuring them.",
        1
      ],
      "quiz": [
        "Evaluating Fine-tunes",
        [
          "Parameter-efficient fine-tuning trains a small subset of parameters or added modules.",
          "Fine-tune evaluation compares held-out improvements with regressions in other abilities.",
          "Fine-tuning specializes a model by optimizing its parameters or adapters for selected examples."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 28,
        "guide": {
          "2": "Evaluate '1' before assigning os.environ['HF_HUB_OFFLINE']. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Evaluate 'HuggingFaceTB/SmolLM2-135M-Instruct' before assigning M. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to AutoTokenizer.from_pretrained and call it before binding tok. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate [('The fingerprint sensor is quick and accurate.', 'positive'),… before assigning HELDOUT. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "57": "Evaluate the arguments to AutoModelForCausalLM.from_pretrained and call it before binding base. Check the returned type. A function that mutates in place may return None.",
          "58": "Evaluate the arguments to score and call it before binding (base_c, base_f). Check the returned type. A function that mutates in place may return None.",
          "61": "Evaluate the arguments to PeftModel.from_pretrained and call it before binding tuned. Check the returned type. A function that mutates in place may return None.",
          "62": "Evaluate the arguments to score and call it before binding (tuned_c, tuned_f). Check the returned type. A function that mutates in place may return None.",
          "65": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "66": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "67": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Evaluate [{'role': 'user', 'content': f'Classify the sentiment of this p… before assigning msgs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Return tok.apply_chat_template(msgs, tokenize=False, add_generation_pr… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "32": "Call model.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate [] before assigning answers. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "35": "Bind (text, _) to each item of HELDOUT. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "44": "Evaluate the arguments to sum and call it before binding correct. Check the returned type. A function that mutates in place may return None.",
          "45": "Evaluate the arguments to sum and call it before binding compliant. Check the returned type. A function that mutates in place may return None.",
          "46": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "48": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "49": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "50": "Bind ((t, exp), a) to each item of zip(HELDOUT, answers). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "54": "Return (correct, compliant) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "36": "Evaluate the arguments to tok and call it before binding enc. Check the returned type. A function that mutates in place may return None.",
          "41": "Call answers.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "52": "Evaluate 'OK ' if exp in a.lower() else 'XX ' before assigning mark. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "53": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Evaluate the arguments to model.generate and call it before binding out. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Fine-tune vs RAG vs Prompt",
      "definition": "Adaptation strategy matches the failure to a change in instructions, available information or learned behaviour.",
      "mins": 16,
      "tags": [
        "decision framework",
        "hybrid architecture",
        "cost model",
        "crossover points",
        "portfolio"
      ],
      "blocks": [
        {
          "p": "The chapter's final skill is synthesis: given a real requirement, choose the mechanism — prompt, RAG, fine-tune, or a combination — and defend it with numbers instead of taste. The three tools solve different failure classes (finetune:0's diagnosis), have different cost structures (fixed vs per-request), and compose: the strongest production systems are <b>hybrids</b> — a fine-tuned small model owning the SKILL, RAG supplying the FACTS, and prompts gluing them per request. This topic builds the decision framework as a runnable cost model, then walks the hybrid architecture that this entire book has been assembling piece by piece."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three axes of every decision"
        },
        {
          "p": "Ask three questions in order. <b>1. What is failing?</b> Knowledge (it does not know X) → RAG. Format/behaviour (it knows but will not comply) → prompting, then fine-tuning. <b>2. How stable is the requirement?</b> Facts that change daily are retrieval's domain; skills that change yearly are training's. <b>3. What is the volume?</b> Volume converts per-request differences into money: a fine-tune that saves 800 tokens per request is trivia at 100 requests/day and decisive at 1M. The cost model below makes the crossover explicit:"
        },
        {
          "code": "# The crossover model: when does the fine-tune pay for itself?\n# Compare setup cost and per-request token usage across prompt, RAG, and FT\nimport json\n\n# --- shared facts (per-request token profiles for the SAME task: classify a ticket) ---\n# Define setup costs and token counts for few-shot, RAG, and LoRA\nSCENARIOS = {\n    'prompt (few-shot)':  {'setup_cost': 0,     'tokens_per_req': 850},\n    'rag (policy chunks)': {'setup_cost': 300,  'tokens_per_req': 620},   # +indexing pipeline\n    # Include LoRA fine-tune with 2600 setup cost and compact 95-tok prompt\n    'fine-tune (LoRA)':   {'setup_cost': 2600,  'tokens_per_req': 95},   # short prompt, no examples\n}\nPRICE_PER_1M_TOKENS = 250.0          # blended input+output, currency units\n# Set monthly volume (200k calls) and print monthly token spend per option\nVOLUME_PER_MONTH = 200_000\n\nprint(f\"{'option':22} {'setup':>7} {'tok/req':>8} {'monthly':>10}\")\n# Compute monthly inference cost for each strategy\nfor name, s in SCENARIOS.items():\n    monthly = VOLUME_PER_MONTH / 1e6 * s['tokens_per_req'] * PRICE_PER_1M_TOKENS\n    print(f\"{name:22} {s['setup_cost']:>7} {s['tokens_per_req']:>8} {monthly:>10.0f}\")\n\n# months to break-even of the fine-tune vs the cheapest no-train baseline\n# Calculate monthly savings of fine-tuning vs few-shot prompt baseline\nprompt_m = VOLUME_PER_MONTH / 1e6 * SCENARIOS['prompt (few-shot)']['tokens_per_req'] * PRICE_PER_1M_TOKENS\nft = SCENARIOS['fine-tune (LoRA)']\nsaving_per_month = prompt_m - (VOLUME_PER_MONTH / 1e6 * ft['tokens_per_req'] * PRICE_PER_1M_TOKENS)\n# Print blank separator, setup cost, and monthly fine-tune savings\nprint()\nprint(f'FT setup cost        : {ft[\"setup_cost\"]}')\nprint(f'monthly saving       : {saving_per_month:.0f}')\n# Compute break-even months and net 12-month savings for fine-tuning\nprint(f'break-even           : {ft[\"setup_cost\"] / saving_per_month:.2f} months')\nprint(f'12-month saving      : {saving_per_month * 12 - ft[\"setup_cost\"]:.0f}')",
          "lang": "python",
          "label": "crossover.py — volume converts savings into decisions",
          "out": "option                   setup  tok/req    monthly\nprompt (few-shot)            0      850      42500\nrag (policy chunks)        300      620      31000\nfine-tune (LoRA)          2600       95       4750\n\nFT setup cost        : 2600\nmonthly saving       : 37750\nbreak-even           : 0.07 months\n12-month saving      : 450400"
        },
        {
          "p": "At 200k requests per month, the fine-tune pays for its setup in about two days and saves ~37.7k units per month thereafter — the arithmetic that turns 'should we train?' from a philosophy debate into a spreadsheet. Flip the volume to 2,000 per month and the answer inverts (break-even > 6 years). The model is crude on purpose: plug in YOUR token profiles, YOUR volume, and YOUR labeling cost (the real setup cost is often the labelled data, not the compute — 32 examples were free here; 5,000 labelled tickets are not), and the decision makes itself."
        },
        {
          "h": "The hybrid: where each tool lives"
        },
        {
          "p": "The production answer to most real requirements is not one tool but a LAYERED system. The reference architecture this book has assembled: an input guard (agents:6) → a <b>fine-tuned small model</b> for the skill (classify/route/extract — cheap, fast, compliant) → RAG retrieval when facts are needed (rag:1-6) → a larger prompted model for the hard tail (ambiguous cases the small model flags low-confidence) → output validation and logging (agents:6, finetune:6's monitoring handoff). Each layer does the one thing it is cheapest at; the system's intelligence is in the ROUTING between layers, which is exactly the LangGraph wiring of chapter 6."
        },
        {
          "fig": {
            "t": "The hybrid GenAI stack this book built",
            "cap": "Fine-tuned small model owns the skill; RAG owns the facts; the big prompted model handles the tail; guardrails and evals wrap everything.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#8b95a8\"/></marker><marker id=\"arg\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#4ade80\"/></marker></defs><rect x=\"30\" y=\"40\" width=\"150\" height=\"50\" rx=\"9\" fill=\"#12161f\" stroke=\"#f59e0b\" stroke-opacity=\"0.75\"/><text x=\"105\" y=\"60\" fill=\"#fbbf24\" font-size=\"12.5\" text-anchor=\"middle\">input guardrails</text><text x=\"105\" y=\"77\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">agents:6 — PII, injection</text><rect x=\"230\" y=\"40\" width=\"190\" height=\"50\" rx=\"9\" fill=\"#16211a\" stroke=\"#4ade80\" stroke-opacity=\"0.8\"/><text x=\"325\" y=\"60\" fill=\"#b7f2cd\" font-size=\"12.5\" text-anchor=\"middle\">fine-tuned small model</text><text x=\"325\" y=\"77\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">the SKILL — classify · route · extract</text><rect x=\"470\" y=\"40\" width=\"170\" height=\"50\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"555\" y=\"60\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">RAG retrieval</text><text x=\"555\" y=\"77\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">the FACTS — rag:1-6</text><rect x=\"690\" y=\"40\" width=\"140\" height=\"50\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"760\" y=\"60\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">big model tail</text><text x=\"760\" y=\"77\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">low-confidence cases</text><rect x=\"230\" y=\"150\" width=\"190\" height=\"50\" rx=\"9\" fill=\"#1b2230\" stroke=\"#39435a\"/><text x=\"325\" y=\"170\" fill=\"#cdd6e4\" font-size=\"12.5\" text-anchor=\"middle\">LangGraph control</text><text x=\"325\" y=\"187\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">langgraph:1-7 — state · HITL</text><rect x=\"470\" y=\"150\" width=\"170\" height=\"50\" rx=\"9\" fill=\"#12161f\" stroke=\"#60a5fa\" stroke-opacity=\"0.7\"/><text x=\"555\" y=\"170\" fill=\"#93c5fd\" font-size=\"12.5\" text-anchor=\"middle\">eval + monitoring</text><text x=\"555\" y=\"187\" fill=\"#77839a\" font-size=\"10.5\" text-anchor=\"middle\">finetune:6 · lops:5-6</text><rect x=\"230\" y=\"230\" width=\"410\" height=\"44\" rx=\"9\" fill=\"#12161f\" stroke=\"#39435a\"/><text x=\"435\" y=\"257\" fill=\"#8b95a8\" font-size=\"12\" text-anchor=\"middle\">output guards · audit log · drift monitors</text><line x1=\"180\" y1=\"65\" x2=\"228\" y2=\"65\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"420\" y1=\"65\" x2=\"468\" y2=\"65\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"640\" y1=\"65\" x2=\"688\" y2=\"65\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"325\" y1=\"90\" x2=\"325\" y2=\"148\" stroke=\"#4ade80\" stroke-width=\"2\" stroke-dasharray=\"5 4\" marker-end=\"url(#arg)\"/><text x=\"345\" y=\"120\" fill=\"#4ade80\" font-size=\"10.5\">confidence gate</text><line x1=\"555\" y1=\"90\" x2=\"555\" y2=\"148\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"325\" y1=\"200\" x2=\"325\" y2=\"228\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/><line x1=\"555\" y1=\"200\" x2=\"555\" y2=\"228\" stroke=\"#8b95a8\" stroke-width=\"2\" marker-end=\"url(#ar)\"/></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Crossover points, stated precisely"
        },
        {
          "p": "The general rules, now with their conditions. <b>Prompt → fine-tune:</b> when the format prompt costs more per month than the fine-tune's amortized setup (the crossover formula: setup ÷ monthly saving), OR when prompt reliability has hit its ceiling (prompting:7's mistakes catalogue exhausted, still drifting). <b>RAG → fine-tune:</b> almost never for FACTS — but for the handling OF retrieved facts (the skill of citing, quoting format, refusal when absent) when prompt-level compliance is fragile. <b>Fine-tune → bigger model:</b> when the task genuinely exceeds the small model's capacity (complex multi-constraint reasoning) — fine-tuning a too-small model is polishing a ceiling. <b>Bigger model → fine-tuned small model:</b> the distillation direction — when the big model's outputs on YOUR task can be collected as training data (the cheap way: log big-model answers, human-audit a sample, fine-tune the small model on them — lops:4's registry discipline applies). Each crossover is a measurement, not an opinion: the golden set (finetune:6) arbitrates."
        },
        {
          "table": {
            "head": [
              "Requirement",
              "Winning tool",
              "The tie-breaker"
            ],
            "rows": [
              [
                "Strict JSON schema, stable task, high volume",
                "Fine-tune + minimal prompt",
                "Token math + compliance rate on golden set"
              ],
              [
                "Facts that change (policy, inventory, docs)",
                "RAG",
                "Freshness + citations; weights cannot compete"
              ],
              [
                "New tone/voice across all outputs",
                "Fine-tune (style)",
                "Style is what weight updates encode best"
              ],
              [
                "Ambiguous open-ended reasoning",
                "Prompted big model",
                "Capability ceiling; fine-tune cannot add intelligence"
              ],
              [
                "Compliance: answers must cite sources",
                "RAG (non-negotiable)",
                "Provenance is architectural, not statistical"
              ],
              [
                "Latency-critical single-call flow",
                "Fine-tuned small model",
                "Short prompt = short prefill; measure ms"
              ],
              [
                "Everything at once",
                "The hybrid (diagram above)",
                "Route by confidence; measure the routing too"
              ]
            ],
            "cap": "Most real systems end in the last row — the hybrid — because requirements rarely stay on one axis."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The distillation loop: how the hybrid improves itself"
        },
        {
          "p": "The hybrid has a compounding property most teams never exploit: the big model's handling of the hard tail generates <b>labelled training data</b> for the small model. The loop: the small model handles what it can; low-confidence cases escalate to the big prompted model; the big model's answers (plus human review of a sample) become (input, high-quality-output) pairs; periodically, fine-tune the small model on the accumulated pairs, re-run finetune:6's full eval protocol, and if the held-out metrics hold, redeploy — the small model's coverage grows, escalation volume shrinks, cost falls again. This is <b>distillation as an operations loop</b>, not a one-off — and it quietly reverses the usual economics: your expensive frontier-model calls become an investment that pays back as cheaper inference. Two disciplines keep the loop honest: audit the escalated pairs before training (the big model hallucinates too — human-review a sample, finetune:1's validation script applies), and keep the regression suite green across every distillation round so the small model's growing skill never eats its general ability."
        },
        {
          "kgrid": [
            {
              "i": "🧭",
              "t": "Three questions in order",
              "d": "What is failing? How stable is it? What is the volume? — the answers pick the tool; opinions do not."
            },
            {
              "i": "🧱",
              "t": "The hybrid is the answer",
              "d": "Fine-tuned skill + RAG facts + big-model tail + guardrails, routed by confidence in LangGraph."
            },
            {
              "i": "📈",
              "t": "Crossovers are spreadsheets",
              "d": "setup ÷ monthly saving = break-even volume. Plug in your numbers before debating philosophy."
            },
            {
              "i": "♻️",
              "t": "Distill as an ops loop",
              "d": "Big-model tail answers become small-model training data — coverage grows, cost falls, every round eval-gated."
            }
          ]
        },
        {
          "note": {
            "t": "info",
            "title": "Where the book goes next",
            "text": "ultimodal adds the fourth modality (images into the same architectures), and Level 6 (lops:*) industrialises everything this chapter prototyped: experiment tracking, registries, CI for evals, drift monitoring. The fine-tune you trained in 21 seconds is the artifact those chapters will version, deploy, and watch."
          }
        },
        {
          "iq": [
            {
              "q": "Your CTO asks for one slide: \"when do we fine-tune?\" Give the slide.",
              "a": "Title: \"We fine-tune when a SKILL is worth baking in.\" Three bullet conditions, all must hold: (1) The failure is behavioural — compliance, routing, extraction, tone — not missing knowledge (knowledge → RAG). (2) The requirement is stable — the task contract will not change for months (changing contracts mean retraining cycles nobody budgeted). (3) The volume justifies setup — break-even volume = setup cost ÷ monthly saving, computed on REAL token profiles (the crossover model); under break-even, prompt. Under the conditions, one line of evidence: our own run — 32 examples, 22 CPU-seconds, held-out accuracy 3/6 → 6/6 with the regression suite green — proves the mechanics; the slide's job is to allocate DATA, because the data pipeline (finetune:1) is 80% of the work. Footer: \"fine-tuning is a data investment with a spreadsheet behind it — bring volume numbers to the meeting, not vibes.\""
            },
            {
              "q": "A teammate proposes fine-tuning the model on your help-center articles so it \"knows the content cold\". Walk them back — and offer the architecture that uses their instinct productively.",
              "a": "The walk-back is finetune:0's first diagnosis: help-center content is KNOWLEDGE — changing, precision-sensitive, citation-requiring — and weights memorise stale, provenance-free approximations. Fine-tuning on articles produces a model that paraphrases the old policy confidently after the policy changes: the exact failure RAG exists to prevent. The productive reframe: their instinct contains a real task — the model must HANDLE retrieved help-center content skillfully (quote the right clause, cite the source, refuse when retrieval comes back empty). So: RAG owns the content (indexing, chunking, reranking — rag:3-5); THEN, if prompt-level compliance on retrieved chunks proves fragile, fine-tune on (question, retrieved-context, ideal-cited-answer) triples — the fine-tune trains the SKILL of grounded answering, not the facts themselves. Collect those triples from the big-model-with-RAG logs (the distillation loop) — their instinct becomes training data for the right thing."
            },
            {
              "q": "Where does the hybrid stack FAIL, and what is the mitigation for each failure surface?",
              "a": "Four surfaces, each with an owner already built in this book. (1) Routing errors: the confidence gate sends hard cases to the small model or easy cases to the big model — mitigation: measure ROUTING accuracy as its own metric (the golden set with confidence labels), tune the threshold like any hyperparameter, and A/B gate changes (lops:4 registry). (2) Stale skills: the distribution shifts after launch (new product lines, new phrasings) — mitigation: drift monitors (lops:5-6) on prediction distribution and sampled human audit; the distillation loop is the refresh mechanism. (3) Fact rot in RAG: indexed content out of date or chunked badly — mitigation: freshness SLAs on the index, RAGAS faithfulness monitoring (rag:6), re-chunk on content-model changes. (4) Guardrail erosion: a fine-tune trained on unguarded logs learns to bypass its own rails — mitigation: rails OUTSIDE the model (agents:6, deterministic), adversarial fixtures in CI, and the regression suite's safety family at zero tolerance. The stack is a system; its incidents decompose into these four — and each has a chapter behind it."
            },
            {
              "q": "The distillation loop produced a small model at 96% of big-model quality on the task. Ship it for everything, or keep the hybrid routing?",
              "a": "Keep routing — the 4% is not uniformly distributed. The right question is WHERE the small model loses its points: run the slice report (finetune:6). If the 4% concentrates on exactly the cases that are rare-but-expensive (angry-customer escalations, multi-constraint requests), the hybrid keeps those on the big model and you just cut cost on the 96% it handles — that is the loop working as designed. If the 4% is uniform noise, consider full migration WITH compensating monitors (sampled human audit rate raised for the first month, drift alarms tightened) — because uniform-4% still means 4,000 wrong answers per 100k, and whether that is shippable depends on the blast radius per error (a misrouted email is recoverable; a wrong refund is not). Also price the option value: the hybrid's big-model tail is your EXPLORATION budget — the stream of fresh labelled pairs that keeps improving the small model. Killing it stops the compounding. Decision: hybrid by default, migration only with uniform error AND a defensible blast-radius argument AND a plan to keep generating training signal (periodic big-model shadow runs)."
            },
            {
              "q": "You have one week and the whole L5 toolkit. Design the end-to-end project that demonstrates the most senior judgment.",
              "a": "The hybrid ticket-intelligence system — every chapter, one artifact. Day 1-2: data (finetune:1) — take 300 historical support tickets, label {route: one of 4 queues, severity, PII-flags}, build the golden set (100 by SOURCE-held-out), write the validation script. Day 3: train (finetune:4) — LoRA on SmolLM2 for the routing skill, 3 seeds, held-out + regression suite per finetune:6's protocol; write the crossover analysis (agents-level: prompt vs FT at projected volume). Day 4: assemble (langgraph:*) — StateGraph: input guard (agents:6 PII/injection) → FT classifier → confidence gate → (RAG answer for policy questions, rag:6 faithfulness eval) → HITL interrupt for refunds (langgraph:5) → output guards → audit trail. Day 5: harness (agents:0-6) — tool allowlist, action gates, the failure catalogue from real runs. Day 6: portfolio polish — README with autonomy statement, eval tables with error bars, the crossover spreadsheet, cost per ticket. Day 7: the demo video — including one INTENTIONALLY triggered failure and its diagnosis from the audit trail. What makes it senior is not the components (each is a tutorial somewhere) but the EVIDENCE DISCIPLINE connecting them: every design choice is a measured decision, every failure is documented, and the whole system is eval-gated end to end."
            }
          ]
        },
        {
          "hw": [
            "Plug YOUR scenario into crossover.py: pick a real task you could ship, estimate its prompt and FT token profiles honestly, and compute break-even volume at your actual (or dreamed) traffic. Write the one-paragraph recommendation.",
            "Build the distillation round: log 20 big-model-style answers for tickets your fine-tuned classifier flags low-confidence (simulate with a template), human-audit 5, fine-tune again on the 20 pairs, and report held-out delta + regression suite verdict per finetune:6.",
            "Draw the hybrid architecture for YOUR product idea (boxes, gates, data stores) with each box annotated by the chapter that built it — then mark the two boxes you would build FIRST and say why in one sentence each."
          ]
        }
      ],
      "check": [
        "The model retrieves correct facts but consistently violates a stable format. What should be tried first?",
        "Explicit schema validation and examples",
        "A larger document index",
        "The failure occurs after retrieval. Test constrained output or demonstrations before investing in training.",
        1
      ],
      "quiz": [
        "Fine-tune vs RAG vs Prompt",
        [
          "Adaptation strategy matches the failure to a change in instructions, available information or learned behaviour.",
          "Fine-tune evaluation compares held-out improvements with regressions in other abilities.",
          "Unsloth provides optimized training routines for supported model and hardware combinations."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "6": "Evaluate {'prompt (few-shot)': {'setup_cost': 0, 'tokens_per_req': 850},… before assigning SCENARIOS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate 250.0 before assigning PRICE_PER_1M_TOKENS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Evaluate 200000 before assigning VOLUME_PER_MONTH. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Bind (name, s) to each item of SCENARIOS.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Compute VOLUME_PER_MONTH / 1000000.0 * SCENARIOS['prompt (few-shot)']['… and PRICE_PER_1M_TOKENS before applying Mult. Track units or tensor dimensions, then write the result beside prompt_m.",
          "25": "Evaluate SCENARIOS['fine-tune (LoRA)'] before assigning ft. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Compute prompt_m and VOLUME_PER_MONTH / 1000000.0 * ft['tokens_per_req'] * PRICE_PER… before applying Sub. Track units or tensor dimensions, then write the result beside saving_per_month.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Compute VOLUME_PER_MONTH / 1000000.0 * s['tokens_per_req'] and PRICE_PER_1M_TOKENS before applying Mult. Track units or tensor dimensions, then write the result beside monthly.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Verify a LoRA merge by hand",
      "definition": "An adapter merge adds the scaled product of two low-rank matrices to a compatible base weight.",
      "blocks": [
        {
          "p": "A team exports a model after adapting a small linear layer. Before comparing generated text, check whether a frozen base plus a low-rank branch agrees with a single merged weight matrix. Use a two-dimensional example you can multiply on paper."
        },
        {
          "flow": [
            [
              "Input",
              "x = [2, 3]"
            ],
            [
              "Project down",
              "Ax = −1"
            ],
            [
              "Project up",
              "2B(Ax) = [−2, −4]"
            ],
            [
              "Add base",
              "Output [0, −1]"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Use column vectors and W = I. A is a 1 × 2 row [1, −1] and B is a 2 × 1 column [1, 2]. With rank one and α = 2, the conventional scale α/r is two. Distributivity gives Wx + 2B(Ax) = (W + 2BA)x."
        },
        {
          "sim": "finetune"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "finetune"
        },
        {
          "code": "# Verify LoRA branch arithmetic matches merged weight matrix multiplication\nimport numpy as np\nW = np.eye(2)\nA = np.array([[1.,-1.]])\n# Define low-rank B (2x1), input x, and scaling factor 2\nB = np.array([[1.],[2.]])\nx = np.array([2.,3.])\nscale = 2\n# Compute unfused W@x + scale*B@(A@x) vs fused (W + scale*B@A)@x\nbranch = W@x + scale*B@(A@x)\nmerged = W + scale*(B@A)\nassert np.allclose(branch,merged@x)\n# Assert expected output vector [0, -1] and print both results\nassert np.allclose(branch,[0,-1])\nprint(\"Branch\",branch.tolist(),\"merged\",(merged@x).tolist())",
          "lang": "python",
          "label": "lab_finetune.py",
          "out": "Branch [0.0, -1.0] merged [0.0, -1.0]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "A full out × in matrix needs out × in scalars. Two factors use r(in + out). Our tiny example saves no parameters. A 4096 × 4096 layer at rank eight uses 65,536 adapter entries, about 0.39% of the original. Quantization, rounding and training-time dropout can prevent exact equality in practice. Compare evaluation logits with a stated tolerance."
        },
        {
          "task": "What if you load the same adapter on top of an already merged model?",
          "solution": "You add the update twice. For this input the output becomes [−2, −5]. Track base revision, scaling convention and merge status together."
        },
        {
          "bridge": "linalg:2",
          "name": "Matrix Multiplication",
          "source": [
            "Hu et al. · LoRA",
            "https://arxiv.org/abs/2106.09685"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "low-rank adaptation",
        "adapter merge",
        "scaling"
      ],
      "check": [
        "Which matrix product has the same shape as W in this example?",
        "BA",
        "AB",
        "A maps the input down to one coordinate and B expands it to two. AB would be a 1 × 1 matrix.",
        1
      ],
      "quiz": [
        "Verify a LoRA merge by hand",
        [
          "An adapter merge adds the scaled product of two low-rank matrices to a compatible base weight.",
          "Fine-tune evaluation compares held-out improvements with regressions in other abilities.",
          "Fine-tuning specializes a model by optimizing its parameters or adapters for selected examples."
        ],
        0
      ],
      "transfer": [
        "A 1024 × 512 weight gets rank-8 LoRA without bias changes. How many trainable parameters in the two factors?",
        "Add the sizes of 1024 × 8 and 8 × 512.",
        12288.0,
        "8192 + 4096 = 12288, about 2.34% of the original matrix. Include all targeted projections when estimating optimizer memory."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to np.eye and call it before binding W. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to np.array and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding B. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.array and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate 2 before assigning scale. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Compute W @ x and scale * B @ (A @ x) before applying Add. Track units or tensor dimensions, then write the result beside branch.",
          "10": "Compute W and scale * (B @ A) before applying Add. Track units or tensor dimensions, then write the result beside merged.",
          "11": "The invariant is np.allclose(branch, merged @ x). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "The invariant is np.allclose(branch, [0, -1]). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
