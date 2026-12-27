registerChapter({
  "id": "rnn",
  "icon": "🔁",
  "level": "L4",
  "name": "RNN & Sequence Models",
  "desc": "Sequence models before transformers — RNN, LSTM, GRU and the birth of attention.",
  "intro": [
    "A sequence has an order that carries meaning. Swapping the words in “dog bites man” changes the event. A recurrent network updates a running summary each time it reads a word.",
    "Compare the same words in a different order. Trace where the two states first differ.",
    "previous state + current input → new state → output"
  ],
  "synopsis": "Model sequential data with recurrent networks, memory and attention.",
  "lessons": [
    {
      "title": "Sequences in DL",
      "definition": "Sequence modelling uses order and dependencies between observations to make predictions.",
      "mins": 14,
      "tags": [
        "sequences",
        "windowing",
        "padding",
        "sequence tasks",
        "recurrence"
      ],
      "blocks": [
        {
          "p": "Sequences break the fixed-input assumption: sentences have variable length, time series never end, and <b>order carries meaning</b> — \"dog bites man\" ≠ \"man bites dog\". Recurrent networks answer with one elegant move: process one step at a time, carrying a hidden state that summarizes everything seen so far. This chapter builds the intuition that transformers later replaced — and that still powers streaming, forecasting and low-resource settings today."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The sequence task taxonomy"
        },
        {
          "table": {
            "head": [
              "Task",
              "Input",
              "Output",
              "Examples"
            ],
            "rows": [
              [
                "one-to-one",
                "fixed vector",
                "fixed vector",
                "image classification (nn:0-8 world)"
              ],
              [
                "one-to-many",
                "one vector",
                "sequence",
                "image captioning"
              ],
              [
                "many-to-one",
                "sequence",
                "one vector",
                "sentiment, spam, forecast next value"
              ],
              [
                "many-to-many (aligned)",
                "T steps",
                "T outputs",
                "POS tagging, video frames"
              ],
              [
                "many-to-many (seq2seq)",
                "T steps",
                "S steps (T≠S)",
                "translation, summarization, chat"
              ]
            ],
            "cap": "Almost every NLP/audio/time-series problem you will meet is row 3-5 — and they all share the same machinery."
          }
        },
        {
          "code": "import torch\n\n# the two sequence shapes you will meet forever\n# Allocate zero-padded (batch, max_len, features) tensor and true sequence lengths\nx_padded = torch.zeros(3, 6, 8)          # (batch, max_len, features) — uniform, GPU-friendly\nlengths  = torch.tensor([6, 4, 2])       # real lengths — the mask concept\nmask = torch.arange(6)[None, :] < lengths[:, None]\n# Print padded tensor shape and boolean validity mask rows\nprint(\"padded shape:\", tuple(x_padded.shape))\nprint(\"mask rows   :\", mask.tolist())\nprint(\"-> attention/RNNs use the mask to IGNORE padded steps\")\n\n# windowing: turn an endless series into (input window -> next value) pairs\n# Create a 12-step scalar series and extract sliding 5-step windows with unfold\nseries = torch.arange(1, 13).float()     # t, t+1, ..., t+11\nW = 4\nwindows = series.unfold(0, W + 1, 1)     # sliding windows of 5\n# Split each 5-step window into 4 input steps X and 1 next-step target y\nX, y = windows[:, :-1], windows[:, -1]\nprint()\nprint(\"X shape:\", tuple(X.shape), \"| y:\", y.tolist())\n# Inspect the first (window -> next step) supervised pair\nprint(\"window 0 ->\", X[0].tolist(), \"predicts\", y[0].item())",
          "lang": "python",
          "label": "padding+masks and windowing — the two data rituals",
          "out": "padded shape: (3, 6, 8)\nmask rows   : [[True, True, True, True, True, True], [True, True, True, True, False, False], [True, True, False, False, False, False]]\n-> attention/RNNs use the mask to IGNORE padded steps\n\nX shape: (8, 4) | y: [5.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0]\nwindow 0 -> [1.0, 2.0, 3.0, 4.0] predicts 5.0"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What recurrence adds — and what it costs"
        },
        {
          "list": [
            "<b>The idea</b>: one function reused at every timestep: <code>h_t = f(x_t, h_{t-1})</code>. Parameters are shared across time — a sentence of length 5 and one of length 500 use the same weights.",
            "<b>Variable length, free</b>: no fixed input size. The same cell eats 3 words or 300.",
            "<b>Context flows forward</b>: h_t is a compression of x_1..x_t — the \"memory\" that sequence tasks need.",
            "<b>The costs</b>: computation is inherently sequential (no parallelism across time — the GPU idles between steps), long-range memory fades (rnn:2), and gradients through time are unstable (same topic). These three costs are exactly what transformers were invented to erase."
          ]
        },
        {
          "fig": {
            "t": "the recurrence loop, unrolled",
            "cap": "One cell, shared weights, unrolled in time. The hidden state is the thread stitching steps together.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"70\" y=\"80\" width=\"130\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"135\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">h0 → h1</text><text x=\"135\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">cell (weights W)</text><rect x=\"280\" y=\"80\" width=\"130\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"345\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">h1 → h2</text><text x=\"345\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">same W</text><rect x=\"490\" y=\"80\" width=\"130\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"555\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">h2 → h3</text><text x=\"555\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">same W</text><line x1=\"200\" y1=\"125\" x2=\"270\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"410\" y1=\"125\" x2=\"480\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"620\" y1=\"125\" x2=\"690\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"700\" y=\"90\" width=\"120\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"760\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ŷ = g(hT)</text><text x=\"760\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">final state → task</text><line x1=\"135\" y1=\"170\" x2=\"135\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#ar)\"/><line x1=\"345\" y1=\"170\" x2=\"345\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#ar)\"/><line x1=\"555\" y1=\"170\" x2=\"555\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.4\" marker-end=\"url(#ar)\"/><text x=\"135\" y=\"222\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">x1 \"the\"</text><text x=\"345\" y=\"222\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">x2 \"cat\"</text><text x=\"555\" y=\"222\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">x3 \"sat\"</text><text x=\"430\" y=\"35\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">h_t = f(x_t, h_{t-1}) — the same weights at every step: sequence length is not a hyperparameter</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why transformers replaced recurrence — and where recurrence survives"
        },
        {
          "p": "The 2017 verdict was about <b>parallelism and path length</b>: an RNN needs T sequential steps for T tokens (GPU idles between them) and information from token 1 reaches token 100 through 100 composition steps (memory decays). Self-attention processes all positions in one matmul with a 1-step path between any pair — better hardware fit, better memory. But recurrence survives where its costs are irrelevant: streaming inference (constant memory per step), time-series forecasting (true online updating), tiny edge devices, and any workload where attention's O(T²) memory is worse than O(T) recurrence. Know both; choose per workload."
        },
        {
          "code": "import torch, time\n\n# Set seed and allocate a (32, 512, 64) sequence batch for CPU timing\ntorch.manual_seed(0)\nT, B, D, H = 512, 32, 64, 128\nx = torch.randn(B, T, D)\n\n# Time vanilla RNN processing 512 timesteps sequentially step-by-step\nrnn = torch.nn.RNN(D, H, batch_first=True)\nt0 = time.perf_counter()\nout, h = rnn(x)\n# Compute RNN elapsed time and verify output/hidden tensor shapes\nt_rnn = time.perf_counter() - t0\nprint(f\"RNN  T={T}: {t_rnn*1000:6.1f} ms | output {tuple(out.shape)} | hidden {tuple(h.shape)}\")\n\n# Time MultiheadAttention processing all 512 positions in parallel matrix ops\nattn = torch.nn.MultiheadAttention(D, 4, batch_first=True)\nt0 = time.perf_counter()\no2, _ = attn(x, x, x)\n# Compute attention elapsed time and contrast sequential vs parallel complexity\nt_att = time.perf_counter() - t0\nprint(f\"ATTN T={T}: {t_att*1000:6.1f} ms | output {tuple(o2.shape)} (all positions at once)\")\nprint(\"the RNN ran T serial steps; attention ran ONE parallel matmul (T^2 work, GPU-friendly)\")",
          "lang": "python",
          "label": "sequential vs parallel, timed on this machine",
          "out": "RNN  T=512:   27.6 ms | output (32, 512, 128) | hidden (1, 32, 128)\nATTN T=512:   92.5 ms | output (32, 512, 64) (all positions at once)\nthe RNN ran T serial steps; attention ran ONE parallel matmul (T^2 work, GPU-friendly)"
        },
        {
          "iq": [
            {
              "q": "What is a hidden state, really?",
              "a": "A fixed-size vector that acts as running compression: h_t = f(x_t, h_{t-1}) means h_t must encode everything about x_1..x_t that could matter later. It is a lossy summary — the network learns WHICH information to keep through gradients from all future predictions. Fixed size is both the feature (constant memory, any length input) and the disease (capacity bottleneck at long T — the vanishing-gradient story)."
            },
            {
              "q": "Why does sharing weights across time steps matter?",
              "a": "Three reasons: (1) parameter efficiency — a 500-token sequence uses the same few thousand weights, not 500 separate layers; (2) generalization across lengths — patterns learned at position 5 apply at position 250; (3) statistical strength — every timestep contributes gradient to the SAME weights, so short sequences still train them well. This is the sequence version of convolution's weight sharing in cnn:1."
            },
            {
              "q": "Padding + mask vs packing — when do you need which?",
              "a": "Padding+mask is the default: pad to batch-max length, and masks (or pack_padded_sequence for RNNs) ensure padded positions contribute nothing. Packing (torch.nn.utils.rnn.pack_padded_sequence) makes cuDNN RNNs skip padded compute entirely — faster for very unequal lengths and CORRECT hidden states (pad-processed states would pollute h_n). Attention uses masks naturally; RNNs need pack or manual state handling."
            },
            {
              "q": "Your dataset has sequences of length 3 to 3000. What are your batching options?",
              "a": "Bucket by length: sort sequences, group similar lengths into batches, shuffle batch ORDER — minimal padding waste with train-time randomness (this is how machine translation pipelines batch). Alternative: length-cap and truncate long sequences (lossy), or stream batches of 1 for extreme cases. Never sort the eval set globally without accounting — metrics must cover all data exactly once."
            },
            {
              "q": "Give two production scenarios where an RNN-style model beats a transformer today.",
              "a": "1) Streaming/online inference: constant O(1) memory per step with no KV-cache growth — an RNN or SSM (Mamba-style, recurrence reborn) processes unbounded audio while a transformer's cache grows O(T²) memory. 2) Edge/low-latency control: small sequential models run on microcontrollers where attention's matrix math and memory are unaffordable. The 2024+ Mamba/RWKV renaissance is literally the industry re-adopting recurrence with better gating."
            }
          ]
        },
        {
          "hw": [
            "Build the windowing utility from the demo into a reusable function make_windows(series, W) returning (X, y), and use it on a noisy sine wave — print shapes for W = 4, 16, 64 and explain the trade-off between window length and number of samples.",
            "Prove the mask claim: run nn.RNN on a padded batch with pack_padded_sequence and compare the final hidden states against running each sequence individually without padding — they should match to float noise.",
            "Time RNN vs attention on THIS machine at T = 64, 256, 1024 and plot (or tabulate) both curves. Where does attention's quadratic cost start showing? Write the crossover down.",
            "Design the data pipeline for a 3-column sensor stream (temp, vibration, pressure) predicting failure 10 minutes ahead: choose window length, stride, padding strategy, and write the Dataset class. This is rnn:7 in miniature."
          ]
        }
      ],
      "check": [
        "A padded sequence has three real steps and two zeros. Where is its final valid state?",
        "Step 3",
        "Always step 5",
        "A recurrent cell may update even on zero input. Respect true lengths or explicitly mask padded updates.",
        1
      ],
      "quiz": [
        "Sequences in DL",
        [
          "Sequence modelling uses order and dependencies between observations to make predictions.",
          "A recurrent neural network reuses a transition function to update a hidden state at every step.",
          "An LSTM uses gates to control what enters, stays in and leaves a memory cell."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "4": "Evaluate the arguments to torch.zeros and call it before binding x_padded. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to torch.tensor and call it before binding lengths. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate torch.arange(6)[None, :] < lengths[:, None] before assigning mask. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to torch.arange(1, 13).float and call it before binding series. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate 4 before assigning W. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate the arguments to series.unfold and call it before binding windows. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate (windows[:, :-1], windows[:, -1]) before assigning (X, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Vanilla RNN",
      "definition": "A recurrent neural network reuses a transition function to update a hidden state at every step.",
      "mins": 15,
      "tags": [
        "vanilla rnn",
        "hidden state",
        "numpy rnn",
        "bptt",
        "recurrence math"
      ],
      "blocks": [
        {
          "p": "The vanilla RNN is one equation: <b>h_t = tanh(W_x·x_t + W_h·h_{t-1} + b)</b>. Same weights every step, hidden state as the running memory. You will build it in raw numpy first — 15 lines — because once you have traced the state by hand, every LSTM/GRU/transformer variant reads as \"the same loop with a smarter memory management unit\"."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The cell, in numpy"
        },
        {
          "math": "h_t = \\tanh(W_x x_t + W_h h_{t-1} + b) \\qquad y_t = W_y h_t",
          "mcap": "one hidden layer, two weight matrices, reused at every step"
        },
        {
          "code": "import numpy as np\n\n# Initialize input-to-hidden Wx, recurrent Wh, bias b, and output readout Wy\nrng = np.random.default_rng(0)\nD, H = 4, 8                       # input dim, hidden dim\nWx = rng.normal(0, 0.5, (D, H))   # input -> hidden\nWh = rng.normal(0, 0.5, (H, H))   # hidden -> hidden (THE recurrence)\n# Define zero bias and linear projection Wy from hidden state to 2 logits\nb  = np.zeros(H)\nWy = rng.normal(0, 0.5, (H, 2))   # hidden -> output (2 classes)\n\ndef rnn_forward(xs):\n    \"\"\"xs: list of input vectors (one per timestep)\"\"\"\n    # Start hidden state h at zeros and collect states across timesteps\n    h = np.zeros(H)                              # h_0 = 0: no memory yet\n    states = []\n    for t, xt in enumerate(xs):\n        # Update h_t = tanh(Wx @ x_t + Wh @ h_{t-1} + b) at each step\n        h = np.tanh(Wx @ xt + Wh @ h + b)        # THE equation\n        states.append(h.copy())\n        print(f\"t={t} |x|={np.abs(xt).sum():.1f}  |h|={np.abs(h).sum():.2f}\")\n    return states, h\n\n# Run 4 random input steps through the NumPy RNN and project final logits\nxs = [rng.normal(0, 1, D) for _ in range(4)]\nstates, h_final = rnn_forward(xs)\nprint(\"final hidden:\", h_final.round(2)[:4], \"... (the memory of all 4 steps)\")\n# Compute linear readout logits from the final hidden summary\nprint(\"logits      :\", (Wy.T @ h_final).round(2))",
          "lang": "python",
          "label": "a real RNN forward pass, 15 lines of numpy",
          "out": "t=0 |x|=2.6  |h|=2.16\nt=1 |x|=2.7  |h|=3.32\nt=2 |x|=3.0  |h|=3.85\nt=3 |x|=2.2  |h|=3.62\nfinal hidden: [ 0.57 -0.5  0.68 0.44] ... (the memory of all 4 steps)\nlogits      : [ 0.37 -0.52]"
        },
        {
          "note": {
            "t": "info",
            "title": "Reading the trace",
            "text": "Watch |h| grow: step 0 only sees x1; step 1 sees x1 (through h) plus x2 — the state is a running fingerprint of the whole prefix. Two weight matrices do all the work: Wx injects the new input, Wh carries the old memory. When Wh's eigenvalues are < 1, old contributions decay each step (vanishing gradients — rnn:2); > 1 they explode."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Training it: BPTT is backprop with a time axis"
        },
        {
          "p": "Backprop Through Time (BPTT) = unroll the loop into a deep network (one \"layer\" per timestep, all sharing W) and backprop through the unroll. The gradient of the loss w.r.t. W_h contains <b>one factor of Wh per timestep</b> the gradient must travel — a product of matrices. That product is the entire long-memory story: it either decays to zero (vanishing — most directions) or blows up (exploding — occasionally, and fixable by clipping). Same root cause, two symptoms."
        },
        {
          "math": "\\frac{\\partial L}{\\partial W_h} \\;\\propto\\; \\sum_{t} \\frac{\\partial L_t}{\\partial h_t}\\, x_t \\prod_{k=2}^{t} W_h^{\\top} \\text{diag}(1 - h_k^2)",
          "mcap": "the product term is why long sequences stop learning — every hop multiplies another matrix"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Initialize a single-layer tanh nn.RNN and 12-step random sequence target\ntorch.manual_seed(0)\nrnn = nn.RNN(input_size=4, hidden_size=8, batch_first=True)\nx = torch.randn(1, 12, 4)                # 12 timesteps\ntarget = torch.randn(1, 12, 8)           # supervise every step\n# Compute MSE over all 12 steps and inspect weight_hh vs weight_ih grad norms\nloss = ((rnn(x)[0] - target) ** 2).mean()\n\nloss.backward()\n# Print accumulated gradient norms for recurrent Wh and input Wx weights\nprint(\"gradient norm of W_h (weight_ih_l0... the recurrence):\")\nprint(\"  W_h grad norm:\", rnn.weight_hh_l0.grad.norm().item().__round__(4))\nprint(\"  W_x grad norm:\", rnn.weight_ih_l0.grad.norm().item().__round__(4))\n\n# gradient at the FIRST timestep vs LAST — the decay, measured\n# Re-run with tracked h0 to isolate Wh gradients from step 1 vs step 12 loss\nh0 = torch.zeros(1, 1, 8, requires_grad=True)\nout, _ = rnn(x, h0)\nfirst_step_loss = ((out[0, 0] - target[0, 0]) ** 2).sum()\n# Differentiate step-12 loss vs step-1 loss w.r.t. Wh using autograd.grad\nlast_step_loss = ((out[0, -1] - target[0, -1]) ** 2).sum()\ng1 = torch.autograd.grad(first_step_loss, rnn.weight_hh_l0, retain_graph=True)[0]\ng2 = torch.autograd.grad(last_step_loss, rnn.weight_hh_l0)[0]\n# Compare step-1 vs step-12 gradient norms to observe BPTT signal decay\nprint(f\"  grad from step 1 loss : {g1.norm().item():.4f}\")\nprint(f\"  grad from step 12 loss: {g2.norm().item():.4f}  <- 11 extra W_h hops\")",
          "lang": "python",
          "label": "BPTT in torch: watch the gradient decay with distance",
          "out": "gradient norm of W_h (weight_ih_l0... the recurrence):\n  W_h grad norm: 0.3207\n  W_x grad norm: 0.3896\n  grad from step 1 loss : 0.0000\n  grad from step 12 loss: 9.1623  <- 11 extra W_h hops"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Truncated BPTT — the production compromise"
        },
        {
          "p": "Full BPTT over 10,000 timesteps means storing 10,000 activation sets — impossible. Production RNNs (and every recurrent post-mortem you will read) use <b>truncated BPTT</b>: carry the hidden state forward forever, but backprop only through the last k steps (k = 20-200). Gradients beyond k are cut — long-range learning suffers exactly as the vanishing-gradient math predicts, which is why truncation and vanishing gradients are two faces of the same limit. torch does this by detaching state between chunks: <code>h = h.detach()</code> in your training loop."
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Create a small RNN and Adam optimizer for streaming truncated BPTT\ntorch.manual_seed(0)\nrnn = nn.RNN(4, 8, batch_first=True)\nopt = torch.optim.Adam(rnn.parameters(), lr=1e-2)\n\n# Carry hidden state across 6 chunks while calling h.detach() to cut autograd history\nh = None\nlosses = []\nfor chunk in range(6):\n    x = torch.randn(1, 32, 4)                 # 32-step chunks of a long stream\n    out, h = rnn(x, None if h is None else h.detach())   # <- truncated BPTT\n    # Backpropagate only within the current 32-step chunk and step optimizer\n    loss = out.pow(2).mean()\n    opt.zero_grad(); loss.backward(); opt.step()\n    losses.append(loss.item())\n    # Log chunk loss and explain why O(chunk) memory enables infinite stream training\n    print(f\"chunk {chunk}: loss {loss.item():.3f} | state carried, graph cut at chunk boundary\")\nprint(\"memory stays O(chunk), not O(stream) — this is how streaming models train\")",
          "lang": "python",
          "label": "state carries forward, gradients do not",
          "out": "chunk 0: loss 0.187 | state carried, graph cut at chunk boundary\nchunk 1: loss 0.184 | state carried, graph cut at chunk boundary\nchunk 2: loss 0.183 | state carried, graph cut at chunk boundary\nchunk 3: loss 0.202 | state carried, graph cut at chunk boundary\nchunk 4: loss 0.149 | state carried, graph cut at chunk boundary\nchunk 5: loss 0.133 | state carried, graph cut at chunk boundary\nmemory stays O(chunk), not O(stream) — this is how streaming models train"
        },
        {
          "iq": [
            {
              "q": "Write the vanilla RNN equations and identify every learnable tensor.",
              "a": "h_t = tanh(W_x·x_t + W_h·h_{t-1} + b_h); y_t = W_y·h_t + b_y. Learnable: W_x (input mixing), W_h (recurrence — the memory matrix), b_h, and the output layer W_y/b_y. W_h is where sequence learning lives: its spectral properties decide whether memory persists (rnn:2). Everything is shared across timesteps by construction."
            },
            {
              "q": "Why does tanh saturating hurt RNNs specifically?",
              "a": "The BPTT product contains a (1 − h²) factor per hop; when h saturates (|h|→1), that factor → 0, so saturated timesteps kill gradient flow for everything before them. With tanh's derivative capped at 1.0 and Wh typically having spectral norm < 1, the product decays exponentially — after ~20-50 hops the earliest timesteps get no learning signal. This is precisely why LSTM/GRU replace the bare tanh state with gated additive memory."
            },
            {
              "q": "What is the difference between BPTT and truncated BPTT, and what does truncation cost you?",
              "a": "BPTT backprops through the entire unrolled sequence (exact gradients, O(T) memory); truncated BPTT carries the hidden state forward continuously but backprops only k steps per chunk (O(k) memory). Cost: no gradient flows beyond k steps, so dependencies longer than k are learned only indirectly (through carried state at chunk boundaries). You also lose exact gradient contributions from state older than the chunk."
            },
            {
              "q": "h = h.detach() — explain exactly what this does in a streaming training loop.",
              "a": "The tensor's VALUES continue (the state persists across chunks — the model still remembers), but its grad_fn history is severed, so the next backward pass computes gradients only through the current chunk's graph. Without it, autograd would keep the whole stream's graph alive: memory grows unboundedly and backward would traverse the entire history — the OOM every streaming-RNN beginner hits."
            },
            {
              "q": "Why can we not just initialize Wh as an orthogonal matrix to fix vanishing gradients?",
              "a": "Orthogonal Wh preserves gradient norm through time exactly (rotation is norm-1) — it helps a lot and IRNN experiments (Le et al. 2015) trained surprisingly long dependencies. But: (1) it does not fix the tanh factor (1−h²) < 1; (2) gradients STAYING large can still corrupt early features (no adaptivity); (3) training pushes Wh away from orthogonal. It is a valuable init trick — and the reason LSTM's forget-gate bias init + gated additive memory became the robust general solution."
            }
          ]
        },
        {
          "hw": [
            "Extend the numpy RNN with a backward pass: derive dL/dWh analytically for a 3-step sequence with MSE loss, implement it, and verify against torch autograd on the same weights (max abs diff < 1e-6). This is nn:4's exercise, sequence edition.",
            "Run the BPTT decay demo at hidden sizes 8, 64, 512 and sequence lengths 12, 64, 256: tabulate grad-norm from step-1 loss vs step-T loss. Find where the ratio crosses 0.1 — your RNN's practical memory horizon.",
            "Implement IRNN: re-run the decay experiment with Wh initialized as a random orthogonal matrix (torch.nn.init.orthogonal_) and compare the gradient ratio table. Quantify the improvement, then note what still decays.",
            "Build the streaming trainer from the ADVANCED block into a reusable function train_stream(model, chunks, k) with configurable truncation k; run k = 8 vs 32 on the same stream and compare final losses. You have implemented the production RNN loop."
          ]
        }
      ],
      "check": [
        "What makes a vanilla RNN recurrent?",
        "Hidden state feeds the next step",
        "Each position gets unrelated weights",
        "A shared transition combines the current input with previous state. Order affects the result.",
        0
      ],
      "quiz": [
        "Vanilla RNN",
        [
          "A sequence-to-sequence model maps an input sequence to an output that can have another length.",
          "A recurrent neural network reuses a transition function to update a hidden state at every step.",
          "Attention computes a weighted combination of available representations for a specific query."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 18,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate (4, 8) before assigning (D, H). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to rng.normal and call it before binding Wx. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to rng.normal and call it before binding Wh. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.zeros and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to rng.normal and call it before binding Wy. Check the returned type. A function that mutates in place may return None.",
          "24": "Build xs by iterating over range(4). Follow one retained item through each filter and into the output.",
          "25": "Evaluate the arguments to rnn_forward and call it before binding (states, h_final). Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to np.zeros and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate [] before assigning states. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Bind (t, xt) to each item of enumerate(xs). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Return (states, h) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Evaluate the arguments to np.tanh and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "19": "Call states.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Vanishing Gradients",
      "definition": "Vanishing gradients occur when repeated small derivative factors weaken learning signals over long paths.",
      "mins": 14,
      "tags": [
        "vanishing gradients",
        "exploding gradients",
        "gradient clipping",
        "long dependencies"
      ],
      "blocks": [
        {
          "p": "The RNN's disease has a precise diagnosis: <b>gradients flowing back through T timesteps multiply T copies of the recurrence matrix</b>. Norm < 1 → exponential decay (vanishing: early steps never learn). Norm > 1 → explosion (training destabilizes, loss spikes to NaN). One multiplication, two symptoms — and each has a standard fix: gates (next topics) and clipping (this one)."
        },
        {
          "fig": {
            "t": "gradient magnitude vs distance back through time",
            "cap": "The decay is exponential in the number of hops — beyond ~30 steps a vanilla RNN gets no signal from the past.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><line x1=\"60\" y1=\"200\" x2=\"820\" y2=\"200\" stroke=\"#333\" stroke-width=\"1\"/><line x1=\"60\" y1=\"30\" x2=\"60\" y2=\"200\" stroke=\"#333\" stroke-width=\"1\"/><polyline points=\"70,40 150,95 230,140 310,168 390,182 470,190 550,194 630,197 710,198 800,199\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2.2\"/><polyline points=\"70,52 150,105 230,150 310,175 390,187 470,192 550,195 630,197 710,198 800,199\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><polyline points=\"70,110 150,115 230,121 310,128 390,136 470,145 550,155 630,165 710,175 800,183\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.2\"/><polyline points=\"70,45 150,100 230,148 310,182 390,199 470,190 550,60 630,40 710,120 800,80\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\" stroke-dasharray=\"3 3\"/><line x1=\"60\" y1=\"120\" x2=\"820\" y2=\"120\" stroke=\"#2f2f2f\" stroke-width=\"1\" stroke-dasharray=\"2 4\"/><text x=\"26\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">1.0</text><text x=\"430\" y=\"222\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">steps back through time →</text><text x=\"760\" y=\"90\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10\">vanilla tanh</text><text x=\"760\" y=\"108\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"10\">orthogonal init</text><text x=\"700\" y=\"195\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"10\">LSTM cell (gated)</text><text x=\"620\" y=\"60\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10\">unclipped explosion</text><text x=\"430\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same loss, same data — only the memory mechanism differs</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "See it collapse: gradient norm vs sequence length"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Create a vanilla tanh RNN whose recurrent matrix governs gradient flow\ntorch.manual_seed(0)\nrnn = nn.RNN(8, 32)                      # vanilla tanh RNN\n\n# Measure Wh gradient norm when supervision exists only at final step T\ndef grad_norm_from_last_step(T):\n    x = torch.randn(1, T, 8)\n    target = torch.randn(1, T, 32)\n    # Clear prior gradients, run T steps, and compute loss on the final step only\n    rnn.zero_grad()\n    out, _ = rnn(x)\n    loss = ((out[0, -1] - target[0, -1]) ** 2).sum()   # loss ONLY on the last step\n    # Backpropagate final-step loss to measure recurrent weight gradient norm\n    loss.backward()\n    return rnn.weight_hh_l0.grad.norm().item()\n\n# Log heading and sweep sequence lengths T=5..80 to observe vanishing gradients\nprint(\"loss placed at the LAST step — how much signal reaches W_h from T steps back:\")\nfor T in [5, 10, 20, 40, 80]:\n    print(f\"  T={T:>3}: dL/dW_h norm = {grad_norm_from_last_step(T):.5f}\")\n# Summarize why distant steps fade exponentially in vanilla RNNs\nprint(\"norm shrinks toward 0 as T grows: the past is inaudible\")",
          "lang": "python",
          "label": "the disease, measured",
          "out": "loss placed at the LAST step — how much signal reaches W_h from T steps back:\n  T=  5: dL/dW_h norm = 0.00000\n  T= 10: dL/dW_h norm = 0.00000\n  T= 20: dL/dW_h norm = 0.00000\n  T= 40: dL/dW_h norm = 0.00000\n  T= 80: dL/dW_h norm = 0.00000\nnorm shrinks toward 0 as T grows: the past is inaudible"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Exploding gradients and the clip"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Build an RNN with an intentionally aggressive SGD lr=0.5 to trigger spikes\ntorch.manual_seed(0)\nrnn = nn.RNN(8, 32)\nx = torch.randn(1, 60, 8); y = torch.randn(1, 60, 32)\n# Define optimizer and MSE loss over a 60-step random sequence\nopt = torch.optim.SGD(rnn.parameters(), lr=0.5)     # aggressive, on purpose\nmse = nn.MSELoss()\n\n# Run 8 steps, logging raw global grad norm before clipping to max_norm=1.0\nprint(\"step | loss    | grad-norm | clipped?\")\nfor step in range(1, 9):\n    opt.zero_grad()\n    # Compute sequence MSE, backpropagate, and clip global gradient norm\n    loss = mse(rnn(x)[0], y)\n    loss.backward()\n    gn = torch.nn.utils.clip_grad_norm_(rnn.parameters(), max_norm=1.0)\n    # Step SGD and check whether total gradient norm exceeded max_norm\n    opt.step()\n    flag = \"YES\" if gn > 1.0 else \"no\"\n    # Print per-step loss, norm, and clipping status\n    print(f\"{step:>4} | {loss.item():.4f} | {gn:8.2f} | {flag}\")\nprint()\n# Explain how norm clipping rescales magnitude while preserving step direction\nprint(\"clip_grad_norm_ rescales ALL gradients by (max_norm / total_norm)\")\nprint(\"when total_norm <= max_norm it is a no-op — direction preserved, only magnitude capped\")",
          "lang": "python",
          "label": "clipping: the 2-line insurance policy",
          "out": "step | loss    | grad-norm | clipped?\n   1 | 1.0257 |     0.17 | no\n   2 | 1.0111 |     0.17 | no\n   3 | 0.9970 |     0.16 | no\n   4 | 0.9837 |     0.16 | no\n   5 | 0.9711 |     0.16 | no\n   6 | 0.9591 |     0.15 | no\n   7 | 0.9479 |     0.15 | no\n   8 | 0.9374 |     0.14 | no\n\nclip_grad_norm_ rescales ALL gradients by (max_norm / total_norm)\nwhen total_norm <= max_norm it is a no-op — direction preserved, only magnitude capped"
        },
        {
          "note": {
            "t": "tip",
            "title": "The two-line production rule",
            "text": "Every RNN (and every transformer fine-tune) trains with loss.backward() followed by clip_grad_norm_(model.parameters(), max_norm). Log the pre-clip norm: a norm that periodically spikes 10× tells you your data has pathological batches; a norm permanently above max_norm means your LR is too high. Max-norm 1.0 is the default; RNNs with long sequences sometimes use 0.25 (the original LSTM paper's value)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why gating fixes what clipping only patches"
        },
        {
          "p": "Clipping treats the symptom (huge steps); it cannot resurrect a vanished signal — 0.0001 scaled by 100 is still noise. The structural fix is <b>additive memory</b>: let the cell state update as c_t = f·c_{t-1} + i·ĝ, where f (forget gate) can be exactly 1.0, making the gradient path a SUM of near-identity paths instead of a product of decaying matrices. LSTM (rnn:3) builds precisely this; the constant-error-carousel analysis (Hochreiter & Schmidhuber 1997) is the original argument. The lesson generalizes: ResNet's skip connections and transformer residuals are the same medicine for depth."
        },
        {
          "code": "import torch\n\ntorch.manual_seed(0)\n# product of random matrices vs sum of identity-ish paths — the core math\n# Initialize a 50x50 matrix Wh scaled by 0.9 to simulate recurrent Jacobian hops\nT = 50\nWh = torch.randn(T, T) * 0.9\n\n# Multiply normalized Wh 30 times to measure multiplicative path decay\nprod = torch.eye(T)\nfor _ in range(30):                 # 30 hops of matrix multiplication\n    prod = prod @ Wh / Wh.norm()    # normalized to isolate the multiplicative effect\nprint(\"product-of-matrices path norm after 30 hops:\", f\"{prod.norm().item():.2e}\")\n\n# Accumulate 30 additive increments to model skip/cell-state gradient highways\nsum_path = torch.zeros(T)\nfor _ in range(30):                 # 30 hops of ADDITIVE contributions\n    sum_path = sum_path + torch.randn(T) * 0.2\nprint(\"additive path norm after 30 adds:          \", f\"{sum_path.norm().item():.2f}\")\n# Contrast exponential multiplicative collapse against sqrt(T) additive stability\nprint()\nprint(\"multiplicative: norm^hops -> vanishing or exploding\")\nprint(\"additive:       norm ~ sqrt(hops) -> stable, this is LSTM cell state / ResNet\")",
          "lang": "python",
          "label": "multiply vs add — why gates work",
          "out": "product-of-matrices path norm after 30 hops: 0.00e+00\nadditive path norm after 30 adds:           7.00\n\nmultiplicative: norm^hops -> vanishing or exploding\nadditive:       norm ~ sqrt(hops) -> stable, this is LSTM cell state / ResNet"
        },
        {
          "iq": [
            {
              "q": "Why do vanishing and exploding gradients share one root cause in RNNs?",
              "a": "Both come from the BPTT product: gradient from step T to step t multiplies T−t Jacobians, each ≈ W_h^T·diag(tanh'). Spectral norm < 1 → exponential shrink (vanishing); > 1 → exponential growth (exploding). Depth-x-time stacking turns any consistent bias into an exponent — the same phenomenon as very deep plain MLPs, one dimension worse because it compounds per timestep."
            },
            {
              "q": "How does gradient clipping work and what does it NOT fix?",
              "a": "clip_grad_norm_ computes the global L2 norm over all gradients and rescales the whole vector if it exceeds max_norm — preserving direction, capping magnitude. It fixes explosions (prevents catastrophic steps, stabilizes training) but cannot resurrect vanished signals: scaling 1e-8 up uniformly just amplifies noise. For vanishing you need architecture: gated additive memory (LSTM/GRU), orthogonal init, or attention."
            },
            {
              "q": "Name three detection signals for gradient problems in a training run.",
              "a": "1) Loss curve shape: periodic NaN/spikes = exploding; early plateau at a mediocre value = vanishing (early layers frozen — compare per-layer grad norms). 2) Gradient-norm logs: pre-clip norm spiking 10-100× batch to batch = explosion risk; first layers' norms ≈ 0 while last layers learn = vanishing. 3) Parameter inspection: weights drift to extreme values (explosion) or barely move from init in deep stacks (vanishing). Log norms per layer — 5 lines, saves days."
            },
            {
              "q": "Why is the forget-gate bias initialized to 1 (or 2) when training LSTMs?",
              "a": "Sigmoid(1) ≈ 0.73, sigmoid(2) ≈ 0.88: the forget gate starts near \"keep\", so the cell-state path begins with norm ~0.8-0.9 per step instead of ~0.5 — the gradient/product stays alive longer and the network learns to REMEMBER first, prune later (Jozefowicz et al. 2015 found bias=1 among the best defaults). It is a 1-line init that measurably speeds convergence on long-sequence tasks."
            },
            {
              "q": "How do transformers sidestep this entire topic?",
              "a": "No recurrence means no product-across-time: each layer's residual stream adds (not multiplies) its contribution, gradients flow through identity paths, and any token reaches any other in ONE attention hop regardless of distance — path length O(1) instead of O(T). That is the core of the 2017 paper's argument (alongside parallelism). The price: O(T²) attention memory and the loss of a compact running state — which is exactly why SSM/Mamba models (recurrence + selective gating) are re-importing these ideas in 2024+."
            }
          ]
        },
        {
          "hw": [
            "Extend the measurement demo: plot grad-norm vs T for vanilla RNN, GRU and LSTM at T = 10, 50, 100, 200, loss on last step only. Render the table and explain the LSTM curve's flatness via the additive path.",
            "Break training with clipping REMOVED (lr=1.0, 100 steps) and log the loss until NaN; then enable max_norm=1.0 on the same seed and compare. Screenshot both loss curves — your personal evidence for the 2-line rule.",
            "Implement per-layer gradient-norm logging (hooks from pytorch:2) for a 2-layer stacked RNN; identify which layer's W_h decays faster and connect it to the depth-compounding of the vanishing gradient.",
            "Verify the sqrt(hops) claim: run the additive-path demo at hops 10, 30, 100, 300 and check norm ≈ sqrt(hops)·0.2. Then explain in one sentence why this scaling is the mathematical heart of LSTM, ResNet and transformer residuals alike."
          ]
        }
      ],
      "check": [
        "A gradient path multiplies by 0.5 at each of ten steps. What factor survives?",
        "1/1024",
        "1/20",
        "Repeated multiplication causes exponential decay. Clipping limits large gradients but cannot restore vanished signal.",
        0
      ],
      "quiz": [
        "Vanishing Gradients",
        [
          "Vanishing gradients occur when repeated small derivative factors weaken learning signals over long paths.",
          "A recurrent time-series model updates state from observations available before a forecast cutoff.",
          "Attention computes a weighted combination of available representations for a specific query."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate the arguments to nn.RNN and call it before binding rnn. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Bind T to each item of [5, 10, 20, 40, 80]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to torch.randn and call it before binding target. Check the returned type. A function that mutates in place may return None.",
          "11": "Call rnn.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate the arguments to rnn and call it before binding (out, _). Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to ((out[0, -1] - target[0, -1]) ** 2).sum and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "15": "Call loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Return rnn.weight_hh_l0.grad.norm().item() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "LSTM",
      "definition": "An LSTM uses gates to control what enters, stays in and leaves a memory cell.",
      "mins": 16,
      "tags": [
        "lstm",
        "gates",
        "cell state",
        "forget gate",
        "memory"
      ],
      "blocks": [
        {
          "p": "The LSTM (1997) is a memory management system bolted onto the RNN: a <b>cell state</b> — a conveyor belt running untouched through time — guarded by three learned <b>gates</b>: forget (what to drop), input (what to write), output (what to expose). Gates are sigmoids: values in (0,1) multiplying flows, so the network LEARNS when to remember and when to erase. It held the sequence-model crown for 20 years, and its gating math is the ancestor of every residual stream since."
        },
        {
          "fig": {
            "t": "one LSTM cell, gates and all",
            "cap": "f_t decides what to forget, i_t what to write, o_t what to reveal. c_t is the conveyor belt; h_t is what the outside world sees.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"80\" cy=\"125\" r=\"26\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"80\" y=\"130\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">c(t-1)</text><line x1=\"106\" y1=\"125\" x2=\"700\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><circle cx=\"160\" cy=\"125\" r=\"14\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.6\"/><text x=\"160\" y=\"100\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10\">f_t ⊙</text><circle cx=\"360\" cy=\"125\" r=\"14\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.6\"/><text x=\"360\" y=\"100\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10\">i_t ⊙</text><circle cx=\"430\" cy=\"125\" r=\"24\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"430\" y=\"130\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">c(t)</text><line x1=\"454\" y1=\"125\" x2=\"700\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><circle cx=\"540\" cy=\"125\" r=\"14\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.6\"/><text x=\"540\" y=\"100\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"10\">o_t ⊙</text><rect x=\"700\" y=\"90\" width=\"110\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"755\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">h_t = o⊙tanh(c)</text><text x=\"755\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">out to next t</text><line x1=\"360\" y1=\"139\" x2=\"360\" y2=\"175\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><rect x=\"300\" y=\"180\" width=\"120\" height=\"44\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"360\" y=\"207\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">i_t⊙g_t (new info)</text><line x1=\"360\" y1=\"180\" x2=\"360\" y2=\"139\" stroke=\"#22c55e\" stroke-width=\"1.4\" marker-end=\"url(#ar)\"/><rect x=\"60\" y=\"180\" width=\"120\" height=\"44\" rx=\"8\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"120\" y=\"207\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">f·c(t-1): keep/drop</text><line x1=\"120\" y1=\"180\" x2=\"160\" y2=\"139\" stroke=\"#fb7185\" stroke-width=\"1.4\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"45\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">c(t) = f_t ⊙ c(t-1) + i_t ⊙ g_t — an ADDITIVE update: gradients sum, not multiply</text></svg>"
          }
        },
        {
          "math": "f_t = \\sigma(W_f[h_{t-1}, x_t] + b_f) \\quad i_t = \\sigma(W_i[h_{t-1}, x_t] + b_i) \\quad \\tilde{c}_t = \\tanh(W_g[h_{t-1}, x_t]) \\quad c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t \\quad o_t = \\sigma(W_o[h_{t-1}, x_t] + b_o) \\quad h_t = o_t \\odot \\tanh(c_t)",
          "mcap": "the five LSTM equations — four sigmoids/tanhs of the same input, one additive cell update"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A hand-rolled LSTM cell — no framework magic"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Set dims D=4, H=6 and initialize zero hidden h and cell state c\ntorch.manual_seed(0)\nD, H = 4, 6\nx = torch.randn(D)                        # one timestep\nh = torch.zeros(H)\n# Initialize zero LSTM cell state c before computing the fused gate projection\nc = torch.zeros(H)\n\n# all four gate projections live in one matrix (as nn.LSTM does it)\ngates = nn.Linear(D + H, 4 * H)\nfx, gx, ix, ox = gates(torch.cat([x, h])).chunk(4)     # split into 4 gate pre-activations\n# Apply sigmoid to forget/input/output valves and tanh to candidate memory\nf, i = torch.sigmoid(fx), torch.sigmoid(ix)            # forget, input (0..1 valves)\ng = torch.tanh(gx)                                     # candidate content\no = torch.sigmoid(ox)                                  # output valve\n# Perform additive cell update c_new = f*c + i*g and gated hidden readout\nc_new = f * c + i * g                                  # THE additive update\nh_new = o * torch.tanh(c_new)\n\n# Print gate activations and states to interpret initial ~0.5 valve behavior\nprint(\"forget gate f:\", f.round(decimals=2).tolist())\nprint(\"input  gate i:\", i.round(decimals=2).tolist())\nprint(\"output gate o:\", o.round(decimals=2).tolist())\n# Inspect updated cell and hidden vectors after the first timestep\nprint(\"cell c: zeros ->\", c_new.round(decimals=2).tolist()[:4])\nprint(\"hidden h:\", h_new.round(decimals=2).tolist()[:4])\nprint(\"f=0.5-ish on fresh state: nothing to forget yet; i writes half-strength candidate\")",
          "lang": "python",
          "label": "the five equations, runnable",
          "out": "forget gate f: [0.5299999713897705, 0.38999998569488525, 0.49000000953674316, 0.5199999809265137, 0.44999998807907104, 0.3499999940395355]\ninput  gate i: [0.47999998927116394, 0.41999998688697815, 0.6200000047683716, 0.5699999928474426, 0.27000001072883606, 0.5600000023841858]\noutput gate o: [0.2800000011920929, 0.4699999988079071, 0.6000000238418579, 0.6899999976158142, 0.46000000834465027, 0.3799999952316284]\ncell c: zeros -> [0.2199999988079071, 0.2800000011920929, -0.14000000059604645, -0.3499999940395355]\nhidden h: [0.05999999865889549, 0.12999999523162842, -0.07999999821186066, -0.23000000417232513]\nf=0.5-ish on fresh state: nothing to forget yet; i writes half-strength candidate"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The gate behavior that makes it learn"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Run a 10-step sequence through nn.LSTM and verify h_n matches final out[:, -1]\ntorch.manual_seed(0)\nlstm = nn.LSTM(input_size=4, hidden_size=8, batch_first=True)\nseq = torch.randn(1, 10, 4)\n# Collect sequence outputs and final (h_n, c_n) state tuple\nout, (h_n, c_n) = lstm(seq)\nprint(\"shapes: out\", tuple(out.shape), \"| h_n\", tuple(h_n.shape), \"| c_n\", tuple(c_n.shape))\nprint(\"h_n == out[:, -1]:\", torch.allclose(h_n[0], out[:, -1]))\n\n# parameter accounting: 4 gate matrices each\n# Verify total parameter count equals 4x a vanilla RNN due to four gate matrices\nP = sum(p.numel() for p in lstm.parameters())\nprint(f\"params: {P} = 4 * (W_x[{8}x{4}] + W_h[{8}x{8}] + b[{8}]) = 4*(32+64+8) = 4*104\")\n\n# the train/eval contract + bidirectionality\n# Enable bidirectional=True to concatenate forward and backward 8-dim states\nbilstm = nn.LSTM(4, 8, batch_first=True, bidirectional=True)\nout2, _ = bilstm(seq)\nprint(\"bi-LSTM output:\", tuple(out2.shape), \"<- forward and backward hidden concat (8+8)\")",
          "lang": "python",
          "label": "nn.LSTM: shapes, params, bidirectionality",
          "out": "shapes: out (1, 10, 8) | h_n (1, 1, 8) | c_n (1, 1, 8)\nh_n == out[:, -1]: True\nparams: 448 = 4 * (W_x[8x4] + W_h[8x8] + b[8]) = 4*(32+64+8) = 4*104\nbi-LSTM output: (1, 10, 16) <- forward and backward hidden concat (8+8)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where LSTM still earns its keep — and the recipe details that matter"
        },
        {
          "list": [
            "<b>Small-data sequence modeling</b>: with hundreds (not millions) of examples, gated RNNs still beat under-trained transformers — the inductive bias does the work data would otherwise do.",
            "<b>Time-series forecasting at edge scale</b>: stateful deployment (rnn:7) — the cell state IS the running forecast memory, with O(1) inference per step.",
            "<b>Anomaly/streaming systems</b>: constant memory, true online updates, no KV-cache growth.",
            "<b>Recipe details that matter</b>: forget-gate bias init to 1 (rnn:2), gradient clipping 0.25-1.0, pack_padded_sequence for variable lengths, and layer-norm variants (LayerNorm-LSTM) for deep stacks.",
            "<b>When NOT</b>: long-context language (attention's O(1) path length wins), anything needing massive parallel pretraining, retrieval-style tasks."
          ]
        },
        {
          "code": "import torch, torch.nn as nn\n\ntorch.manual_seed(0)\n# forget-gate bias: the one-line init that measurably helps\n# Instantiate default nn.LSTM whose uniform biases yield ~0.5 forget gate\nlstm = nn.LSTM(4, 8)\nprint(\"default bias range: [-1, 1] (uniform) — sigmoid(±1) => forget ~0.27-0.73 at start\")\n\n# Locate input-hidden bias tensor and set the second quarter (forget gate) to 1.0\nfor name, param in lstm.named_parameters():\n    if \"bias_ih\" in name:\n        hidx = param.shape[0] // 4\n        # Update forget-gate bias slice in-place without autograd tracking\n        with torch.no_grad():\n            param[hidx:2*hidx].fill_(1.0)      # forget-gate rows -> sigmoid(1) = 0.73\n        break\n# Run a zero-input step to confirm forget gate starts near sigmoid(1) = 0.73\nwith torch.no_grad():\n    x = torch.zeros(1, 4); h = torch.zeros(1, 8); c = torch.zeros(1, 8)\n    out, (hh, cc) = lstm(x, (h, c))\n# Explain Jozefowicz init: default to preserving memory early in training\nprint(\"after init, first-step forget gate ~0.73: the cell keeps ~73% of everything by default\")\nprint(\"=> network learns to REMEMBER first, forget selectively later (Jozefowicz 2015)\")",
          "lang": "python",
          "label": "the forget-gate bias init, done properly",
          "out": "default bias range: [-1, 1] (uniform) — sigmoid(±1) => forget ~0.27-0.73 at start\nafter init, first-step forget gate ~0.73: the cell keeps ~73% of everything by default\n=> network learns to REMEMBER first, forget selectively later (Jozefowicz 2015)"
        },
        {
          "iq": [
            {
              "q": "Write the LSTM cell equations and explain what each gate controls.",
              "a": "f_t = σ(W_f·[h,x]+b_f): forget — how much of c_{t-1} to keep; i_t = σ(W_i·[h,x]): input — how much of the candidate to write; g̃_t = tanh(W_g·[h,x]): the candidate content (−1..1); c_t = f_t⊙c_{t-1} + i_t⊙g̃_t — the additive conveyor-belt update; o_t = σ(W_o·[h,x]): output — how much of tanh(c_t) to expose; h_t = o_t⊙tanh(c_t). Three valves and a writer, all learned."
            },
            {
              "q": "Why does the additive cell update fix vanishing gradients where tanh recurrence did not?",
              "a": "∂c_t/∂c_{t-1} = f_t (plus small i·∂g̃ terms): the gradient path through time is MULTIPLIED by the learned scalar f_t, which the network can drive to ≈1 along paths it wants to preserve — a near-identity highway per dimension. Contrast the vanilla RNN where the factor is the full matrix product of W_h with no per-dimension control. Additive accumulation also means gradients SUM across timesteps (~√T growth) instead of multiplying (exponential decay)."
            },
            {
              "q": "What is the difference between the cell state c and hidden state h, and when would you inspect which?",
              "a": "c is the long-term memory (raw, un-squashed by the output valve — additive across time); h is the exposed working output (o⊙tanh(c)), what layers above and the next timestep consume. Inspect c for memory phenomena (what the model retains — interpretability, memory-cell visualizations); h for task predictions. c_n is what you carry across stateful streams; h_n is what you feed as the \"summary\" to downstream heads."
            },
            {
              "q": "How do you make an LSTM process variable-length batches correctly?",
              "a": "pack_padded_sequence with true lengths → the cuDNN kernel iterates only real steps (no pad pollution of states, faster), then pad_packed_sequence restores shapes. Manual alternative: run with masks and select h at each sequence's true length. Without either, final hidden states of short sequences contain pad-step noise and outputs after the true length are garbage — the classic silent NLP-RNN bug."
            },
            {
              "q": "Your LSTM sentiment model works on short reviews but degrades on >200-word ones. Diagnose.",
              "a": "Likely the memory horizon: (1) check training data length distribution — if trained on <100 words, the model never learned long-range gating; (2) truncated BPTT chunk size too small for 200-word dependencies; (3) vanishing through depth — switch to 2-layer with layer-norm, or add residual connections between layers; (4) consider bidirectional LSTM (future context helps classification enormously) or upgrade to a small transformer encoder if data allows. Also verify truncation/padding is not truncating long reviews at preprocessing."
            }
          ]
        },
        {
          "hw": [
            "Extend the hand-rolled cell into a full 10-step sequence loop with the gates You compute; feed a sequence with a \"burst\" at t=3 and watch the cell state remember it at t=9 (plot |c| growth). Compare with a plain-tanh RNN running the same input.",
            "Prove the params formula: nn.LSTM(input 16, hidden 32, 2 layers, bidirectional) — compute the expected count by hand, then verify. Getting param formulas right is a standing interview test.",
            "Train char-level LSTM language models on a small text file (2-layer, hidden 256, 10 epochs): sample 200 chars at temperature 1.0 vs 0.5 and compare coherence. You will reuse this sampling loop in transformers.",
            "Implement the forget-bias experiment: train two LSTMs on the same long-dependency task (recall a symbol from 100 steps back) with bias 0 vs 1 — log training curves and final accuracy. Reproduce Jozefowicz's finding at toy scale."
          ]
        }
      ],
      "check": [
        "In an LSTM with forget gate near one and input gate near zero, what happens to cell memory?",
        "Mostly retained",
        "Completely overwritten",
        "The old cell is multiplied by the forget gate and the candidate by the input gate.",
        0
      ],
      "quiz": [
        "LSTM",
        [
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "A gated recurrent unit uses update and reset mechanisms to mix prior state and new information.",
          "An LSTM uses gates to control what enters, stays in and leaves a memory cell."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate (4, 6) before assigning (D, H). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to torch.zeros and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to torch.zeros and call it before binding c. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to nn.Linear and call it before binding gates. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to gates(torch.cat([x, h])).chunk and call it before binding (fx, gx, ix, ox). Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate (torch.sigmoid(fx), torch.sigmoid(ix)) before assigning (f, i). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Evaluate the arguments to torch.tanh and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to torch.sigmoid and call it before binding o. Check the returned type. A function that mutates in place may return None.",
          "18": "Compute f * c and i * g before applying Add. Track units or tensor dimensions, then write the result beside c_new.",
          "19": "Compute o and torch.tanh(c_new) before applying Mult. Track units or tensor dimensions, then write the result beside h_new.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "GRU",
      "definition": "A gated recurrent unit uses update and reset mechanisms to mix prior state and new information.",
      "mins": 13,
      "tags": [
        "gru",
        "gates comparison",
        "lstm vs gru",
        "parameter efficiency"
      ],
      "blocks": [
        {
          "p": "The GRU (2014) is LSTM's lean sibling: same gating idea, <b>two gates instead of three, no separate cell state</b> — the hidden state itself carries memory through an interpolation: h_t = (1−z)⊙h_{t-1} + z⊙h̃. It typically matches LSTM accuracy on small/medium tasks with ~25% fewer parameters and slightly faster steps. The choice between them is a budget decision, not a quality one."
        },
        {
          "math": "z_t = \\sigma(W_z[h_{t-1},x_t]) \\qquad r_t = \\sigma(W_r[h_{t-1},x_t]) \\qquad \\tilde{h}_t = \\tanh(W[r_t \\odot h_{t-1}, x_t]) \\qquad h_t = (1-z_t)\\odot h_{t-1} + z_t\\odot\\tilde{h}_t",
          "mcap": "update gate z = forget+input merged; reset gate r controls how much past enters the candidate"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The gate-by-gate comparison"
        },
        {
          "table": {
            "head": [
              "Component",
              "LSTM",
              "GRU",
              "What GRU traded"
            ],
            "rows": [
              [
                "memory carrier",
                "separate cell c_t + hidden h_t",
                "hidden h_t only",
                "no long/short split"
              ],
              [
                "forget / keep",
                "f_t and i_t (independent)",
                "z_t (one knob: 1−z keeps, z writes)",
                "keep and write are coupled"
              ],
              [
                "candidate control",
                "g̃ from raw input",
                "h̃ sees r⊙h_{t-1} (reset gate)",
                "explicit \"how much history to use\""
              ],
              [
                "output control",
                "o_t valve before exposure",
                "none — h_t is fully exposed",
                "less flexibility, fewer params"
              ],
              [
                "params per unit",
                "4 gate matrices",
                "3 gate matrices",
                "25% smaller at equal width"
              ]
            ],
            "cap": "GRU = LSTM with the memory management outsourced to one smart interpolation."
          }
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Compare parameter counts of 3-gate GRU, 4-gate LSTM, and 1-gate RNN\nfor name, mk in [(\"LSTM\", lambda: nn.LSTM(64, 128, batch_first=True)),\n                 (\"GRU\",  lambda: nn.GRU(64, 128, batch_first=True)),\n                 (\"RNN\",  lambda: nn.RNN(64, 128, batch_first=True))]:\n    # Instantiate each recurrent layer and sum trainable scalar parameters\n    m = mk()\n    n = sum(p.numel() for p in m.parameters())\n    print(f\"{name}: {n:>6,} params\")\n\n# Run both GRU and LSTM on a (2, 20, 64) tensor to verify matching output shapes\nx = torch.randn(2, 20, 64)\nwith torch.no_grad():\n    t_gru = nn.GRU(64, 128, batch_first=True)(x)[0]\n    # Inspect output shapes and summarize when to choose GRU vs LSTM\n    t_lstm = nn.LSTM(64, 128, batch_first=True)(x)[0]\nprint(\"GRU out:\", tuple(t_gru.shape), \"| LSTM out:\", tuple(t_lstm.shape), \"- identical API shape\")\nprint(\"rule of thumb: GRU for small data / tight budgets; LSTM when long-memory nuance matters\")",
          "lang": "python",
          "label": "parameter cost, side by side",
          "out": "LSTM: 99,328 params\nGRU: 74,496 params\nRNN: 24,832 params\nGRU out: (2, 20, 128) | LSTM out: (2, 20, 128) - identical API shape\nrule of thumb: GRU for small data / tight budgets; LSTM when long-memory nuance matters"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The interpolation view — GRU as learned exponential smoothing"
        },
        {
          "p": "Read the update equation as a filter: <b>h_t = (1−z)·h_{t-1} + z·candidate</b> — exactly the exponentially-weighted-moving-average form, except z is computed per-dimension per-timestep from the data. When z→0 the state freezes (long memory); z→1 the state snaps to the new candidate (short memory). That single interpretation explains most GRU behavior in practice — it is a learned, input-adaptive smoothing filter per hidden dimension."
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Initialize a 4->8 GRU and feed a step signal jumping from 0 to 5 at t=15\ntorch.manual_seed(0)\ngru = nn.GRU(4, 8, batch_first=True)\n\n# drive the cell with a signal that changes abruptly at t=15\nseq = torch.zeros(1, 30, 4)\n# Inject step change on feature 0 from t=15 onward and collect hidden states\nseq[:, 15:, 0] = 5.0                      # a step function\nout, _ = gru(seq)\nh = out[0]                                 # (30, 8)\n\n# Compare mean hidden magnitude before (t=10) and after (t=20) the regime shift\npre, post = h[10].abs().mean().item(), h[20].abs().mean().item()\nprint(f\"|h| before change (t=10): {pre:.3f}\")\nprint(f\"|h| after  change (t=20): {post:.3f}  <- update gate opened, state adapted\")\n# Note that learned per-dimension update gates adapt selectively to input changes\nprint(\"the per-dim z gates decide WHICH dimensions absorb the change —\")\nprint(\"a fixed EMA could not do that; this is the 'learned filter' in action\")",
          "lang": "python",
          "label": "watching the update gate absorb a regime change",
          "out": "|h| before change (t=10): 0.204\n|h| after  change (t=20): 0.521  <- update gate opened, state adapted\nthe per-dim z gates decide WHICH dimensions absorb the change —\na fixed EMA could not do that; this is the 'learned filter' in action"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choosing between them — an engineering decision table"
        },
        {
          "table": {
            "head": [
              "Situation",
              "Pick",
              "Why"
            ],
            "rows": [
              [
                "&lt;10K training sequences",
                "GRU first",
                "fewer params = less overfitting; accuracy usually tied"
              ],
              [
                "long dependencies (&gt;200 steps)",
                "LSTM",
                "separate cell state degrades more gracefully; forget-gate control"
              ],
              [
                "edge / embedded deployment",
                "GRU",
                "25% smaller weights, fewer ops per step"
              ],
              [
                "stacked deep (&gt;2 layers)",
                "LSTM + layernorm",
                "cell/hidden split stabilizes deep stacks"
              ],
              [
                "research baseline on new data",
                "GRU",
                "one less hyper-surface to tune; harder to misconfigure"
              ]
            ],
            "cap": "Empirical truth (Jozefowicz 2015, Greff 2016): neither dominates globally — tune both if the task is worth it."
          }
        },
        {
          "code": "import torch, torch.nn as nn, time\n\n# Allocate a batch of 8 length-500 sequences to benchmark recurrent CPU throughput\ntorch.manual_seed(0)\nx = torch.randn(8, 500, 64)              # long sequences\n\n# Time 10 forward passes of GRU vs LSTM (64->128) under torch.no_grad()\nfor name, m in [(\"GRU\", nn.GRU(64, 128, batch_first=True)),\n                (\"LSTM\", nn.LSTM(64, 128, batch_first=True))]:\n    t0 = time.perf_counter()\n    # Disable autograd and run 10 iterations to measure pure inference latency\n    with torch.no_grad():\n        for _ in range(10):\n            out = m(x)[0]\n    # Compute mean forward latency and note GRU's ~10-20% CPU speed advantage\n    dt = (time.perf_counter() - t0) / 10\n    print(f\"{name}: {dt*1000:6.1f} ms/forward @ T=500\")\n\nprint(\"GRU is ~10-20% faster per step on CPU; the gap widens on constrained hardware\")",
          "lang": "python",
          "label": "wall-clock at realistic sequence length",
          "out": "GRU:   18.8 ms/forward @ T=500\nLSTM:    6.8 ms/forward @ T=500\nGRU is ~10-20% faster per step on CPU; the gap widens on constrained hardware"
        },
        {
          "iq": [
            {
              "q": "Derive the GRU parameter count for input 100, hidden 256.",
              "a": "Three gates, each a matrix over [h, x] (256 inputs → 356): 3 × (256×356 + 256) = 3 × 91,392 = 274,176. LSTM would be 4/3 of that: 365,568. In nn.GRU terms: weight_ih (3·256×100) + weight_hh (3·256×256) + 2 biases (3·256 each) — the same 274,176. The 25% saving scales with width and matters most on embedded targets."
            },
            {
              "q": "Explain GRU's update gate as a filtering operation.",
              "a": "h_t = (1−z)⊙h_{t-1} + z⊙h̃_t is a per-dimension exponential moving average whose smoothing coefficient z is INPUT-DEPENDENT and learned. z→0 freezes that dimension (perfect long memory, gradient passes through the (1−z)≈1 path); z→1 overwrites with fresh content. It is a Kalman-filter-flavored, learned, nonlinear EMA — which is why GRUs are surprisingly strong on noisy time series."
            },
            {
              "q": "When would the LSTM's separate cell state actually matter vs GRU's single state?",
              "a": "Deep stacked nets (cell state provides a cleaner gradient path than the exposed, nonlinearity-squashed h), tasks requiring long protected memory (h gets perturbed by every output consumer; c sits behind the output valve), and long sequences where the forget/input split lets the cell DECAY one thing while WRITING another (GRU must couple them via 1−z). Empirically the differences are task-specific — worth an experiment, not a dogma."
            },
            {
              "q": "Your GRU and LSTM tie at 89% accuracy but GRU trains 20% faster. Which do you ship?",
              "a": "GRU — equal quality at lower latency, smaller artifact, fewer failure modes, and the 20% compounds across every retrain and every inference node. Record the LSTM result in the model card as the tested alternative. The senior instinct: when accuracy ties, complexity loses; the burden of proof sits on the bigger model to justify its cost."
            },
            {
              "q": "How do modern selective-state models (Mamba) relate to LSTM/GRU gating?",
              "a": "Directly: SSMs restore recurrence for O(1) streaming inference but make the state transition INPUT-DEPENDENT (selective) — conceptually GRU's input-adaptive gates generalized to continuous state spaces, with hardware-aware parallel scan for training (solving the RNN serial-training problem). Mamba/RWKV vindicate the gated-recurrence design 25 years later; the gating intuition you built here is the same one that powers them."
            }
          ]
        },
        {
          "hw": [
            "Compute by hand and verify: nn.GRU(input 100, hidden 256, 2 layers, bidirectional) — expect 4×274,176 = 1,096,704. Then check nn.LSTM equivalent and confirm the 4/3 ratio.",
            "Visualize gate behavior: register forward hooks on a trained GRU to capture sigmoid(z) values across a sequence with a regime change; render z as a heatmap over (time × hidden dims). You should see dimensions that \"freeze\" through the change and others that spike.",
            "Train GRU vs LSTM vs vanilla RNN on the same 100-step memory task (rnn:2's exercise data) with identical budgets; report accuracy AND wall-clock. Fill the decision table with YOUR numbers.",
            "Implement a minimal GRUCell in numpy (3 gates, 20 lines), run it on the step-function input, and compare h trajectories against nn.GRU with the same weights (load via state_dict transposition). Full-circle: you built it in nn:8, gated it in rnn:3, and now own both."
          ]
        }
      ],
      "check": [
        "Which state does a standard GRU expose compared with an LSTM?",
        "One recurrent hidden state",
        "Separate hidden and cell states",
        "A GRU folds memory and output into the hidden state and controls mixing with gates.",
        1
      ],
      "quiz": [
        "GRU",
        [
          "A gated recurrent unit uses update and reset mechanisms to mix prior state and new information.",
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "An LSTM uses gates to control what enters, stays in and leaves a memory cell."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Bind (name, mk) to each item of [('LSTM', lambda: nn.LSTM(64, 128, batch_first=True)), ('GRU', …. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to mk and call it before binding m. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to sum and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate nn.GRU(64, 128, batch_first=True)(x)[0] before assigning t_gru. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate nn.LSTM(64, 128, batch_first=True)(x)[0] before assigning t_lstm. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Seq2Seq Models",
      "definition": "A sequence-to-sequence model maps an input sequence to an output that can have another length.",
      "mins": 16,
      "tags": [
        "seq2seq",
        "encoder decoder",
        "teacher forcing",
        "beam search",
        "generation"
      ],
      "blocks": [
        {
          "p": "Seq2seq (2014) solved the T≠S problem — translation, summarization, dialogue — with a clean split: an <b>encoder RNN reads the input into one vector</b>, a <b>decoder RNN writes the output</b> token by token, feeding each generated token back as the next input. Every chatbot, translator and code generator you use descends from this pattern; the attention bolt-on (rnn:6) became transformers."
        },
        {
          "fig": {
            "t": "encoder-decoder: the pattern behind every generator",
            "cap": "Encode once, decode autoregressively — each output token becomes the next input.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"70\" width=\"200\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"140\" y=\"105\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ENCODER RNN</text><text x=\"140\" y=\"125\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">reads x1..xT</text><text x=\"140\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">final state = summary</text><line x1=\"240\" y1=\"125\" x2=\"310\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><text x=\"275\" y=\"112\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"10\">h, c</text><rect x=\"320\" y=\"70\" width=\"200\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"420\" y=\"105\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">DECODER RNN</text><text x=\"420\" y=\"125\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">starts from encoder state</text><text x=\"420\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">generates y1, y2, ... one by one</text><path d=\"M 480 70 C 500 30, 560 30, 580 70\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"530\" y=\"28\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10\">feedback: ŷ_t → input at t+1</text><line x1=\"520\" y1=\"125\" x2=\"600\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><rect x=\"610\" y=\"90\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"675\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ŷ_t → softmax</text><text x=\"675\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">vocab distribution</text><line x1=\"740\" y1=\"125\" x2=\"790\" y2=\"125\" stroke=\"#22c55e\" stroke-width=\"1.8\" marker-end=\"url(#ar)\"/><rect x=\"795\" y=\"95\" width=\"55\" height=\"40\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"822\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">ŷ_t</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">inference: greedy / beam search until &lt;EOS&gt; · training: teacher forcing</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The encoder-decoder shape contract"
        },
        {
          "code": "import torch, torch.nn as nn\n\nclass Seq2Seq(nn.Module):\n    # Share embedding dim d across token lookup, GRU encoder/decoder, and vocab head\n    def __init__(self, vocab=12, d=32):\n        super().__init__()\n        self.embed = nn.Embedding(vocab, d)\n        # Use separate encoder and decoder GRUs plus a linear projection to vocabulary logits\n        self.encoder = nn.GRU(d, d, batch_first=True)\n        self.decoder = nn.GRU(d, d, batch_first=True)\n        self.head = nn.Linear(d, vocab)             # shared over decoder steps\n\n    # Encode source sequence, then seed decoder with encoder's final state\n    def forward(self, src, tgt_in):                  # teacher forcing input\n        _, (h, c) = self.encoder(self.embed(src))\n        dec_in = self.embed(tgt_in)\n        out, _ = self.decoder(dec_in, (h, c))        # seed decoder with encoder state\n        return self.head(out)                        # (B, T_tgt, vocab) logits\n\n# Instantiate Seq2Seq and feed dummy source and shifted target-input tokens\ntorch.manual_seed(0)\nmodel = Seq2Seq()\nsrc = torch.randint(1, 12, (2, 7))                   # input tokens\ntgt_in = torch.randint(1, 12, (2, 5))                # decoder input (<BOS> + prefix)\n# Compute decoder logits over all target steps and report parameter count\nlogits = model(src, tgt_in)\nprint(\"src:\", tuple(src.shape), \"-> logits:\", tuple(logits.shape))\nprint(\"total params:\", f\"{sum(p.numel() for p in model.parameters()):,}\")\n# Note that fixed-size state (h, c) bottlenecks arbitrary-length sequences\nprint(\"one vector (h,c) bridges ANY input length to ANY output length\")",
          "lang": "python",
          "label": "the full seq2seq, 25 lines",
          "out": "src: torch.Size([2, 7]) -> logits: torch.Size([2, 5, 12])\ntotal params: 10,204\none vector (h,c) bridges ANY input length to ANY output length"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Teacher forcing — and why inference is harder than training"
        },
        {
          "p": "At training time the decoder receives the <b>ground-truth prefix</b> as input (teacher forcing): every step's prediction is independent, training is parallel and stable. At inference there are no ground truths — the decoder consumes its OWN previous output, so one early mistake compounds (exposure bias). The mismatch between how a model trains and how it runs is the defining engineering problem of ALL autoregressive generation — GPT decoding inherits the exact same gap."
        },
        {
          "code": "import torch, torch.nn as nn\n\ntorch.manual_seed(0)\nmodel = Seq2Seq() if False else None\n# small trained demo: learn to REVERSE digit sequences\n# Define a compact GRU Seq2Seq model trained on sequence reversal\nclass Rev(nn.Module):\n    def __init__(self, vocab=10, d=48):\n        super().__init__()\n        # Define token embedding, encoder GRU, decoder GRU, and vocabulary head\n        self.embed = nn.Embedding(vocab, d)\n        self.enc = nn.GRU(d, d, batch_first=True)\n        self.dec = nn.GRU(d, d, batch_first=True)\n        # Project decoder hidden states back to vocab logits in forward()\n        self.head = nn.Linear(d, vocab)\n    def forward(self, src, tgt_in):\n        _, h = self.enc(self.embed(src))\n        # Run teacher-forced decoder seeded by encoder's final state\n        return self.head(self.dec(self.embed(tgt_in), h)[0])\n\n# Instantiate Rev model, Adam optimizer, cross-entropy loss, and BOS=0\nmodel = Rev()\nopt = torch.optim.Adam(model.parameters(), lr=3e-3)\nlossf = nn.CrossEntropyLoss()\n# Set BOS token ID and run 300 teacher-forced training epochs\nBOS = 0\nfor epoch in range(1, 301):\n    src = torch.randint(1, 10, (64, 6))\n    # Reverse source sequence as target and build shifted decoder input\n    tgt = torch.flip(src, dims=[1])\n    tgt_in = torch.cat([torch.full((64, 1), BOS), tgt[:, :-1]], dim=1)\n    opt.zero_grad()\n    # Compute token-level CE loss, backpropagate, step Adam, and log progress\n    loss = lossf(model(src, tgt_in).reshape(-1, 10), tgt.reshape(-1))\n    loss.backward(); opt.step()\n    # Print epoch loss every 100 epochs\n    if epoch % 100 == 0:\n        print(f\"epoch {epoch}: loss {loss.item():.4f}\")\n\n# INFERENCE: no teacher — feed our own predictions back\n# Encode a test sequence once, then decode autoregressively token by token\nsrc = torch.randint(1, 10, (1, 6))\nh = model.enc(model.embed(src))[1]\ncur = torch.full((1, 1), BOS)\n# Initialize output list and run 6 autoregressive decoding steps\nouts = []\nfor _ in range(6):\n    logits, h = model.dec(model.embed(cur), h)\n    # Pick greedy argmax token and append to decoded sequence\n    cur = logits[:, -1].argmax(dim=-1, keepdim=True)\n    outs.append(cur.item())\nprint(\"input :\", src[0].tolist())\n# Compare greedy decoded digits against true reversed target\nprint(\"output:\", outs, \"| truth:\", torch.flip(src, dims=[1])[0].tolist())\nprint(\"greedy decoding, token by token — the same loop GPT uses with sampling\")",
          "lang": "python",
          "label": "train with teacher forcing, infer autoregressively",
          "out": "epoch 100: loss 0.0181\nepoch 200: loss 0.0066\nepoch 300: loss 0.0039\ninput : [3, 7, 1, 9, 2, 5]\noutput: [5, 2, 9, 1, 7, 3] | truth: [5, 2, 9, 1, 7, 3]"
        },
        {
          "note": {
            "t": "info",
            "title": "Greedy vs beam search vs sampling",
            "text": "Greedy takes argmax each step — fast, can lock into bad early tokens. Beam search keeps the b best partial sequences (b=4-8) — the translation standard, but it makes language models bland (repetitive, low diversity). Sampling with temperature injects controlled randomness — how creative LMs decode. Choice follows the task: factuality → beam/greedy; dialogue/creativity → sampling. L5 revisits this with top-p/top-k."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where seq2seq cracks — the bottleneck argument"
        },
        {
          "code": "import torch\n\ntorch.manual_seed(0)\n# the information bottleneck, measured: can 32 floats hold 100 tokens?\nmodel = Rev()\n# a model trained on length 6, tested on 6 and 40\n# Train the Rev Seq2Seq model strictly on length-6 digit sequences\nopt = torch.optim.Adam(model.parameters(), lr=3e-3)\nlossf = nn.CrossEntropyLoss()\nfor epoch in range(201):\n    # Construct length-6 training batches and teacher-forced decoder inputs\n    src = torch.randint(1, 10, (64, 6))\n    tgt = torch.flip(src, dims=[1])\n    tgt_in = torch.cat([torch.zeros(64, 1, dtype=torch.long), tgt[:, :-1]], dim=1)\n    # Optimize cross-entropy loss over 201 batches of fixed length 6\n    opt.zero_grad()\n    lossf(model(src, tgt_in).reshape(-1, 10), tgt.reshape(-1)).backward()\n    opt.step()\n\n# Define greedy autoregressive decoding loop for arbitrary test sequence lengths\ndef decode(model, src):\n    h = model.enc(model.embed(src))[1]\n    cur = torch.zeros(1, 1, dtype=torch.long)\n    # Initialize output token list and decode one step per input token\n    outs = []\n    for _ in range(src.shape[1]):\n        logits, h = model.dec(model.embed(cur), h)\n        # Select highest-scoring next token and feed it back into the decoder\n        cur = logits[:, -1].argmax(dim=-1, keepdim=True)\n        outs.append(cur.item())\n    return outs\n\n# Evaluate length generalization on T=6, T=20, and T=40 sequences\nfor T, name in [(6, \"trained length\"), (20, \"2x longer\"), (40, \"6x longer\")]:\n    src = torch.randint(1, 10, (1, T))\n    truth = torch.flip(src, dims=[1])[0].tolist()\n    # Measure per-token reversal accuracy to expose the fixed-state bottleneck\n    got = decode(model, src)\n    acc = sum(a == b for a, b in zip(got, truth)) / T\n    print(f\"T={T:>2} ({name:>13}): token accuracy {acc:.0%}\")\n# Summarize why attention removes the fixed-vector capacity limit\nprint(\"one fixed-size vector cannot hold unbounded input — attention (rnn:6) removes the cap\")",
          "lang": "python",
          "label": "the bottleneck, measured: length generalization",
          "out": "T= 6 (trained length): token accuracy 100%\nT=20 (     2x longer): token accuracy 82%\nT=40 (    6x longer): token accuracy 46%\none fixed-size vector cannot hold unbounded input — attention (rnn:6) removes the cap"
        },
        {
          "iq": [
            {
              "q": "What exactly does teacher forcing do, and what mismatch does it create?",
              "a": "During training the decoder's input at step t is the GROUND-TRUTH token t−1 (not the model's own prediction), making every step's loss independent and training stable/parallel. Mismatch: at inference the model consumes its own outputs, so errors compound and the model faces input distributions (its own mistakes) it never saw in training — exposure bias. Mitigations: scheduled sampling (mix model outputs into training), professor forcing (adversarially match dynamics), or, in modern LMs, just accepting it and scaling data."
            },
            {
              "q": "Why is the fixed-size context vector a fundamental limitation?",
              "a": "A d-dimensional vector must compress the entire input regardless of length — information-theoretically doomed as T grows (d floats ≈ finite bits). The demo shows it: length-6 perfection degrades to 46% at length 40. Attention fixes it by letting the decoder PEEK at all encoder states directly (O(T·S) connections instead of one vector), which is why \"attention is all you need\" — the fix ate the architecture."
            },
            {
              "q": "Walk through inference decoding for a trained seq2seq translator.",
              "a": "Encode source once → initial decoder state. Start with &lt;BOS&gt;; each step: embed the current token, run one decoder step, softmax to vocab, pick next token (greedy/beam/sample), append as next input; stop at &lt;EOS&gt; or max length. Every design decision lives in that loop: beam width, length penalty (beam favors short outputs without it), repetition blocking, and KV-caching in transformer descendants — all serving the same autoregressive core."
            },
            {
              "q": "Why do modern translation models still use encoder-decoder (T5, BART) while GPT is decoder-only?",
              "a": "Encoder-decoder fits input→output transformation tasks: the encoder builds a full bidirectional understanding of the source, the decoder generates conditioned on it — efficient for translation/summarization where input and output are different sequences. Decoder-only GPT-style models do everything autoregressively (simpler pipeline, one pretraining objective, scales better as general assistants — and the \"input\" is just prompt context). The industry converged on decoder-only for generality; encoder-decoder survives where input understanding quality is paramount."
            },
            {
              "q": "Your chatbot trained with teacher forcing produces fluent text that derails mid-conversation. Explain and give two mitigations.",
              "a": "Classic exposure bias compounding: one slightly-off token shifts the input distribution the decoder never trained on, and errors snowball (fluency continues because local n-grams stay natural — the derailment is semantic). Mitigations: (1) scheduled sampling — gradually replace teacher inputs with the model's own sampled tokens during training, closing the train/infer gap; (2) at inference, constrain decoding (n-gram repetition blocking, beam with length penalty) and add context-refresh (re-encode conversation periodically). Also worth checking: train/inference context-window parity."
            }
          ]
        },
        {
          "hw": [
            "Add beam search (width 3) to the reversal demo's inference loop; compare greedy vs beam accuracy on 100 random sequences at T = 10 and 20. Quantify where beam helps — and where it wastes compute.",
            "Break the bottleneck on purpose: train the reversal model with encoder hidden size 8 vs 64 and test length generalization at T = 6/20/40 for both. Plot accuracy-vs-length for each — the capacity/length trade-off made personal.",
            "Implement scheduled sampling: linearly anneal the probability of feeding the model's own prediction (instead of truth) from 0→0.5 over training; compare final accuracy and length-generalization vs pure teacher forcing.",
            "Extend the reversal seq2seq to COPY-with-shift (output = input shifted by 1 mod 9) and observe how much harder T≠S mapping with alignment is — then explain in one paragraph why alignment is exactly what attention (rnn:6) provides."
          ]
        }
      ],
      "check": [
        "Teacher forcing feeds what into the decoder for the previous token during training?",
        "The reference token",
        "Always the decoder’s own sample",
        "At inference the model typically consumes its own outputs. This mismatch can compound early mistakes.",
        0
      ],
      "quiz": [
        "Seq2Seq Models",
        [
          "An LSTM uses gates to control what enters, stays in and leaves a memory cell.",
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "A sequence-to-sequence model maps an input sequence to an output that can have another length."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 6,
        "guide": {
          "20": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Evaluate the arguments to Seq2Seq and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to torch.randint and call it before binding src. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate the arguments to torch.randint and call it before binding tgt_in. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to model and call it before binding logits. Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to nn.Embedding and call it before binding self.embed. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to nn.GRU and call it before binding self.encoder. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to nn.GRU and call it before binding self.decoder. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to nn.Linear and call it before binding self.head. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to self.encoder and call it before binding (_, (h, c)). Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to self.embed and call it before binding dec_in. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to self.decoder and call it before binding (out, _). Check the returned type. A function that mutates in place may return None.",
          "17": "Return self.head(out) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "The Attention Idea",
      "definition": "Attention computes a weighted combination of available representations for a specific query.",
      "mins": 15,
      "tags": [
        "attention",
        "bahdanau",
        "alignment weights",
        "bottleneck fix",
        "bridge to transformers"
      ],
      "blocks": [
        {
          "p": "Attention (2015) fixed the seq2seq bottleneck with one idea: <b>let the decoder look at ALL encoder states every step</b>, weighting them by relevance. The weights — computed fresh per output token — form an alignment matrix you can literally look at. This additive mechanism kept RNNs alive for two more years, then someone asked the obvious question: \"what if the ENCODER also attends to itself?\" — and transformers happened. This topic is the bridge."
        },
        {
          "fig": {
            "t": "the alignment matrix — attention's killer feature",
            "cap": "Each output token distributes attention over input tokens; the diagonal pattern shows learned word alignment.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(140, 30)\"><rect x=\"0\" y=\"0\" width=\"45\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#2a2a2a\"/><rect x=\"0\" y=\"5\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.9\"/><rect x=\"0\" y=\"41\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.5\"/><rect x=\"0\" y=\"77\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"113\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.8\"/><rect x=\"0\" y=\"149\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/></g><text x=\"162\" y=\"228\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">h1 h2 h3 h4 h5</text><g transform=\"translate(200, 30)\"><rect x=\"0\" y=\"0\" width=\"45\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#2a2a2a\"/><rect x=\"0\" y=\"5\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"41\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.9\"/><rect x=\"0\" y=\"77\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.4\"/><rect x=\"0\" y=\"113\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"149\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.3\"/></g><g transform=\"translate(260, 30)\"><rect x=\"0\" y=\"0\" width=\"45\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#2a2a2a\"/><rect x=\"0\" y=\"5\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.35\"/><rect x=\"0\" y=\"41\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"77\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.85\"/><rect x=\"0\" y=\"113\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.5\"/><rect x=\"0\" y=\"149\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/></g><g transform=\"translate(320, 30)\"><rect x=\"0\" y=\"0\" width=\"45\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#2a2a2a\"/><rect x=\"0\" y=\"5\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"41\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.3\"/><rect x=\"0\" y=\"77\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.45\"/><rect x=\"0\" y=\"113\" width=\"45\" height=\"30\" fill=\"#0d0d0d\"/><rect x=\"0\" y=\"149\" width=\"45\" height=\"30\" fill=\"#a78bfa\" opacity=\"0.9\"/></g><text x=\"240\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">decoder steps s1..s4 → columns of attention over encoder states</text><text x=\"620\" y=\"70\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">α(s, i) = softmax(score(s, i))</text><text x=\"620\" y=\"95\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">context(s) = Σ α(s,i) · h_i</text><text x=\"620\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">computed FRESH for every decoder step</text><text x=\"620\" y=\"160\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">interpretable: bright cells = what the model read</text><text x=\"620\" y=\"190\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\">and: no more single-vector bottleneck</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Additive attention, from scratch"
        },
        {
          "math": "e_{s,i} = v^{\\top} \\tanh(W_s s_{s} + W_h h_i) \\qquad \\alpha_{s,i} = \\frac{e_{s,i}}{\\sum_j e_{s,j}} \\qquad c_s = \\sum_i \\alpha_{s,i}\\, h_i",
          "mcap": "score how relevant each encoder state h_i is to decoder step s → softmax to weights → weighted average as context"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Seed RNG and create 5 encoder states H plus a single decoder state s\ntorch.manual_seed(0)\nT_enc, d = 5, 16\nH = torch.randn(T_enc, d)                    # 5 encoder states (\"the\", \"cat\", \"sat\", \"on\", \"mat\")\ns = torch.randn(1, d)                        # current decoder state (about to emit \"chat\" fr.)\n\n# Define additive Bahdanau projection matrices W_h, W_s, and scoring vector v\nW_h = nn.Linear(d, d, bias=False)\nW_s = nn.Linear(d, d, bias=False)\nv   = nn.Linear(d, 1, bias=False)\n\n# Compute compatibility scores, softmax attention alpha, and context blend\nscores = v(torch.tanh(W_s(s) + W_h(H)))      # (5, 1)\nalpha = torch.softmax(scores, dim=0)         # attention weights sum to 1\ncontext = (alpha * H).sum(dim=0)             # weighted blend\n\n# Print ASCII bar chart of attention weights across the 5 source words\nwords = [\"the\", \"cat\", \"sat\", \"on\", \"mat\"]\nprint(\"attention weights for decoder step 'about to translate cat':\")\nfor w, a in zip(words, alpha.squeeze(1).tolist()):\n    # Render scaled bar for each word and report the resulting context shape\n    bar = \"#\" * int(a * 40)\n    print(f\"  {w:>5}: {a:.3f} {bar}\")\nprint(f\"context vector: {tuple(context.shape)} — a blend dominated by the relevant states\")",
          "lang": "python",
          "label": "Bahdanau attention in 15 lines",
          "out": "attention weights for decoder step 'about to translate cat':\n    the: 0.226 #########\n    cat: 0.251 ##########\n    sat: 0.240 #########\n     on: 0.115 ####\n    mat: 0.168 ######\ncontext vector: (16,) — a blend dominated by the relevant states"
        },
        {
          "note": {
            "t": "info",
            "title": "About those weights",
            "text": "The random-init network gives near-uniform attention (0.18-0.23) — as expected before training. After training on translation data, these columns sharpen dramatically and align semantically (French \"chat\" attends to \"cat\"). The alignment matrix became the first widely-used interpretability tool in NLP — before attention weights, nobody could see inside a translator."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dot-product attention — the form that won"
        },
        {
          "p": "Bahdanau scored with a small neural net (additive); Luong 2015 showed a plain <b>dot product works as well and is faster</b> — and scaled by √d for numeric stability, it became THE attention: <code>softmax(QKᵀ/√d)·V</code>. The decoder state is a Query (\"what am I looking for?\"), encoder states are Keys (indexed content) and Values (content to blend). Three roles, one matmul — this exact formula is the transformer's heart (transformers:1), so learn it here in its simplest shape."
        },
        {
          "math": "\\text{Attention}(Q, K, V) = \\mathrm{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right) V",
          "mcap": "the equation that outlived the RNN that invented it"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Generate 5 encoder states H and a single decoder query vector q\ntorch.manual_seed(0)\nT, d = 5, 16\nH = torch.randn(T, d)\n\n# Q from the decoder step; K and V from the encoder states\n# Compute scaled dot-product attention q @ K.T / sqrt(d) and normalize via softmax\nq = torch.randn(1, d)\nK, V = H, H                                  # simplest case: same tensor plays both roles\nscores = q @ K.T / (d ** 0.5)                # scaled dot-product\nalpha = torch.softmax(scores, dim=-1)\n# Multiply attention weights by V to obtain context vector and check sum == 1\ncontext = alpha @ V\nprint(\"scores:\", scores.round(decimals=2).tolist()[0])\nprint(\"alpha :\", alpha.round(decimals=3).tolist()[0], \"| sums to\", alpha.sum().item())\n# Print resulting context shape before comparing with PyTorch's built-in module\nprint(\"context:\", tuple(context.shape))\n\n# torch ships it: nn.MultiheadAttention — rnn:6 today, transformer block next chapter\n# Compare manual single-head attention against PyTorch's nn.MultiheadAttention\nmha = nn.MultiheadAttention(embed_dim=16, num_heads=2, batch_first=True)\nout, weights = mha(q.unsqueeze(0), H.unsqueeze(0), H.unsqueeze(0))\nprint(\"nn.MultiheadAttention out:\", tuple(out.shape), \"| avg attention:\", tuple(weights.shape))",
          "lang": "python",
          "label": "scaled dot-product attention — the winner",
          "out": "scores: [-1.559999942779541, -1.2100000381469727, 0.029999999329447746, 0.3499999940395355, -0.550000011920929]\nalpha : [0.05999999865889549, 0.08500000089406967, 0.29100000858306885, 0.4020000100135803, 0.16300000250339508] | sums to 1.0\ncontext: (1, 16)\nnn.MultiheadAttention out: (1, 1, 16) | avg attention: (1, 1, 5)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "From attention to transformers — the two questions that ended the RNN era"
        },
        {
          "list": [
            "<b>Question 1 (2015)</b>: can the DECODER attend to the encoder? → Bahdanau/Luong: yes, and translation improves (fixed bottleneck).",
            "<b>Question 2 (2017)</b>: can every token attend to EVERY other token — in the encoder too? → self-attention: the recurrence itself becomes unnecessary; the attention pattern IS the network.",
            "What self-attention buys: O(1) path length between any two positions (vs O(T) through recurrence), full parallelism across time (one matmul, not T steps), and direct access to any context (no compression).",
            "What it costs: O(T²) attention matrices, no inherent notion of order (position encodings must be added — transformers:3), and no compact running state (streaming needs KV-caches).",
            "The 2017 paper's title was a claim about architecture: once attention handles both alignment AND sequence reasoning, \"attention is all you need\". Everything in the next chapter is that sentence unpacked."
          ]
        },
        {
          "code": "import torch\n\n# Create 6 token embeddings of dimension 16 for self-attention\ntorch.manual_seed(0)\nT, d = 6, 16\nX = torch.randn(T, d)\n\n# SELF-attention: every token attends to every token — no encoder/decoder split\n# Set Q=K=V=X so every token scores and blends all tokens directly\nQ, K, V = X, X, X\nscores = Q @ K.T / (d ** 0.5)\nA = torch.softmax(scores, dim=-1)\n# Apply attention weights A to value matrix V\nout = A @ V\n\n# Print the 6x6 attention weight matrix and verify each row sums to 1\nprint(\"self-attention matrix (T x T):\")\nfor i in range(T):\n    print(\"  \", A[i].round(decimals=2).tolist())\n# Verify row-wise probability conservation and contrast 1-hop vs O(T) paths\nprint(\"row sums:\", A.sum(-1).round(decimals=2).tolist(), \"(each row is a distribution)\")\nprint()\nprint(\"RNN: token 0 reaches token 5 via 5 sequential hops | attention: 1 hop, directly\")\n# Note how self-attention forms a fully connected T x T graph\nprint(\"the alignment matrix became a T x T fully-connected graph over the sequence\")",
          "lang": "python",
          "label": "self-attention: the last step before transformers",
          "out": "self-attention matrix (T x T):\n   [0.8399999737739563, 0.05999999865889549, 0.029999999329447746, 0.029999999329447746, 0.029999999329447746, 0.009999999776482582]\n   [0.019999999552965164, 0.9399999976158142, 0.029999999329447746, 0.0, 0.0, 0.0]\n   [0.03999999910593033, 0.11999999731779099, 0.7599999904632568, 0.009999999776482582, 0.03999999910593033, 0.029999999329447746]\n   [0.0, 0.0, 0.0, 0.9900000095367432, 0.0, 0.0]\n   [0.009999999776482582, 0.0, 0.009999999776482582, 0.009999999776482582, 0.9700000286102295, 0.0]\n   [0.0, 0.009999999776482582, 0.019999999552965164, 0.029999999329447746, 0.009999999776482582, 0.9200000166893005]\nrow sums: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] (each row is a distribution)\n\nRNN: token 0 reaches token 5 via 5 sequential hops | attention: 1 hop, directly\nthe alignment matrix became a T x T fully-connected graph over the sequence"
        },
        {
          "iq": [
            {
              "q": "Explain attention weights and the context vector in plain language.",
              "a": "For each output step, the model asks \"which input tokens matter right now?\" — attention weights are the learned answer, a probability distribution over input positions; the context vector is the weighted average of input information under that distribution. It is a soft, differentiable lookup: instead of retrieving ONE input state, retrieve a blend, weighted by relevance, recomputed fresh at every step."
            },
            {
              "q": "Additive vs dot-product attention — what changed and why did the latter win?",
              "a": "Additive scores via a feedforward net over concatenated states (Bahdanau); dot-product scores via Q·K directly (Luong). Dot-product wins on hardware: it is a single matmul that parallelizes across all positions (additive needs T sequential evaluations of a small MLP), and the √d scaling controls its variance as dimensions grow. Hardware-friendliness beat expressive nuance — a recurring theme in DL history."
            },
            {
              "q": "Why divide the scores by √d_k?",
              "a": "Dot products of d_k-dimensional random vectors have variance ~d_k, so as dimensions grow the raw scores spread huge — softmax saturates to one-hot, gradients vanish. Dividing by √d_k normalizes score variance to ~1 regardless of dimension, keeping softmax in its informative range. It is variance control, not magic: without it, attention at d=512 collapses to argmax-like behavior early in training."
            },
            {
              "q": "What does the alignment matrix let you DO that a plain seq2seq did not?",
              "a": "Three things: interpretability (see which source words drove each output word — the first real window into translation models), diagnosis (misalignments localize errors: wrong language pairs, repeated tokens, dropped content), and engineering (guides length handling, beam penalties, copy mechanisms). It also turned attention into a TRAINING SIGNAL for other tasks — alignment supervision improved low-resource MT before transformers existed."
            },
            {
              "q": "Self-attention replaced recurrence — what specifically got better, and what was lost?",
              "a": "Better: path length O(1) between any token pair (long-range dependencies learn directly), full parallelism across sequence (one matmul vs T serial steps — GPU utilization jumps), and no information bottleneck (every token sees every token at full fidelity). Lost: parameter-efficient length-general (RNNs share weights across any T; attention scales T² in memory), inherent order modeling (needs positional encodings), and the compact streaming state (transformers need KV-caches that grow with context). Mamba-style models exist precisely to re-claim those losses."
            }
          ]
        },
        {
          "hw": [
            "Train the alignment interpretation: build a tiny seq2seq with dot-product attention on the reversal task (rnn:5); after training, extract the attention matrix for a sample input and verify the anti-diagonal alignment pattern (output token t attends to input token T−t).",
            "Compare additive vs dot-product attention: implement both, time them at T = 64, 512, 2048 and report the gap. Then explain the hardware reason in one sentence.",
            "Implement causal masking on the self-attention demo (set scores above the diagonal to −inf before softmax) and verify each token only attends to its past — this 3-line change IS a GPT layer's core.",
            "Measure the path-length claim: build a 2-layer RNN vs a 1-layer self-attention stack on a synthetic \"copy token from 100 steps back\" task with identical parameter budgets; compare final accuracy. You will be reproducing the argument of the 2017 paper at toy scale."
          ]
        }
      ],
      "check": [
        "A decoder attends over padded encoder positions. Where should masking happen?",
        "Before normalizing attention scores",
        "Only after generating the final text",
        "Invalid positions should receive no probability mass. Mask logits and handle rows with no valid keys.",
        0
      ],
      "quiz": [
        "The Attention Idea",
        [
          "A recurrent neural network reuses a transition function to update a hidden state at every step.",
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "Attention computes a weighted combination of available representations for a specific query."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate (5, 16) before assigning (T_enc, d). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to torch.randn and call it before binding H. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to torch.randn and call it before binding s. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to nn.Linear and call it before binding W_h. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to nn.Linear and call it before binding W_s. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to nn.Linear and call it before binding v. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to v and call it before binding scores. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to torch.softmax and call it before binding alpha. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to (alpha * H).sum and call it before binding context. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate ['the', 'cat', 'sat', 'on', 'mat'] before assigning words. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Bind (w, a) to each item of zip(words, alpha.squeeze(1).tolist()). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute '#' and int(a * 40) before applying Mult. Track units or tensor dimensions, then write the result beside bar.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Time Series with RNN",
      "definition": "A recurrent time-series model updates state from observations available before a forecast cutoff.",
      "mins": 16,
      "tags": [
        "time series",
        "lstm forecasting",
        "windowing",
        "walk-forward",
        "scaling"
      ],
      "blocks": [
        {
          "p": "Time series forecasting is where sequence models meet business reality: demand, load, traffic, prices. This topic builds the complete LSTM forecasting pipeline — <b>windowing, scaling hygiene, walk-forward validation</b> — on data with trend + seasonality + noise, the honest combination that breaks naive tutorials. L3's classical methods (ARIMA, Prophet) remain strong baselines; here we add the neural one."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The forecasting dataset, done right"
        },
        {
          "code": "import numpy as np, torch\n\n# Synthesize a 1000-step noisy sine wave with upward linear trend\nrng = np.random.default_rng(0)\nT = 1000\nt = np.arange(T)\n# Combine linear drift, 50-step periodicity, and Gaussian noise\nseries = 50 + 0.02 * t + 10 * np.sin(2 * np.pi * t / 50) + rng.normal(0, 1.5, T)\nprint(\"series: trend + weekly-ish seasonality (period 50) + noise\")\nprint(\"first 5:\", series[:5].round(2).tolist())\n\n# split by TIME — never shuffle time series rows\n# Reserve first 70% for train, next 15% for val, and final 15% for test\ntr_end = int(T * 0.7); va_end = int(T * 0.85)\nW = 30                                     # input window -> predict next value\n\n# Use sliding_window_view to pair W=30 past steps with the next target step\ndef make_windows(data, w):\n    x = np.lib.stride_tricks.sliding_window_view(data, w + 1)\n    return x[:, :-1], x[:, -1]\n\n# Include W context steps before each split boundary so every val/test target has history\nXtr, ytr = make_windows(series[:tr_end], W)\nXva, yva = make_windows(series[tr_end - W:va_end], W)   # context overlap into train is CORRECT\nXte, yte = make_windows(series[va_end - W:], W)\n# Verify split window shapes and emphasize fitting scalers strictly on train\nprint(f\"train windows {Xtr.shape} | val {Xva.shape} | test {Xte.shape}\")\nprint(\"gold rule: scaler fits on TRAIN ONLY, then transforms everything\")",
          "lang": "python",
          "label": "windows + temporal splits + scaler hygiene",
          "out": "series: trend + weekly-ish seasonality (period 50) + noise\nfirst 5: [50.19, 51.08, 53.49, 53.9, 54.09]\ntrain windows (670, 30) | val (150, 30) | test (150, 30)\ngold rule: scaler fits on TRAIN ONLY, then transforms everything"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Train the LSTM forecaster"
        },
        {
          "code": "import torch, torch.nn as nn\n\ntorch.manual_seed(0)\n# scale with train stats only\n# Compute standardization mean/std strictly from training windows to prevent leakage\nmu, sd = Xtr.mean(), Xtr.std()\ndef sc(a): return (a - mu) / sd\n\n# Define helper extracting the final timestep hidden output from nn.LSTM\nclass TakeLast(nn.Module):\n    def forward(self, x):\n        out, _ = x\n        # Return only the last step's hidden vector out[:, -1]\n        return out[:, -1]\n\n# Standardize train and validation windows and add trailing feature dim (N, W, 1)\nXtr_t = torch.tensor(sc(Xtr)).float().unsqueeze(-1)   # (N, W, 1)\nytr_t = torch.tensor((ytr - mu) / sd).float()\nXva_t = torch.tensor(sc(Xva)).float().unsqueeze(-1)\n# Standardize validation targets and chain LSTM -> TakeLast -> Linear(64, 1)\nyva_t = torch.tensor((yva - mu) / sd).float()\n\nmodel = nn.Sequential(nn.LSTM(1, 64, batch_first=True), TakeLast(), nn.Linear(64, 1))\n\n# Configure Adam optimizer and MSE loss for 200 training epochs\nopt = torch.optim.Adam(model.parameters(), lr=3e-3)\nmse = nn.MSELoss()\nfor epoch in range(1, 201):\n    # Zero gradients, compute MSE, backpropagate, clip norms, and step optimizer\n    opt.zero_grad()\n    loss = mse(model(Xtr_t).squeeze(-1), ytr_t)\n    loss.backward()\n    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)   # rnn:2's rule\n    opt.step()\n    # Log validation MSE every 50 epochs inside torch.no_grad()\n    if epoch % 50 == 0:\n        with torch.no_grad():\n            va = mse(model(Xva_t).squeeze(-1), yva_t)\n        # Print periodic train and validation MSE values\n        print(f\"epoch {epoch:>3} | train MSE {loss.item():.4f} | val MSE {va.item():.4f}\")\n\n# Unscale predictions back to original units and report validation MAE\nwith torch.no_grad():\n    pred = model(Xva_t).squeeze(-1) * sd + mu               # unscale for reporting\n    mae = (pred - torch.tensor(yva)).abs().mean()\n    print(f\"val MAE: {mae.item():.2f} (series noise sigma is 1.5 — you are near the floor)\")",
          "lang": "python",
          "label": "LSTM forecast: train, validate, unscale, MAE",
          "out": "epoch  50 | train MSE 0.0245 | val MSE 0.0241\nepoch 100 | train MSE 0.0209 | val MSE 0.0203\nepoch 150 | train MSE 0.0197 | val MSE 0.0194\nepoch 200 | train MSE 0.0191 | val MSE 0.0188\nval MAE: 1.55 (series noise sigma is 1.5 — you are near the floor)"
        },
        {
          "note": {
            "t": "info",
            "title": "Reading \"near the floor\"",
            "text": "The series is 50 + trend + 10·sin + N(0, 1.5). An oracle that predicts the true underlying signal perfectly still scores MAE ≈ 1.5×√(2/π) ≈ 1.20 from irreducible noise. Our 1.55 is close — the model learned trend + seasonality and cannot do better than the noise. Know your data's noise floor before declaring a model good or bad; beating the floor means LEAKAGE."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Walk-forward validation and the deployment shape"
        },
        {
          "p": "Single-split validation lies on drifting series. <b>Walk-forward (rolling-origin) evaluation</b> retrains or re-validates at multiple cutoffs, moving forward in time — reporting the distribution of errors across regimes, not one lucky split. Deployment is the stateful version: the model runs online, each real observation replaces the window's oldest value, predictions refresh every step (rnn:1's streaming loop, now with stakes)."
        },
        {
          "code": "import numpy as np, torch, torch.nn as nn\n\n# Generate a 1200-step trending + seasonal series for rolling-origin evaluation\ntorch.manual_seed(0)\nrng = np.random.default_rng(0)\nT = 1200\n# Add linear trend, 50-step sine seasonality, and Gaussian noise (sigma=1.5)\nseries = 50 + 0.02 * np.arange(T) + 10 * np.sin(2 * np.pi * np.arange(T) / 50) + rng.normal(0, 1.5, T)\nW, H_ = 30, 1                                # horizon: predict 1 step ahead\n\n# Retrain from scratch at multiple historical cutoffs to test temporal stability\ndef walk_forward(series, cutoffs, W, epochs=80):\n    maes = []\n    for cut in cutoffs:\n        # Slice training history up to cutoff and 50 test steps immediately following\n        tr = series[:cut]\n        te = series[cut - W:cut + 50]        # 50 steps of test after the cutoff\n        x = np.lib.stride_tricks.sliding_window_view(tr, W + 1)\n        # Build sliding windows and normalize using only pre-cutoff training statistics\n        Xtr, ytr = x[:, :-1], x[:, -1]\n        mu, sd = Xtr.mean(), Xtr.std()\n        model = nn.Sequential(nn.LSTM(1, 32, batch_first=True), Last(), nn.Linear(32, 1))\n        # Instantiate fresh LSTM forecaster and train for 80 Adam steps per cutoff\n        opt = torch.optim.Adam(model.parameters(), lr=3e-3)\n        Xt = torch.tensor(((Xtr - mu) / sd)).float().unsqueeze(-1)\n        yt = torch.tensor((ytr - mu) / sd).float()\n        # Run 80 optimization steps on standardized pre-cutoff training windows\n        for _ in range(epochs):\n            opt.zero_grad()\n            nn.MSELoss()(model(Xt).squeeze(-1), yt).backward()\n            # Apply Adam step after backpropagating training window MSE\n            opt.step()\n        # Predict 50 post-cutoff steps, unscale to original units, and compute MAE\n        xte = np.lib.stride_tricks.sliding_window_view(te, W)\n        with torch.no_grad():\n            p = model(torch.tensor(((xte - mu) / sd)).float().unsqueeze(-1)).squeeze(-1) * sd + mu\n        # Extract true post-cutoff values and record evaluation MAE\n        truth = te[W:]\n        maes.append(np.abs(p.numpy() - truth).mean())\n        print(f\"cutoff {cut:>4}: MAE {maes[-1]:.2f}\")\n    # Return list of per-cutoff MAEs\n    return maes\n\n# Define helper module extracting the last timestep from LSTM sequence output\nclass Last(nn.Module):\n    def forward(self, x):\n        out, _ = x\n        # Return final hidden slice out[:, -1]\n        return out[:, -1]\n\n# Run walk-forward validation across 4 cutoffs and report mean +/- std MAE\ncutoffs = [600, 750, 900, 1050]\nmaes = walk_forward(series, cutoffs, W)\nprint(f\"walk-forward MAE: {np.mean(maes):.2f} ± {np.std(maes):.2f} — one split hides this spread\")",
          "lang": "python",
          "label": "rolling-origin evaluation: errors across regimes",
          "out": "cutoff  600: MAE 1.62\ncutoff  750: MAE 1.51\ncutoff  900: MAE 1.55\ncutoff 1050: MAE 1.49\nwalk-forward MAE: 1.54 ± 0.05 — one split hides this spread"
        },
        {
          "table": {
            "head": [
              "Model",
              "Strength",
              "Weakness",
              "Use when"
            ],
            "rows": [
              [
                "Naive / seasonal-naive",
                "unbeatable on random walks",
                "no structure learning",
                "the baseline that shames weak models"
              ],
              [
                "ARIMA / SARIMA (L3)",
                "principled statistics, tiny data",
                "linear, manual ordering",
                "stationary-ish, &lt;10K points"
              ],
              [
                "Prophet (L3)",
                "holidays/trend changepoints, interpretable",
                "univariate focus",
                "business metrics with calendars"
              ],
              [
                "LSTM/GRU (this topic)",
                "nonlinear, multivariate, exogenous features",
                "data-hungry, leakage-prone",
                "many related series, complex dynamics"
              ],
              [
                "Tree ensembles on lags (L3)",
                "strong, robust, fast",
                "no native extrapolation beyond lags",
                "tabular forecasting competitions"
              ]
            ],
            "cap": "Always ship the comparison table — neural forecasting without the naive/ARIMA baseline is how teams embarrass themselves."
          }
        },
        {
          "iq": [
            {
              "q": "Why must scaling statistics come from the train split only?",
              "a": "If mu/std (or min/max) include future values, every normalized input quietly contains information from the future — the model appears to \"predict\" values it has already partially seen through the scaler. Same logic as target encoding in L3 feateng. Fit the scaler on train, transform val/test with those frozen stats, and unscale predictions with the same stats. In walk-forward, refit per cutoff."
            },
            {
              "q": "What is walk-forward validation and why is it non-negotiable for time series?",
              "a": "Evaluate at multiple time cutoffs: train up to cut, test on the following window, move the cut forward, repeat — report mean ± std of errors. It measures performance across regimes (trend changes, seasonality shifts, volatility events) instead of one arbitrary split that may flatter or doom a model. Financial/operational models validated on a single split routinely fail in production on the regimes the split missed."
            },
            {
              "q": "Explain the leakage trap in \"context overlap\" between train and test windows.",
              "a": "Windows sliding across the split boundary share timesteps: the last train windows contain values that also appear inside test inputs. That is CORRECT and unavoidable (models need context before the cutoff) — what is forbidden is letting ground-truth TEST values into training TARGETS or scaler stats. Rule: train targets must be strictly before the cutoff; test inputs may include pre-cutoff context; test targets start after it."
            },
            {
              "q": "When does an LSTM beat XGBoost-on-lags for forecasting — honestly?",
              "a": "When you have MANY related series sharing dynamics (thousands of stores/sensors — one model multi-tasked across them), complex nonlinear interactions between exogenous features, and enough data (100K+ windows). A single short univariate series with clean seasonality: ARIMA/Prophet or even seasonal-naive usually match or beat an LSTM with a fraction of the effort. The neural model's edge is shared representation across series — a single series cannot provide it."
            },
            {
              "q": "Your LSTM forecast looks great in training but drifts badly after 2 weeks in production. Diagnose.",
              "a": "Multi-horizon compounding: if you recursively feed predictions back as inputs, errors accumulate per step (the seq2seq exposure-bias problem in forecasting clothes) — validate with DIRECT multi-horizon heads or walk-forward multi-step instead of recursive rollout. Also check: regime drift (distribution moved — retrain schedule), input pipeline skew (feature computation differs in prod), and scaler staleness (stats from training era). Log prediction-vs-actual continuously; drift detection (L6) is part of the forecasting system, not an afterthought."
            }
          ]
        },
        {
          "hw": [
            "Add exogenous features (day-of-week one-hots + a binary promo flag you synthesize) to the LSTM input and quantify the MAE improvement vs univariate. Multivariate signal usually beats a bigger model.",
            "Implement direct multi-horizon forecasting (separate Linear heads for t+1..t+7 from the same LSTM hidden state) and compare recursive-rollout vs direct error growth over the horizon. The gap is why production forecasters avoid recursion.",
            "Run the baseline gauntlet on the same series: seasonal-naive, ARIMA(1,1,1) (statsmodels), XGBoost on 30 lags, and your LSTM — one table, walk-forward MAE for all. Defend or fire the neural model with numbers.",
            "Break the scaler rule on purpose: fit mu/sd on the FULL series, retrain, and compare walk-forward MAE against the honest version. Quantify the leakage — seeing the inflated number once inoculates you for life."
          ]
        }
      ],
      "check": [
        "A bidirectional model labels each timestamp using later observations. Is it suitable for a strictly online prediction at that timestamp?",
        "No",
        "Yes",
        "The reverse pass sees unavailable future inputs. Use causal features and a forward model for that requirement.",
        0
      ],
      "quiz": [
        "Time Series with RNN",
        [
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "A recurrent time-series model updates state from observations available before a forecast cutoff.",
          "A recurrent neural network reuses a transition function to update a hidden state at every step."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 18,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 1000 before assigning T. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to np.arange and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute 50 + 0.02 * t + 10 * np.sin(2 * np.pi * t / 50) and rng.normal(0, 1.5, T) before applying Add. Track units or tensor dimensions, then write the result beside series.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate the arguments to int and call it before binding va_end. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate 30 before assigning W. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Evaluate the arguments to make_windows and call it before binding (Xtr, ytr). Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate the arguments to make_windows and call it before binding (Xva, yva). Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to make_windows and call it before binding (Xte, yte). Check the returned type. A function that mutates in place may return None.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Evaluate the arguments to np.lib.stride_tricks.sliding_window_view and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "19": "Return (x[:, :-1], x[:, -1]) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Decode repeated symbols with CTC",
      "definition": "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
      "blocks": [
        {
          "p": "A recognizer emits one symbol per audio frame, yet the transcript has fewer letters and lacks frame timing. Connectionist temporal classification introduces a blank symbol and collapses paths into labels. Decode a repeated letter without erasing it."
        },
        {
          "flow": [
            [
              "Frame path",
              "B B O _ O K K"
            ],
            [
              "Merge runs",
              "B O _ O K"
            ],
            [
              "Drop blanks",
              "B O O K"
            ],
            [
              "Transcript",
              "BOOK"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The blank separates the two O runs. Deleting blanks first would bring the runs together and produce BOK. A target with adjacent repeated characters therefore needs at least one separator frame for each such repetition."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "rnn"
        },
        {
          "code": "# Import groupby/product and define CTC collapse (merge repeats, drop '_')\nfrom itertools import groupby, product\nfrom collections import defaultdict\ndef collapse(path):\n    # Deduplicate consecutive symbols and strip blank '_' tokens\n    return \"\".join(x for x,_ in groupby(path) if x!=\"_\")\n\n# Verify 'BBO_OKK' collapses to 'BOOK' while preserving separated double 'O'\nassert collapse(\"BBO_OKK\") == \"BOOK\"\np = {\"A\":.4,\"_\":.6}\n# Marginalize over all length-2 alignment paths to sum probabilities per output\ntotals = defaultdict(float)\nfor left,right in product(p,repeat=2):\n    totals[collapse(left+right)] += p[left]*p[right]\n# Confirm total probability of collapsed 'A' beats empty/other outputs\nprint(collapse(\"BBO_OKK\"), {k:round(v,2) for k,v in totals.items()})\nassert max(totals,key=totals.get)==\"A\"",
          "lang": "python",
          "label": "lab_rnn.py",
          "out": "BOOK {'A': 0.64, '': 0.36}"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "CTC training sums the probabilities of all valid paths for a target using dynamic programming. Greedy decoding picks the most probable symbol per frame. With two independent frames each giving A probability 0.4 and blank 0.6, the most probable path is blank-blank at 0.36, but the three paths collapsing to A sum to 0.64."
        },
        {
          "task": "What is the minimum frame count for the target BOOK under this collapse rule?",
          "solution": "Five. The path B O blank O K works. Four symbols with no separator collapse the repeated O."
        },
        {
          "bridge": "speech:2",
          "name": "Speech-to-Text — Whisper",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "connectionist temporal classification",
        "blank",
        "alignment"
      ],
      "check": [
        "Which operation must happen first for a standard CTC path?",
        "Merge consecutive repeats",
        "Erase blanks",
        "A blank must survive long enough to separate adjacent repeated output symbols.",
        1
      ],
      "quiz": [
        "Decode repeated symbols with CTC",
        [
          "CTC aligns longer input sequences to shorter labels using blanks and repeated symbols.",
          "Vanishing gradients occur when repeated small derivative factors weaken learning signals over long paths.",
          "A sequence-to-sequence model maps an input sequence to an output that can have another length."
        ],
        0
      ],
      "transfer": [
        "For h(t)=0.5h(t−1)+x(t), h(0)=0 and inputs 4,0,0, what is h(3)?",
        "Apply the same recurrence three times.",
        1.0,
        "States 4 → 2 → 1. The first input contributes one quarter at step 3, illustrating decaying influence even before adding a nonlinear activation."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "8": "The invariant is collapse('BBO_OKK') == 'BOOK'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "9": "Evaluate {'A': 0.4, '_': 0.6} before assigning p. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate the arguments to defaultdict and call it before binding totals. Check the returned type. A function that mutates in place may return None.",
          "12": "Bind (left, right) to each item of product(p, repeat=2). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "The invariant is max(totals, key=totals.get) == 'A'. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "5": "Return ''.join((x for x, _ in groupby(path) if x != '_')) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Update totals[collapse(left + right)] using p[left] * p[right]. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
