registerChapter({
  "id": "transformers",
  "icon": "⚡",
  "level": "L4",
  "name": "Transformers",
  "desc": "The architecture behind ChatGPT — self-attention decoded with intuition and math.",
  "intro": [
    "Suppose a sentence mentions a package and later says “it arrived”. Attention lets a representation for “it” use information from the earlier noun. Different layers can build richer representations of the same words.",
    "Start with two permitted positions and equal scores. The weighted result is the average of the two values.",
    "scores = QKᵀ / √d → mask → softmax over keys → multiply by V"
  ],
  "synopsis": "Follow attention, positional encodings and the architecture behind LLMs.",
  "lessons": [
    {
      "title": "Why Transformers Won",
      "definition": "A transformer updates token representations through attention and feed-forward blocks with residual connections.",
      "mins": 14,
      "tags": [
        "attention is all you need",
        "parallelism",
        "path length",
        "scaling laws",
        "architecture history"
      ],
      "blocks": [
        {
          "p": "In 2017, eight researchers at Google titled a paper with maximum confidence — <b>\"Attention Is All You Need\"</b> — and shipped the transformer. No recurrence, no convolution: just attention, feed-forward layers, and residual connections. It read as a translation-paper flex. It turned out to be the architecture that GPT, BERT, Llama, Whisper, Stable Diffusion, and essentially every model you have heard of since is built on. To use it well, you need to know <b>why it won</b> — because the \"why\" tells you when NOT to use it too."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The bottleneck before 2017"
        },
        {
          "p": "RNNs (rnn:1-4) process tokens <b>one at a time</b>: step 12 cannot start before step 11 finishes. A GPU with 10,000 cores mostly idles during those serial steps — like owning a stadium and forcing the crowd through one turnstile. Worse, information from token 1 must survive 99 state compressions to influence token 100, and rnn:2 showed how that path decays. Attention existed before 2017 — but as a <b>bolt-on</b>: Bahdanau attention helped RNN translators by letting the decoder peek at encoder states. The 2017 move was radical: <b>remove the RNN entirely and let attention do everything</b>."
        },
        {
          "table": {
            "head": [
              "Property",
              "RNN (LSTM)",
              "CNN (1D)",
              "Self-Attention"
            ],
            "rows": [
              [
                "Compute per layer",
                "O(T·d²)",
                "O(k·T·d²)",
                "O(T²·d)"
              ],
              [
                "Memory per layer",
                "O(T·d)",
                "O(T·d)",
                "O(T²)  ← the price"
              ],
              [
                "Sequential ops",
                "O(T)  ← the price",
                "O(1)",
                "O(1)"
              ],
              [
                "Path between any 2 tokens",
                "O(T)",
                "O(T/k)",
                "O(1)"
              ],
              [
                "Parallel across positions",
                "no",
                "yes",
                "yes"
              ]
            ],
            "cap": "The 2017 paper's Table 1, still the clearest summary. Self-attention trades T·d² compute for T²·d and removes ALL serial steps."
          }
        },
        {
          "fig": {
            "t": "serial chain vs all-pairs wiring",
            "cap": "RNN: token 5 needs 4 hops through state compression. Self-attention: every token connects to every other in one step — 1-hop path length.",
            "svg": "<svg viewBox=\"0 0 880 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar0\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"220\" y=\"30\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">RNN — serial chain</text><rect x=\"60\" y=\"70\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"160\" y=\"70\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"260\" y=\"70\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"360\" y=\"70\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"460\" y=\"70\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"96\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">h1</text><text x=\"190\" y=\"96\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">h2</text><text x=\"290\" y=\"96\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">h3</text><text x=\"390\" y=\"96\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">h4</text><text x=\"490\" y=\"96\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">h5</text><line x1=\"120\" y1=\"91\" x2=\"155\" y2=\"91\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar0)\"/><line x1=\"220\" y1=\"91\" x2=\"255\" y2=\"91\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar0)\"/><line x1=\"320\" y1=\"91\" x2=\"355\" y2=\"91\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar0)\"/><line x1=\"420\" y1=\"91\" x2=\"455\" y2=\"91\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar0)\"/><text x=\"270\" y=\"140\" text-anchor=\"middle\" fill=\"#f87171\" font-size=\"10.5\">token 1 → token 5: 4 hops, 4 serial steps</text><text x=\"660\" y=\"30\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Self-Attention — all pairs, one hop</text><g stroke=\"#a78bfa\" stroke-width=\"0.9\" opacity=\"0.85\"><line x1=\"620\" y1=\"85\" x2=\"740\" y2=\"85\"/><line x1=\"620\" y1=\"85\" x2=\"770\" y2=\"110\"/><line x1=\"620\" y1=\"85\" x2=\"740\" y2=\"135\"/><line x1=\"650\" y1=\"85\" x2=\"710\" y2=\"160\"/><line x1=\"650\" y1=\"110\" x2=\"770\" y2=\"110\"/><line x1=\"650\" y1=\"110\" x2=\"740\" y2=\"135\"/><line x1=\"650\" y1=\"110\" x2=\"710\" y2=\"160\"/><line x1=\"680\" y1=\"135\" x2=\"740\" y2=\"135\"/><line x1=\"680\" y1=\"135\" x2=\"770\" y2=\"110\"/><line x1=\"680\" y1=\"135\" x2=\"710\" y2=\"160\"/><line x1=\"710\" y1=\"160\" x2=\"740\" y2=\"135\"/><line x1=\"710\" y1=\"160\" x2=\"770\" y2=\"110\"/></g><circle cx=\"620\" cy=\"85\" r=\"14\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"650\" cy=\"110\" r=\"14\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"680\" cy=\"135\" r=\"14\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"710\" cy=\"160\" r=\"14\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"740\" cy=\"85\" r=\"14\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><circle cx=\"770\" cy=\"110\" r=\"14\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><circle cx=\"740\" cy=\"135\" r=\"14\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><circle cx=\"710\" cy=\"185\" r=\"14\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"620\" y=\"89\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">x1</text><text x=\"650\" y=\"114\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">x2</text><text x=\"680\" y=\"139\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">x3</text><text x=\"710\" y=\"164\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">x4</text><text x=\"740\" y=\"89\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">y1</text><text x=\"770\" y=\"114\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">y2</text><text x=\"740\" y=\"139\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">y3</text><text x=\"710\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">y4</text><text x=\"690\" y=\"230\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">each output attends to ALL inputs: path length 1 everywhere</text><text x=\"440\" y=\"272\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">parallelism + 1-hop paths = the two wins that outlived every objection</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Feel the parallelism in wall-clock"
        },
        {
          "code": "import torch, time\ntorch.manual_seed(0)\n\n# Allocate a (32, 512, 64) batch to contrast sequential vs parallel execution\nB, D, H = 32, 64, 128\nx = torch.randn(B, 512, D)          # 32 sentences, 512 tokens, 64 features\n\n# --- the RNN way: T serial steps, state passed hand-to-hand ---\nh = torch.zeros(B, H)\n# Initialize RNN input/recurrent weights and time 512 dependent loop iterations\nWx = torch.randn(D, H) * 0.1\nWh = torch.randn(H, H) * 0.1\nt0 = time.perf_counter()\nfor t in range(512):                # 512 FORCED serial steps\n    # Force serial step dependency h_t = tanh(x_t @ Wx + h_{t-1} @ Wh)\n    h = torch.tanh(x[:, t] @ Wx + h @ Wh)\nt_loop = time.perf_counter() - t0\n\n# --- the parallel way: ALL 512 positions in ONE batched matmul ---\n# Time one batched matmul projecting all 512 tokens simultaneously\nW = torch.randn(D, H) * 0.1\nt0 = time.perf_counter()\ny = x @ W                          # (B, 512, H) — no step depends on another\nt_par = time.perf_counter() - t0\n\n# Compare serial vs parallel wall time and resulting GPU speed-up factor\nprint(f\"serial chain   (512 dependent steps) : {t_loop*1000:7.1f} ms\")\nprint(f\"parallel batch (512 positions, 1 op) : {t_par*1000:7.1f} ms\")\nprint(f\"speed-up on THIS machine: {t_loop/t_par:.1f}x — and the gap explodes on real GPUs\")",
          "lang": "python",
          "label": "512 serial steps vs one parallel op — the GPU-fit difference",
          "out": "serial chain   (512 dependent steps) :    15.3 ms\nparallel batch (512 positions, 1 op) :     2.3 ms\nspeed-up on THIS machine: 6.5x — and the gap explodes on real GPUs"
        },
        {
          "p": "That serial-vs-parallel gap is the whole revolution. Both demos above do roughly the same arithmetic — the difference is DEPENDENCY: step t cannot start until t-1 hands over its state, so the GPU's thousands of cores idle between launches; the parallel op is one launch that saturates the hardware. And it compounds: <b>stack 100 transformer layers and every layer parallelizes; stack 100 RNN layers and you serialize 51,200 dependent steps</b>. This is why transformers scale to trillions of tokens — hardware does what hardware is good at."
        },
        {
          "note": {
            "t": "warn",
            "title": "The honest cost: O(T²) memory",
            "text": "The T×T score matrix is the price. Context 4,096 tokens → a 4,096×4,096 matrix per head per layer per example. Context 128k → 16 billion entries. Every long-context innovation you will hear about (FlashAttention, sparse/linear attention, sliding window, KV-cache compression) is somebody attacking this term. Transformers did not make long context free — they made it tractable enough to industrialize."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The scaling argument — why it swallowed the field"
        },
        {
          "p": "Parallelism buys speed, but the deeper win is <b>scaling behavior</b>. RNN performance plateaus: longer context means longer gradient paths (rnn:2) and step-limited throughput, so doubling data and compute stops paying. Transformers convert scale directly into capability: more layers, more data, more context — all of it parallelizes, so loss keeps dropping as you spend. This is the empirical heart of scaling laws (L5 territory): an architecture whose compute curve does not bend is the one you bet the datacenter on. The Bitter Lesson, again: the architecture that best exploits brute force wins."
        },
        {
          "code": "# the quadratic wall, in numbers — memory for ONE head, ONE layer\n# Import math, set head dim, and print header for O(T^2) attention memory table\nimport math\nd_head = 64\nprint(f\"{'context T':>10} | {'score matrix':>14} | {'in fp16':>11}\")\n# Compute fp16 score matrix entries (T^2) and megabytes across context lengths\nfor T in [512, 2048, 8192, 32768, 131072]:\n    entries = T * T\n    mb = entries * 2 / 1024**2          # fp16 = 2 bytes\n    print(f\"{T:>10,} | {entries:>14,} | {mb:>9,.1f} MB\")\n# Explain why 128k+ contexts require FlashAttention tiling and KV-cache compression\nprint(\"\\n...per head, per layer, per example. That curve is why 1M context\")\nprint(\"needs FlashAttention + KV-cache tricks, not naive attention.\")",
          "lang": "python",
          "label": "the O(T²) wall every long-context paper attacks",
          "out": " context T |   score matrix |     in fp16\n       512 |        262,144 |       0.5 MB\n     2,048 |      4,194,304 |       8.0 MB\n     8,192 |     67,108,864 |     128.0 MB\n    32,768 |  1,073,741,824 |   2,048.0 MB\n   131,072 | 17,179,869,184 |  32,768.0 MB\n\n...per head, per layer, per example. That curve is why 1M context\nneeds FlashAttention + KV-cache tricks, not naive attention."
        },
        {
          "iq": [
            {
              "q": "Why did \"Attention Is All You Need\" remove recurrence instead of keeping RNN + attention?",
              "a": "Because attention alone already provides the token-mixing an RNN provides — and does it in O(1) path length with full parallelism. The RNN only added serial dependencies that limited hardware utilization and gradient flow. Removing it meant every operation (attention, FFN) is a matmul chain that batches across positions, so training scales with GPU width. Empirically the recurrent-free model beat the best RNN+attention systems on translation at a fraction of training cost."
            },
            {
              "q": "Self-attention is O(T²·d) per layer vs RNN O(T·d²) — so RNNs are cheaper at long T. Why did the transformer still win?",
              "a": "Cost-per-FLOP is not equal: RNN FLOPs are serial (T small sequential steps, GPU underutilized, kernel-launch bound), while attention FLOPs are dense matmuls at high utilization. On real hardware a transformer layer runs orders of magnitude faster per wall-clock second than its FLOP count suggests is possible for an RNN. Add 1-hop path length and gradient stability, and the quadratic compute buys more capability per second of training than recurrence does."
            },
            {
              "q": "Where is an RNN or SSM still the better engineering choice?",
              "a": "Streaming inference with unbounded input: an RNN/SSM keeps O(1) state per step while a transformer's KV-cache grows with context, and quadratic attention is wasteful for online updating. Also tiny edge devices (MCUs) where T² matrix memory is unaffordable, and true online time-series where you ingest one point at a time. The 2024+ Mamba/RWKV line is exactly this trade rediscovered with modern gating."
            },
            {
              "q": "What does \"path length\" mean and why is it the real killer feature?",
              "a": "The number of computation hops a signal must traverse for token i to influence token j. RNN: O(T) hops through state compressions — memory decays each hop (rnn:2). Self-attention: O(1) — token i directly attends token j in one layer. Short paths mean gradients reach distant dependencies without vanishing, and the model can learn long-range relations (coreference, topic continuity) that 20-layer RNNs demonstrably could not."
            },
            {
              "q": "The transformer didn't invent attention. What exactly WAS invented in 2017?",
              "a": "The architectural bet: attention as the ONLY token-mixing primitive (no recurrence, no convolution), plus the supporting stack that makes stacking it work — scaled dot-product attention with √d_k normalization, multi-head splitting, residual + LayerNorm placement, position-wise FFN, and sinusoidal positional encodings. Bahdanau (2014) added attention to RNNs; 2017 deleted the RNN. Engineering insight, not one new equation."
            }
          ]
        },
        {
          "hw": [
            "Re-run the serial-vs-matmul timing at T = 128, 512, 2048 and record both curves. The loop cost grows linearly and the matmul super-linearly — find the crossover T on THIS machine and explain why a crossover does not change the conclusion (hint: kernel launches and stack depth).",
            "Compute the fp16 memory of the score matrix for your own target: a 12-layer, 12-head model at context 8,192 batch 8. One number, MB. Then compute it again with FlashAttention-style tiling assumptions (O(T) memory, never materialize the matrix) and write down the ratio.",
            "The paper's Table 1 says CNNs have sequential ops O(1) and path length O(T/k). Verify the path-length claim with a diagram: a kernel k=5 stacking L layers — how many layers until token 1 sees token 100? Compare with self-attention's answer for the same L.",
            "Write a 200-word design note: your task is 30-minute meeting transcripts (≈ 30k tokens) summarized on-device. Argue for either (a) naive transformer with chunking, (b) sliding-window attention, or (c) an SSM. Cite the memory table from this topic."
          ]
        }
      ],
      "check": [
        "Can a standard autoregressive decoder produce all unknown future tokens in parallel just because training is parallel?",
        "No",
        "Yes",
        "Teacher-forced targets are available together in training. Ordinary decoding conditions each new token on generated history.",
        0
      ],
      "quiz": [
        "Why Transformers Won",
        [
          "Position information lets attention distinguish token order or relative distance.",
          "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information.",
          "A transformer updates token representations through attention and feed-forward blocks with residual connections."
        ],
        2
      ],
      "workshop": {
        "block": 8,
        "line": 4,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate (32, 64, 128) before assigning (B, D, H). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to torch.zeros and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute torch.randn(D, H) and 0.1 before applying Mult. Track units or tensor dimensions, then write the result beside Wx.",
          "11": "Compute torch.randn(H, H) and 0.1 before applying Mult. Track units or tensor dimensions, then write the result beside Wh.",
          "12": "Evaluate the arguments to time.perf_counter and call it before binding t0. Check the returned type. A function that mutates in place may return None.",
          "13": "Bind t to each item of range(512). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Compute time.perf_counter() and t0 before applying Sub. Track units or tensor dimensions, then write the result beside t_loop.",
          "20": "Compute torch.randn(D, H) and 0.1 before applying Mult. Track units or tensor dimensions, then write the result beside W.",
          "21": "Evaluate the arguments to time.perf_counter and call it before binding t0. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute x and W before applying MatMult. Track units or tensor dimensions, then write the result beside y.",
          "23": "Compute time.perf_counter() and t0 before applying Sub. Track units or tensor dimensions, then write the result beside t_par.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Evaluate the arguments to torch.tanh and call it before binding h. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Self-Attention",
      "definition": "Self-attention constructs queries, keys and values from the same sequence and mixes permitted values by relevance.",
      "mins": 28,
      "tags": [
        "self-attention",
        "query key value",
        "scaled dot-product",
        "softmax",
        "causal mask"
      ],
      "blocks": [
        {
          "p": "Self-attention is a <b>differentiable soft lookup</b>. Picture a library: every token carries a <b>query</b> (\"what am I looking for?\"), a <b>key</b> (\"what do I offer?\"), and a <b>value</b> (\"my actual content\"). Each token scores its query against every token's keys, turns scores into weights with softmax, and blends the values. One line of math runs the whole library — and this one line is the engine of every LLM you use."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three projections"
        },
        {
          "math": "\\mathrm{Attention}(Q,K,V) = \\mathrm{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right)V",
          "mcap": "Q, K, V come from projecting the same input X: Q = XW_Q, K = XW_K, V = XW_V"
        },
        {
          "fig": {
            "t": "the attention dataflow",
            "cap": "X is projected into Q, K, V. Scores = QKᵀ (T×T), softmax makes rows sum to 1, weights blend V. Output shape = input shape: it slots into a residual stream.",
            "svg": "<svg viewBox=\"0 0 880 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar1\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"110\" width=\"120\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">X (T×d)</text><rect x=\"220\" y=\"40\" width=\"100\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"270\" y=\"67\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">W_Q → Q</text><rect x=\"220\" y=\"118\" width=\"100\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"270\" y=\"145\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">W_K → K</text><rect x=\"220\" y=\"196\" width=\"100\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"270\" y=\"223\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">W_V → V</text><line x1=\"150\" y1=\"130\" x2=\"215\" y2=\"62\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><line x1=\"150\" y1=\"140\" x2=\"215\" y2=\"140\" stroke=\"#a78bfa\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><line x1=\"150\" y1=\"150\" x2=\"215\" y2=\"218\" stroke=\"#34d399\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><rect x=\"400\" y=\"88\" width=\"130\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#f59e0b\" stroke-width=\"1.4\"/><text x=\"465\" y=\"110\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11.5\" font-weight=\"700\">scores = QKᵀ</text><text x=\"465\" y=\"128\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">T×T — who looks at whom</text><line x1=\"320\" y1=\"62\" x2=\"395\" y2=\"100\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><line x1=\"320\" y1=\"140\" x2=\"395\" y2=\"122\" stroke=\"#a78bfa\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><rect x=\"400\" y=\"170\" width=\"130\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#f59e0b\" stroke-width=\"1.4\"/><text x=\"465\" y=\"192\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11.5\" font-weight=\"700\">softmax · /√d_k</text><text x=\"465\" y=\"210\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">rows sum to 1</text><line x1=\"465\" y1=\"140\" x2=\"465\" y2=\"165\" stroke=\"#f59e0b\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><rect x=\"610\" y=\"118\" width=\"130\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#f87171\" stroke-width=\"1.4\"/><text x=\"675\" y=\"140\" text-anchor=\"middle\" fill=\"#f87171\" font-size=\"11.5\" font-weight=\"700\">weights @ V</text><text x=\"675\" y=\"158\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">blend content</text><line x1=\"530\" y1=\"196\" x2=\"605\" y2=\"160\" stroke=\"#f59e0b\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><line x1=\"320\" y1=\"218\" x2=\"610\" y2=\"158\" stroke=\"#34d399\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><rect x=\"770\" y=\"118\" width=\"90\" height=\"52\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"815\" y=\"140\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">out (T×d)</text><text x=\"815\" y=\"158\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">residual-ready</text><line x1=\"740\" y1=\"144\" x2=\"765\" y2=\"144\" stroke=\"#f87171\" stroke-width=\"1.4\" marker-end=\"url(#ar1)\"/><text x=\"440\" y=\"262\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">query = what I seek · key = what I advertise · value = what I contribute</text></svg>"
          }
        },
        {
          "h": "Build it raw — 12 lines, no nn.MultiheadAttention"
        },
        {
          "code": "import torch, torch.nn.functional as F\ntorch.manual_seed(0)\n\n# Create a 4-token sequence of 8-dim embeddings and random Q/K/V projections\nT, d = 4, 8                       # 4 tokens, 8 features\nX = torch.randn(T, d)\n\nWq = torch.randn(d, d) * 0.5\n# Initialize key and value projection matrices Wk and Wv\nWk = torch.randn(d, d) * 0.5\nWv = torch.randn(d, d) * 0.5\n\n# Project X into Q, K, V, compute scaled QK^T/sqrt(d), and softmax rows\nQ, K, V = X @ Wq, X @ Wk, X @ Wv  # the three projections\nscores = Q @ K.T / d**0.5         # (T, T) — token-to-token similarity\nattn   = F.softmax(scores, dim=-1)\n# Blend value vectors V with attention weights and verify output shape\nout    = attn @ V\n\nprint(\"scores rows look at ALL tokens:\")\nprint(scores.detach().round(decimals=2))\n# Confirm every attention row sums to 1 and output matches input shape\nprint(\"\\nattn rows sum to 1:\", [round(v, 4) for v in attn.sum(-1).tolist()])\nprint(\"out shape:\", tuple(out.shape), \"== X shape:\", tuple(X.shape))",
          "lang": "python",
          "label": "self-attention from scratch",
          "out": "scores rows look at ALL tokens:\ntensor([[-1.2400,  1.0400,  1.7000, -0.2300],\n        [-0.6300,  0.1600,  0.2900,  0.9300],\n        [-1.7900, -0.9000, -6.5200,  1.2800],\n        [-0.2400,  0.5700,  3.8800, -0.0200]])\n\nattn rows sum to 1: [1.0, 1.0, 1.0, 1.0]\nout shape: (4, 8) == X shape: (4, 8)"
        },
        {
          "p": "Three facts to burn in. <b>One</b>: the attention matrix is T×T — every token scores every token, so context mixing is explicit and visible. <b>Two</b>: rows of <code>attn</code> sum to 1 — each output is a weighted average of values, so the output can never \"explode\" beyond the value scale. <b>Three</b>: output shape equals input shape — attention slots into a residual connection without dimension bookkeeping, which is exactly what lets you stack 100 layers."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Why divide by √d_k — a two-line proof you can feel"
        },
        {
          "p": "Dot products grow with dimension: if q and k entries are independent with mean 0, variance 1, then <code>q·k</code> has variance <code>d_k</code> — standard deviation √d_k. With d_k = 64, raw scores swing ±16 before softmax; softmax at those scales saturates to one-hot (probability 0.999 vs 0.001), gradients vanish, and attention \"hardens\" early in training. Dividing by √d_k restores unit variance, so softmax starts near-uniform and learns to sharpen <b>where it helps</b>."
        },
        {
          "code": "import torch, torch.nn.functional as F\ntorch.manual_seed(0)\n# Compare unscaled q @ k.T against 1/sqrt(d_k) scaled scores at d_k=64\nd_k = 64\nq = torch.randn(1, d_k); k = torch.randn(8, d_k)   # 1 query vs 8 keys\n\nraw  = q @ k.T                                     # un-scaled scores\n# Divide raw dot products by sqrt(d_k) before applying softmax\nscaled = raw / d_k**0.5\np_raw, p_sc = F.softmax(raw, -1), F.softmax(scaled, -1)\n\n# Compare score standard deviation and softmax Shannon entropy\nprint(\"raw scores spread :\", raw.std().item())\nprint(\"scaled std        :\", scaled.std().item(), \"(≈ 1 — unit variance)\")\nprint(\"softmax entropy raw   :\", -(p_raw * p_raw.clamp_min(1e-9).log()).sum().item())\n# Show sqrt(d_k) scaling prevents softmax saturation and preserves gradients\nprint(\"softmax entropy scaled:\", -(p_sc * p_sc.clamp_min(1e-9).log()).sum().item())\nprint(\"-> higher entropy = softer weights = healthier gradients\")",
          "lang": "python",
          "label": "the √d_k fix, measured",
          "out": "raw scores spread : 6.480742454528809\nscaled std        : 0.8100928068161011 (≈ 1 — unit variance)\nsoftmax entropy raw   : 0.5601932406425476\nsoftmax entropy scaled: 1.857230544090271\n-> higher entropy = softer weights = healthier gradients"
        },
        {
          "h": "Reading an attention matrix like an engineer"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# hand-crafted embeddings: \"it\" must find its referent \"animal\"\n# Define 5-word sentence, embedding dim 16, and deterministic RNG\nwords = [\"The\", \"animal\", \"is\", \"sleeping\", \"it\"]\nD = 16\nrng = torch.Generator().manual_seed(7)\n# Initialize base embeddings and inject subject/pronoun probe directions\nX = torch.randn(len(words), D, generator=rng) * 0.3\nX[1] += torch.tensor([3.0, 0, -2.0, 0, 1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])  # animal = subject\nX[4] += torch.tensor([2.0, 0, 0, -1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])    # \"it\" = pronoun probe\n\n# Configure Wq to query subject features while keeping keys/values as identity\nWq = torch.zeros(D, D); Wq[0, 0] = 1.0; Wq[2, 3] = 1.0     # query: subject-ness\nWk = torch.eye(D)                                           # keys: identity\nWv = torch.eye(D)                                           # values: identity\n\n# Compute scaled attention and inspect row 4 ('it') routing weights\nQ, K, V = X @ Wq, X @ Wk, X @ Wv\nattn = F.softmax(Q @ K.T / D**0.5, dim=-1)\nrow = attn[4]  # what does \"it\" attend to?\n# Print table header and render ASCII bar chart of attention weights\nprint(f\"{'token':>10} | weight\")\nfor w, tok in zip(row, words):\n    bar = '#' * int(w * 40)\n    # Print formatted attention row and summarize geometric coreference\n    print(f\"{tok:>10} | {w:.3f} {bar}\")\nprint(\"\\n'it' routed most weight to 'animal' — coreference resolved by geometry\")",
          "lang": "python",
          "label": "Attention weights · a diagnostic, not a causal explanation",
          "out": "     token | weight\n       The | 0.095 ###\n    animal | 0.388 ###############\n        is | 0.102 ####\n  sleeping | 0.104 ####\n        it | 0.310 ############\n\n'it' routed most weight to 'animal' — coreference resolved by geometry"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Masks: the two you will write a hundred times"
        },
        {
          "p": "Raw self-attention lets every token see everything — a data leak for generation (token 5 must not peek at token 6's answer) and a correctness bug for batches with padding. Both fixes are <b>additive biases before softmax</b>: set forbidden scores to −∞ so softmax assigns them 0. In torch you implement this with <code>masked_fill</code> and <code>-inf</code> (or −1e9 for numerical safety with mixed masks)."
        },
        {
          "code": "import torch, torch.nn.functional as F\ntorch.manual_seed(0)\n\n# Create batch of 2 sequences with valid lengths 4 and 3 padded to T=5\nT, d = 5, 8\nX = torch.randn(2, T, d)                    # batch 2, sentence lengths differ\nlengths = torch.tensor([4, 3])              # real lengths: both padded to 5\npad_mask = torch.arange(T)[None, :] >= lengths[:, None]   # True = pad\n\n# CAUSAL mask: token t may attend only to positions <= t\n# Build upper-triangular causal mask blocking attention to future positions > t\ncausal = torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=1)\n\nscores = torch.randn(2, T, T)\n# Fill masked causal and padding positions with -inf before softmax\nscores = scores.masked_fill(causal, float('-inf'))        # future: -inf\nscores = scores.masked_fill(pad_mask[:, None, :], float('-inf'))  # pads: -inf\n\n# Verify causal rows ignore future tokens and pad columns get zero weight\nattn = F.softmax(scores, dim=-1)\nprint(\"row 0 (sees only itself):\", [round(v, 3) for v in attn[0, 0].tolist()])\nprint(\"row 4 (sees 0..4)       :\", [round(v, 3) for v in attn[0, 4].tolist()])\n# Confirm padded column 4 has zero weight everywhere and rows sum to 1\nprint(\"pad col 4 is 0 for BOTH seqs:\", bool((attn[..., 4] == 0).all()))\nprint(\"rows still sum to 1:\", [[round(v, 3) for v in row] for row in attn.sum(-1).tolist()])",
          "lang": "python",
          "label": "causal + padding masks in one softmax",
          "out": "row 0 (sees only itself): [1.0, 0.0, 0.0, 0.0, 0.0]\nrow 4 (sees 0..4)       : [0.031, 0.077, 0.335, 0.557, 0.0]\npad col 4 is 0 for BOTH seqs: True\nrows still sum to 1: [[1.0, 1.0, 1.0, 1.0, 1.0], [1.0, 1.0, 1.0, 1.0, 1.0]]"
        },
        {
          "note": {
            "t": "info",
            "title": "Self vs cross vs causal — one function, three masks",
            "text": "The attention function never changes — only WHO is allowed to look at WHAT. Self-attention: Q,K,V all from the same sequence. Cross-attention: Q from one sequence (decoder), K,V from another (encoder) — translation's backbone. Causal: self-attention plus the lower-triangular mask — GPT's entire training objective lives in that one masked_fill line."
          }
        },
        {
          "h": "Cache keys and values one token at a time"
        },
        {
          "p": "Picture each token arriving with three vectors. Its query asks which earlier tokens matter, the keys are what it can match, and values supply the content it mixes. This head uses identity keys and queries. Swapping the two input coordinates produces its values. You can calculate every number with a calculator."
        },
        {
          "p": "For the second token the scores are 0 and 1/√2. Subtract the largest score before exponentiating. The normalized weights are about 0.3302 and 0.6698. The values are [0,1] and [1,0], so the output is [0.6698,0.3302]. Changing the third token must leave both earlier outputs unchanged."
        },
        {
          "p": "A full prefix pass spends 1, then 3, then 6 comparisons. A cached pass spends 1, then 2, then 3. This counts attention scores for sequential decoding. It excludes projections, prefill batching, memory transfers and kernel overhead. Each new query still reads a growing prefix."
        },
        {
          "field": true,
          "cmd": "uv run --frozen python -m orbitdesk.attention_lab"
        },
        {
          "label": "orbitdesk/attention_lab.py",
          "lang": "python",
          "code": "\"\"\"One causal attention head. Standard library only. Run python -m orbitdesk.attention_lab.\"\"\"\nfrom math import sqrt, exp, isclose\nfrom itertools import accumulate\n\n# Compute exact dot product of equal-length vectors\ndef dot(x,y):\n    return sum(a*b for a,b in zip(x,y,strict=True))\n\n# Score query q against cached keys and stabilize softmax with max score\ndef read(q,cache):\n    if not cache or not q:raise ValueError(\"empty sequence\")\n    scores=[dot(q,key)/sqrt(len(q)) for key,_ in cache]\n    # Subtract peak score, exponentiate weights, and normalize probabilities\n    peak=max(scores)\n    weights=[exp(s-peak) for s in scores]\n    # Normalize shifted exponentials into attention probability weights\n    z=sum(weights)\n    probs=[w/z for w in weights]\n    # Take weighted sum across cached value vectors\n    values=[v for _,v in cache]\n    return probs,[dot(probs,col) for col in zip(*values,strict=True)]\n\n# Project 2D token (a, b) to identity query/key and coordinate-swapped value\ndef project(x):\n    # Fixed projections Wq = Wk = I. Wv swaps the two coordinates.\n    a,b=x\n    return (a,b),(a,b),(b,a)\n\n# Run full causal self-attention by slicing key-value cache up to index i\ndef full(xs):\n    rows=[project(x) for x in xs]\n    kv=[(k,v) for _,k,v in rows]\n    # A prefix slice implements masking. Future keys never enter the denominator.\n    return [read(q,kv[:i+1])[1] for i,(q,_,_) in enumerate(rows)]\n\n# Stream tokens incrementally while appending (k, v) to a growing KV cache\ndef generate(xs):\n    cache=[]\n    for x in xs:\n        # Project current token, append (k, v) to cache, and yield causal output\n        q,k,v=project(x)\n        cache.append((k,v))\n        yield read(q,cache)[1]\n\n# Verify incremental KV-cached generation matches full prefix recomputation\nif __name__==\"__main__\":\n    xs=[(1,0),(0,1),(1,1)]\n    cached=list(generate(xs))\n    # Assert cached generation equals prefix-recomputed outputs and blocks future leaks\n    repeated=[full(xs[:i])[-1] for i in range(1,len(xs)+1)]\n    assert cached==repeated\n    assert full(xs)[:2]==full(xs[:2]+[(100,1)])[:2]\n    # Print cached outputs and compare O(T^2) vs O(T) score computations\n    for row in cached:print([round(v,4) for v in row])\n    sizes=range(1,len(xs)+1)\n    print(\"score pairs, full prefixes vs cached\",sum(accumulate(sizes)),sum(sizes))",
          "out": "[0.0, 1.0]\n[0.6698, 0.3302]\n[0.7517, 0.7517]\nscore pairs, full prefixes vs cached 10 6"
        },
        {
          "h": "Try it before opening the solution"
        },
        {
          "p": "Append a fourth token [2,0]. Predict the total comparisons for both paths. Then corrupt the cache by swapping the first two values while leaving their keys in place. Which equivalence test catches it?"
        },
        {
          "fold": "Check your reasoning"
        },
        {
          "p": "Full prefixes cost 1+3+6+10 = 20 pairs. The cache costs 1+2+3+4 = 10. Compare the cached output to the last row of each full pass. A shape check alone will miss swapped values. In a real model also preserve layer, position, adapter and sequence identity on cache reuse."
        },
        {
          "endfold": true
        },
        {
          "iq": [
            {
              "q": "Why three matrices (Q, K, V) instead of just using X directly for everything?",
              "a": "Asymmetry of roles: what a token searches for, what it advertises, and what it should contribute are different functions of its content. With separate W_Q, W_K, W_V the model learns them independently — e.g. a pronoun queries subject-ness while its value contribution is \"placeholder object\". Using raw X for all three makes attention a fixed symmetric similarity (kernel), removing the ability to route asymmetrically. The ablation \"share Q=K\" degrades quality; \"Q=K=V\" collapses it further."
            },
            {
              "q": "Exactly why √d_k and not some other constant?",
              "a": "If q, k components are ~N(0,1) independent, q·k has variance d_k — scores grow like √d_k in spread. Dividing by √d_k normalizes score variance to 1 regardless of head width, keeping softmax inputs in a regime with healthy gradients as you scale model dimension. It is a variance-matching constant (same spirit as batch-norm's statistics), not a magic number: change the init scheme and you'd retune it — √d_k is simply the right default for standard init."
            },
            {
              "q": "A row of attention weights is a probability distribution. What does that buy us mathematically?",
              "a": "The output is a convex combination of value vectors: bounded by max |V|, never diverging; differentiable everywhere (softmax); and interpretable — weights are relative \"influence\". Convexity also means attention preserves scale, and gradients flow to ALL values weighted by their contribution, so credit assignment is smooth rather than hard-routed. It is what makes attention both stable to stack and possible to interpret."
            },
            {
              "q": "How do you make self-attention causal and why is the mask additive before softmax rather than multiplying weights after?",
              "a": "Add a lower-triangular bias: scores.masked_fill(triu(bool, 1), -inf) BEFORE softmax, so forbidden weights become exactly 0 and the row renormalizes over allowed positions only. Post-hoc zeroing of weights breaks the distribution (rows stop summing to 1, output scale drops) and still computes forbidden scores — the pre-softmax mask is both mathematically clean (a proper distribution over the visible prefix) and computationally efficient (masked positions can be skipped in kernels)."
            },
            {
              "q": "Your attention heatmap looks uniform at initialization. Problem or feature?",
              "a": "Feature — by design. Near-uniform attention means each token starts with the average of all values (a sensible, low-variance baseline), gradients flow to every key/value pair, and the model can differentiate heads and positions during training. One-hot attention at init would freeze routing decisions before evidence exists. If attention stays uniform after training, THAT is the problem — usually a sign of dead heads, wrong mask, or LR too low."
            }
          ]
        },
        {
          "hw": [
            "Implement attention exactly as in the demo, then ablate: (a) remove the /√d_k scaling, (b) replace softmax with sigmoid scores. Measure output magnitude range and (for a tiny next-token task) final loss. Write one sentence on each failure mode.",
            "Take the causal+padding demo and extend it: print the full T×T masked weight matrix for a 6-token toy batch with lengths [6, 3] and verify (i) zeros above the diagonal, (ii) zeros at pad columns, (iii) rows sum to 1.",
            "Rewrite the \"it → animal\" demo with LEARNED projections: train the tiny attention module for 2,000 steps so that row 4 puts ≥ 0.6 weight on \"animal\" (loss = negative weight on that position). Report the learned weights and compare with the hand-crafted ones.",
            "Prove the convexity claim numerically: for random V with entries in [-1, 1] and any attention distribution, show max|attn @ V| ≤ 1 over 10,000 trials — then find a case where a NON-convex combiner (e.g. weights that sum to 2) exceeds it."
          ]
        }
      ],
      "check": [
        "Which objects determine the attention weights before masking and normalization?",
        "Queries and keys",
        "Values alone",
        "Query-key compatibility determines the scores. The normalized weights mix value vectors.",
        0
      ],
      "quiz": [
        "Self-Attention",
        [
          "Multiple heads learn separate projections so several relationships can be represented simultaneously.",
          "Self-attention constructs queries, keys and values from the same sequence and mixes permitted values by relevance.",
          "Position information lets attention distinguish token order or relative distance."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate (4, 8) before assigning (T, d). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute torch.randn(d, d) and 0.5 before applying Mult. Track units or tensor dimensions, then write the result beside Wq.",
          "9": "Compute torch.randn(d, d) and 0.5 before applying Mult. Track units or tensor dimensions, then write the result beside Wk.",
          "10": "Compute torch.randn(d, d) and 0.5 before applying Mult. Track units or tensor dimensions, then write the result beside Wv.",
          "13": "Evaluate (X @ Wq, X @ Wk, X @ Wv) before assigning (Q, K, V). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Compute Q @ K.T and d ** 0.5 before applying Div. Track units or tensor dimensions, then write the result beside scores.",
          "15": "Evaluate the arguments to F.softmax and call it before binding attn. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute attn and V before applying MatMult. Track units or tensor dimensions, then write the result beside out.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Multi-Head Attention",
      "definition": "Multiple heads learn separate projections so several relationships can be represented simultaneously.",
      "mins": 15,
      "tags": [
        "multi-head attention",
        "heads specialize",
        "kv cache",
        "GQA",
        "MQA"
      ],
      "blocks": [
        {
          "p": "One attention head computes ONE routing pattern — a single T×T \"who-looks-at-whom\" map. But language needs many relations at once: syntax, coreference, position, semantics. <b>Multi-head attention</b> runs h smaller attentions in parallel, each with its own Q/K/V projections, concatenates their outputs, and mixes them with one final projection. Same compute budget as one big head (d_model split across heads), h different views of the sequence."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The split-concat dance"
        },
        {
          "math": "\\mathrm{head}_i = \\mathrm{Attention}(XW_i^{Q}, XW_i^{K}, XW_i^{V}) \\qquad \\mathrm{MHA}(X) = \\mathrm{Concat}(\\mathrm{head}_1,\\dots,\\mathrm{head}_h)\\,W^{O}",
          "mcap": "d_model = h · d_head: the model dimension is partitioned, not multiplied — total params stay comparable to one full-width head"
        },
        {
          "fig": {
            "t": "h parallel heads, one output",
            "cap": "Each head sees the FULL X but projects to a narrow d_head slice; its routing pattern can differ completely from its siblings.",
            "svg": "<svg viewBox=\"0 0 880 290\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar2\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"120\" width=\"110\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"85\" y=\"150\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">X (T×512)</text><rect x=\"220\" y=\"40\" width=\"130\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"285\" y=\"68\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">head 1 (d=64)</text><rect x=\"220\" y=\"112\" width=\"130\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"285\" y=\"140\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"11.5\" font-weight=\"700\">head 2 (d=64)</text><rect x=\"220\" y=\"184\" width=\"130\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"285\" y=\"212\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"11.5\" font-weight=\"700\">head 3 (d=64)</text><rect x=\"220\" y=\"236\" width=\"130\" height=\"26\" rx=\"8\" fill=\"#101010\" stroke=\"#6b7280\" stroke-width=\"1.2\"/><text x=\"285\" y=\"254\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">... up to head h</text><line x1=\"140\" y1=\"135\" x2=\"215\" y2=\"63\" stroke=\"#38bdf8\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"140\" y1=\"145\" x2=\"215\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"140\" y1=\"155\" x2=\"215\" y2=\"207\" stroke=\"#34d399\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"140\" y1=\"160\" x2=\"215\" y2=\"249\" stroke=\"#6b7280\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><text x=\"285\" y=\"112\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">syntax?</text><text x=\"285\" y=\"184\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">coreference?</text><text x=\"285\" y=\"236\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">position?</text><rect x=\"430\" y=\"40\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.2\"/><text x=\"490\" y=\"68\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">attn₁ pattern</text><rect x=\"430\" y=\"112\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.2\"/><text x=\"490\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">attn₂ pattern</text><rect x=\"430\" y=\"184\" width=\"120\" height=\"46\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.2\"/><text x=\"490\" y=\"212\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">attn₃ pattern</text><line x1=\"350\" y1=\"63\" x2=\"425\" y2=\"63\" stroke=\"#38bdf8\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"350\" y1=\"135\" x2=\"425\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"350\" y1=\"207\" x2=\"425\" y2=\"207\" stroke=\"#34d399\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><rect x=\"600\" y=\"100\" width=\"110\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#f59e0b\" stroke-width=\"1.4\"/><text x=\"655\" y=\"126\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11.5\" font-weight=\"700\">concat</text><text x=\"655\" y=\"144\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">(T × 192)</text><line x1=\"550\" y1=\"63\" x2=\"595\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"550\" y1=\"135\" x2=\"595\" y2=\"132\" stroke=\"#a78bfa\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><line x1=\"550\" y1=\"207\" x2=\"595\" y2=\"150\" stroke=\"#34d399\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><rect x=\"750\" y=\"100\" width=\"110\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"805\" y=\"126\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\" font-weight=\"700\">W^O mix</text><text x=\"805\" y=\"144\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">(T × 512)</text><line x1=\"710\" y1=\"130\" x2=\"745\" y2=\"130\" stroke=\"#f59e0b\" stroke-width=\"1.3\" marker-end=\"url(#ar2)\"/><text x=\"440\" y=\"276\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same FLOPs as one 512-wide head — but h independent routing patterns instead of one</text></svg>"
          }
        },
        {
          "h": "From scratch — 30 lines, shapes verified at every stage"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\ntorch.manual_seed(0)\n\nclass MHA(nn.Module):\n    # Initialize MHA module and verify d_model divides evenly by head count h\n    def __init__(self, d_model, h):\n        super().__init__()\n        assert d_model % h == 0\n        # Store head dims and allocate Q, K, V, and output linear projections\n        self.h, self.dh = h, d_model // h\n        self.Wq, self.Wk, self.Wv = (nn.Linear(d_model, d_model) for _ in range(3))\n        # Allocate output linear projection Wo after concatenating heads\n        self.Wo = nn.Linear(d_model, d_model)\n    def forward(self, x):\n        # Project x to Q, K, V and reshape (B, T, d) -> (B, h, T, dh) for parallel heads\n        B, T, d = x.shape\n        q, k, v = self.Wq(x), self.Wk(x), self.Wv(x)\n        # (B,T,d) -> (B,h,T,dh): split d_model into h slices\n        q = q.view(B, T, self.h, self.dh).transpose(1, 2)\n        k = k.view(B, T, self.h, self.dh).transpose(1, 2)\n        # Compute per-head scaled dot-product attention and concatenate head outputs\n        v = v.view(B, T, self.h, self.dh).transpose(1, 2)\n        att = F.softmax(q @ k.transpose(-2, -1) / self.dh**0.5, dim=-1)\n        y  = (att @ v).transpose(1, 2).contiguous().view(B, T, d)\n        # Mix concatenated head representations via final linear projection Wo\n        return self.Wo(y), att\n\n# Run 8-head MHA on (2, 6, 64) tensor and verify output and attention map shapes\nx = torch.randn(2, 6, 64)\nmha = MHA(d_model=64, h=8)\nout, att = mha(x)\n# Print input, output, and (B, h, T, T) attention map shapes\nprint(\"in :\", tuple(x.shape))\nprint(\"out:\", tuple(out.shape))\nprint(\"attn per head:\", tuple(att.shape), \"- 8 heads x 6x6 routing maps\")\n\n# parameter check: h narrow heads == one full-width head\n# Verify parameter count of 8 narrow heads equals 1 full-width head\nn_split = sum(p.numel() for p in mha.parameters())\nprint(f\"params in 8 heads of width 8: {n_split:,}\")\nprint(f\"params in 1 head of width 64: {4 * (64*64 + 64):,}  (Wq,Wk,Wv,Wo, biases)\")",
          "lang": "python",
          "label": "multi-head attention, hand-rolled",
          "out": "in : (2, 6, 64)\nout: (2, 6, 64)\nattn per head: (2, 8, 6, 6) - 8 heads x 6x6 routing maps\nparams in 8 heads of width 8: 16,640\nparams in 1 head of width 64: 16,640  (Wq,Wk,Wv,Wo, biases)"
        },
        {
          "p": "Note the param math the demo just proved: 8 narrow heads cost EXACTLY the same parameters as one full-width head (weights and biases — 16,640 = 16,640). Multi-head is not \"more compute than single-head at equal width\"; it is the SAME budget spent on h parallel views. That is the whole trick: diversity of routing patterns for free."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Heads actually specialize — watch it happen"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F, math\n\n# compact MHA redefined so this block runs standalone\nclass MHA(nn.Module):\n    # Initialize h heads of width d_model // h with Q/K/V/O linear layers\n    def __init__(self, d_model, h):\n        super().__init__()\n        self.h, self.dh = h, d_model // h\n        # Allocate Q, K, V, and output projection layers\n        self.Wq, self.Wk, self.Wv = (nn.Linear(d_model, d_model) for _ in range(3))\n        self.Wo = nn.Linear(d_model, d_model)\n    # Project inputs, split into h heads, compute attention, and merge back\n    def forward(self, x):\n        B, T, d = x.shape\n        q, k, v = self.Wq(x), self.Wk(x), self.Wv(x)\n        # Reshape Q, K, V from (B, T, d) into (B, h, T, dh) for parallel heads\n        q = q.view(B, T, self.h, self.dh).transpose(1, 2)\n        k = k.view(B, T, self.h, self.dh).transpose(1, 2)\n        v = v.view(B, T, self.h, self.dh).transpose(1, 2)\n        # Compute scaled dot-product attention, recombine heads, and project via Wo\n        att = F.softmax(q @ k.transpose(-2, -1) / self.dh**0.5, dim=-1)\n        y = (att @ v).transpose(1, 2).contiguous().view(B, T, d)\n        return self.Wo(y), att\n\n# structured data: each sequence repeats a random 4-token motif TWICE;\n# target = next token -> the +1 neighbour always holds the answer.\n# NOTE the PE: without positional info the task is UNSOLVABLE (try deleting it!)\n# Build synthetic dataset repeating a 4-token motif so target is always +1 neighbor\nB, V, M, T = 64, 12, 4, 8\ntorch.manual_seed(0)\nmotif = torch.randint(0, V, (B, M))\nX = torch.cat([motif, motif], dim=1)          # (B, 8)\n# Shift sequences left by 1 to create next-token prediction targets\ntgt = torch.roll(X, -1, dims=1)\n\n# Compute sinusoidal positional encoding so attention can identify +1 offsets\npos = torch.arange(T).unsqueeze(1).float()\ndiv = torch.exp(-math.log(10000.0) * torch.arange(0, 12, 2).float() / 12)\nPE = torch.zeros(T, 12)\n# Populate even indices with sin and odd indices with cos frequencies\nPE[:, 0::2] = torch.sin(pos * div)\nPE[:, 1::2] = torch.cos(pos * div)\n\n# Combine one-hot token content with positional encoding before 3-head MHA\nclass Block(nn.Module):\n    def __init__(self, d=12, h=3):          # d = one-hot width (V=12)\n        super().__init__()\n        self.mha = MHA(d, h)\n        self.head = nn.Linear(d, V)\n    # Add content and position vectors, run MHA, and project to vocabulary logits\n    def forward(self, ids):\n        x = F.one_hot(ids, V).float() + PE  # content + position\n        y, att = self.mha(x)\n        return self.head(y), att\n\n# Train 3-head attention block for 800 Adam steps on next-token cross-entropy\ntorch.manual_seed(1)\nmodel = Block()\nopt = torch.optim.Adam(model.parameters(), lr=5e-3)\n# Run 800 training steps optimizing next-token cross-entropy\nfor step in range(800):\n    logits, _ = model(X)\n    loss = F.cross_entropy(logits.reshape(-1, V), tgt.reshape(-1))\n    # Zero gradients, backpropagate CE loss, and update parameters\n    opt.zero_grad(); loss.backward(); opt.step()\n\n# Inspect learned routing weights per head at query position 3\nlogits, att = model(X)\nacc = (logits.argmax(-1) == tgt).float().mean()\nprint(f\"loss {loss.item():.3f} (random = ln 12 = 2.48) | next-token accuracy {acc:.0%}\")\nper_head = att.mean(0)   # (h, T, T) — average routing per head\n# Print average attention distribution over positions 0..7 for each head\nprint(\"\\navg attention per head, query at position 3 (the answer sits at position 4):\")\nfor i in range(per_head.shape[0]):\n    w = per_head[i, 3]\n    # Display formatted routing weights for each attention head\n    print(f\"  head {i}: {[round(v,2) for v in w.tolist()]}\")\nprint(\"\\nper-head weight on the NEXT position (uniform baseline = 0.125):\")\nfor i in range(per_head.shape[0]):\n    # Measure each head's +1 offset diagonal weight and plot ASCII strength bar\n    p1 = per_head[i].diagonal(offset=1).mean()\n    bar = '#' * int(p1 * 40)\n    print(f\"  head {i}: {p1:.3f} {bar}\")\n# Summarize emergent head specialization on the +1 lookup task\nprint(\"-> heads split the work: some took the +1-lookup job, others mix content\")\n\n",
          "lang": "python",
          "label": "train a 4-head block, inspect routing per head",
          "out": "loss 0.002 (random = ln 12 = 2.48) | next-token accuracy 100%\n\navg attention per head, query at position 3 (the answer sits at position 4):\n  head 0: [0.13, 0.1, 0.08, 0.09, 0.2, 0.16, 0.11, 0.12]\n  head 1: [0.33, 0.1, 0.03, 0.04, 0.09, 0.12, 0.2, 0.1]\n  head 2: [0.11, 0.1, 0.16, 0.16, 0.31, 0.1, 0.03, 0.02]\n\nper-head weight on the NEXT position (uniform baseline = 0.125):\n  head 0: 0.239 #########\n  head 1: 0.135 #####\n  head 2: 0.238 #########\n-> heads split the work: some took the +1-lookup job, others mix content"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Serving cost: MHA → MQA → GQA"
        },
        {
          "p": "At inference, generation speed is memory-bandwidth-bound by the <b>KV cache</b>: every past token's K and V must be stored per head. MHA stores h full K/V sets; <b>Multi-Query Attention</b> (MQA) shares ONE K/V across all heads (queries stay per-head); <b>Grouped-Query Attention</b> (GQA) is the middle ground — groups of query heads share a K/V set. Llama-2-70B, Mistral and most modern LLMs use GQA: 8 KV heads for 64 query heads cuts cache memory 8× with almost no quality loss."
        },
        {
          "table": {
            "head": [
              "Scheme",
              "KV heads",
              "KV cache (rel.)",
              "Quality",
              "Used by"
            ],
            "rows": [
              [
                "MHA",
                "h (e.g. 64)",
                "100%",
                "best",
                "GPT-2, BERT, small models"
              ],
              [
                "GQA",
                "g groups (e.g. 8)",
                "100·g/h % ≈ 12%",
                "≈ MHA",
                "Llama-2-70B, Mistral, most LLMs"
              ],
              [
                "MQA",
                "1",
                "100/h % ≈ 1.5%",
                "slight drop",
                "PaLM, Falcon (some configs)"
              ]
            ],
            "cap": "KV cache shrinks linearly with KV heads — GQA is the industry's default trade at scale."
          }
        },
        {
          "code": "import torch\n\n# Compute KV-cache footprint: 2 (K,V) * B * T * n_kv_heads * d_head * layers * bytes\ndef kv_cache_bytes(B, T, n_kv_heads, d_head, layers=32, dt=2):\n    # 2 tensors (K and V) per layer\n    return B * T * n_kv_heads * d_head * 2 * layers * dt\n\n# Compare 64-head MHA vs 8-head GQA vs 1-head MQA cache size at T=4096\nB, T, d_head, L = 8, 4096, 128, 32\nfor name, hk in [(\"MHA 64 kv-heads\", 64), (\"GQA  8 kv-heads\", 8), (\"MQA  1 kv-head \", 1)]:\n    gb = kv_cache_bytes(B, T, hk, d_head, L) / 1024**3\n    # Print resulting KV-cache size in GB for each attention variant\n    print(f\"{name}: KV cache = {gb:6.2f} GB per batch of {B} sequences\")",
          "lang": "python",
          "label": "why GQA exists — the memory arithmetic",
          "out": "MHA 64 kv-heads: KV cache =  32.00 GB per batch of 8 sequences\nGQA  8 kv-heads: KV cache =   4.00 GB per batch of 8 sequences\nMQA  1 kv-head : KV cache =   0.50 GB per batch of 8 sequences"
        },
        {
          "iq": [
            {
              "q": "Why does splitting d_model across heads cost no extra parameters versus one full-width head?",
              "a": "One full-width head: W_Q, W_K, W_V, W_O each d_model×d_model. MHA with h heads: each head's projections are d_model×d_head with h·d_head = d_model, so concatenated they ARE d_model×d_model — the same matrices, applied per-slice. The only true addition is W_O (already counted). Multi-head reallocates the SAME capacity into h independent subspaces instead of one."
            },
            {
              "q": "What evidence do we have that heads specialize, and does specialization mean each head has a clean \"job\"?",
              "a": "Probing work (Clark et al. 2019 on BERT) found heads tracking syntax, coreference, POS patterns; the demo above shows a \"look one right\" head emerging from a synthetic task. But later analyses (Michel et al. 2019) showed many heads can be pruned with no loss, and roles are redundant/overlapping rather than clean. Treat specialization as emergent tendency, not designed modularity — and prune dead heads in production."
            },
            {
              "q": "Explain GQA to a systems engineer in one minute — what do you trade and why is it nearly free?",
              "a": "During generation, per-token latency is dominated by reading the KV cache from HBM. GQA shards QUERY heads only; K and V are computed by groups (8 KV heads serve 64 query heads in Llama-2-70B). Cache size and bandwidth drop 8× (linear in KV heads); quality impact is negligible because K/V subspace diversity matters less than query diversity. It is a pure serving optimization with a training-time-freeze cost: choose g before pretraining, converting afterwards loses a little."
            },
            {
              "q": "Your model has 12 heads on d_model 768. A teammate proposes 24 heads. What changes mathematically, and what do you expect?",
              "a": "d_head halves: 64 → 32. Each head's attention operates in a lower-rank subspace: sharper but poorer pattern discrimination per head, more heads to combine. Expect slightly worse per-head expressivity, possibly better ensemble effect at small scale — research consensus: quality is fairly flat for 8-16 heads, degrades slowly further. Meanwhile KV cache and attention FLOPs barely change (they depend on d_model and T). If serving-bound, prefer GQA over more heads."
            },
            {
              "q": "Why is attention output passed through W_O at all — could you just concatenate head outputs?",
              "a": "Concatenated heads live in disjoint subspaces with different scales; without mixing, downstream layers treat dimension blocks as independent channels and cannot combine evidence across heads. W_O is a learned linear combination — it lets one head's finding modulate another's and restores the residual-stream basis. Ablations that drop W_O hurt noticeably; it is the \"read\" half of the attention transaction."
            }
          ]
        },
        {
          "hw": [
            "Take the 30-line MHA and add: (a) a causal mask, (b) GQA with 2 KV groups for 8 heads. Verify output shapes are unchanged and the KV cache shrinks 4× (compute bytes both ways at T=1024, d_head=64, 12 layers).",
            "Train the 4-head block on the motif task with h = 1, 2, 4, 8 and plot final loss against h. Is more heads always better at this scale? Where does it saturate, and what does d_head becoming tiny do to per-head scores (√d_k scaling)?",
            "Implement attention-weight entropy per head (rows of att) and print it before and after training for each head. Which heads became confident (low entropy)? Connect one trained head's entropy profile to its routing row printed in the demo.",
            "Write a 150-word memo recommending MHA vs GQA vs MQA for a 7B model served at 512 context, batch 32, on one 80 GB GPU. Do the KV arithmetic with the formula from the demo before choosing."
          ]
        }
      ],
      "check": [
        "A 512-dimensional model divides projections equally among eight heads. What is the usual width per head?",
        "64",
        "8",
        "The projected channels are partitioned across heads. Each head can learn a distinct similarity pattern.",
        0
      ],
      "quiz": [
        "Multi-Head Attention",
        [
          "Scaled dot-product attention converts similarities to normalized weights and sums value vectors.",
          "Self-attention constructs queries, keys and values from the same sequence and mixes permitted values by relevance.",
          "Multiple heads learn separate projections so several relationships can be represented simultaneously."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 7,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "28": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "29": "Evaluate the arguments to MHA and call it before binding mha. Check the returned type. A function that mutates in place may return None.",
          "30": "Evaluate the arguments to mha and call it before binding (out, att). Check the returned type. A function that mutates in place may return None.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Evaluate the arguments to sum and call it before binding n_split. Check the returned type. A function that mutates in place may return None.",
          "39": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "40": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "The invariant is d_model % h == 0. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "9": "Evaluate (h, d_model // h) before assigning (self.h, self.dh). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate (nn.Linear(d_model, d_model) for _ in range(3)) before assigning (self.Wq, self.Wk, self.Wv). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to nn.Linear and call it before binding self.Wo. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate x.shape before assigning (B, T, d). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate (self.Wq(x), self.Wk(x), self.Wv(x)) before assigning (q, k, v). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate the arguments to q.view(B, T, self.h, self.dh).transpose and call it before binding q. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to k.view(B, T, self.h, self.dh).transpose and call it before binding k. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to v.view(B, T, self.h, self.dh).transpose and call it before binding v. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to F.softmax and call it before binding att. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate the arguments to (att @ v).transpose(1, 2).contiguous().view and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "25": "Return (self.Wo(y), att) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Positional Encoding",
      "definition": "Position information lets attention distinguish token order or relative distance.",
      "mins": 14,
      "tags": [
        "positional encoding",
        "sinusoidal",
        "RoPE",
        "permutation equivariance",
        "relative position"
      ],
      "blocks": [
        {
          "p": "Here is an uncomfortable fact: self-attention is <b>permutation-equivariant</b> — shuffle the input tokens and the outputs shuffle with them, unchanged in content. \"Dog bites man\" and \"man bites dog\" are literally the same computation. Attention knows WHO to look at, but not WHERE anything is. Every transformer must therefore inject order information explicitly — and the scheme you choose now decides how your model extrapolates to contexts it never saw."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Prove the problem, then fix it"
        },
        {
          "code": "import torch, torch.nn.functional as F\ntorch.manual_seed(0)\n\n# Create a 5-token sequence and shared Q/K attention weights without PE\nT, d = 5, 16\nX = torch.randn(T, d)                       # (T, d) — one sentence\n\n# a tiny attention module — the same weights for every position\nWq = torch.randn(d, d) * 0.3\n# Compute unmasked attention weights and apply to input sequence X\nWk = torch.randn(d, d) * 0.3\nattn_out = F.softmax((X @ Wq) @ (X @ Wk).T, -1) @ X     # (T, d)\n\n# Reverse token order and recompute attention output on the permuted sequence\nperm = torch.tensor([4, 3, 2, 1, 0])        # reverse the sentence\nXp = X[perm]\nattn_out_p = F.softmax((Xp @ Wq) @ (Xp @ Wk).T, -1) @ Xp\n\n# Show middle token output is identical under reversal (permutation equivariance)\nprint(\"middle token output, original order :\", [round(v, 4) for v in attn_out[2, :4].tolist()])\nprint(\"middle token output, reversed order :\", [round(v, 4) for v in attn_out_p[2, :4].tolist()])\nprint(\"identical:\", bool(torch.allclose(attn_out[2], attn_out_p[2], atol=1e-6)))\n# Explain why order is invisible to attention without positional embeddings\nprint(\"reversal leaves the middle token's neighbour SET unchanged -> attention,\")\nprint(\"which only sees sets, gives it the same output. ORDER IS INVISIBLE.\")",
          "lang": "python",
          "label": "permutation equivariance, demonstrated",
          "out": "middle token output, original order : [-0.9407, -0.7202, -0.329, -0.1816]\nmiddle token output, reversed order : [-0.9407, -0.7202, -0.329, -0.1816]\nidentical: True\nreversal leaves the middle token's neighbour SET unchanged -> attention,\nwhich only sees sets, gives it the same output. ORDER IS INVISIBLE."
        },
        {
          "h": "Sinusoidal positional encoding — the original fix"
        },
        {
          "math": "PE_{(pos,\\,2i)} = \\sin\\!\\big(pos/10000^{2i/d}\\big) \\qquad PE_{(pos,\\,2i+1)} = \\cos\\!\\big(pos/10000^{2i/d}\\big)",
          "mcap": "each dimension is a sinusoid at a different frequency: fast waves encode fine position, slow waves encode coarse position"
        },
        {
          "code": "import torch, math\n\n# Compute sin/cos positional encodings across geometric wavelengths 1..10000\ndef sinusoidal_pe(T, d):\n    pos = torch.arange(T).unsqueeze(1).float()                  # (T, 1)\n    i   = torch.arange(0, d, 2).float()                          # even dims\n    div = torch.exp(-math.log(10000.0) * i / d)                  # 1/10000^(2i/d)\n    # Allocate (T, d) table and assign sin to even dims, cos to odd dims\n    pe  = torch.zeros(T, d)\n    pe[:, 0::2] = torch.sin(pos * div)\n    pe[:, 1::2] = torch.cos(pos * div)\n    # Return positional encoding table and verify shape on (64, 32)\n    return pe\n\n# Generate (64, 32) PE table and inspect positions 0 and 1\npe = sinusoidal_pe(64, 32)\nprint(\"shape:\", tuple(pe.shape))\nprint(\"row 0 (position 0):\", [round(v, 2) for v in pe[0, :6].tolist()])\n# Print position-1 values and render ASCII heatmap across positions 0..19\nprint(\"row 1 (position 1):\", [round(v, 2) for v in pe[1, :6].tolist()])\n# ASCII heat: rows = positions 0..19, cols = dims 0..15\nprint(\"\\nPE heatmap (position down, dimension across; . low # high):\")\n# Render quantized magnitude symbol row for each sequence position\nfor t in range(20):\n    line = ''.join('#' if abs(v) > 0.6 else ('+' if abs(v) > 0.2 else '.')\n                   for v in pe[t, :16])\n    print(f\"  pos {t:2d} |{line}\")",
          "lang": "python",
          "label": "sinusoidal PE — implement and visualize",
          "out": "shape: (64, 32)\nrow 0 (position 0): [0.0, 1.0, 0.0, 1.0, 0.0, 1.0]\nrow 1 (position 1): [0.84, 0.54, 0.53, 0.85, 0.31, 0.95]\n\nPE heatmap (position down, dimension across; . low # high):\n  pos  0 |.#.#.#.#.#.#.#.#\n  pos  1 |#++#+#.#.#.#.#.#\n  pos  2 |#+#++#+#.#.#.#.#\n  pos  3 |.##.#++#+#.#.#.#\n  pos  4 |#####+##+#+#.#.#\n  pos  5 |#++##.##+#+#.#.#\n  pos  6 |+#+##+#++#+#.#.#\n  pos  7 |#####+#+##+#+#.#\n  pos  8 |#.#++##.##+#+#.#\n  pos  9 |+##++##.##+#+#.#\n  pos 10 |+###.##+#++#+#.#\n  pos 11 |#..#+##+#++#+#.#\n  pos 12 |+#+####+#+##+#+#\n  pos 13 |+##+#+###+##+#+#\n  pos 14 |#.#.#+###.##+#+#\n  pos 15 |###+#.+##.##+#+#\n  pos 16 |+#+##++##.##+#+#\n  pos 17 |#+.###.##.#++#+#\n  pos 18 |####+#.##+#++#+#\n  pos 19 |.##++#+##+#++#+#"
        },
        {
          "fig": {
            "t": "the sinusoidal wave pattern",
            "cap": "Left dims oscillate fast (fine-grained position), right dims oscillate slowly (coarse position). Together they form a unique fingerprint per position — and the pattern continues past anything seen in training.",
            "svg": "<svg viewBox=\"0 0 880 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><rect x=\"40\" y=\"30\" width=\"800\" height=\"220\" fill=\"#050505\" stroke=\"#262626\"/><g stroke=\"#38bdf8\" fill=\"none\" stroke-width=\"1.8\"><path d=\"M 55 80 q 5 -28 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0\"/></g><g stroke=\"#a78bfa\" fill=\"none\" stroke-width=\"1.8\"><path d=\"M 55 140 q 14 -50 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0\"/></g><g stroke=\"#34d399\" fill=\"none\" stroke-width=\"1.8\"><path d=\"M 55 205 q 30 -70 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0\"/></g><g stroke=\"#f59e0b\" fill=\"none\" stroke-width=\"1.8\"><path d=\"M 55 228 q 90 -50 180 0 t 180 0 t 180 0 t 180 0\"/></g><text x=\"120\" y=\"60\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10.5\">dim 0 — fast</text><text x=\"240\" y=\"115\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"10.5\">dim 4</text><text x=\"430\" y=\"192\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"10.5\">dim 12</text><text x=\"660\" y=\"255\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"10.5\">dim 28 — slow: same phase across whole window</text><line x1=\"40\" y1=\"250\" x2=\"840\" y2=\"250\" stroke=\"#262626\"/><text x=\"80\" y=\"268\" fill=\"#9a9a9a\" font-size=\"10\">pos 0</text><text x=\"440\" y=\"268\" fill=\"#9a9a9a\" font-size=\"10\" text-anchor=\"middle\">pos ~32</text><text x=\"810\" y=\"268\" fill=\"#9a9a9a\" font-size=\"10\" text-anchor=\"end\">pos 63</text><text x=\"440\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">x-axis = position, y-offset = PE value · every row of the matrix is a unique waveform fingerprint</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The superpower: relative offsets are linear"
        },
        {
          "p": "Because each row is a sampled sinusoid, <code>PE(pos+k)</code> is a <b>linear function</b> of <code>PE(pos)</code> — a fixed 2×2 rotation matrix per frequency pair maps one to the other. The model can therefore learn \"attend k positions back\" as a linear operation, position-independently. That single property is why sinusoids beat one-hot position vectors (which encode order but make relative distance unlearnable) and why the idea evolved into RoPE, which applies that rotation to Q/K directly. The demo below shows the cousin property: cosine similarity between two positions depends ONLY on their offset."
        },
        {
          "code": "import torch, math\nimport torch.nn.functional as F\n\n# Recompute sinusoidal positional encoding matrix for offset invariance test\ndef sinusoidal_pe(T, d):\n    pos = torch.arange(T).unsqueeze(1).float()\n    i   = torch.arange(0, d, 2).float()\n    # Compute geometric frequency divisors and allocate (T, d) matrix\n    div = torch.exp(-math.log(10000.0) * i / d)\n    pe  = torch.zeros(T, d)\n    pe[:, 0::2] = torch.sin(pos * div)\n    # Fill odd embedding dimensions with cosine waves and return PE\n    pe[:, 1::2] = torch.cos(pos * div)\n    return pe\n\n# Generate (128, 64) PE matrix and test cosine similarity by relative offset\npe = sinusoidal_pe(128, 64)\nprint(\"cos-similarity depends only on the OFFSET, not absolute position:\")\nprint(\"cos(PE(0), PE(1))  :\", round(F.cosine_similarity(pe[0], pe[1],  dim=0).item(), 3))\n# Verify PE(0)·PE(40) equals PE(3)·PE(43) because both share offset 40\nprint(\"cos(PE(0), PE(40)) :\", round(F.cosine_similarity(pe[0], pe[40], dim=0).item(), 3))\nprint(\"cos(PE(3), PE(43)) :\", round(F.cosine_similarity(pe[3], pe[43], dim=0).item(), 3),\n      # Highlight shift-invariant relative offset geometry in sinusoidal PE\n      \"<- same offset 40, same similarity\")\nprint(\"same offset, same similarity: RELATIVE position is what the geometry encodes\")",
          "lang": "python",
          "label": "offset-invariance — the learnable-relative property",
          "out": "cos-similarity depends only on the OFFSET, not absolute position:\ncos(PE(0), PE(1))  : 0.966\ncos(PE(0), PE(40)) : 0.481\ncos(PE(3), PE(43)) : 0.481 <- same offset 40, same similarity\nsame offset, same similarity: RELATIVE position is what the geometry encodes"
        },
        {
          "table": {
            "head": [
              "Scheme",
              "Added or rotated",
              "Extrapolates",
              "Relative bias",
              "Seen in"
            ],
            "rows": [
              [
                "Sinusoidal (2017)",
                "added to embeddings",
                "in theory, yes",
                "learnable via linearity",
                "original Transformer"
              ],
              [
                "Learned absolute (BERT/GPT-2)",
                "added, trained as params",
                "no — hard cap",
                "implicit",
                "BERT, GPT-2"
              ],
              [
                "RoPE (2021)",
                "rotates Q/K pairs",
                "yes (with tricks)",
                "exact, multiplicative",
                "Llama, Mistral, Qwen, most modern LLMs"
              ],
              [
                "ALiBi (2021)",
                "linear bias on scores",
                "yes, smoothly",
                "distance penalty",
                "BLOOM, MPT"
              ]
            ],
            "cap": "The field converged on relative schemes — RoPE for LLMs, ALiBi for some long-context work. Absolute learned embeddings are a museum piece."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "RoPE in one paragraph (because you will be asked)"
        },
        {
          "p": "Rotary Position Embedding stops ADDING position vectors and instead <b>rotates</b> Q and K: take each 2D pair of the head dimension and rotate it by an angle proportional to position. The dot product of two rotated vectors then depends only on the <b>angle difference</b> — i.e. q·k automatically encodes relative distance, exactly, with no learned parameters. Attention scores literally become functions of (content, relative offset). Context extension tricks (Position Interpolation, NTK-aware scaling, YaRN) are all just <b>rescaling the rotation angles</b> — a 4k-trained Llama model reaches 128k context by bending frequencies, not retraining. When you read \"long-context LLM\", you are reading RoPE engineering."
        },
        {
          "iq": [
            {
              "q": "Why can't the transformer learn order implicitly, like an RNN does?",
              "a": "An RNN consumes tokens sequentially, so position is implicit in the computation order. Attention consumes the whole set in parallel — it is a set-to-set map (permutation-equivariant by construction: permute inputs, outputs permute identically). No amount of training changes a structural property; order MUST enter through the data (position-augmented embeddings) or the operations (RoPE-style rotations, ALiBi biases). The demo above proves the blind spot directly."
            },
            {
              "q": "What exactly does sinusoidal PE guarantee, and what does it merely hope for?",
              "a": "Guarantees: uniqueness per position (different frequencies → distinct fingerprints), bounded values, and exact linear relative-offset structure. Hopes: that the model USES the linear structure — nothing forces it to; learned absolute embeddings empirically perform the same at fixed context. The sinusoid's real advantage is principled extrapolation (pattern continues past trained positions), though quality degrades far out-of-distribution unless combined with RoPE-style techniques."
            },
            {
              "q": "Explain RoPE's core trick in one sentence and then say why it beat additive schemes.",
              "a": "Rotate each 2D component pair of q and k by an angle θ·pos; their dot product then depends only on θ·(pos_i − pos_j), the relative offset. It beat additive schemes because the relative-position signal is EXACT and multiplicative (not something the network must approximate from absolute codes), extrapolation is controlled by tuning angles rather than retraining, and it requires no extra parameters or added dimensions."
            },
            {
              "q": "Your BERT-style model must handle 512-token inputs, but production sends 600. What are your options, ranked?",
              "a": "1) Truncate/window — safe, loses tail content; fine for classification, bad for retrieval. 2) Sliding windows + pooling (Longformer-style) — keeps architecture, changes attention pattern. 3) Position interpolation on learned embeddings — unreliable, learned tables have no out-of-range meaning. 4) Best real fix: switch to a relative scheme (RoPE/ALiBi backbone) which extrapolates by construction. Also flag: don't just extend the learned table randomly — those rows were never trained."
            },
            {
              "q": "Attention is permutation-equivariant. Is the FULL transformer block permutation-equivariant too?",
              "a": "The attention sublayer is; the position-wise FFN is (applied per token independently); residuals are. So a transformer WITHOUT positional information is an expensive set network — the Deep Sets result in disguise. The moment you add absolute PE (a per-position vector) or RoPE (position-dependent rotation), equivariance is deliberately broken and \"token at slot 3\" becomes distinguishable from \"token at slot 5\". That asymmetry is not a bug — it is the entire point of positional encoding."
            }
          ]
        },
        {
          "hw": [
            "Extend the heatmap demo to 128 positions and 64 dims and print it in chunks. Verify by eye: (i) every row differs, (ii) the fast dims (left) cycle, (iii) slow dims (right) barely move across the window. Then assert uniqueness programmatically: min pairwise cosine distance between any two rows > 0.",
            "Implement the linear-offset claim: for each frequency pair (sin_i, cos_i), derive the 2×2 rotation R_i with PE(pos+k)_pair = R_i @ PE(pos)_pair. Verify numerically for k = 1, 3, 7 at several positions — max abs error should be float noise.",
            "Train the tiny next-token block from transformers:2 with NO positional information, then with sinusoidal PE added to inputs. Report both losses. The gap you see is the measurable value of knowing word order.",
            "Implement RoPE for a single head (rotate q and k in 2D pairs by angle pos·θ_i, θ_i = 10000^(-2i/d)). Verify: (a) attention score q_i·k_j is unchanged when you shift BOTH positions by +5, (b) it changes when you move only one. Two asserts, then explain in one comment why (a) is the property that matters."
          ]
        }
      ],
      "check": [
        "Unmasked self-attention has no position signals. What happens if you permute the input rows?",
        "Outputs permute correspondingly",
        "The original order is recovered",
        "Shared projections and pairwise attention are permutation equivariant. Position signals distinguish order.",
        1
      ],
      "quiz": [
        "Positional Encoding",
        [
          "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information.",
          "Byte-pair encoding learns reusable token pieces by repeatedly merging frequent adjacent pairs.",
          "Position information lets attention distinguish token order or relative distance."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate (5, 16) before assigning (T, d). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute torch.randn(d, d) and 0.3 before applying Mult. Track units or tensor dimensions, then write the result beside Wq.",
          "10": "Compute torch.randn(d, d) and 0.3 before applying Mult. Track units or tensor dimensions, then write the result beside Wk.",
          "11": "Compute F.softmax(X @ Wq @ (X @ Wk).T, -1) and X before applying MatMult. Track units or tensor dimensions, then write the result beside attn_out.",
          "14": "Evaluate the arguments to torch.tensor and call it before binding perm. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate X[perm] before assigning Xp. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Compute F.softmax(Xp @ Wq @ (Xp @ Wk).T, -1) and Xp before applying MatMult. Track units or tensor dimensions, then write the result beside attn_out_p.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Encoder & Decoder",
      "definition": "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information.",
      "mins": 16,
      "tags": [
        "encoder decoder",
        "residual stream",
        "layer norm",
        "FFN",
        "cross attention"
      ],
      "blocks": [
        {
          "p": "Attention moves information BETWEEN tokens; the rest of the transformer block is the plumbing that makes 100 stacked layers trainable: <b>residual connections</b> (a clean gradient highway through the stack), <b>LayerNorm</b> (keeps every layer's output scale stable), and a <b>position-wise FFN</b> (the \"thinking\" layer where tokens are transformed individually). Assemble attention + FFN + residuals + norm and you have a block you can stack to GPT scale."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The block, anatomized"
        },
        {
          "math": "x \\;\\to\\; x + \\mathrm{MHA}(\\mathrm{LN}(x)) \\;\\to\\; x + \\mathrm{FFN}(\\mathrm{LN}(x))",
          "mcap": "pre-norm (modern default): norm INSIDE the branch, residual path stays clean — trains stably at 100+ layers where post-norm (2017 paper) needed warmup tricks"
        },
        {
          "fig": {
            "t": "encoder-decoder, the whole machine",
            "cap": "Encoder: bidirectional self-attention. Decoder: causal self-attention + cross-attention into encoder outputs + FFN. Residual arrows are the gradient highways.",
            "svg": "<svg viewBox=\"0 0 880 420\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar4\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"220\" y=\"30\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">ENCODER (bidirectional)</text><text x=\"640\" y=\"30\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">DECODER (causal + cross)</text><rect x=\"110\" y=\"50\" width=\"220\" height=\"44\" rx=\"9\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"220\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Multi-Head Self-Attention</text><text x=\"220\" y=\"84\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">sees ALL positions</text><rect x=\"110\" y=\"124\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"220\" y=\"149\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">FFN (d → 4d → d)</text><rect x=\"110\" y=\"194\" width=\"220\" height=\"44\" rx=\"9\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"220\" y=\"212\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Multi-Head Self-Attention</text><text x=\"220\" y=\"228\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">× N layers (6 in paper, 96 in GPT-3)</text><rect x=\"110\" y=\"268\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"220\" y=\"293\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">FFN</text><rect x=\"530\" y=\"50\" width=\"220\" height=\"44\" rx=\"9\" fill=\"#101010\" stroke=\"#f87171\" stroke-width=\"1.4\"/><text x=\"640\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Masked Self-Attention</text><text x=\"640\" y=\"84\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">causal: only past positions</text><rect x=\"530\" y=\"124\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#f59e0b\" stroke-width=\"1.4\"/><text x=\"640\" y=\"149\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">CROSS-Attention</text><rect x=\"530\" y=\"194\" width=\"220\" height=\"44\" rx=\"9\" fill=\"#101010\" stroke=\"#f87171\" stroke-width=\"1.4\"/><text x=\"640\" y=\"212\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">Masked Self-Attention</text><text x=\"640\" y=\"228\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">× N layers</text><rect x=\"530\" y=\"268\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"640\" y=\"293\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">FFN</text><rect x=\"110\" y=\"345\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#6b7280\" stroke-width=\"1.2\"/><text x=\"220\" y=\"370\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">input embeddings + PE</text><rect x=\"530\" y=\"345\" width=\"220\" height=\"40\" rx=\"9\" fill=\"#101010\" stroke=\"#6b7280\" stroke-width=\"1.2\"/><text x=\"640\" y=\"370\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">output embeddings (shifted) + PE</text><line x1=\"220\" y1=\"345\" x2=\"220\" y2=\"312\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"220\" y1=\"268\" x2=\"220\" y2=\"242\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"220\" y1=\"194\" x2=\"220\" y2=\"168\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"220\" y1=\"124\" x2=\"220\" y2=\"98\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"640\" y1=\"345\" x2=\"640\" y2=\"312\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"640\" y1=\"268\" x2=\"640\" y2=\"242\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"640\" y1=\"194\" x2=\"640\" y2=\"168\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><line x1=\"640\" y1=\"124\" x2=\"640\" y2=\"98\" stroke=\"#6b7280\" stroke-width=\"1.4\" marker-end=\"url(#ar4)\"/><path d=\"M 330 144 C 420 144, 460 149, 525 149\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"425\" y=\"136\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"10\">encoder memory (K, V)</text><text x=\"425\" y=\"400\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">cross-attention: Q from decoder stream, K and V from encoder stream — the translation bridge</text></svg>"
          }
        },
        {
          "h": "Build the block — residuals, norm, FFN, shapes printed"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\ntorch.manual_seed(0)\n\nclass Block(nn.Module):\n    \"\"\"one pre-norm transformer block (the GPT/Llama atom)\"\"\"\n    # Allocate pre-attention LayerNorm, MHA, pre-FFN LayerNorm, and 4x GELU FFN\n    def __init__(self, d, h):\n        super().__init__()\n        self.ln1 = nn.LayerNorm(d)\n        # Configure MultiheadAttention and 4x-width GELU feed-forward sublayer\n        self.mha = nn.MultiheadAttention(d, h, batch_first=True)\n        self.ln2 = nn.LayerNorm(d)\n        self.ffn = nn.Sequential(nn.Linear(d, 4*d), nn.GELU(), nn.Linear(4*d, d))\n    # Apply LayerNorm before attention and add skip connection x + a\n    def forward(self, x, mask=None):\n        a, _ = self.mha(self.ln1(x), self.ln1(x), self.ln1(x),\n                        attn_mask=mask, need_weights=False)\n        x = x + a                                  # residual 1: stream stays intact\n        # Apply LayerNorm before FFN and add second residual skip connection\n        x = x + self.ffn(self.ln2(x))              # residual 2\n        return x\n\n# Run a (4, 10, 64) batch through Block to verify shape invariance\nd, T, B = 64, 10, 4\nx = torch.randn(B, T, d)\nblk = Block(d, h=8)\n# Print input/output shapes to confirm residual block preserves dimensions\nprint(\"input :\", tuple(x.shape))\nh1 = blk(x)\nprint(\"output:\", tuple(h1.shape), \"- identical shape -> stack as many as you want\")\n\n# prove the residual highway: perturb input, output moves ~1:1\n# Perturb token 0 by +10 and confirm perturbation propagates ~1:1 through residual\nx2 = x.clone(); x2[:, 0] += 10.0\ndelta = (blk(x2) - blk(x))[:, 0].norm() / (x2 - x)[:, 0].norm()\nprint(f\"input perturbation passes through at factor {delta:.2f} (residual ≈ 1:1)\")",
          "lang": "python",
          "label": "a block you can stack to the moon",
          "out": "input : (4, 10, 64)\noutput: (4, 10, 64) - identical shape -> stack as many as you want\ninput perturbation passes through at factor 1.00 (residual ≈ 1:1)"
        },
        {
          "p": "The last line matters more than it looks: perturb the input and the output moves almost one-to-one — that is the <b>residual stream</b> in action. Information (and gradients) flow through the skip connection essentially unimpeded; each sublayer only ADDS a small edit. That is why 100-layer transformers train where 100-layer plain nets died (nn:6, resnets in cnn:4 — same idea, same reason)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Decoder specifics: causal mask + cross-attention"
        },
        {
          "code": "import torch, torch.nn as nn\ntorch.manual_seed(0)\n\n# Create dummy encoder memory, decoder inputs, and upper-triangular causal mask\nd, T = 64, 10\nenc = torch.randn(2, T, d)          # encoder memory\ndec_in = torch.randn(2, T, d)       # decoder inputs (shifted right)\n\n# Construct causal mask (-inf above main diagonal) and MHA layers\ncausal = torch.triu(torch.full((T, T), float('-inf')), diagonal=1)\n\nself_attn  = nn.MultiheadAttention(d, 8, batch_first=True)\ncross_attn = nn.MultiheadAttention(d, 8, batch_first=True)\n\n# 1) masked self-attention: decoder looks at its own PAST only\n# Run causal self-attention where decoder tokens attend only to past/self\nsa, _ = self_attn(dec_in, dec_in, dec_in, attn_mask=causal)\n\n# 2) cross-attention: Q from decoder, K and V from ENCODER memory\n# Run cross-attention with queries from decoder and keys/values from encoder\nxa, w = cross_attn(sa, enc, enc, need_weights=True)\n\nprint(\"self-attn out  :\", tuple(sa.shape), \"(masked: token t saw 0..t)\")\n# Inspect cross-attention output shape and (B, T_dec, T_enc) routing weights\nprint(\"cross-attn out :\", tuple(xa.shape))\nprint(\"cross-attn weights:\", tuple(w.shape), \"- each decoder position scores all T encoder slots\")\nprint(f\"row 3 avg weight: {w[1, 3].mean().item():.3f} (uniform-ish at init — learns to focus)\")",
          "lang": "python",
          "label": "the two decoder attentions, in code",
          "out": "self-attn out  : (2, 10, 64) (masked: token t saw 0..t)\ncross-attn out : (2, 10, 64)\ncross-attn weights: (2, 10, 10) - each decoder position scores all T encoder slots\nrow 3 avg weight: 0.100 (uniform-ish at init — learns to focus)"
        },
        {
          "table": {
            "head": [
              "Family",
              "Attention used",
              "Pretraining",
              "Best at",
              "Examples"
            ],
            "rows": [
              [
                "Encoder-only",
                "bidirectional self-attn",
                "masked tokens (MLM)",
                "understanding: classify, NER, embed",
                "BERT, RoBERTa, DeBERTa"
              ],
              [
                "Decoder-only",
                "causal self-attn",
                "next-token (CLM)",
                "generation: chat, code, reasoning",
                "GPT-x, Llama, Mistral, Qwen"
              ],
              [
                "Enc-Dec",
                "bi-enc + cross-attn",
                "seq → seq targets",
                "transform A→B: translate, summarize, ASR",
                "T5, Whisper, original Transformer"
              ]
            ],
            "cap": "One block set, three wiring choices. Modern LLMs are decoder-only; encoders live inside embedders; enc-dec owns conditional generation."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Build GPT's skeleton — 25 lines, forward pass included"
        },
        {
          "code": "import torch, torch.nn as nn\ntorch.manual_seed(0)\n\n# compact Block redefined so this block runs standalone\n# Define pre-norm Transformer Block inline for standalone MiniGPT execution\nclass Block(nn.Module):\n    def __init__(self, d, h):\n        super().__init__()\n        # Allocate LayerNorms, MultiheadAttention, and 4x GELU FFN\n        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)\n        self.mha = nn.MultiheadAttention(d, h, batch_first=True)\n        self.ffn = nn.Sequential(nn.Linear(d, 4*d), nn.GELU(), nn.Linear(4*d, d))\n    # Run pre-norm masked MHA and residual FFN updates\n    def forward(self, x, mask=None):\n        a, _ = self.mha(self.ln1(x), self.ln1(x), self.ln1(x),\n                        attn_mask=mask, need_weights=False)\n        # Add attention skip connection and residual FFN output\n        x = x + a\n        return x + self.ffn(self.ln2(x))\n\n# Build causal decoder-only LM with token embeddings, learned PE, and L blocks\nclass MiniGPT(nn.Module):\n    def __init__(self, V=64, d=128, h=4, L=4, T=32):\n        super().__init__()\n        # Store context limit T, token/pos embeddings, and L stacked blocks\n        self.T = T\n        self.emb = nn.Embedding(V, d)\n        self.pos = nn.Parameter(torch.randn(1, T, d) * 0.02)   # learned PE\n        # Instantiate block stack, final LayerNorm, and vocab projection head\n        self.blocks = nn.ModuleList([Block(d, h) for _ in range(L)])\n        self.lnf = nn.LayerNorm(d)\n        self.head = nn.Linear(d, V)\n        # Register upper-triangular causal mask as a non-trainable buffer\n        mask = torch.triu(torch.full((T, T), float('-inf')), 1)\n        self.register_buffer('mask', mask)\n    def forward(self, ids):\n        # Sum token + position embeddings, run causal blocks, and project to vocab logits\n        B, T = ids.shape\n        x = self.emb(ids) + self.pos[:, :T]\n        for blk in self.blocks:\n            # Apply causal block stack and project final hidden states to logits\n            x = blk(x, mask=self.mask[:T, :T])\n        return self.head(self.lnf(x))                          # (B, T, V) logits\n\n# Instantiate MiniGPT and compute next-token logits on random token IDs\nm = MiniGPT()\nids = torch.randint(0, 64, (2, 32))\nlogits = m(ids)\n# Count total parameters and run causal invariance verification\nn_params = sum(p.numel() for p in m.parameters())\nprint(\"logits:\", tuple(logits.shape), \"| params:\", f\"{n_params:,}\")\n# Test causal invariance by perturbing future token positions >= 8\nprint(\"causal check — are positions 0-4 unchanged when future tokens change?\")\nwith torch.no_grad():\n    # Overwrite tokens >= 8 and assert positions 0..4 remain numerically identical\n    ids2 = ids.clone(); ids2[:, 8:] = 0\n    same = torch.allclose(m(ids)[0, :5], m(ids2)[0, :5], atol=1e-5)\nprint(\"  yes:\", same, \"- the mask makes parallel training exactly equal to sequential generation\")",
          "lang": "python",
          "label": "the GPT skeleton — causal, stacked, ready to pretrain",
          "out": "logits: (2, 32, 64) | params: 813,888\ncausal check — are positions 0-4 unchanged when future tokens change?\n  yes: True - the mask makes parallel training exactly equal to sequential generation"
        },
        {
          "p": "Read that back and let it land: <b>embeddings + positional table + 4 masked blocks + one output head = a language model</b>. Swap the 814k parameters for 70 billion, the 4 layers for 80, the toy corpus for a trillion tokens, and you have Llama. The remaining levels of this book are \"just\" scaling, data, and alignment — the architecture is now completely in your hands."
        },
        {
          "iq": [
            {
              "q": "Pre-norm vs post-norm — what changed and why did everyone switch?",
              "a": "2017 paper: norm AFTER the residual add (post-norm) — layer outputs grow with depth, needing learning-rate warmup to survive. GPT-2 onward: norm INSIDE each branch (pre-norm), leaving the residual path as a clean, unnormalized identity highway from input to output. Gradients reach layer 1 from layer 100 without attenuation, deep stacks train without warmup, and final LayerNorm fixes the unnormalized output. Post-norm trains slightly better at shallow depth; pre-norm is the only sane choice deep."
            },
            {
              "q": "Why is the FFN 4× wider, and what does it actually DO?",
              "a": "The attention layer MIXES information across tokens (communication); the FFN PROCESSES each token independently (computation) — d → 4d → d with a nonlinearity gives each token room to transform the information just gathered. The 4× is empirical scaling (GPT-3 uses 4×; Llama uses SwiGLU at 8/3·d with gated units). Mechanistically FFNs act as key-value memories: rows match patterns, project stored facts back. ~2/3 of transformer parameters live here."
            },
            {
              "q": "Cross-attention vs self-attention — same function, what differs?",
              "a": "Only the source of Q, K, V. Self: all three from one sequence (mixing within). Cross: Q from the decoder stream, K and V from encoder memory — every decoder position queries every encoder position. That asymmetry IS conditional generation: \"given this source, produce that target\". Whisper (speech→text), T5 (text→text) and translation all route meaning through this one bridge; decoder-only chat models drop it entirely."
            },
            {
              "q": "Why are decoder input embeddings shifted right during training?",
              "a": "Teacher forcing: to train next-token prediction in ONE parallel pass, feed positions 0..T-1 of the TARGET and ask each position to predict the NEXT token. Position i's logits correspond to predicting token i+1 — the shift aligns targets with inputs. The causal mask guarantees position i cannot see its own answer or later ones, so the parallel pass is leak-free and equals the sequential inference computation. Without the shift, you would train position i to copy token i."
            },
            {
              "q": "Where exactly do gradients flow in a pre-norm block, and what could still break at depth?",
              "a": "Gradients take the residual identity path additively: d(output)/d(input) ≈ I + Σ sublayer Jacobians — the identity term dominates, so signal survives depth. What still breaks: attention entropy collapse (scores saturate → dead heads), FFN dead neurons at bad LR, and residual-stream norm growth with depth (mitigated by final LN; some architectures rescale residual branches by 1/√(2L)). Depth is now limited by memory and compute, not gradient survival."
            }
          ]
        },
        {
          "hw": [
            "Extend MiniGPT from 4 to 8 blocks and 128 to 256 dims; verify parameter count scales ~4× per doubling and that the causal check still passes. Then REMOVE all LayerNorms and try to train 100 steps on a synthetic copy task — report what happens to loss and explain via the residual/norm discussion.",
            "In the cross-attention demo, print the FULL weight matrix (10×10) for one example at init. Then create a fake \"alignment\": make encoder token 3 semantically identical to decoder token 7 (same vector + noise) and re-run — does cross-attention route weight there? What does this tell you about QK matching?",
            "Benchmark your Block vs torch's nn.TransformerEncoderLayer on speed and parameter count at d=256, T=128. Report both, and name two implementation details the optimized version adds (hint: fused ops, fast path for inference).",
            "Implement post-norm as a variant of Block (norm after the residual add), train BOTH on the copy task for 2,000 steps at depth 12, and plot (or tabulate) final losses. Write 100 words on which one you would ship and why."
          ]
        }
      ],
      "check": [
        "A translator’s decoder needs information from the source encoder. Where do cross-attention keys and values come from?",
        "Encoder outputs",
        "Future target tokens",
        "Decoder queries select from source representations. Future targets must stay hidden from causal self-attention.",
        1
      ],
      "quiz": [
        "Encoder & Decoder",
        [
          "Scaled dot-product attention converts similarities to normalized weights and sums value vectors.",
          "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information.",
          "Self-attention constructs queries, keys and values from the same sequence and mixes permitted values by relevance."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 8,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Evaluate (64, 10, 4) before assigning (d, T, B). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to Block and call it before binding blk. Check the returned type. A function that mutates in place may return None.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Evaluate the arguments to blk and call it before binding h1. Check the returned type. A function that mutates in place may return None.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Update x2[:, 0] using 10.0. Compare before and after. Mutable objects may also change through another reference.",
          "34": "Compute (blk(x2) - blk(x))[:, 0].norm() and (x2 - x)[:, 0].norm() before applying Div. Track units or tensor dimensions, then write the result beside delta.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Evaluate the arguments to nn.LayerNorm and call it before binding self.ln1. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to nn.MultiheadAttention and call it before binding self.mha. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to nn.LayerNorm and call it before binding self.ln2. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to nn.Sequential and call it before binding self.ffn. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to self.mha and call it before binding (a, _). Check the returned type. A function that mutates in place may return None.",
          "17": "Compute x and a before applying Add. Track units or tensor dimensions, then write the result beside x.",
          "19": "Compute x and self.ffn(self.ln2(x)) before applying Add. Track units or tensor dimensions, then write the result beside x.",
          "20": "Return x to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "BERT vs GPT",
      "definition": "BERT-style training reconstructs masked content from both sides. GPT-style training predicts following tokens causally.",
      "mins": 15,
      "tags": [
        "BERT",
        "GPT",
        "MLM",
        "CLM",
        "encoder vs decoder"
      ],
      "blocks": [
        {
          "p": "Same blocks, one difference — <b>what the mask hides during pretraining</b>. BERT sees the whole sentence with 15% of tokens blanked and must guess them (bidirectional). GPT sees only the past and must predict the next token (autoregressive). That single choice forks the entire field into \"understanding\" models and \"generation\" models — and in 2025 the fork mostly collapsed back into decoder-only. Knowing both objectives is still essential: embedders (RAG, search) are BERT's children."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two objectives side by side"
        },
        {
          "table": {
            "head": [
              "Property",
              "BERT (encoder-only)",
              "GPT (decoder-only)"
            ],
            "rows": [
              [
                "Attention",
                "bidirectional — every token sees all",
                "causal — token t sees 0..t"
              ],
              [
                "Objective",
                "Masked LM: fill the blanks",
                "CLM: predict next token"
              ],
              [
                "Training signal",
                "15% of tokens per sequence",
                "every token (T-1 predictions)"
              ],
              [
                "Output use",
                "contextual embeddings + task heads",
                "generate token by token"
              ],
              [
                "Naturally good at",
                "classification, NER, QA extraction, embeddings",
                "chat, code, reasoning, any generation"
              ],
              [
                "Inference pattern",
                "ONE forward pass over the input",
                "T sequential steps (+ KV cache)"
              ],
              [
                "Modern descendants",
                "sentence-transformers, E5, embedders in RAG",
                "GPT-4, Llama, Mistral, everything"
              ]
            ],
            "cap": "One architecture, two masks, two industries."
          }
        },
        {
          "math": "\\mathcal{L}_{\\mathrm{MLM}} = -\\frac{1}{|M|}\\sum_{i \\in M} \\log P(x_i \\mid x_{\\setminus M}) \\qquad \\mathcal{L}_{\\mathrm{CLM}} = -\\sum_{t=1}^{T-1} \\log P(x_{t+1} \\mid x_{1..t})",
          "mcap": "MLM scores only the masked subset M; CLM scores every position — 15% vs ~100% signal per pass is one reason GPT scales so well"
        },
        {
          "h": "Feel the causal mask doing the work"
        },
        {
          "code": "import torch, torch.nn.functional as F\ntorch.manual_seed(0)\n\n# Generate random 6x6 token-pair score matrix\nT = 6\nscores = torch.randn(T, T)                       # token-to-token scores\n\n# --- BERT-style: no mask, everyone sees everything ---\n# Compare unmasked bidirectional softmax (BERT) vs causal masked softmax (GPT)\np_bidir = F.softmax(scores, dim=-1)\n# --- GPT-style: causal mask ---\ncausal = torch.triu(torch.full((T, T), float('-inf')), diagonal=1)\np_clm = F.softmax(scores + causal, dim=-1)\n\n# Print attention row 2 under both regimes and verify future weights are 0 in GPT\nprint(\"BERT attention row 2 (sees 0..5):\", [round(v, 2) for v in p_bidir[2].tolist()])\nprint(\"GPT  attention row 2 (sees 0..2):\", [round(v, 2) for v in p_clm[2].tolist()])\nfuture = torch.triu(torch.ones(T, T, dtype=torch.bool), 1)\n# Assert all upper-triangular future entries equal exact zero in causal attention\nprint(\"future weights exactly 0:\", bool((p_clm[future] == 0).all()))\nprint()\nprint(\"BERT's 'bank' in 'river bank money' sees BOTH neighbours;\")\n# Contrast bidirectional context access against autoregressive uncertainty\nprint(\"GPT predicting after 'river bank' has NEVER seen 'money' - it must\")\nprint(\"keep its belief open until the future arrives. Objectives, not capacity.\")",
          "lang": "python",
          "label": "one mask = two different worlds",
          "out": "BERT attention row 2 (sees 0..5): [0.13, 0.39, 0.35, 0.09, 0.03, 0.02]\nGPT  attention row 2 (sees 0..2): [0.15, 0.45, 0.4, 0.0, 0.0, 0.0]\nfuture weights exactly 0: True\n\nBERT's 'bank' in 'river bank money' sees BOTH neighbours;\nGPT predicting after 'river bank' has NEVER seen 'money' - it must\nkeep its belief open until the future arrives. Objectives, not capacity."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Train a tiny BERT — MLM from scratch"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\ntorch.manual_seed(0)\n\nV, d, T = 16, 48, 8\n# Generate 256 modular arithmetic sequences so masked tokens are predictable\n# structured corpus: arithmetic sequences (base + step*t) % V, so a masked\n# token is INFERABLE from its neighbours — exactly what bidirectional attention\n# is for. Random tokens would give the model nothing to learn.\nbase = torch.randint(0, V, (256,))\n# Compute (base + step * t) mod V sequences and reserve V as [MASK]\nstep = torch.randint(1, 4, (256,)).float()\ncorpus = ((base[:, None] + step[:, None] * torch.arange(T)[None, :]) % V).long()\nMASK_ID = V                                     # [MASK] token id\n\n# Define bidirectional TransformerEncoder with vocabulary extended by [MASK]\nclass MiniBERT(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.emb = nn.Embedding(V + 1, d)       # +1 for [MASK]\n        # Add learned positional embeddings and 2-layer pre-norm TransformerEncoder\n        self.pos = nn.Parameter(torch.randn(1, T, d) * 0.02)\n        layer = nn.TransformerEncoderLayer(d, 4, dim_feedforward=4*d,\n                                           batch_first=True, norm_first=True)\n        # Stack 2 encoder layers and add linear MLM prediction head\n        self.enc = nn.TransformerEncoder(layer, 2, enable_nested_tensor=False)\n        self.head = nn.Linear(d, V)             # predict ORIGINAL ids only\n    def forward(self, ids):\n        # Embed input IDs + positions, encode bidirectionally, and project to logits\n        return self.head(self.enc(self.emb(ids) + self.pos[:, :ids.size(1)]))\n\n# Initialize MiniBERT and Adam optimizer for masked language modeling\nmodel = MiniBERT()\nopt = torch.optim.Adam(model.parameters(), lr=3e-3)\n\nfor step_i in range(1200):\n    # Sample 32-sequence mini-batch and mask 15% of tokens with [MASK]\n    ids = corpus[torch.randint(0, len(corpus), (32,))]\n    labels = ids.clone()\n    mask_pos = torch.rand(ids.shape) < 0.15     # mask 15% (BERT recipe)\n    ids[mask_pos] = MASK_ID\n    # Compute cross-entropy strictly on the masked token positions and step Adam\n    logits = model(ids)\n    loss = F.cross_entropy(logits[mask_pos], labels[mask_pos])\n    opt.zero_grad(); loss.backward(); opt.step()\n\n# Report final MLM loss vs ln(V) random baseline and masked-token accuracy\nprint(f\"final MLM loss: {loss.item():.3f}  (random baseline = ln(V) = {torch.log(torch.tensor(float(V))):.2f})\")\nacc = (logits[mask_pos].argmax(-1) == labels[mask_pos]).float().mean()\nprint(f\"masked-token accuracy: {acc:.2%}\")\n# Highlight that bidirectional neighbors let BERT recover interior masks\nprint(\"bidirectional context is the signal: the masked token is recovered\")\nprint(\"from LEFT and RIGHT neighbours — the causal mask could never do this\")",
          "lang": "python",
          "label": "MiniBERT: 15% masking, left+right context",
          "out": "final MLM loss: 0.607  (random baseline = ln(V) = 2.77)\nmasked-token accuracy: 79.55%\nbidirectional context is the signal: the masked token is recovered\nfrom LEFT and RIGHT neighbours — the causal mask could never do this"
        },
        {
          "p": "Two details worth engineering respect. <b>Signal density</b>: CLM extracts T−1 predictions from one pass; MLM scores only the masked 15% — per FLOP, autoregressive training extracts ~6× more signal, one quiet reason GPT-style pretraining won the scaling era. <b>The 80/10/10 trick</b>: real BERT replaces masked tokens with [MASK] 80% of the time, a random token 10%, and keeps the true token 10% — otherwise the model learns \"output slots only exist at [MASK] positions\" and produces degraded representations when fine-tuned on unmasked inputs."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The modern answer: decoder-only, adapt everything"
        },
        {
          "p": "Post-2020 the industry converged on <b>decoder-only</b>: one objective (CLM), maximal signal density, one inference path — and task adaptation via <b>prompting</b> instead of task-specific heads. BERT survives inside the stack: every RAG system's retriever is a BERT-style embedder scoring query-to-chunk similarity, rerankers are cross-encoders (bidirectional scoring of pairs), and Whisper's encoder half is bidirectional. So the honest 2025 mental model: <b>decoder-only for generation and reasoning; encoder-only as the index/understanding layer around it.</b> Interview answers that respect both ages well."
        },
        {
          "code": "# the RAG pattern: WHERE BERT's children live today (pure-torch sketch)\nimport torch, torch.nn.functional as F\ntorch.manual_seed(0)\n\n# Simulate a sentence-transformer by mean-pooling and L2-normalizing token vectors\ndef embed(token_ids, d=32):\n    \"\"\"stand-in for a sentence-transformer: mean-pooled encoder output\"\"\"\n    x = torch.randn(len(token_ids), d)            # per-token encoder output\n    v = x.mean(0)                                 # pool -> one vector per text\n    return F.normalize(v, dim=-1)                 # cosine-ready\n\n# Create mock token sequences for three documents and one search query\ndocs = {\"gpu\": torch.randint(0, 99, (8,)), \"cpu\": torch.randint(0, 99, (8,)),\n        \"ram\": torch.randint(0, 99, (8,))}\nquery = torch.randint(0, 99, (8,))                # stand-in for \"graphics card\"\n\n# Embed documents and query into unit-norm vectors and nudge 'gpu' closer to query\nD  = {k: embed(v) for k, v in docs.items()}\nqv = embed(query)\n# in a REAL embedder, semantic similarity comes from training; here we nudge\n# the gpu vector so the retrieval structure is visible in the output\nD[\"gpu\"] = F.normalize(D[\"gpu\"] * 0.85 + F.normalize(torch.ones(32), dim=0) * 0.15, dim=-1)\n\n# Rank documents by cosine dot product and summarize BERT-based RAG retrieval\nsims = {k: float((qv @ v).item()) for k, v in D.items()}\nfor k, s in sorted(sims.items(), key=lambda kv: -kv[1]):\n    print(f\"  {k:>4}  cos={s:+.3f}\")\n# Explain bi-encoder retriever vs cross-encoder reranker roles in RAG\nprint(\"retriever = encoder embeddings + cosine; reranker = cross-encoder scoring;\")\nprint(\"both are BERT-lineage models serving a GPT-lineage generator\")",
          "lang": "python",
          "label": "the embedding layer of every RAG system",
          "out": "   gpu  cos=+0.343\n   ram  cos=-0.064\n   cpu  cos=-0.238\nretriever = encoder embeddings + cosine; reranker = cross-encoder scoring;\nboth are BERT-lineage models serving a GPT-lineage generator"
        },
        {
          "iq": [
            {
              "q": "Why does BERT need the 80/10/10 masking scheme instead of always using [MASK]?",
              "a": "If masked positions always carry [MASK], the encoder learns representations that only exist in pretraining's artificial state — fine-tuning inputs (no [MASK]) are out-of-distribution, and the model cannot produce per-token representations for real text. 80% [MASK] teaches the fill-in task, 10% random tokens force the model to distrust the token itself and rely on context, 10% unchanged keeps representations calibrated for unmasked inputs. It is a domain-adaptation hack that made bidirectional pretraining transferable."
            },
            {
              "q": "Why did GPT-style pretraining win the scaling race? Give the signal-density argument.",
              "a": "CLM extracts a training signal at EVERY position (T−1 next-token predictions per sequence); MLM scores only the masked ~15%, spending 85% of compute on forward passes with no local loss. Per FLOP, CLM delivers ~6× more gradient-bearing predictions. Add that CLM needs no mask heuristics, matches inference-time generation exactly, and unifies every task into \"continue the text\", and decoder-only becomes the obvious scaling bet."
            },
            {
              "q": "When would you still choose BERT-style in 2025, concretely?",
              "a": "Three production slots: (1) embeddings for retrieval/RAG — bidirectional context produces better sentence vectors than a causal model's last-token state; (2) rerankers — cross-encoders scoring query-document pairs together beat bi-encoders on precision; (3) cheap, high-throughput classification/NER at scale — a 100M encoder with one task head beats prompting a 7B decoder on cost and latency. Encoder-only is alive as the UNDERSTANDING tier around generative decoders."
            },
            {
              "q": "Explain why MLM is \"noisier\" than CLM beyond the 15% number.",
              "a": "MLM's loss depends on the mask SAMPLING: which tokens got masked changes the task difficulty and the context available, so gradient variance across steps is high — some batches mask trivial tokens (the), others critical ones. CLM's objective is deterministic given the text: every position contributes, difficulty is the natural entropy of language itself. Less sampling noise, more uniform credit assignment, smoother scaling curves."
            },
            {
              "q": "Your RAG retrieval misses semantically-relevant chunks that a reranker later finds. Diagnose in BERT/GPT terms.",
              "a": "The bi-encoder retriever (BERT-style, independent query/doc encoding, cosine) compressed each side into ONE vector — fine-grained relevance lost. The cross-encoder reranker sees query and document TOGETHER (bidirectional attention between them) and resolves exactly those subtle matches. Fix path: (1) fine-tune the embedder on your domain, (2) retrieve top-k=100 with bi-encoder, rerank top-10 with cross-encoder, (3) hybrid BM25+vector. Classic two-stage retrieval: recall cheap, precision expensive."
            }
          ]
        },
        {
          "hw": [
            "Extend MiniBERT with the full 80/10/10 scheme ([MASK] 80%, random token 10%, keep 10%) and compare final loss + accuracy against the naive all-[MASK] version. Then evaluate BOTH models on UNMASKED sequences (measure how coherent their per-token representations are, e.g. nearest-neighbour consistency) and explain the transfer gap.",
            "Add a [CLS]-style pooled classifier on top of MiniBERT for a toy 2-class task, train the head only vs the head + last block, and report accuracy for both. Which froze-layer strategy would you ship for 10k labels?",
            "Implement the CLM objective on MiniGPT (transformers:4) on a similarly structured toy corpus; log loss vs step for both objectives on identical compute budgets (same steps, same batch). Which reaches lower loss? Convert the difference into the \"signal density\" claim with actual numbers.",
            "Write a 200-word architecture decision memo: build semantic search over 2M support tickets — encoder-only embedder + reranker, or decoder-only LLM reading candidates directly? Cost out latency and GPU hours for 100 queries/sec, then commit to one."
          ]
        }
      ],
      "check": [
        "Which training objective fits a classic left-to-right GPT decoder?",
        "Predict the next token from its prefix",
        "Read both neighbours of every target",
        "A causal mask restricts visible positions. Masked-language modelling can use both sides.",
        0
      ],
      "quiz": [
        "BERT vs GPT",
        [
          "BERT-style training reconstructs masked content from both sides. GPT-style training predicts following tokens causally.",
          "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information.",
          "A causal mask removes access to future positions before attention weights are normalized."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "1": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate 6 before assigning T. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to F.softmax and call it before binding p_bidir. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to torch.triu and call it before binding causal. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to F.softmax and call it before binding p_clm. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Evaluate the arguments to torch.triu and call it before binding future. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Tokenization — BPE",
      "definition": "Byte-pair encoding learns reusable token pieces by repeatedly merging frequent adjacent pairs.",
      "mins": 14,
      "tags": [
        "tokenization",
        "BPE",
        "subword",
        "vocabulary",
        "byte-level"
      ],
      "blocks": [
        {
          "p": "Before any embedding, text must become integers — and HOW you split text into tokens quietly shapes everything downstream: vocabulary size, multilingual performance, cost (LLMs bill per token!), even reasoning bugs (\"count the r's in strawberry\" fails because the tokenizer merges letters). <b>Byte-Pair Encoding</b> is the industry standard: start from characters, greedily merge the most frequent adjacent pairs, repeat. 30 lines of Python teach the whole algorithm."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Why subwords exist"
        },
        {
          "table": {
            "head": [
              "Scheme",
              "Vocab size",
              "OOV risk",
              "Sequence length",
              "Used by"
            ],
            "rows": [
              [
                "word-level",
                "huge (100k+)",
                "every typo/new word",
                "short",
                "nothing modern"
              ],
              [
                "character-level",
                "tiny (~100)",
                "none",
                "very long — O(T²) attention hurt",
                "char-RNN, research"
              ],
              [
                "subword (BPE/unigram)",
                "tuned (32k–256k)",
                "none — byte fallback",
                "balanced",
                "GPT, Llama, Whisper"
              ]
            ],
            "cap": "Subwords: common words stay whole (\"the\"), rare words decompose (\"tokenization\" → \"token\" + \"ization\"), any byte sequence is representable."
          }
        },
        {
          "h": "Train BPE from scratch"
        },
        {
          "code": "from collections import Counter\n\ndef train_bpe(text, n_merges=10):\n    # start: every word as a tuple of characters (+ end-of-word marker)\n    # Count word frequencies and split each word into character tuples + '</w>'\n    vocab = Counter(text.split())\n    seqs = {w: tuple(list(w) + ['</w>']) for w in vocab}\n    merges = []\n    # Loop until n_merges rules are learned, counting adjacent bigrams each round\n    while len(merges) < n_merges:\n        # count adjacent pairs across the whole corpus\n        pairs = Counter()\n        for w, freq in vocab.items():\n            # Iterate symbols in each word and tally weighted bigram frequencies\n            sym = seqs[w]\n            for a, b in zip(sym, sym[1:]):\n                # Add word corpus frequency to adjacent symbol pair counts\n                pairs[(a, b)] += freq\n        if not pairs: break\n        # Pick the most frequent pair and merge its occurrences everywhere\n        best, _ = pairs.most_common(1)[0]\n        merges.append(best)\n        # apply the merge everywhere\n        for w in seqs:\n            # Scan each word's symbol tuple and replace matching adjacent pairs\n            sym, out, i = seqs[w], [], 0\n            while i < len(sym):\n                if i < len(sym)-1 and (sym[i], sym[i+1]) == best:\n                    # Concatenate matched pair into one symbol or emit single unmatched symbol\n                    out.append(sym[i]+sym[i+1]); i += 2\n                else:\n                    out.append(sym[i]); i += 1\n            # Save updated symbol tuple and return learned merge list\n            seqs[w] = tuple(out)\n    return merges\n\n# Replay learned merge rules in order to tokenize seen or unseen words\ndef apply_merges(word, merges):\n    sym = list(word) + ['</w>']\n    for a, b in merges:\n        # Scan current word symbols left-to-right for pair (a, b)\n        out, i = [], 0\n        while i < len(sym):\n            if i < len(sym)-1 and sym[i] == a and sym[i+1] == b:\n                # Merge adjacent pair (a, b) or keep current symbol intact\n                out.append(a + b); i += 2\n            else:\n                out.append(sym[i]); i += 1\n        # Commit merged symbol list and return final subword tokens\n        sym = out\n    return sym\n\n# Train 10 BPE merges on toy corpus and tokenize seen and unseen words\ncorpus = \"low low low low low lower lower newest newest newest newest newest newest widest widest widest\"\nmerges = train_bpe(corpus, n_merges=10)\nprint(\"learned merges (most frequent pair first):\")\n# Print learned merge sequence and test on seen and unseen words\nfor m in merges:\n    print(\"   \", m)\nprint(\"\\ntokenizations — corpus words AND two UNSEEN words:\")\n# Apply learned BPE merges to both in-vocab and unseen '-est' words\nfor w in [\"newest\", \"widest\", \"lower\", \"lowest\", \"slowest\"]:\n    print(f\"   {w:>8} -> {apply_merges(w, merges)}\")",
          "lang": "python",
          "label": "BPE trainer — greedy pair merging",
          "out": "learned merges (most frequent pair first):\n    ('e', 's')\n    ('es', 't')\n    ('est', '</w>')\n    ('l', 'o')\n    ('lo', 'w')\n    ('n', 'e')\n    ('ne', 'w')\n    ('new', 'est</w>')\n    ('low', '</w>')\n    ('w', 'i')\n\ntokenizations — corpus words AND two UNSEEN words:\n     newest -> ['newest</w>']\n     widest -> ['wi', 'd', 'est</w>']\n      lower -> ['low', 'e', 'r', '</w>']\n     lowest -> ['low', 'est</w>']\n    slowest -> ['s', 'low', 'est</w>']"
        },
        {
          "p": "Watch the composition: frequent fragments (<code>est</code>, <code>low</code>, <code>new</code>) become atomic tokens, and the UNSEEN words decompose into exactly those learned pieces — <code>lowest</code> = <code>low</code> + <code>est</code>, <code>slowest</code> = <code>s</code> + <code>low</code> + <code>est</code> — morphology discovered from frequency alone. \"newest\" even fused into a single token because it was frequent enough. This is the OOV killer: <b>there are no unknown words, only unseen combinations of seen pieces</b>."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Vocabulary size vs compression — the engineering knob"
        },
        {
          "code": "from collections import Counter\n\n# Run n_merges of BPE and return resulting corpus token count and vocab size\ndef measure(text, n_merges):\n    vocab = Counter(text.split())\n    seqs = {w: tuple(list(w) + ['</w>']) for w in vocab}\n    # Execute n_merges greedy bigram merge iterations\n    for _ in range(n_merges):\n        pairs = Counter()\n        for w, freq in vocab.items():\n            # Accumulate frequency-weighted adjacent symbol pair counts\n            sym = seqs[w]\n            for a, b in zip(sym, sym[1:]):\n                pairs[(a, b)] += freq\n        # Stop early if no pairs remain, otherwise merge top bigram globally\n        if not pairs: break\n        best, _ = pairs.most_common(1)[0]\n        for w in seqs:\n            # Scan word symbols and replace adjacent occurrences of best pair\n            sym, out, i = seqs[w], [], 0\n            while i < len(sym):\n                if i < len(sym)-1 and (sym[i], sym[i+1]) == best:\n                    # Combine matched pair into a single symbol or keep symbol unchanged\n                    out.append(sym[i]+sym[i+1]); i += 2\n                else:\n                    # Emit unmatched symbol and advance cursor by 1\n                    out.append(sym[i]); i += 1\n            seqs[w] = tuple(out)\n    # Compute total encoded corpus tokens and unique subword symbol count\n    total = sum(len(seqs[w]) * f for w, f in vocab.items())\n    vocab_syms = {s for w in seqs for s in seqs[w]}     # every unique symbol\n    return total, len(vocab_syms)\n\n# Sweep merge counts 0..25 to observe sequence-length vs vocab-size trade-off\ncorpus = (\"low low low low low lower lower newest newest newest newest newest \"\n          \"newest widest widest widest high high high high higher higher highest\")\nprint(f\"{'merges':>7} | {'~vocab':>6} | {'total tokens':>12} | {'tok/word':>8}\")\n# Measure total tokens and vocab size for each merge budget\nfor nm in [0, 5, 10, 15, 25]:\n    tt, vs = measure(corpus, nm)\n    nw = len(corpus.split())\n    # Print merge row and explain sequence-length vs vocabulary trade-off\n    print(f\"{nm:>7} | {vs:>6} | {tt:>12} | {tt/nw:>8.2f}\")\nprint(\"\\nfewer merges = longer sequences (more attention compute);\")\nprint(\"more merges = bigger embeddings, rarer tokens get less training\")",
          "lang": "python",
          "label": "the vocab-size trade-off, measured",
          "out": " merges | ~vocab | total tokens | tok/word\n      0 |     13 |          137 |     5.96\n      5 |     11 |           93 |     4.04\n     10 |     10 |           60 |     2.61\n     15 |     10 |           37 |     1.61\n     25 |      7 |           23 |     1.00\n\nfewer merges = longer sequences (more attention compute);\nmore merges = bigger embeddings, rarer tokens get less training"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What production tokenizers actually do"
        },
        {
          "p": "Modern tokenizers are <b>byte-level BPE</b>: the base alphabet is 256 bytes, so ANY text — emoji, Chinese, binary, typos — is representable with zero OOV, and multilingual text doesn't explode into byte soup (frequent UTF-8 byte sequences get merged into reusable pieces). GPT-2 shipped byte-BPE at 50k; Llama-3 uses 128k with aggressive multilingual merging; the T5 family prefers <b>unigram LM</b> (probabilistic subwords chosen by likelihood, not greedy merges). Practical consequences you WILL hit: token counts differ across languages (the same paragraph can cost 2-3× more tokens in Hindi/Tamil), and character-level reasoning (\"how many r's in strawberry\") breaks because the model sees fused tokens, not letters. When debugging LLM behavior, <b>print the tokens first</b>."
        },
        {
          "iq": [
            {
              "q": "Why did the field abandon word-level tokenization?",
              "a": "Two fatal flaws: open vocabulary (any product name, typo, loanword is OOV — mapped to [UNK], destroying information irrecoverably) and vocabulary explosion (100k+ embeddings dominate parameters while most rows train rarely). Subwords cap the vocab (32k-256k), guarantee no OOV via byte fallback, and give frequent words whole tokens while decomposing rare ones into meaningful pieces. The only cost: sequences are longer than word-level and token boundaries are linguistic nonsense sometimes — both manageable."
            },
            {
              "q": "Explain BPE's training loop in one breath, then say why GREEDY works at all.",
              "a": "Count all adjacent symbol pairs across the corpus, merge the most frequent into one new symbol, rewrite the corpus, repeat until vocab target. Greedy works because frequency is a decent proxy for \"worth a dedicated embedding\": the, tion, er absorb huge counts early; rare pairs never justify slots. It's not optimal (unigram LM can find better segmentations) but it's simple, deterministic, and the merge ORDER gives you a free vocabulary-size dial at inference."
            },
            {
              "q": "A Hindi user reports their model costs 3× more tokens per document than English. Root cause and fixes?",
              "a": "Root cause: tokenizer trained on English-heavy corpora — Devanagari scripts lack frequent merged pieces, so text falls back to byte/character-level tokens (each Devanagari char is 3 UTF-8 bytes). Fixes: use a tokenizer with multilingual training data (Llama-3 vs GPT-2 differ wildly here), fine-tune/add tokenizer merges for target languages (costly — changes vocab, needs some retraining), or pick models with documented Hindi efficiency. Measure FIRST: tokenizer choice can be the biggest cost lever for non-English workloads."
            },
            {
              "q": "Why does \"count the r's in strawberry\" fail on strong LLMs, mechanically?",
              "a": "The tokenizer likely renders \"strawberry\" as 2-4 fused tokens (e.g. \"str\", \"awberr\", \"y\") — the model never sees individual r's, it sees opaque token IDs. Counting letters requires byte-level access the standard pathway doesn't provide. Models cope by writing code or \"spelling out\" strategies learned in training — i.e. by routing around the tokenizer. The failure is an artifact of subword compression, not intelligence; byte-level or char-level models don't exhibit it as strongly."
            },
            {
              "q": "You change the tokenizer of a trained model mid-project. What breaks?",
              "a": "Everything embedding-related: token IDs map to trained embedding rows — a new tokenizer invalidates every ID, so embeddings, lm_head, and all learned behavior reset. Practically: you must retrain (or heavily continue-train) the model; vocab dimension changes break the output head shape. The exception: ADDING tokens with embeddings initialized to mean-of-similar and briefly training works (a common domain-adaptation move). Tokenizer is part of the model's identity — treat changes as architecture changes."
            }
          ]
        },
        {
          "hw": [
            "Extend the BPE trainer: print the final vocabulary (unique symbols after training) on a 200-word corpus of your own. Then encode 5 unseen words and mark which tokens were composed vs atomic — count how many fell back to characters.",
            "Measure token/word with the measure() demo on a paragraph of ENGLISH vs a paragraph of your non-English language (translate one sentence 3× if needed). Report both ratios and translate the difference into cost per 1M characters at $0.15/1M tokens.",
            "Implement byte-level BPE: convert input text to UTF-8 byte lists first (list(text.encode(\"utf-8\"))) and train merges over BYTE pairs. Verify \"café\" and \"नमस्ते\" encode without any OOV and decode back losslessly (ids → bytes → .decode()).",
            "Write a debugging utility pretty_tokens(tokenizer, text) that prints each token on its own line with its ID. Run it on \"strawberry\", an emoji sequence, and one Hindi sentence — save the output in your notes. This utility will save you hours in L5."
          ]
        }
      ],
      "check": [
        "BPE repeatedly merges what during vocabulary training in its common frequency-based form?",
        "Frequent adjacent symbol pairs",
        "Arbitrary distant words",
        "Merges build reusable longer units. Inference applies learned merge priorities instead of relearning them per sentence.",
        0
      ],
      "quiz": [
        "Tokenization — BPE",
        [
          "A transformer updates token representations through attention and feed-forward blocks with residual connections.",
          "Byte-pair encoding learns reusable token pieces by repeatedly merging frequent adjacent pairs.",
          "Scaled dot-product attention converts similarities to normalized weights and sums value vectors."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "53": "Evaluate 'low low low low low lower lower newest newest newest newest ne… before assigning corpus. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "54": "Evaluate the arguments to train_bpe and call it before binding merges. Check the returned type. A function that mutates in place may return None.",
          "55": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "57": "Bind m to each item of merges. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "59": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "61": "Bind w to each item of ['newest', 'widest', 'lower', 'lowest', 'slowest']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Evaluate the arguments to Counter and call it before binding vocab. Check the returned type. A function that mutates in place may return None.",
          "6": "Build seqs by iterating over vocab. Follow one retained item through each filter and into the output.",
          "7": "Evaluate [] before assigning merges. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Recheck len(merges) < n_merges before every iteration. Identify the update or exit that guarantees termination.",
          "34": "Return merges to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "38": "Compute list(word) and ['</w>'] before applying Add. Track units or tensor dimensions, then write the result beside sym.",
          "39": "Bind (a, b) to each item of merges. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "50": "Return sym to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "58": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "62": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Evaluate the arguments to Counter and call it before binding pairs. Check the returned type. A function that mutates in place may return None.",
          "12": "Bind (w, freq) to each item of vocab.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Enter this branch only if not pairs is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "20": "Evaluate pairs.most_common(1)[0] before assigning (best, _). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Call merges.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Bind w to each item of seqs. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "41": "Evaluate ([], 0) before assigning (out, i). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "42": "Recheck i < len(sym) before every iteration. Identify the update or exit that guarantees termination.",
          "49": "Bind sym to the same object as out. Rebinding one name and changing a shared object have different effects.",
          "14": "Evaluate seqs[w] before assigning sym. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Bind (a, b) to each item of zip(sym, sym[1:]). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "25": "Evaluate (seqs[w], [], 0) before assigning (sym, out, i). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Recheck i < len(sym) before every iteration. Identify the update or exit that guarantees termination.",
          "33": "Evaluate the arguments to tuple and call it before binding seqs[w]. Check the returned type. A function that mutates in place may return None.",
          "43": "Enter this branch only if i < len(sym) - 1 and sym[i] == a and (sym[i + 1] == b) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "17": "Update pairs[a, b] using freq. Compare before and after. Mutable objects may also change through another reference.",
          "27": "Enter this branch only if i < len(sym) - 1 and (sym[i], sym[i + 1]) == best is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "45": "Update i using 2. Compare before and after. Mutable objects may also change through another reference.",
          "47": "Update i using 1. Compare before and after. Mutable objects may also change through another reference.",
          "29": "Update i using 2. Compare before and after. Mutable objects may also change through another reference.",
          "31": "Update i using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Attention Math Walkthrough",
      "definition": "Scaled dot-product attention converts similarities to normalized weights and sums value vectors.",
      "mins": 17,
      "tags": [
        "attention math",
        "hand computation",
        "softmax",
        "verification",
        "worked example"
      ],
      "blocks": [
        {
          "p": "Time to crank the entire attention computation <b>by hand, with real numbers</b> — 3 tokens, 4 dimensions, every intermediate printed. This is the topic interviewers secretly test for (\"so walk me through what softmax actually receives\") and the one that separates people who USE transformers from people who UNDERSTAND them. Every number below is computed live by the code block — check them with a calculator."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The setup: 3 tokens, d=4"
        },
        {
          "code": "import torch\n\n# three tokens, 4-dim embeddings — small enough to verify by hand\n# Define a 3-token, 4-dim toy input matrix X with simple integer-valued entries\nX = torch.tensor([[ 1.0,  0.0,  1.0,  0.0],   # x1\n                  [ 0.0,  2.0,  0.0,  2.0],   # x2\n                  [ 2.0,  2.0,  2.0,  2.0]])  # x3\n\n# hand-chosen projections (identity so you can follow the numbers)\n# Set Wq=Wk=Wv=I so Q, K, V equal X for easy hand verification\nWq = torch.eye(4); Wk = torch.eye(4); Wv = torch.eye(4)\nQ, K, V = X @ Wq, X @ Wk, X @ Wv\n\n# Print token vectors and verify q1 · k2 dot product by hand\nprint(\"X (and Q=K=V since W is identity):\")\nfor i, r in enumerate(X.tolist()):\n    print(f\"  x{i+1} = {r}\")\n# Cross-check vectorized dot product against manual arithmetic\nprint(\"\\nQ row 1 · K row 2 =\", (Q[0] * K[1]).sum().item(),\n      \"(q1·k2, by hand: 1*0 + 0*2 + 1*0 + 0*2 = 0)\")",
          "lang": "python",
          "label": "setup — tiny enough to verify by hand",
          "out": "X (and Q=K=V since W is identity):\n  x1 = [1.0, 0.0, 1.0, 0.0]\n  x2 = [0.0, 2.0, 0.0, 2.0]\n  x3 = [2.0, 2.0, 2.0, 2.0]\n\nQ row 1 · K row 2 = 0.0 (q1·k2, by hand: 1*0 + 0*2 + 1*0 + 0*2 = 0)"
        },
        {
          "h": "Step 1 — raw scores QKᵀ"
        },
        {
          "code": "import torch\n\n# Compute raw 3x3 similarity matrix S = Q @ K.T from the toy embeddings\nX = torch.tensor([[1.,0,1,0],[0,2,0,2],[2,2,2,2]])\nQ = K = X\nscores = Q @ K.T\n# Print raw dot-product scores and verify S_13, S_22, S_11 manually\nprint(\"S = QKᵀ (3×3), entry S_ij = q_i · k_j:\")\nprint(scores)\nprint(\"\\nby hand: S_13 = q1·k3 = 1*2+0*2+1*2+0*2 =\", int(1*2+0*2+1*2+0*2))\n# Compare self-similarity S_22 and S_11 against cross-token score S_13\nprint(\"         S_22 = q2·k2 = 0*0+2*2+0*0+2*2 =\", int(0*0+2*2+0*0+2*2), \"(self-similarity, biggest)\")\nprint(\"         S_11 = q1·k1 = 1*1+0*0+1*1+0*0 =\", int(1*1+0*0+1*1+0*0))",
          "lang": "python",
          "label": "all-pairs dot products — the similarity matrix",
          "out": "S = QKᵀ (3×3), entry S_ij = q_i · k_j:\ntensor([[ 2.,  0.,  4.],\n        [ 0.,  8.,  8.],\n        [ 4.,  8., 16.]])\n\nby hand: S_13 = q1·k3 = 1*2+0*2+1*2+0*2 = 4\n         S_22 = q2·k2 = 0*0+2*2+0*0+2*2 = 8 (self-similarity, biggest)\n         S_11 = q1·k1 = 1*1+0*0+1*1+0*0 = 2"
        },
        {
          "h": "Step 2 — scale by √d_k"
        },
        {
          "code": "import torch, math\n\n# Scale raw score matrix by 1/sqrt(d_k) = 1/2 to keep variance near 1\nS = torch.tensor([[2.,0.,4.],[0.,8.,8.],[4.,8.,16.]])\nd_k = 4\nS_scaled = S / math.sqrt(d_k)\n# Print scaling factor, scaled matrix, and explain softmax saturation prevention\nprint(f\"√d_k = √{d_k} = {math.sqrt(d_k):.4f}\")\nprint(S_scaled)\nprint(\"\\nwhy: raw scores reach 16 — softmax(16) vs softmax(0) is 0.99999 vs ~0;\")\n# Note scaled values stay in a soft gradient regime for training\nprint(\"scaled, the range is ±4 — softmax stays soft enough to learn\")",
          "lang": "python",
          "label": "divide by √d_k — variance control",
          "out": "√d_k = √4 = 2.0000\ntensor([[1., 0., 2.],\n        [0., 4., 4.],\n        [2., 4., 8.]])\n\nwhy: raw scores reach 16 — softmax(16) vs softmax(0) is 0.99999 vs ~0;\nscaled, the range is ±4 — softmax stays soft enough to learn"
        },
        {
          "h": "Step 3 — softmax row by row"
        },
        {
          "code": "import torch, torch.nn.functional as F, math\n\n# Apply row-wise softmax to turn scaled scores into probability distributions\nZ = torch.tensor([[1.,0.,2.],[0.,4.,4.],[2.,4.,8.]])   # scaled scores\nA = F.softmax(Z, dim=-1)\nprint(\"A = softmax rows (each row sums to 1):\")\n# Round attention matrix to 4 decimals and verify row 1 manually\nprint(torch.round(A * 10000) / 10000)\nprint()\n# row 1 by hand: e^1, e^0, e^2 -> normalize\n# Exponentiate row-1 logits [1, 0, 2] and divide by their sum\ne = [math.exp(1), math.exp(0), math.exp(2)]\ns = sum(e)\nprint(f\"row 1 by hand: e^1={e[0]:.4f}, e^0={e[1]:.4f}, e^2={e[2]:.4f}\")\n# Confirm manual normalized weights match PyTorch softmax row 0\nprint(f\"  normalized: {[round(v/s, 4) for v in e]}\")\nprint(f\"  torch says: {[round(v, 4) for v in A[0].tolist()]}\")\n# Highlight how softmax splits tied scores evenly while suppressing low scores\nprint(\"row 2 splits EVENLY between the two tied scores (0.496 / 0.496);\")\nprint(\"the losing score 0 gets only 0.009 — softmax breaks ties fairly, not uniformly\")",
          "lang": "python",
          "label": "rows become attention distributions",
          "out": "A = softmax rows (each row sums to 1):\ntensor([[0.2447, 0.0900, 0.6652],\n        [0.0091, 0.4955, 0.4955],\n        [0.0024, 0.0179, 0.9796]])\n\nrow 1 by hand: e^1=2.7183, e^0=1.0000, e^2=7.3891\n  normalized: [0.2447, 0.09, 0.6652]\n  torch says: [0.2447, 0.09, 0.6652]\nrow 2 splits EVENLY between the two tied scores (0.496 / 0.496);\nthe losing score 0 gets only 0.009 — softmax breaks ties fairly, not uniformly"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Step 4 — blend the values"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# Multiply attention weight matrix A by value matrix V to blend token contents\nZ = torch.tensor([[1.,0.,2.],[0.,4.,4.],[2.,4.,8.]])\nA = F.softmax(Z, dim=-1)                      # recompute — no magic constants\nV = torch.tensor([[1.,0,1,0],[0,2,0,2],[2,2,2,2]])\nout = A @ V\n# Print blended output vectors and check row 1 via manual weighted sum\nprint(\"output = A @ V (each row: attention-weighted mix of v1, v2, v3):\")\nprint(torch.round(out * 1000) / 1000)\nprint()\n# Compute explicit linear combination of v1, v2, v3 for row 1\nprint(\"row 1 by hand: 0.2447*v1 + 0.0900*v2 + 0.6652*v3\")\nr = 0.2447*torch.tensor([1.,0,1,0]) + 0.09*torch.tensor([0.,2,0,2]) + 0.6652*torch.tensor([2.,2,2,2])\nprint(\"             =\", [f\"{v:.3f}\" for v in r.tolist()])\n# Note token 3 dominates row 1's output due to its 0.67 attention weight\nprint(\"\\nx3 dominated row 1 (weight 0.67) — token 1's output is mostly token 3's content\")",
          "lang": "python",
          "label": "the convex blend, verified by hand",
          "out": "output = A @ V (each row: attention-weighted mix of v1, v2, v3):\ntensor([[1.5750, 1.5110, 1.5750, 1.5110],\n        [1.0000, 1.9820, 1.0000, 1.9820],\n        [1.9620, 1.9950, 1.9620, 1.9950]])\n\nrow 1 by hand: 0.2447*v1 + 0.0900*v2 + 0.6652*v3\n             = ['1.575', '1.510', '1.575', '1.510']\n\nx3 dominated row 1 (weight 0.67) — token 1's output is mostly token 3's content"
        },
        {
          "h": "Step 5 — verify against the production function"
        },
        {
          "code": "import torch, torch.nn.functional as F, math\n\n# Set Q=K=V=X and compare manual softmax(QK^T/sqrt(d))V to PyTorch's kernel\nX = torch.tensor([[1.,0,1,0],[0,2,0,2],[2,2,2,2]])\nQ, K, V = X, X, X\n\nours  = F.softmax(Q @ K.T / math.sqrt(4), dim=-1) @ V\n# Call F.scaled_dot_product_attention which dispatches FlashAttention on GPU\nflash = F.scaled_dot_product_attention(Q, K, V)   # torch's fused kernel\n\nprint(\"ours :\", [f\"{v:.4f}\" for v in ours.tolist()[0]], \"...\" )\n# Print kernel output and assert numerical equivalence within 1e-6\nprint(\"flash:\", [f\"{v:.4f}\" for v in flash.tolist()[0]], \"...\" )\nprint(\"identical:\", bool(torch.allclose(ours, flash, atol=1e-6)))\nprint(\"\\nF.scaled_dot_product_attention = the SAME math, fused for speed;\")\n# Note FlashAttention avoids materializing the full O(T^2) matrix on GPU\nprint(\"on GPU it dispatches FlashAttention (never materializes the T×T matrix)\")",
          "lang": "python",
          "label": "hand-rolled == production kernel",
          "out": "ours : ['1.5752', '1.5105', '1.5752', '1.5105'] ...\nflash: ['1.5752', '1.5105', '1.5752', '1.5105'] ...\nidentical: True\n\nF.scaled_dot_product_attention = the SAME math, fused for speed;\non GPU it dispatches FlashAttention (never materializes the T×T matrix)"
        },
        {
          "sim": "transformers"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Now with the real thing: a full head, end to end"
        },
        {
          "code": "import torch, torch.nn as nn\ntorch.manual_seed(7)\n\n# Instantiate 8-head nn.MultiheadAttention (d_model=64) on a 5-token sequence\nd_model, h = 64, 8\nmha = nn.MultiheadAttention(d_model, h, batch_first=True)\nx = torch.randn(1, 5, d_model)                     # 5 tokens\n# Run forward pass requesting averaged per-head attention weights\nout, w = mha(x, x, x, need_weights=True)\n\nprint(\"input  :\", tuple(x.shape))\n# Inspect output/weight shapes and verify query 2's attention row sums to 1\nprint(\"output :\", tuple(out.shape))\nprint(\"weights:\", tuple(w.shape), \"(1 batch × 5 queries × 5 keys, averaged over heads)\")\nrow = w[0, 2]\n# Print query-2 weights and sum check before summarizing decoder pipeline\nprint(\"query 2 attends:\", [round(v, 3) for v in row.tolist()], \"sum =\", round(row.sum().item(), 3))\nprint()\nsteps = [\"tokenize (BPE)\", \"embed + position\", \"L × (masked-MHA -> add&norm -> FFN -> add&norm)\",\n         # Print numbered end-to-end LLM pipeline from BPE tokenization to sampling\n         \"lm_head -> softmax over vocab\", \"sample / argmax -> next token\"]\nprint(\"THE FULL FORWARD PASS of a decoder LLM:\")\n# Loop over pipeline stages and print numbered forward-pass steps\nfor i, s in enumerate(steps, 1):\n    print(f\"  {i}. {s}\")\nprint(\"you can now build, read and debug every one of these stages\")",
          "lang": "python",
          "label": "from hand-math to the production stack",
          "out": "input  : (1, 5, 64)\noutput : (1, 5, 64)\nweights: (1, 5, 5) (1 batch × 5 queries × 5 keys, averaged over heads)\nquery 2 attends: [0.214, 0.233, 0.206, 0.179, 0.168] sum = 1.0\n\nTHE FULL FORWARD PASS of a decoder LLM:\n  1. tokenize (BPE)\n  2. embed + position\n  3. L × (masked-MHA -> add&norm -> FFN -> add&norm)\n  4. lm_head -> softmax over vocab\n  5. sample / argmax -> next token\nyou can now build, read and debug every one of these stages"
        },
        {
          "table": {
            "head": [
              "Step",
              "Operation",
              "Shape (T=5, d=64, h=8)",
              "Cost"
            ],
            "rows": [
              [
                "1",
                "project Q, K, V",
                "3 × (T×d)·(d×d)",
                "3·T·d²"
              ],
              [
                "2",
                "split heads",
                "3 × (B,h,T,d/h)",
                "free (view)"
              ],
              [
                "3",
                "scores QKᵀ/√d",
                "(B,h,T,T)",
                "h·T²·d/h"
              ],
              [
                "4",
                "softmax (+mask)",
                "(B,h,T,T)",
                "O(h·T²)"
              ],
              [
                "5",
                "blend A@V",
                "(B,h,T,d/h)",
                "h·T²·d/h"
              ],
              [
                "6",
                "concat + W_O",
                "(B,T,d)·(d×d)",
                "T·d²"
              ]
            ],
            "cap": "The complete cost ledger. Steps 3-5 are the O(T²) core; everything else is linear in T."
          }
        },
        {
          "iq": [
            {
              "q": "Walk me through softmax's INPUT and why the input scale matters. Use the numbers from this topic.",
              "a": "Softmax receives the SCALED score row — e.g. [1.0, 0.0, 2.0] after /√d_k — exponentiates (2.72, 1.0, 7.39) and normalizes (0.245, 0.090, 0.665). Scale matters because exponential is convex: unscaled scores up to 16 would give 0.9999/0.0000-style one-hots (saturated, dead gradients); scaled scores keep outputs in the responsive regime. The √d_k division is the standardization that keeps softmax's dynamic range stable as head width grows."
            },
            {
              "q": "In the worked example, why did token 1's output weight token 3 so heavily (0.67)?",
              "a": "Pure geometry: q1·k3 = 4 was the largest score in row 1 — x3 = [2,2,2,2] has positive dot product with every direction, and q1 = [1,0,1,0] aligned with k3's components in dims 0 and 2. Attention found x3 \"most relevant\" by inner-product criteria alone. In trained models those inner products are learned: query/key projections rotate content so that RELEVANT pairs light up. Same mechanism, learned geometry."
            },
            {
              "q": "Where exactly does the T² blow up in the 6-step ledger, and what would FlashAttention change?",
              "a": "Steps 3-5: the (B,h,T,T) score/weight tensors. Naively you materialize them (T² memory). FlashAttention tiles the computation: loads Q, K, V blocks into SRAM, computes scores, softmax and the A@V contribution per tile, accumulating the output WITHOUT ever writing the T×T matrix to HBM. Same math, O(T) memory, fewer round-trips — 2-4× faster attention that made long contexts practical."
            },
            {
              "q": "Your hand-computed attention matches F.scaled_dot_product_attention. Name three things the fused version does that yours does not.",
              "a": "1) Never materializes the full attention matrix (tiling/online softmax — memory O(T) vs O(T²)). 2) Dispatches hardware-specific kernels: FlashAttention on CUDA, memory-efficient fallbacks, CPU-optimized paths — automatically. 3) Handles scale, dropout and masks INSIDE the kernel (fused, no intermediate tensors), and under torch.compile can skip materializing even the softmax. Same math; the difference is entirely memory-traffic engineering."
            },
            {
              "q": "Interviewers ask: \"give me the shapes through one attention head for B=2, T=128, d_model=512, h=8.\" Answer cold.",
              "a": "Q,K,V projections: (2,128,512) each → split to (2,8,128,64) per head. Scores QKᵀ/√64: (2,8,128,128). Softmax: same. Blend A@V: (2,8,128,64). Concat heads back: (2,128,512). W_O: (2,128,512) — output ready for the residual add. Total attention FLOPs ≈ 2·T²·d_model (score+blend) + 4·T·d_model² (projections); the T² term dominates at long context, the d² term at short."
            }
          ]
        },
        {
          "hw": [
            "Redo the entire walkthrough with d_k = 8 (extend the vectors sensibly) and a DIFFERENT hand-set X. Compute scores, scaling, softmax and output BY HAND first, then verify in torch. Any mismatch means your mental model has a bug — find it before it costs you an interview.",
            "Implement attention with LEARNED projections on the 3-token example: initialize W_Q, W_K, W_V near identity, train 500 steps so token 1 attends ≥ 0.8 to token 2 (target: row 1 weight on position 2). Print the learned W matrices and the score matrix they induce — geometry you created on purpose.",
            "Time F.scaled_dot_product_attention vs your hand-rolled version at T = 256, 1024, 4096, d=64, batch 8 on CPU. Report the wall-clock table and explain the widening gap (memory traffic + kernel count).",
            "Write the 6-step ledger as a working shape-annotated function that ASSERTS every intermediate shape ((B,h,T,T) etc). Ship it as your personal attention unit test — you will reuse it in L5 when debugging real transformer code."
          ]
        }
      ],
      "check": [
        "Two valid keys have equal logits and values 2 and 8. What scalar does one attention head return before output projection?",
        "5",
        "10",
        "Equal logits give equal weights, so the weighted sum is the average.",
        1
      ],
      "quiz": [
        "Attention Math Walkthrough",
        [
          "Scaled dot-product attention converts similarities to normalized weights and sums value vectors.",
          "Multiple heads learn separate projections so several relationships can be represented simultaneously.",
          "A causal mask removes access to future positions before attention weights are normalized."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to torch.tensor and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to torch.eye and call it before binding Wv. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate (X @ Wq, X @ Wk, X @ Wv) before assigning (Q, K, V). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Bind (i, r) to each item of enumerate(X.tolist()). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Prove a causal mask blocks the future",
      "definition": "A causal mask removes access to future positions before attention weights are normalized.",
      "blocks": [
        {
          "p": "A decoder seems unusually accurate. Test whether changing a future token alters an earlier output. Hold the current query fixed and perturb the future key and value together. Use one scalar head so every number is inspectable."
        },
        {
          "flow": [
            [
              "Position 1",
              "Logits 0, 1, 10"
            ],
            [
              "Mask",
              "Only keys 0 and 1"
            ],
            [
              "Softmax",
              "0.269 and 0.731"
            ],
            [
              "Mix",
              "0.269×2 + 0.731×6"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The future key has a huge logit. With no mask it takes almost all the mass and returns a value near 100. Under a causal mask the future entry is absent from both the numerator and denominator. The output stays near 4.924 regardless of what replaces the last token."
        },
        {
          "sim": "transformers"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "transformers"
        },
        {
          "code": "# Implement single-head causal attention by slicing active prefix [:stop]\nfrom math import exp, isclose\ndef head(scores, values, stop):\n    active = scores[:stop]\n    # Stabilize softmax with prefix max and return weighted sum of values\n    m = max(active)\n    weights = [exp(x-m) for x in active]\n    return sum(w*v for w,v in zip(weights,values))/sum(weights)\n\n# Verify future score/value perturbations at index 2 do not affect stop=2 output\na = head([0,1,10],[2,6,100],2)\nb = head([0,1,-9],[2,6,-50],2)\nopen_head = head([0,1,10],[2,6,100],3)\n# Confirm causal invariance holds when masked and breaks when stop=3\nassert isclose(a,b) and open_head>99\nprint(\"Masked\", round(a,3),round(b,3),\"open\",round(open_head,3))",
          "lang": "python",
          "label": "lab_transformers.py",
          "out": "Masked 4.924 4.924 open 99.984"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Zeroing a forbidden logit before softmax still adds exp(0) = 1 to the denominator. Mask it out or assign negative infinity before softmax. Handle fully masked rows separately. In a real transformer, repeat the test on the entire prefix in evaluation mode to catch leakage from other layers too."
        },
        {
          "task": "Mask only the future value by replacing 100 with zero. Why does the output still change?",
          "solution": "The future key still captures nearly all attention weight. Real prefix values are suppressed by normalization even when the forbidden value contributes zero."
        },
        {
          "bridge": "nn:3",
          "name": "Loss Functions",
          "source": [
            "Vaswani et al. · Attention Is All You Need",
            "https://arxiv.org/abs/1706.03762"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "causality",
        "invariance test",
        "masked softmax"
      ],
      "check": [
        "Can changing a future key alter a correctly masked prefix output?",
        "No",
        "Yes",
        "The masked entry participates in neither the sum of exponential weights nor the weighted values.",
        1
      ],
      "quiz": [
        "Prove a causal mask blocks the future",
        [
          "A causal mask removes access to future positions before attention weights are normalized.",
          "Position information lets attention distinguish token order or relative distance.",
          "An encoder builds contextual representations. An autoregressive decoder predicts using only the permitted prefix and optional encoder information."
        ],
        0
      ],
      "transfer": [
        "Causal attention has 4 positions including the current token. How many query-key pairs are visible in one head?",
        "Sum the lower triangle including the diagonal.",
        10.0,
        "1+2+3+4 = 10. Six future entries must receive zero probability. Apply the mask before softmax and test that row sums remain one."
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "10": "Evaluate the arguments to head and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to head and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to head and call it before binding open_head. Check the returned type. A function that mutates in place may return None.",
          "14": "The invariant is isclose(a, b) and open_head > 99. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Evaluate scores[:stop] before assigning active. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to max and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "6": "Build weights by iterating over active. Follow one retained item through each filter and into the output.",
          "7": "Return sum((w * v for w, v in zip(weights, values))) / sum(weights) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
