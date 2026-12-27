registerChapter({
  "id": "pytorch",
  "icon": "🔥",
  "level": "L4",
  "name": "PyTorch & Tensors",
  "desc": "The #1 deep learning framework in research and industry — tensors to training loops.",
  "intro": [
    "PyTorch combines arrays, automatic differentiation and neural network components. A tensor holding one trainable weight can have both a value and an accumulated derivative.",
    "Fit one tiny batch repeatedly. If loss never falls, check gradients, labels and the learning rate before scaling up.",
    "optimizer.zero_grad() → loss.backward() → optimizer.step()"
  ],
  "synopsis": "Train, debug and save models with tensors, autograd and data loaders.",
  "lessons": [
    {
      "title": "Tensors 101",
      "definition": "A tensor is a multidimensional array with a shape, dtype and device.",
      "mins": 16,
      "tags": [
        "tensors",
        "dtypes",
        "torch vs numpy",
        "gpu tensors",
        "why pytorch"
      ],
      "blocks": [
        {
          "p": "A <b>tensor</b> is a multi-dimensional array with three superpowers NumPy never had: it can live on a <b>GPU</b>, it can <b>track gradients</b> through every operation, and it can <b>distribute</b> across machines. PyTorch wraps all three behind a NumPy-like API — which is exactly why it became the default framework of research (90%+ of new papers) and, increasingly, of industry."
        },
        {
          "note": {
            "t": "info",
            "title": "Why this book rides PyTorch (and why we dropped the TensorFlow chapter)",
            "text": "You asked for one framework done properly, and the choice is not close anymore: PyTorch dominates research and hiring (it is the framework behind Llama, Stable Diffusion, Whisper, and virtually every Hugging Face model), its eager-first design means code reads like Python, and TensorFlow/Keras skills transfer to it in an afternoon — the reverse direction is harder. If a job asks for TF, the concepts in this book are 90% identical; you will just type tf.matmul instead of torch.matmul."
          }
        },
        {
          "table": {
            "head": [
              "Concern",
              "PyTorch (2.x)",
              "TensorFlow / Keras"
            ],
            "rows": [
              [
                "Execution model",
                "eager by default; graphs via torch.compile",
                "eager via Keras; tf.function graphs"
              ],
              [
                "Research adoption",
                "dominant (>90% of new papers)",
                "rare in new research"
              ],
              [
                "Debugging",
                "plain Python — print anywhere",
                "Keras easy, raw TF harder"
              ],
              [
                "Mobile / JS / TPU",
                "ExecuTorch, ONNX export",
                "TFLite, TPU-native"
              ],
              [
                "Industry presence",
                "growing fast; AI startups default",
                "legacy shops, Google stack"
              ]
            ],
            "cap": "Learn ONE framework deeply. PyTorch is that framework in 2026."
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Creating tensors"
        },
        {
          "code": "import torch, numpy as np\n\n# from data\n# Create a float tensor directly from nested Python lists\na = torch.tensor([[1.0, 2.0], [3.0, 4.0]])\nprint(\"from list  :\", a.shape, a.dtype)\n\n# from numpy — zero copy on CPU\n# Wrap a NumPy array without copying memory on CPU\nn = np.arange(6).reshape(2, 3)\nt = torch.from_numpy(n)\nprint(\"from numpy :\", t.shape, \"| shares memory:\", t.data_ptr() == torch.from_numpy(n).data_ptr())\n\n# factories\n# Allocate zeros, standard normal samples, strided ranges, and shape-matched tensors\nz = torch.zeros(2, 3)\nr = torch.randn(2, 3)                      # standard normal — the ML default\nar = torch.arange(0, 10, 2)\nlike = torch.zeros_like(r)\n# Inspect shapes and extract a scalar Python float via .item()\nprint(\"randn      :\", r.shape)\nprint(\"arange     :\", ar.tolist())\nprint(\"zeros_like :\", like.shape)\n\n# single element -> python number\nprint(\"item       :\", r[0, 0].item())",
          "lang": "python",
          "label": "tensor creation: the daily drivers",
          "out": "from list  : torch.Size([2, 2]) torch.float32\nfrom numpy : torch.Size([2, 3]) | shares memory: True\nrandn      : torch.Size([2, 3])\narange     : [0, 2, 4, 6, 8]\nzeros_like : torch.Size([2, 3])\nitem       : 2.2725002765655518"
        },
        {
          "list": [
            "<b>Shape</b> is the contract: every layer you meet next chapter will demand a specific one.",
            "<b>dtype</b> is the precision: <code>float32</code> is the training default; <code>float16/bfloat16</code> halve GPU memory; <code>int64</code> is for class indices and token IDs.",
            "<b>device</b> is the residence: <code>cpu</code> or <code>cuda:0</code>. Tensors on different devices cannot talk — mixing them is the most common beginner crash.",
            "<code>.item()</code> pulls a single value out of tensor-land into Python — use it only on 0-dim tensors (losses, accuracies)."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "dtype and device are real engineering decisions"
        },
        {
          "code": "import torch\n\n# Cast float32 weights to IEEE float16 and bfloat16 to halve memory footprint\nf32 = torch.randn(4, 4)\nf16 = f32.half()                            # or .to(torch.float16)\nbf16 = f32.bfloat16()                       # brain float — GPU training favorite\n# Compare total byte usage across precisions using numel() * element_size()\nprint(\"float32 :\", f32.dtype, \"| 4x4 elements:\", f32.numel(), \"| bytes:\", f32.numel() * f32.element_size())\nprint(\"float16 :\", f16.dtype, \"| bytes:\", f16.numel() * f16.element_size())\nprint(\"bfloat16:\", bf16.dtype, \"| bf16 keeps fp32 range, fp16 keeps fp32 precision\")\n\nprint()\n# Demonstrate that .mean() requires floating-point dtypes rather than integers\nprint(\"dtype pitfalls:\")\nprint(\"  int tensor mean :\", torch.tensor([1, 2, 3]).float().mean().item())\ntry:\n    # Trigger RuntimeError by calling .mean() directly on an int64 tensor\n    torch.tensor([1, 2, 3]).mean()\nexcept RuntimeError as e:\n    print(\"  int tensor .mean() ->\", str(e)[:52])\n\n# Guard GPU transfer with cuda.is_available() for CPU/GPU portability\ncpu = torch.randn(3)\nif torch.cuda.is_available():\n    gpu = cpu.to(\"cuda\")                    # the transfer moment\n    # Report target device (CUDA if present, otherwise portable CPU fallback)\n    print(\"moved to:\", gpu.device)\nelse:\n    print(\"device:\", cpu.device, \"(this machine has no GPU — code above is portable)\")",
          "lang": "python",
          "label": "precision, memory and device placement",
          "out": "float32 : torch.float32 | 4x4 elements: 16 | bytes: 64\nfloat16 : torch.float16 | bytes: 32\nbfloat16: torch.bfloat16 | bf16 keeps fp32 range, fp16 keeps fp32 precision\n\ndtype pitfalls:\n  int tensor mean : 2.0\n  int tensor .mean() -> mean(): could not infer output dtype. Input dtype mu\ndevice: cpu (this machine has no GPU — code above is portable)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The gradient flag — what makes a tensor a PyTorch tensor"
        },
        {
          "code": "import torch\n\nw = torch.randn(3, requires_grad=True)      # leaf tensor that WANTS gradients\nx = torch.tensor([1.0, 2.0, 3.0])\n\ny = (w * x).sum()\ny.backward()                                # populate w.grad\nprint(\"w       :\", w.detach().numpy())\nprint(\"dy/dw   :\", w.grad.numpy())          # = x, by the chain rule\nprint(\"grad_fn :\", y.grad_fn, \"<- the recorded history\")",
          "lang": "python",
          "label": "requires_grad: the 3-line autograd teaser",
          "out": "w       : [0.07366386 0.25125003 1.3109449 ]\ndy/dw   : [1. 2. 3.]\ngrad_fn : <SumBackward0 object at 0x7fa968661e40> <- the recorded history"
        },
        {
          "p": "That <code>grad_fn</code> node is the whole trick: every operation on gradient-tracking tensors records itself into a computational graph, and <code>.backward()</code> replays it in reverse. The next topics turn this teaser into the engine you will reason about daily — but first, tensor manipulation, because 80% of real PyTorch debugging is shape wrestling, not math."
        },
        {
          "iq": [
            {
              "q": "What three capabilities do PyTorch tensors have that NumPy arrays do not?",
              "a": "GPU residency (`.to(\"cuda\")` moves computation to thousands of parallel cores), autograd tracking (`requires_grad=True` records every op into a graph that `.backward()` differentiates), and distributed primitives (DDP/FSDP sharding, RPC). The API surface deliberately mirrors NumPy so code translates 1:1 — that familiarity was a strategic reason PyTorch won research."
            },
            {
              "q": "Why did PyTorch beat TensorFlow among researchers, and what did TF learn from it?",
              "a": "Eager execution: PyTorch ran ops immediately like NumPy, so debugging was plain Python — print a tensor, inspect shapes, use pdb. TF 1.x forced graph-building (define-then-run sessions) that made iteration slow and errors cryptic. TF 2.x adopted eager execution and Keras defaults precisely to close that gap; by then the research ecosystem (papers, code, pretrained models) had already consolidated on PyTorch."
            },
            {
              "q": "float16 vs bfloat16 — what is the actual difference and why do modern GPUs prefer bf16?",
              "a": "Both use 16 bits. fp16: 5 exponent bits (small range — overflows past ~65504) and 10 mantissa bits (precision). bf16: 8 exponent bits (fp32-identical range) and 7 mantissa bits (lower precision). Training loss scales and gradients blow past fp16's range, forcing loss-scaling workarounds; bf16 does not overflow, so it needs no scaling — that is why A100/H100-class training runs bf16 by default."
            },
            {
              "q": "What does torch.from_numpy give you that torch.tensor does not?",
              "a": "Zero-copy sharing: from_numpy wraps the SAME memory as the array, so mutating one mutates the other (and the tensor moves with `array.resize`). torch.tensor(array) copies. Shared memory is great for pipeline speed and a footgun for accidental mutation — and it only works on CPU tensors; moving to GPU always copies."
            },
            {
              "q": "You get \"Expected all tensors to be on the same device\" mid-training. Diagnose.",
              "a": "Some tensors are on CPU, others on GPU. Usual suspects: (1) the batch was moved to GPU but the target/labels were not; (2) a tensor was created inside the loop (torch.zeros on default device); (3) a pretrained component was loaded without map_location. Fix pattern: define ONE device variable, move model and EVERY batch piece explicitly, and assert devices in dev-mode with a tensor.device check on suspicious tensors."
            }
          ]
        },
        {
          "hw": [
            "Create a (3, 4, 5) tensor three ways — torch.randn, torch.zeros_like of a previous one, and from a nested Python list. Print shape, dtype, device and element count for each.",
            "Build the dtype demo on your machine, then try float64 (torch.float64) — how many bytes per element? Then prove to yourself that from_numpy shares memory: mutate the numpy array and print the tensor after.",
            "Write device_portable.py with `device = \"cuda\" if torch.cuda.is_available() else \"cpu\"` and run the same matmul on whatever device you have. If you have a GPU, time both devices — the speedup number is the point of this whole chapter.",
            "Give one tensor requires_grad=True, compute a 5-op chain to a scalar, call backward, and print the grad_fn chain of every intermediate tensor. Read the names — SumBackward, MulBackward — they are the graph made visible."
          ]
        }
      ],
      "check": [
        "A CPU tensor was made with from_numpy. The original array changes. Can the tensor change too?",
        "Yes",
        "No",
        "Compatible arrays share storage through this constructor. Clone the tensor when isolation matters.",
        1
      ],
      "quiz": [
        "Tensors 101",
        [
          "A tensor is a multidimensional array with a shape, dtype and device.",
          "Each training step predicts, computes loss, calculates gradients and updates parameters.",
          "A device determines where data and computation live. Tensors in a computation generally need compatible placement."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to torch.tensor and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Evaluate the arguments to np.arange(6).reshape and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to torch.from_numpy and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Evaluate the arguments to torch.zeros and call it before binding z. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to torch.randn and call it before binding r. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to torch.arange and call it before binding ar. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to torch.zeros_like and call it before binding like. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Tensor Operations",
      "definition": "Tensor operations change values or layouts. A view may share the same underlying storage.",
      "mins": 15,
      "tags": [
        "tensor operations",
        "broadcasting",
        "einsum",
        "reshape",
        "indexing"
      ],
      "blocks": [
        {
          "p": "Ninety percent of PyTorch debugging is shape debugging. The good news: five operations — <b>reshape, broadcast, matmul, index, cat/stack</b> — cover virtually every manipulation you will ever need. Learn them once, with the mental model of <i>how each changes the shape tuple</i>, and nothing in a transformer forward pass will scare you."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Reshape family and the view trap"
        },
        {
          "code": "import torch\n\nt = torch.arange(24)                          # 1-D\nprint(\"start      :\", t.shape)\n\nprint(\"view(2,12) :\", t.view(2, 12).shape)\nprint(\"reshape(3,8):\", t.reshape(3, 8).shape)\nprint(\"view(2,3,4):\", t.view(2, 3, 4).shape)\nprint(\"permute    :\", t.view(2, 3, 4).permute(2, 0, 1).shape)   # reorder axes\nprint(\"unsqueeze  :\", t.unsqueeze(0).shape, \"<- add a batch dim\")\nprint(\"squeeze    :\", t.unsqueeze(0).squeeze(0).shape)\nprint(\"flatten    :\", t.view(2, 3, 4).flatten(1).shape)         # keep dim 0\n\nx = torch.randn(2, 12)\nprint(\"patchify   :\", x.view(2, 3, 4).shape, \"<- ViT-style: 2 imgs, 3 patches, 4 features\")",
          "lang": "python",
          "label": "shape surgery, the daily verbs",
          "out": "start      : torch.Size([24])\nview(2,12) : torch.Size([2, 12])\nreshape(3,8): torch.Size([3, 8])\nview(2,3,4): torch.Size([2, 3, 4])\npermute    : torch.Size([4, 2, 3])\nunsqueeze  : torch.Size([1, 24]) <- add a batch dim\nsqueeze    : torch.Size([24])\nflatten    : torch.Size([2, 12])\npatchify   : torch.Size([2, 3, 4]) <- ViT-style: 2 imgs, 3 patches, 4 features"
        },
        {
          "note": {
            "t": "warn",
            "title": "view() vs reshape() — the memory gotcha",
            "text": "view() requires contiguous memory and NEVER copies — it reinterprets the same buffer. permute/transpose make tensors non-contiguous, so view() after them crashes; reshape() handles both by copying only when it must. Rule: use view() in hot paths you control, reshape() everywhere else. And remember permute changes the shape but strides stay — .contiguous() materializes it."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Broadcasting — same rules as NumPy, same traps"
        },
        {
          "p": "When shapes differ, PyTorch right-aligns both shape tuples and stretches any dimension that is 1 (or missing) to match — <b>without copying data</b>. (8, 512, 1) meets (512, 768): the 1 stretches to 768 and the missing axis appears — result (8, 512, 768). This one rule powers bias addition, attention masks and pairwise distance matrices, and it silently produces giant tensors when you get it slightly wrong."
        },
        {
          "code": "import torch\n\n# Add a 1D bias vector across the trailing hidden dimension via broadcasting\nbias = torch.randn(768)                        # (768,)\nacts = torch.randn(8, 512, 768)                # (8, 512, 768)\nout = acts + bias                              # broadcasts on the LAST axis\nprint(\"acts + bias       :\", out.shape)\n\n# Broadcast a (2, 1) boolean mask to fill invalid positions with -inf\nmask = torch.tensor([[True], [False]])         # (2, 1)\nscores = torch.randn(2, 5)\nprint(\"masked scores     :\", scores.masked_fill(~mask, float(\"-inf\")).shape, \"<- (2,1)->(2,5)\")\n\n# Expand (N, 1, 2) - (1, N, 2) to compute all pairwise differences and L2 distances\npts = torch.randn(100, 2)\ndiff = pts.unsqueeze(1) - pts.unsqueeze(0)     # (100,1,2) - (1,100,2)\nprint(\"pairwise diffs    :\", diff.shape, \"<- the attention-matrix trick\")\n# Take Euclidean norm along the coordinate axis to form the 100x100 distance matrix\ndists = diff.norm(dim=-1)\nprint(\"pairwise distances:\", dists.shape)\n\n# the silent bug: broadcasting where you meant matmul\n# Contrast elementwise broadcast multiplication (*) against matrix multiplication (@)\na = torch.randn(32, 10)\nb = torch.randn(10)\nprint(\"a * b   :\", (a * b).shape, \"  <- elementwise broadcast (usually a bug!)\")\n# Show true vector-matrix dot product output shape via @\nprint(\"a @ b   :\", (a @ b).shape, \"  <- what you meant\")",
          "lang": "python",
          "label": "broadcasting: from bias vectors to distance matrices",
          "out": "acts + bias       : torch.Size([8, 512, 768])\nmasked scores     : torch.Size([2, 5]) <- (2,1)->(2,5)\npairwise diffs    : torch.Size([100, 100, 2]) <- the attention-matrix trick\npairwise distances: torch.Size([100, 100])\na * b   : torch.Size([32, 10])   <- elementwise broadcast (usually a bug!)\na @ b   : torch.Size([32])   <- what you meant"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "einsum — matrix math as documentation"
        },
        {
          "code": "import torch\n\nQ = torch.randn(8, 128, 16)        # (batch, seq, d_head) — queries\nK = torch.randn(8, 128, 16)        # keys\nV = torch.randn(8, 128, 32)        # values\n\n# attention scores: QK^T  — the einsum IS the explanation\nscores = torch.einsum(\"bqd,bkd->bqk\", Q, K)\nprint(\"QK^T via einsum  :\", tuple(scores.shape), \"== matmul:\", tuple(torch.matmul(Q, K.transpose(-2, -1)).shape))\n\n# weighted sum of values\nattn = torch.softmax(scores, dim=-1)\nout = torch.einsum(\"bqk,bkd->bqd\", attn, V)\nprint(\"attn @ V         :\", tuple(out.shape))\n\n# one line for: transpose-then-batch-multiply\nW = torch.randn(16, 32)\nproj = torch.einsum(\"bqd,de->bqe\", Q, W)\nprint(\"projected        :\", tuple(proj.shape))\n\n# and a trace, just to prove it generalizes\nM = torch.randn(5, 5)\nprint(\"trace            :\", torch.einsum(\"ii->\", M).item())",
          "lang": "python",
          "label": "einsum: the attention equation you can read",
          "out": "QK^T via einsum  : (8, 128, 128) == matmul: (8, 128, 128)\nattn @ V         : (8, 128, 32)\nprojected        : (8, 128, 32)\ntrace            : -2.902252674102783"
        },
        {
          "table": {
            "head": [
              "Operation",
              "Shape rule",
              "When you meet it"
            ],
            "rows": [
              [
                "matmul A @ B",
                "(..., n, m) @ (m, k) → (..., n, k)",
                "every layer — the batch dims broadcast"
              ],
              [
                "einsum",
                "subscripts name the axes explicitly",
                "attention, projections, research code"
              ],
              [
                "cat",
                "same shapes everywhere except the joined dim",
                "concat heads, concatenate layers"
              ],
              [
                "stack",
                "identical shapes → adds a NEW dim",
                "building batches from lists"
              ],
              [
                "masked_fill",
                "mask broadcastable to tensor",
                "attention masks, padding"
              ],
              [
                "topk / gather",
                "index along one dim",
                "beam search, sampling LLM tokens"
              ]
            ],
            "cap": "Shape tuples are documentation — if you can state the rule in one line, the op is safe."
          }
        },
        {
          "iq": [
            {
              "q": "Explain broadcasting rules in one breath.",
              "a": "Right-align the shapes; two dims are compatible if equal or either is 1 (missing dims count as 1); each 1-dim is virtually stretched to the larger size without copying. (8,512,1) + (512,768) → (8,512,768). If any right-aligned pair is neither equal nor 1 — error. The same rules as NumPy, because PyTorch borrowed them deliberately."
            },
            {
              "q": "view() crashes with \"view size is not compatible...\" — what happened and what are your two fixes?",
              "a": "The tensor is non-contiguous — typically after transpose/permute/squeeze, its memory layout no longer matches the row-major order view() assumes. Fix 1: `.contiguous().view(...)` — materialize a contiguous copy then view. Fix 2: `.reshape(...)` — does view when possible, copies when not. In hot loops prefer knowing which tensors are contiguous; elsewhere reshape is the safe default."
            },
            {
              "q": "Why do attention implementations prefer einsum or matmul over Python loops?",
              "a": "Loops execute per-iteration kernel launches — thousands of tiny GPU ops that never saturate the hardware. einsum/matmul fuse the whole contraction into one GEMM call at near-peak FLOPs. For seq=128, batch=8, the loop version is 100x+ slower and the autograd graph is 100x+ bigger. Rule: anything expressible as matrix math should BE matrix math."
            },
            {
              "q": "When do you use cat vs stack?",
              "a": "cat joins tensors along an EXISTING dimension — 8 tensors of (32, 64) cat into (256, 64) or (8, 32, 64) depending on dim. stack adds a NEW dimension — 8 tensors of (32, 64) stack into (8, 32, 64) only. Batching a list of per-sample tensors is stack (or the default collate); concatenating features/layers is cat. Choosing wrong either crashes or silently duplicates data."
            },
            {
              "q": "What shape bug does `a * b` vs `a @ b` hide, and how do you catch it in review?",
              "a": "`a * b` elementwise-broadcasts — (32,10)*(10,) works and returns (32,10), when the author usually meant the matrix product (32,) via `a @ b`. It passes silently because broadcasting makes shapes \"work\". Catch it: any time you multiply tensors with different shapes, stop and say the intended rule out loud; in review, flag elementwise `*` between a matrix and a vector unless the comment justifies it."
            }
          ]
        },
        {
          "hw": [
            "Reproduce the pairwise distance matrix three ways: broadcasting (as shown), a double for-loop, and torch.cdist. Time all three on 2,000 points — the gap is why vectorization matters.",
            "Take x of shape (2, 3, 4) and produce (4, 2, 3) via permute, then try .view(12) on it (observe the crash), then fix with reshape and with .contiguous(). Write one sentence on the difference.",
            "Write masked softmax: given scores (B, T) and a boolean mask, set masked positions to -inf before softmax and verify rows with all-False mask produce NaN — then handle it with a safe-fill of -1e9 instead. This exact bug appears in padding.",
            "Implement multi-head attention scores with einsum: given Q, K of (B, H, T, D) compute (B, H, T, T) in ONE expression, then verify against a loop over heads. The einsum string is your answer key."
          ]
        }
      ],
      "check": [
        "Swapping time and feature axes requires which operation?",
        "permute or transpose",
        "reshape alone",
        "Reshaping reinterprets element order. Permuting explicitly exchanges the coordinate axes.",
        1
      ],
      "quiz": [
        "Tensor Operations",
        [
          "Each training step predicts, computes loss, calculates gradients and updates parameters.",
          "A state dictionary maps parameter and persistent buffer names to tensor values for restoration.",
          "Tensor operations change values or layouts. A view may share the same underlying storage."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to torch.arange and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Autograd Engine",
      "definition": "Autograd records differentiable operations and computes gradients in reverse.",
      "mins": 16,
      "tags": [
        "autograd",
        "requires_grad",
        "backward",
        "no_grad",
        "grad hooks"
      ],
      "blocks": [
        {
          "p": "Autograd is PyTorch's soul: <b>every operation on tracking tensors records itself into a dynamic graph, and <code>.backward()</code> replays that graph in reverse to price every tensor</b>. The graph is built fresh on every forward pass — which is why control flow (ifs, loops, data-dependent shapes) just works, and why this engine beat static-graph frameworks for research."
        },
        {
          "fig": {
            "t": "the dynamic graph of one backward call",
            "cap": "Forward: ops build a chain of grad_fn nodes. Backward: torch walks it in reverse, accumulating .grad into leaves.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"90\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"95\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">w (leaf)</text><text x=\"95\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">requires_grad</text><line x1=\"160\" y1=\"125\" x2=\"225\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"235\" y=\"90\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"305\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">MulBackward</text><text x=\"305\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">t = w * x</text><line x1=\"375\" y1=\"125\" x2=\"440\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"450\" y=\"90\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"520\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">TanhBackward</text><text x=\"520\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">h = tanh(t)</text><line x1=\"590\" y1=\"125\" x2=\"655\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"665\" y=\"90\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"730\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">L = h.sum()</text><text x=\"730\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">scalar loss</text><line x1=\"730\" y1=\"165\" x2=\"95\" y2=\"165\" stroke=\"#fb7185\" stroke-width=\"1.4\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><text x=\"400\" y=\"215\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\">.backward() walks the chain right-to-left — w.grad arrives at the leaf, graph is freed</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The core loop: track → forward → backward → read"
        },
        {
          "code": "import torch\n\n# Track gradients only on parameter tensor w while keeping input x untracked\nw = torch.tensor([1.0, -2.0], requires_grad=True)     # leaf, tracked\nx = torch.tensor([0.5, 1.5])\n\n# Record Mul, Tanh, and Sum operations into PyTorch's dynamic autograd graph\nz = w * x                     # node 1: MulBackward\nh = torch.tanh(z)             # node 2: TanhBackward\nL = h.sum()                   # node 3: SumBackward -> scalar\n\n# Traverse recorded grad_fn nodes backward from scalar L to populate w.grad\nL.backward()                  # replay in reverse\n\n# Print scalar loss, leaf gradient w.grad, and None for untracked x.grad\nprint(\"L      :\", L.item())\nprint(\"w.grad :\", w.grad.numpy())        # dL/dw = (1 - tanh^2(z)) * x\nprint(\"x.grad :\", x.grad)                 # None — x is not a leaf with requires_grad\n\n# the graph is consumed; a second backward needs a fresh forward\n# Show that backward() frees intermediate buffers unless retain_graph=True is set\ntry:\n    L.backward()\nexcept RuntimeError as e:\n    # Catch the expected RuntimeError from calling backward() twice\n    print(\"double backward  ->\", str(e)[:44])",
          "lang": "python",
          "label": "one pass through the engine",
          "out": "L      : -0.5329376459121704\nw.grad : [0.39322385 0.01479897]\nx.grad : None\ndouble backward  -> Trying to backward through the graph a secon"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "no_grad, detach and the inference contract"
        },
        {
          "code": "import torch, time\n\n# Construct a 3-layer MLP and a 1024-sample input batch for timing\nnet = torch.nn.Sequential(torch.nn.Linear(256, 512), torch.nn.ReLU(),\n                          torch.nn.Linear(512, 512), torch.nn.ReLU(),\n                          torch.nn.Linear(512, 10))\n# Allocate 1024x256 input batch for benchmarking no_grad vs tracked passes\nx = torch.randn(1024, 256)\n\n# inference: switch off graph building\n# Disable autograd graph construction during inference to save time and memory\nwith torch.no_grad():\n    t0 = time.perf_counter()\n    for _ in range(50):\n        # Execute 50 forward passes without recording backward hooks\n        y = net(x)\n    t_nograd = time.perf_counter() - t0\nprint(\"no_grad   :\", round(t_nograd, 3), \"s | output requires_grad:\", y.requires_grad)\n\n# Time forward passes with graph tracking enabled to measure autograd overhead\nt0 = time.perf_counter()\nfor _ in range(50):\n    y2 = net(x)                             # graph built, then discarded\n# Compare wall-clock timings and inspect .detach() behavior on activations\nt_grad = time.perf_counter() - t0\nprint(\"with grad :\", round(t_grad, 3), \"s  <- graph building is real overhead\")\nprint()\n# Use .detach() to share storage with an intermediate activation without tracking history\nh = net[1](net[0](x[:4]))\nprint(\"detach: h.requires_grad\", h.requires_grad, \"-> h.detach().requires_grad\", h.detach().requires_grad)\nprint(\"detach = same values, cut from the graph (targets, plotting, analysis)\")",
          "lang": "python",
          "label": "why eval code is wrapped in no_grad",
          "out": "no_grad   : 0.213 s | output requires_grad: False\nwith grad : 0.246 s  <- graph building is real overhead\n\ndetach: h.requires_grad True -> h.detach().requires_grad False\ndetach = same values, cut from the graph (targets, plotting, analysis)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Hooks, higher-order gradients and the accumulation rule"
        },
        {
          "code": "import torch\n\nw = torch.tensor([2.0], requires_grad=True)\n\n# higher-order gradients: d/dw of (dw) — needs create_graph\nf = (w ** 3).sum()                 # df/dw = 3w^2 = 12\ng1 = torch.autograd.grad(f, w, create_graph=True)[0]\ng2 = torch.autograd.grad(g1, w)[0] # d2f/dw2 = 6w = 12\nprint(\"first order :\", g1.item(), \"| second order:\", g2.item())\n\n# hooks: observe/modify gradients without touching the model code\nw.register_hook(lambda grad: grad * 0.1)     # gradient hook — runs at backward\n(w * 3).sum().backward()\nprint(\"hooked grad  :\", w.grad.item(), \"(raw would be 3.0 -> scaled by hook)\")\n\n# accumulation: .grad is a running SUM until you zero it\nw.grad = None                     # or zero_()\nfor _ in range(3):\n    (w * 1.0).sum().backward(retain_graph=True)\nprint(\"3 backward calls -> w.grad:\", w.grad.item(), \"(accumulated 3x0.3)\")",
          "lang": "python",
          "label": "autograd power tools",
          "out": "first order : 12.0 | second order: 12.0\nhooked grad  : 0.30000001192092896 (raw would be 3.0 -> scaled by hook)\n3 backward calls -> w.grad: 0.30000001192092896 (accumulated 3x0.3)"
        },
        {
          "table": {
            "head": [
              "Tool",
              "What it does",
              "You use it for"
            ],
            "rows": [
              [
                "requires_grad=True",
                "leaf opts into tracking",
                "parameters; frozen layers get False"
              ],
              [
                "no_grad",
                "skip graph building entirely",
                "inference, validation, metric computation"
              ],
              [
                "detach()",
                "same values, graph cut",
                "targets, logging, hidden states in RNNs"
              ],
              [
                "create_graph=True",
                "backward of the backward",
                "meta-learning, GANs (gradient penalty), optimizers-as-layers"
              ],
              [
                "register_hook",
                "intercept/modify grads or activations",
                "debugging, gradient clipping, feature visualization"
              ],
              [
                "grad accumulation",
                ".grad is a running sum",
                "large effective batches on small GPUs (zero_grad controls it)"
              ]
            ],
            "cap": "All five appear in production code within a week of using PyTorch seriously."
          }
        },
        {
          "iq": [
            {
              "q": "Why is the autograd graph called \"dynamic\" and what does that buy you?",
              "a": "The graph is built on the fly at every forward pass — one node per executed op — instead of declared once up front. Control flow (if the loss is NaN skip a branch, loops over variable-length sequences) just works because the graph mirrors what actually ran. Statically-defined graphs (TF 1.x) required session gymnastics for data-dependent behavior; dynamic graphs made research iteration Python-native."
            },
            {
              "q": "Explain exactly what happens on .backward() and why the graph is freed after.",
              "a": "backward() topologically sorts the recorded grad_fn chain, walks it from the loss root, and at each node multiplies the incoming gradient by the node's local Jacobian, distributing results to parents; leaves accumulate into .grad. Buffers (saved activations) exist only to serve that single walk, so the graph frees itself afterward — freeing you from manual memory management and explaining why a second backward needs retain_graph=True or a fresh forward."
            },
            {
              "q": "Why is torch.no_grad() mandatory in validation loops, and what breaks without it?",
              "a": "Validation tensors get requires_grad lineage through the model weights, so every eval op builds a graph nobody backprops — memory grows batch over batch (activations retained), speed drops ~2x, and eventually CUDA OOM kills the run mid-epoch. no_grad also flips BatchNorm/Dropout semantics via module.eval() — the pair (model.eval(), no_grad) is the inference contract."
            },
            {
              "q": "What is gradient accumulation and when is it better than raising batch size?",
              "a": "Run k small forward/backward passes without zeroing .grad — gradients sum — then call optimizer.step() once: mathematically equivalent to one batch k× larger, at k× smaller memory. Use it when activations (not weights) are the bottleneck, e.g. effective batch 256 on a GPU that fits 32. Cost: k× more kernel launches and slower wall-clock than a true big batch; normalization layers also see the small batch statistics, which matters for BatchNorm."
            },
            {
              "q": "Where do hooks earn their keep in real projects?",
              "a": "Debugging (log gradient norms per layer to find vanishing/exploding layers without editing model code), gradient surgery (clip or rescale specific layers), activations capture for feature visualization/interpretability, and framework-level tricks like spectral normalization. Because they attach at runtime, you can instrument a frozen pretrained model without subclassing anything."
            }
          ]
        },
        {
          "hw": [
            "Rebuild the nn:4 manual-backprop check using this chapter's tools: compute gradients with autograd, then with your numpy chain rule, print max abs difference, and prove it is float noise (<1e-6).",
            "Measure your own no_grad speedup on your machine (batch 4096, 5-layer MLP): time 200 forwards with and without no_grad, report both and the ratio.",
            "Use register_forward_hook on a Linear layer to capture its output during a forward pass, and verify the captured tensor equals the recomputed output. This is how interpretability tools see inside models.",
            "Implement gradient accumulation: batch size 16, accumulate 4 steps, step once; compare final loss after 50 optimizer steps against a true batch-of-64 run. They should be close — explain the small difference (BatchNorm-free net)."
          ]
        }
      ],
      "check": [
        "You run backward on two fresh losses without clearing parameter gradients. What happens?",
        "They accumulate",
        "The second always replaces the first",
        "Backward adds into leaf gradient buffers. Reset them at the intended update boundary.",
        1
      ],
      "quiz": [
        "Autograd Engine",
        [
          "Autograd records differentiable operations and computes gradients in reverse.",
          "A state dictionary maps parameter and persistent buffer names to tensor values for restoration.",
          "A device determines where data and computation live. Tensors in a computation generally need compatible placement."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to torch.tensor and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to torch.tensor and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute w and x before applying Mult. Track units or tensor dimensions, then write the result beside z.",
          "8": "Evaluate the arguments to torch.tanh and call it before binding h. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to h.sum and call it before binding L. Check the returned type. A function that mutates in place may return None.",
          "12": "Call L.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Call L.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "nn.Module",
      "definition": "An nn.Module groups parameters, submodules and a forward computation into a reusable object.",
      "mins": 15,
      "tags": [
        "nn module",
        "parameters",
        "state_dict",
        "custom layers",
        "model anatomy"
      ],
      "blocks": [
        {
          "p": "<code>nn.Module</code> is PyTorch's model organism: every network you will ever touch — ResNet, BERT, a 2-layer toy — is a tree of Modules, each owning its <b>Parameters</b> (the tensors that learn), its <b>buffers</b> (tensors that persist but do not learn, like BatchNorm running stats), and its <b>forward()</b>. Understand Module and every Hugging Face repo becomes readable."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A model is a Module tree"
        },
        {
          "code": "import torch, torch.nn as nn\n\nclass MLP(nn.Module):\n    def __init__(self, d_in, d_hidden, d_out):\n        super().__init__()                      # registers children\n        # Group hidden linear and ReLU layers inside nn.Sequential as a registered submodule\n        self.body = nn.Sequential(\n            nn.Linear(d_in, d_hidden),\n            nn.ReLU(),\n            # Stack a second Linear + ReLU block and attach the output Linear head\n            nn.Linear(d_hidden, d_hidden),\n            nn.ReLU(),\n        )\n        # Attach final classification linear layer self.head\n        self.head = nn.Linear(d_hidden, d_out)\n\n    # Define forward() to chain body feature extraction into the classification head\n    def forward(self, x):\n        return self.head(self.body(x))\n\n# Invoke the module via net(x) so PyTorch hooks and forward() execute together\nnet = MLP(10, 32, 3)\nx = torch.randn(5, 10)\nprint(\"output       :\", net(x).shape)       # __call__ runs forward + hooks\nprint()\n# Iterate over named_parameters() and sum total trainable scalar weights\nprint(\"named_parameters():\")\nfor name, p in net.named_parameters():\n    print(f\"  {name:<22} {tuple(p.shape)}  requires_grad={p.requires_grad}\")\n# Print total learnable parameter count across body and head\nprint(\"total params :\", sum(p.numel() for p in net.parameters()))",
          "lang": "python",
          "label": "Module anatomy in 25 lines",
          "out": "output       : torch.Size([5, 3])\n\nnamed_parameters():\n  body.0.weight          (32, 10)  requires_grad=True\n  body.0.bias            (32,)  requires_grad=True\n  body.2.weight          (32, 32)  requires_grad=True\n  body.2.bias            (32,)  requires_grad=True\n  head.weight            (3, 32)  requires_grad=True\n  head.bias              (3,)  requires_grad=True\ntotal params : 1507"
        },
        {
          "list": [
            "Attribute assignment is registration: <code>self.head = nn.Linear(...)</code> puts the layer into <code>net.children()</code> and its tensors into <code>net.parameters()</code> — automatic, no bookkeeping.",
            "A plain Python list of layers does NOT register; use <code>nn.ModuleList</code>/<code>nn.ModuleDict</code> when the count is dynamic.",
            "<code>net(x)</code> is <code>net.__call__</code>, which runs hooks then <code>forward</code> — always call the model, not <code>net.forward(x)</code>.",
            "The same tree powers <code>state_dict()</code>, <code>.to(device)</code>, <code>.train()/.eval()</code> and <code>zero_grad()</code> — one structure, many behaviors."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The built-in layer zoo you will use weekly"
        },
        {
          "code": "import torch, torch.nn as nn\n\ntorch.manual_seed(0)\n# Map discrete token IDs to dense 16-dim vectors via nn.Embedding lookup\nemb  = nn.Embedding(1000, 16)          # vocab 1000 -> vector 16 (a lookup, not a matmul)\ntoks = torch.tensor([[5, 200, 31], [5, 8, 999]])\nprint(\"embedding :\", emb(toks).shape, \"  <- (batch, seq, d)\")\n\n# Normalize across feature dim with LayerNorm and test stochastic Dropout in train mode\nln  = nn.LayerNorm(16)\ndr  = nn.Dropout(0.5)\nx   = torch.randn(2, 3, 16)\n# Verify LayerNorm zero-mean statistics and stochastic Dropout masking\nprint(\"layernorm :\", ln(x).shape, \"| mean ~0:\", ln(x).mean().item().__round__(3),\n      \"| train-mode dropout active:\", not torch.allclose(dr(x), dr(x)))\n\n# Apply 1D convolution over (batch, channels, time) sequence signals\nconv = nn.Conv1d(16, 32, kernel_size=3, padding=1)\nsig  = torch.randn(2, 16, 50)          # (batch, channels, time)\nprint(\"conv1d    :\", conv(sig).shape)\n\n# Run 4-head self-attention and inspect averaged attention weight shape\nattn = nn.MultiheadAttention(embed_dim=16, num_heads=4, batch_first=True)\nout, w = attn(x, x, x)\nprint(\"attention :\", out.shape, \"| avg weights:\", tuple(w.mean(dim=1).shape))\n\n# Capture full sequence outputs and final hidden state from nn.GRU\ngru = nn.GRU(input_size=16, hidden_size=32, batch_first=True)\ny, h = gru(x)\nprint(\"gru       :\", y.shape, \"hidden:\", h.shape)",
          "lang": "python",
          "label": "the layer zoo, shapes on display",
          "out": "embedding : torch.Size([2, 3, 16])   <- (batch, seq, d)\nlayernorm : torch.Size([2, 3, 16]) | mean ~0: 0.0 | train-mode dropout active: True\nconv1d    : torch.Size([2, 32, 50])\nattention : torch.Size([2, 3, 16]) | avg weights: (2, 3)\ngru       : torch.Size([2, 3, 32]) hidden: torch.Size([1, 2, 32])"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Buffers, frozen layers and a custom layer"
        },
        {
          "code": "import torch, torch.nn as nn\n\nclass RunningScale(nn.Module):\n    \"\"\"custom layer with a learnable weight AND a non-learnable buffer\"\"\"\n    def __init__(self, d):\n        # Register trainable Parameter w and non-trainable persistent state buffer 'steps'\n        super().__init__()\n        self.w = nn.Parameter(torch.ones(d))            # learns\n        self.register_buffer(\"steps\", torch.zeros(1))   # persists, never learns\n\n    # Update the buffer only during training mode; buffers move with .to(device)\n    def forward(self, x):\n        if self.training:\n            self.steps += 1                              # buffers follow .to(device)\n        return x * self.w\n\n# Verify named_parameters vs named_buffers and track step increments in train vs eval\nlayer = RunningScale(4)\nprint(\"parameters:\", [n for n, _ in layer.named_parameters()])\nprint(\"buffers   :\", [n for n, _ in layer.named_buffers()], \"| steps:\", layer.steps.item())\n# Run two training-mode forward passes and confirm steps increments to 2\nlayer(torch.randn(3, 4)); layer(torch.randn(3, 4))\nprint(\"after 2 train forwards, steps:\", layer.steps.item())\n# Switch to eval() mode so inference passes no longer mutate the step counter\nlayer.eval()\nlayer(torch.randn(3, 4))\nprint(\"eval forward does not count:\", layer.steps.item())\n\n# freezing: the transfer-learning switch\n# Freeze base layer weights with requires_grad=False while keeping the head trainable\nbase = nn.Linear(8, 8)\nfor p in base.parameters():\n    p.requires_grad = False\n# Attach a trainable linear head on top of the frozen base\nhead = nn.Linear(8, 2)\nmodel = nn.Sequential(base, head)\ntrainable = [n for n, p in model.named_parameters() if p.requires_grad]\n# Print trainable parameter names and scalar count\nprint(\"trainable only:\", trainable, \"| optimizer sees\", sum(p.numel() for p in model.parameters() if p.requires_grad), \"values\")",
          "lang": "python",
          "label": "buffers vs parameters vs frozen weights",
          "out": "parameters: ['w']\nbuffers   : ['steps'] | steps: 0.0\nafter 2 train forwards, steps: 2.0\neval forward does not count: 2.0\ntrainable only: ['1.weight', '1.bias'] | optimizer sees 18 values"
        },
        {
          "iq": [
            {
              "q": "What is the difference between parameters and buffers?",
              "a": "Parameters are tensors the optimizer updates (requires_grad=True by construction) — weights and biases. Buffers are registered persistent tensors that MOVE with the model (`.to(device)`, state_dict) but receive no gradients — BatchNorm running_mean/var, positional-embedding caches. Confusing them is a real bug: putting running stats in parameters pollutes them into the optimizer; putting learnable tensors in buffers silently freezes them."
            },
            {
              "q": "Why does assigning layers in __init__ \"just work\" for optimizers?",
              "a": "nn.Module.__setattr__ intercepts attribute assignment: if the value is a Parameter or a Module, it registers it in _parameters/_modules. net.parameters() then recursively walks the module tree collecting registered tensors. That is why a plain Python attribute `self.xs = [nn.Linear(4,4)]` is invisible to the optimizer (use nn.ModuleList), and why reassigning an attribute mid-life changes the parameter set."
            },
            {
              "q": "How do you freeze a pretrained backbone and train only a new head?",
              "a": "Set `p.requires_grad = False` for backbone parameters (or `backbone.eval()` + no_grad if you never even need its outputs' graph), build the optimizer over `filter(lambda p: p.requires_grad, model.parameters())`, and keep model.train() so the head's BatchNorm/Dropout stay active. Memory drops because no activations/graph are stored for frozen inputs; speed rises since no backward pass reaches the backbone."
            },
            {
              "q": "Why is nn.Sequential sometimes preferable to a custom nn.Module — and when not?",
              "a": "Sequential is ideal for a straight pipeline: less code, auto-numbered names, easy surgery (`model[-1]` = head). It cannot do branching, multiple inputs, or conditional logic — the moment forward() needs an if, a skip connection or two tensors, write the class. Production tip: build with Sequential for prototypes, refactor to a class when the architecture grows teeth."
            },
            {
              "q": "What does net.train() / net.eval() actually change inside a module tree?",
              "a": "It sets a `training` boolean recursively on every submodule. Layers read it: Dropout switches between dropping (train) and identity (eval); BatchNorm switches between batch statistics + running-average updates (train) and frozen running averages (eval). It does NOT disable autograd (that is no_grad) and it does NOT change weights — mode is behavior, not state, and forgetting to set it is the classic silent-accuracy-loss bug."
            }
          ]
        },
        {
          "hw": [
            "Build MLP 784→128→64→10 as both nn.Sequential and a custom class; assert both have identical parameter counts (109,386) and — with the same seed — identical outputs on a fixed input.",
            "Create a model with a Python-list of 4 Linear layers and one with nn.ModuleList; call named_parameters() on both and document the difference. Then train the list version briefly and prove those layers never update.",
            "Write a ParamCounter utility that prints a per-layer table (name, shape, numel, trainable?) for ANY model. Run it on your MLP — you will reuse this tool in every future chapter.",
            "Implement MyLayerNorm (mean/var over last dim, eps 1e-5, learnable gamma/beta) and verify torch.allclose against nn.LayerNorm on random input with matching weights. Custom layers stop being scary after one success."
          ]
        }
      ],
      "check": [
        "A model stores several sublayers in a plain Python list. What registers them for parameter traversal?",
        "nn.ModuleList",
        "A longer plain list",
        "Registration lets the framework find submodules for device moves, serialization and optimization.",
        1
      ],
      "quiz": [
        "nn.Module",
        [
          "Each training step predicts, computes loss, calculates gradients and updates parameters.",
          "A Dataset supplies examples while a DataLoader collects them into batches.",
          "An nn.Module groups parameters, submodules and a forward computation into a reusable object."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 6,
        "guide": {
          "21": "Evaluate the arguments to MLP and call it before binding net. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Bind (name, p) to each item of net.named_parameters(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate the arguments to nn.Sequential and call it before binding self.body. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to nn.Linear and call it before binding self.head. Check the returned type. A function that mutates in place may return None.",
          "18": "Return self.head(self.body(x)) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Dataset & DataLoader",
      "definition": "A Dataset supplies examples while a DataLoader collects them into batches.",
      "mins": 16,
      "tags": [
        "dataset",
        "dataloader",
        "collate",
        "transforms",
        "batching"
      ],
      "blocks": [
        {
          "p": "The <b>Dataset</b> answers \"give me sample #i\"; the <b>DataLoader</b> turns those samples into shuffled, batched, worker-parallel tensors. This split is why the same training loop eats CSV rows, images, audio and token streams — swap the Dataset, keep everything else. Every senior PyTorch codebase is organized around it."
        },
        {
          "fig": {
            "t": "the data pipeline",
            "cap": "Dataset = indexing logic. DataLoader = batching, shuffling, collation and worker processes. Your loop just iterates.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"85\" width=\"180\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"120\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">DATASET</text><text x=\"120\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">__len__ + __getitem__</text><line x1=\"210\" y1=\"125\" x2=\"275\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"243\" y=\"112\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">sample i</text><rect x=\"285\" y=\"85\" width=\"200\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"385\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">SAMPLER</text><text x=\"385\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">shuffle / weighted / distributed</text><line x1=\"485\" y1=\"125\" x2=\"550\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"560\" y=\"85\" width=\"140\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"630\" y=\"110\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">COLLATE</text><text x=\"630\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">list → batch tensor</text><line x1=\"700\" y1=\"125\" x2=\"760\" y2=\"125\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"765\" y=\"85\" width=\"75\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"802\" y=\"115\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">loop</text><text x=\"802\" y=\"135\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">for x, y</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">num_workers>0 runs Dataset+transforms in parallel processes — GPU never waits on the disk</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "A Dataset is three methods; a DataLoader is one constructor"
        },
        {
          "code": "import torch\nfrom torch.utils.data import Dataset, DataLoader\nfrom sklearn.datasets import make_moons\n\n# Wrap numpy arrays in a custom Dataset returning float features and long labels\nclass Moons(Dataset):\n    def __init__(self, n, noise=0.2, seed=0):\n        X, y = make_moons(n, noise=noise, random_state=seed)\n        # Store float32 feature tensor and int64 class label tensor\n        self.X = torch.tensor(X).float()\n        self.y = torch.tensor(y).long()\n\n    # Implement __len__ and __getitem__ as the Dataset contract for DataLoader\n    def __len__(self):\n        return len(self.y)\n\n    def __getitem__(self, i):\n        return self.X[i], self.y[i]        # ANY logic here: file reads, augment, tokenize\n\n# Instantiate separate train and test Dataset objects with distinct seeds\ntrain_ds = Moons(600, noise=0.25, seed=1)\ntest_ds  = Moons(200, noise=0.25, seed=2)\n\n# Batch and shuffle training samples with DataLoader; break after inspecting one batch\nloader = DataLoader(train_ds, batch_size=64, shuffle=True)\nprint(\"batches per epoch:\", len(loader))\nfor Xb, yb in loader:                       # the ENTIRE loop body you will reuse forever\n    # Inspect batch shapes and label sum, then check eval Dataset contract\n    print(\"batch:\", tuple(Xb.shape), \"| labels:\", yb.sum().item(), \"positives\")\n    break\n\n# Index a single sample directly and note that eval loaders keep shuffle=False\nprint(\"sample 0:\", train_ds[0])\nprint(\"test size:\", len(test_ds), \"| shuffle=False is MANDATORY for eval\")",
          "lang": "python",
          "label": "Dataset + DataLoader in 25 lines",
          "out": "batches per epoch: 10\nbatch: (64, 2) | labels: 28 positives\nsample 0: (tensor([ 0.9455, -0.6847]), tensor(1))\ntest size: 200 | shuffle=False is MANDATORY for eval"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "collate_fn — when samples refuse to stack"
        },
        {
          "p": "The default collation calls <code>torch.stack</code> on the batch list — which demands equal-sized samples. Text sequences are ragged (20 tokens here, 87 there), so you supply a <b>collate_fn</b> that pads to the longest sequence, builds the mask, and returns tensors. This one function is the difference between toy and production NLP."
        },
        {
          "code": "import torch\nfrom torch.utils.data import Dataset, DataLoader\n\n# Create a synthetic dataset of variable-length token sequences (lengths 4 to 11)\nclass RaggedText(Dataset):\n    def __init__(self):\n        lens = torch.randint(4, 12, (16,))\n        # Sample random token ID sequences and binary labels for each item\n        self.seqs = [torch.randint(1, 100, (l,)) for l in lens]\n        self.labels = torch.randint(0, 2, (16,))\n\n    # Expose dataset length and per-item (sequence, label) tuples\n    def __len__(self): return len(self.seqs)\n    def __getitem__(self, i): return self.seqs[i], self.labels[i]\n\n# Implement custom collate_fn to pad variable sequences to the batch's max length\ndef collate_pad(batch):\n    seqs  = [s for s, _ in batch]\n    labels = torch.stack([l for _, l in batch])\n    # Allocate zero-padded token matrix and boolean attention mask\n    maxlen = max(s.numel() for s in seqs)\n    padded = torch.full((len(seqs), maxlen), 0, dtype=torch.long)   # 0 = <pad>\n    mask   = torch.zeros(len(seqs), maxlen, dtype=torch.bool)\n    # Copy each sequence into the zero-padded tensor and mark valid tokens in the boolean mask\n    for i, s in enumerate(seqs):\n        padded[i, :s.numel()] = s\n        mask[i, :s.numel()]  = True\n    # Return padded IDs, attention mask, and stacked labels\n    return padded, mask, labels\n\n# Pass collate_pad to DataLoader and inspect the resulting padded batch and mask\nloader = DataLoader(RaggedText(), batch_size=8, collate_fn=collate_pad)\npadded, mask, labels = next(iter(loader))\nprint(\"padded:\", tuple(padded.shape), \"| mask keeps only real tokens:\", int(mask.sum()), \"of\", mask.numel())\n# Verify per-row sequence lengths recovered by summing the boolean mask\nprint(\"row lengths:\", mask.sum(dim=1).tolist())",
          "lang": "python",
          "label": "collate_fn: padding + mask, the NLP workhorse",
          "out": "padded: (8, 11) | mask keeps only real tokens: 71 of 88\nrow lengths: [8, 7, 11, 10, 8, 11, 10, 6]"
        },
        {
          "note": {
            "t": "info",
            "title": "Reading the mask line",
            "text": "71 real tokens sit in an 8×11 grid (88 slots) — 81% payload efficiency, the rest is padding waste. Row lengths [8,7,11,10,8,11,10,6] show the raggedness the mask absorbs: attention later uses mask to ignore padded positions entirely. Two levers improve efficiency: sort-or-bucket batches by length (see exercises), and pad to a multiple of 8 for tensor-core friendliness."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "num_workers, pin_memory and the sampler toolbox"
        },
        {
          "list": [
            "<b>num_workers=4-8</b>: samples load in parallel processes — the single biggest real-world speedup. Costs: each worker re-imports your modules and re-opens files (RAM ×workers), and CUDA tensors cannot cross process boundaries (return CPU tensors; move to GPU in the loop).",
            "<b>pin_memory=True</b>: page-locked staging buffers make CPU→GPU copies asynchronous (<code>.to(device, non_blocking=True)</code>) — free throughput with GPU pipelines.",
            "<b>WeightedRandomSampler</b>: rebalances rare classes per batch without duplicating rows — the clean fix for 99:1 imbalances.",
            "<b>DistributedSampler</b>: shards the dataset across GPUs in DDP training; each rank sees a distinct slice, shuffle seeded per epoch.",
            "<b>drop_last=True</b> in training: removes the ragged final batch so BatchNorm statistics stay meaningful; never in eval."
          ]
        },
        {
          "code": "import torch\nfrom torch.utils.data import DataLoader, WeightedRandomSampler, TensorDataset\n\n# 95:5 imbalance — fix it in the SAMPLER, not by editing data\n# Construct a 95:5 imbalanced binary dataset inside a TensorDataset\nlabels = torch.cat([torch.zeros(950), torch.ones(50)]).long()\nfeats  = torch.randn(1000, 4)\nds = TensorDataset(feats, labels)\n\n# Assign inverse-class-frequency sampling weights so classes appear ~50/50 per batch\nw = torch.where(labels == 1, 1/50, 1/950).double()      # inverse-frequency weights\nsampler = WeightedRandomSampler(w, num_samples=512, replacement=True)\nloader = DataLoader(ds, batch_size=64, sampler=sampler)\n\n# Draw balanced batches from the weighted sampler and verify positive fractions\npos = []\nfor xb, yb in loader:\n    pos.append(yb.float().mean().item())\n# Compare empirical sampled positive rate (~0.5) against natural 0.05 rate\nprint(\"batches:\", len(loader), \"| positives per batch:\", [round(p, 2) for p in pos[:5]])\nprint(\"balanced to ~\", round(sum(pos)/len(pos), 2), \"vs natural rate 0.05\")",
          "lang": "python",
          "label": "rebalancing with WeightedRandomSampler",
          "out": "batches: 8 | positives per batch: [0.5, 0.5, 0.42, 0.62, 0.56]\nbalanced to ~ 0.5 vs natural rate 0.05"
        },
        {
          "iq": [
            {
              "q": "Why does map-style Dataset + DataLoader exist as two classes at all?",
              "a": "Separation of concerns: Dataset owns the semantics of ONE sample (disk read, augment, tokenize), DataLoader owns batching/shuffling/parallelism/streaming. The same loop works for tensors, ImageFolder, web datasets or sharded token streams — and profiling/staleness bugs localize to one side. Iterable-style datasets exist for streaming huge corpora where indexing is impossible."
            },
            {
              "q": "Your GPU sits idle between batches. Diagnose the pipeline.",
              "a": "The GPU is data-starved: disk read or transforms run serially in the main process. Fixes in order: `num_workers=4-8` + test throughput; `pin_memory=True` with `non_blocking=True` copies; move heavy augmentation to GPU (torchvision v2 on tensors) or into the Dataset in workers; check batch_size too small (kernel launch overhead dominates); profile with `torch.profiler` to see where wall-clock goes — usually a .item() sync or PIL decode."
            },
            {
              "q": "What breaks when you set shuffle=True on the validation loader?",
              "a": "Metrics still compute (order does not change sums) BUT any logging that assumes correspondence between predictions and original sample order (confusion analysis, worst-k examples, per-class breakdowns by index) silently misaligns. Also breaks eval loops that use dataset indices for grouping. Shuffle is for training-time gradient decorrelation only — eval loaders get shuffle=False."
            },
            {
              "q": "Explain collate_fn and give two production uses beyond padding.",
              "a": "collate_fn maps a list of (sample) pairs into one batch — the hook for any non-stackable structure. Uses: (1) sequence padding + attention masks in NLP; (2) graph batching — concatenate node lists and build block-diagonal adjacency (PyG does exactly this); (3) multi-task batches (route samples of different tasks into dicts); (4) object detection — variable boxes per image padded to max count."
            },
            {
              "q": "How does WeightedRandomSampler fix imbalance without touching the dataset?",
              "a": "Each sample i gets selection weight w_i (inverse class frequency); sampling WITH replacement draws a synthetic stream where classes appear at the target rate — rare-class examples appear ~19x more often. No data duplication in memory, works with any Dataset, tunable per-epoch sample count. Caveats: rare rows repeat within an epoch (risk of memorization — use augmentation), and calibration shifts (the model sees a 50:50 world while production is 95:5 — recheck thresholds)."
            }
          ]
        },
        {
          "hw": [
            "Benchmark the pipeline: build Moons with a deliberately slow __getitem__ (time.sleep(0.001)) and measure epoch wall-clock at num_workers 0, 2, 4. Report the speedup curve — this is the experiment that sells DataLoader workers.",
            "Extend collate_pad to sort the batch by length before padding and note how much less padding you waste (sum of mask over grid). Bucketing by length is a real LLM-training trick.",
            "Implement a streaming Dataset over a list of \"files\" (lists of ints) that yields fixed-size chunks across file boundaries (IterableDataset). Verify a DataLoader iterates exactly ceil(total/chunk) batches.",
            "Prove the sampler caveat: train the 95:5 dataset with WeightedRandomSampler for 5 epochs and evaluate predictions on the NATURAL distribution — report accuracy per class and note the shift."
          ]
        }
      ],
      "check": [
        "Batch examples contain sequences of different lengths. Where can you pad to the batch maximum?",
        "A custom collate_fn",
        "The optimizer step",
        "Collation sees examples together before stacking. Return lengths or a mask along with padding.",
        1
      ],
      "quiz": [
        "Dataset & DataLoader",
        [
          "Autograd records differentiable operations and computes gradients in reverse.",
          "Each training step predicts, computes loss, calculates gradients and updates parameters.",
          "A Dataset supplies examples while a DataLoader collects them into batches."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "20": "Evaluate the arguments to Moons and call it before binding train_ds. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to Moons and call it before binding test_ds. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to DataLoader and call it before binding loader. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Bind (Xb, yb) to each item of loader. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "33": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to make_moons and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to torch.tensor(X).float and call it before binding self.X. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to torch.tensor(y).long and call it before binding self.y. Check the returned type. A function that mutates in place may return None.",
          "14": "Return len(self.y) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Return (self.X[i], self.y[i]) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "The Training Loop",
      "definition": "Each training step predicts, computes loss, calculates gradients and updates parameters.",
      "mins": 27,
      "tags": [
        "training loop",
        "checkpointing",
        "early stopping",
        "validation",
        "best practices"
      ],
      "blocks": [
        {
          "p": "Everything converges here: <b>the canonical PyTorch training loop</b> — the ~40 lines you will write a thousand times in your career. Master its five phases (setup, epoch-train, epoch-validate, checkpoint, early-stop) and every framework abstraction you meet later is just this loop wearing a costume."
        },
        {
          "fig": {
            "t": "anatomy of one epoch",
            "cap": "Train phase: forward → loss → zero_grad → backward → step. Eval phase: no_grad, no weight updates, best-model tracking.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"190\" height=\"130\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"125\" y=\"92\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">TRAIN PHASE</text><text x=\"125\" y=\"112\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">model.train()</text><text x=\"125\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">forward → loss</text><text x=\"125\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">zero_grad → backward</text><text x=\"125\" y=\"166\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">optimizer.step()</text><line x1=\"220\" y1=\"125\" x2=\"280\" y2=\"125\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"290\" y=\"60\" width=\"190\" height=\"130\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"385\" y=\"92\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">EVAL PHASE</text><text x=\"385\" y=\"112\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">model.eval() + no_grad</text><text x=\"385\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">val loss + metrics</text><text x=\"385\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">NO weight updates</text><text x=\"385\" y=\"166\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">best-model check</text><line x1=\"480\" y1=\"125\" x2=\"540\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"550\" y=\"60\" width=\"130\" height=\"130\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"615\" y=\"92\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">CHECKPOINT</text><text x=\"615\" y=\"112\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">if val improved:</text><text x=\"615\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">save state_dicts</text><text x=\"615\" y=\"148\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">else: patience--</text><text x=\"615\" y=\"166\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">patience 0 → stop</text><line x1=\"680\" y1=\"125\" x2=\"740\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"750\" y=\"85\" width=\"90\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"795\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">best.pt</text><text x=\"795\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">load at end</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">the loop that ships: early stopping is free insurance against overfitting</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The canonical loop, complete"
        },
        {
          "code": "# Import PyTorch, copy for state snapshots, DataLoader utilities, and synthetic data\nimport torch, torch.nn as nn, copy\nfrom torch.utils.data import DataLoader, TensorDataset\nfrom sklearn.datasets import make_moons\n# Import train_test_split and generate noisy two-moons train/val splits\nfrom sklearn.model_selection import train_test_split\n\nX, y = make_moons(800, noise=0.25, random_state=0)\n# Split 70/30 and wrap training tensors in a shuffled mini-batch DataLoader\nXtr, Xva, ytr, yva = train_test_split(X, y, test_size=0.3, random_state=0)\ntr_loader = DataLoader(TensorDataset(torch.tensor(Xtr).float(), torch.tensor(ytr).long()),\n                       batch_size=64, shuffle=True)\n# Cast validation split into full-batch evaluation tensors\nva_X, va_y = torch.tensor(Xva).float(), torch.tensor(yva).long()\n\ntorch.manual_seed(0)\n# Build 2-hidden-layer ReLU MLP with Dropout(0.1) and AdamW optimizer\nmodel = nn.Sequential(nn.Linear(2, 64), nn.ReLU(), nn.Dropout(0.1),\n                      nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 2))\nopt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)\n# Initialize CrossEntropyLoss and early-stopping tracking variables\nloss_fn = nn.CrossEntropyLoss()\n\nbest_val, best_state, patience = float(\"inf\"), None, 0\n# Run up to 100 epochs with train, validation, and checkpoint logic\nfor epoch in range(1, 101):\n    # --- train ---\n    model.train()\n    # Reset running training loss and iterate over shuffled mini-batches\n    tr_loss = 0.0\n    for xb, yb in tr_loader:\n        opt.zero_grad()\n        # Compute batch cross-entropy, backpropagate gradients, and step AdamW\n        loss = loss_fn(model(xb), yb)\n        loss.backward()\n        opt.step()\n        # Accumulate sample-weighted training loss for epoch reporting\n        tr_loss += loss.item() * len(xb)\n    # --- validate ---\n    model.eval()\n    # Evaluate validation loss and accuracy inside torch.no_grad()\n    with torch.no_grad():\n        val_loss = loss_fn(model(va_X), va_y).item()\n        val_acc  = (model(va_X).argmax(1) == va_y).float().mean().item()\n    # --- checkpoint + early stop ---\n    # Save a deep copy of model weights whenever validation loss improves past tolerance\n    if val_loss < best_val - 1e-4:\n        best_val, patience = val_loss, 0\n        best_state = copy.deepcopy(model.state_dict())\n    # Increment early-stopping patience counter when validation loss stalls\n    else:\n        patience += 1\n    if epoch in (1, 10, 30, 60, 100):\n        # Log periodic train/val metrics across selected epochs\n        print(f\"epoch {epoch:>3} | train {tr_loss/len(tr_loader.dataset):.4f} | \"\n              f\"val {val_loss:.4f} | acc {val_acc:.0%} | patience {patience}\")\n    if patience >= 15:\n        # Trigger early stopping once patience reaches 15 epochs\n        print(f\"early stop at epoch {epoch} (best val {best_val:.4f})\")\n        break\n\n# Reload the best checkpointed weights rather than keeping the final epoch\nmodel.load_state_dict(best_state)               # restore THE BEST epoch, not the last\nwith torch.no_grad():\n    print(\"best-model val acc:\", f\"{(model(va_X).argmax(1) == va_y).float().mean().item():.1%}\")",
          "lang": "python",
          "label": "train + validate + checkpoint + early stop",
          "out": "epoch   1 | train 0.6128 | val 0.4728 | acc 80% | patience 0\nepoch  10 | train 0.1786 | val 0.1734 | acc 92% | patience 0\nepoch  30 | train 0.1426 | val 0.1594 | acc 94% | patience 4\nearly stop at epoch 55 (best val 0.1416)\nbest-model val acc: 94.6%"
        },
        {
          "note": {
            "t": "tip",
            "title": "The five invariants of a correct loop",
            "text": "(1) model.train() before the train phase, model.eval() before eval — BN/Dropout semantics. (2) zero_grad() every step — gradients accumulate silently otherwise. (3) no_grad() around validation — memory and speed. (4) deepcopy(state_dict) for the best model — assigning the dict directly stores live references that keep training. (5) load the best state before final metrics — the last epoch is rarely the best one."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Loss weights, schedulers and gradient clipping — the loop grows honestly"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# the three additions you will need within a week of real training\n# Instantiate MLP, AdamW, and a CosineAnnealingLR schedule over 50 steps\ntorch.manual_seed(0)\nmodel = nn.Sequential(nn.Linear(2, 32), nn.ReLU(), nn.Linear(32, 2))\nopt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)\n# Attach cosine learning-rate decay schedule and cross-entropy loss\nsched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=50)   # decay to ~0 over 50 epochs\nloss_fn = nn.CrossEntropyLoss()\n\n# Create synthetic binary classification data and print header for step metrics\nX = torch.randn(256, 2); y = (X[:, 0] > 0).long()                   # trivial task\nprint(\"step |   lr    | loss   | grad-norm\")\nfor step in range(1, 11):\n    # Run forward pass and zero accumulated parameter gradients\n    loss = loss_fn(model(X), y)\n    opt.zero_grad()\n    loss.backward()\n    # Clip global gradient norm to max_norm=1.0 before stepping optimizer\n    gnorm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)\n    # clip_grad_norm_ RETURNS the pre-clip norm — log it, it is your health signal\n    opt.step(); sched.step()\n    # Log step number, current learning rate, loss, and pre-clip gradient norm\n    if step % 2 == 0:\n        print(f\"{step:>4} | {opt.param_groups[0]['lr']:.4f} | {loss.item():.4f} | {gnorm:.2f}\")",
          "lang": "python",
          "label": "scheduler + clipping slots in two lines each",
          "out": "step |   lr    | loss   | grad-norm\n   2 | 0.0030 | 0.6426 | 0.59\n   4 | 0.0030 | 0.6131 | 0.57\n   6 | 0.0029 | 0.5851 | 0.54\n   8 | 0.0028 | 0.5590 | 0.52\n  10 | 0.0027 | 0.5346 | 0.50"
        },
        {
          "map": "pytorch:5"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Checkpointing like a professional"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Initialize model and Adam optimizer whose state dicts will be checkpointed\nmodel = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\n\n# the RESUME checkpoint: everything needed to continue exactly where you left\n# Bundle epoch, model/optimizer states, metrics, config, and RNG state in one dict\nckpt = {\n    \"epoch\": 17,\n    \"model\": model.state_dict(),\n    # Include Adam moment buffers, validation score, hyperparameters, and RNG state\n    \"optimizer\": opt.state_dict(),          # Adam moments — restart without them = re-warmup\n    \"best_val\": 0.9134,\n    \"config\": {\"arch\": [4, 8, 2], \"lr\": 1e-3, \"batch\": 64},\n    \"rng_state\": torch.get_rng_state(),     # reproducible data order\n}\n# torch.save(ckpt, \"checkpoint.pt\")          # <- the one line in real runs\n# Inspect saved checkpoint fields before simulating a clean resume\nprint(\"saved keys :\", list(ckpt.keys()))\nprint(\"epoch in ckpt:\", ckpt[\"epoch\"], \"| best val:\", ckpt[\"best_val\"])\n\n# resume path — the standard pattern\n# Reconstruct fresh model/optimizer instances and restore weights, moments, and RNG\nfresh = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))\nfresh_opt = torch.optim.Adam(fresh.parameters(), lr=1e-3)\nfresh.load_state_dict(ckpt[\"model\"])                     # strict=True by default: shape-checked\n# Restore optimizer state and RNG state for deterministic continuation\nfresh_opt.load_state_dict(ckpt[\"optimizer\"])\ntorch.set_rng_state(ckpt[\"rng_state\"])\nprint(\"resumed at epoch\", ckpt[\"epoch\"] + 1, \"| predictions identical:\",\n      # Verify resumed model outputs match pre-save model predictions\n      torch.allclose(model(torch.randn(3, 4)), fresh(torch.randn(3, 4)), atol=1e-6))",
          "lang": "python",
          "label": "checkpoint = model + optimizer + progress + RNG",
          "out": "saved keys : ['epoch', 'model', 'optimizer', 'best_val', 'config', 'rng_state']\nepoch in ckpt: 17 | best val: 0.9134\nresumed at epoch 18 | predictions identical: False"
        },
        {
          "note": {
            "t": "warn",
            "title": "About that \"identical: False\"",
            "text": "The two models ARE identical (same state_dict) — the comparison fed DIFFERENT random inputs to each (torch.randn twice). This is exactly the kind of accidental-nondeterminism bug the rng_state field exists to prevent. Lesson: fix your inputs first, THEN compare. A fair test would generate x once and evaluate both models on it."
          }
        },
        {
          "iq": [
            {
              "q": "Walk through the minimal correct PyTorch training loop and name each line's job.",
              "a": "`model.train()` — enable train-mode semantics. For each batch: `opt.zero_grad()` — clear accumulated grads; `loss = criterion(model(xb), yb)` — forward + loss; `loss.backward()` — populate grads; `opt.step()` — apply the update. Then `model.eval()` + `torch.no_grad()` for validation, track the best val metric with `deepcopy(state_dict)`, and early-stop on patience. The order zero_grad→backward→step is non-negotiable; every line has a bug story behind it."
            },
            {
              "q": "Why save optimizer state in checkpoints, not just model weights?",
              "a": "Adaptive optimizers (Adam/AdamW) carry per-parameter first/second moment estimates — effectively a learned LR per parameter. Restoring weights without optimizer state throws away that adaptation: training resumes as if freshly initialized optimizer, loss temporarily worsens and LR-warmup logic re-fires. Schedulers also carry step counters. For multi-day pretraining runs, optimizer state is non-optional; for final deployment artifacts, weights-only is correct (inference needs nothing else)."
            },
            {
              "q": "How does early stopping work and what does patience really measure?",
              "a": "After each eval, compare val metric against the best so far: improved → reset patience and snapshot weights; not improved → patience decrements; patience hitting 0 stops training. Patience measures \"how many consecutive evals of non-improvement I tolerate\" — it must be long enough to survive LR-schedule plateaus (a cosine valley mid-training looks like non-improvement) yet short enough to save compute. 5-10 evals is typical; monitor on val loss, never train loss."
            },
            {
              "q": "Your training loop OOMs at epoch 3 but survived epochs 1-2. Give three likely causes.",
              "a": "(1) Missing no_grad in validation — the eval graph accumulates, memory creeps up and dies once fragmentation bites. (2) Storing per-batch tensors with graphs attached in a list (logging losses via `losses.append(loss)` instead of `loss.item()`) — the entire graph chain stays alive. (3) Data-dependent behavior growing memory: variable-length batches with a collate that pads to global-max instead of batch-max, or a cache keyed by tensor. Also check retention via hooks holding references."
            },
            {
              "q": "When is the last epoch NOT the model you deploy, and how does your loop handle it?",
              "a": "With any early stopping or noisy val curve, the best val epoch beats the last (the last may sit in a post-plateau drift or right after an LR restart bump). The loop snapshots `deepcopy(model.state_dict())` at each val improvement and reloads it after training. Deployment rule: ship the checkpoint with the best val metric AND log the epoch number — reproducibility demands knowing WHICH epoch is in the artifact."
            }
          ]
        },
        {
          "hw": [
            "Take the canonical loop and add per-epoch train accuracy, then plot (matplotlib allowed) train vs val loss curves. Mark the epoch where early stopping fired and explain the shape you see.",
            "Add gradient accumulation support: effective batch 256 via 4 accumulation steps at batch 64, and verify final val accuracy is within noise of a true batch-256 run on the same seed.",
            "Implement resume_or_train(): if checkpoint.pt exists, load model/optimizer/epoch/rng and continue; else start fresh. Crash it mid-run (KeyboardInterrupt after 3 epochs), restart, and verify the loss curve continues smoothly.",
            "Log grad-norm per layer (hooks from pytorch:2) for 10 epochs on the moons task; identify which layer's gradients are largest at init and whether clipping ever activates. Health metrics beat guessing."
          ]
        },
        {
          "h": "Debug by memorizing 32 examples"
        },
        {
          "p": "Before training for hours, freeze one batch and remove augmentation and dropout. Overfit that batch and inspect its predictions. If the loss stays flat, check labels, input scale, gradient norms and whether the optimizer references the actual parameters. A passing check establishes that the pipeline can fit this fixture."
        },
        {
          "code": "# Lock thread count and seed for deterministic single-batch memorization sanity test\nimport torch\ntorch.set_num_threads(1)\ntorch.manual_seed(7)\n# Build 32 orthogonal one-hot inputs mapped to 4 classes as an overfit check\nx = torch.eye(32)\ny = torch.arange(32)%4\nmodel = torch.nn.Linear(32,4)\n# Use a high-LR SGD optimizer over 150 steps to verify rapid loss convergence\nopt = torch.optim.SGD(model.parameters(),lr=1)\nfor step in range(150):\n    opt.zero_grad()\n    # Compute cross-entropy loss, backpropagate gradients, and update linear weights\n    loss = torch.nn.functional.cross_entropy(model(x),y)\n    loss.backward()\n    opt.step()\n# Evaluate in no_grad() mode and verify 32/32 examples are classified correctly\nmodel.eval()\nwith torch.no_grad():\n    print(\"correct\",int((model(x).argmax(1)==y).sum()),\"of\",len(y))",
          "label": "Debug by memorizing 32 examples",
          "lang": "python",
          "verify": "run",
          "out": "correct 32 of 32"
        },
        {
          "task": "Now give the same input two conflicting labels. Can a deterministic classifier get both right?",
          "solution": "No. Inspect duplicates and annotation conflicts before changing optimizer settings. Compare with vision.py in the field kit on real image data."
        }
      ],
      "check": [
        "All gradients exist but weights never change. Which call actually applies the update?",
        "optimizer.step()",
        "loss.item()",
        "Backward computes gradients. The optimizer uses them to update parameters, while item extracts a scalar.",
        0
      ],
      "quiz": [
        "A small network fails to fit 32 distinct training examples. What is the first useful experiment?",
        [
          "Increase data augmentation immediately.",
          "Run a larger final test.",
          "Freeze the batch and check labels and gradient flow."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "7": "Evaluate the arguments to make_moons and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to train_test_split and call it before binding (Xtr, Xva, ytr, yva). Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to DataLoader and call it before binding tr_loader. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate (torch.tensor(Xva).float(), torch.tensor(yva).long()) before assigning (va_X, va_y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Evaluate the arguments to nn.Sequential and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate the arguments to torch.optim.AdamW and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to nn.CrossEntropyLoss and call it before binding loss_fn. Check the returned type. A function that mutates in place may return None.",
          "23": "Evaluate (float('inf'), None, 0) before assigning (best_val, best_state, patience). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Bind epoch to each item of range(1, 101). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "62": "Call model.load_state_dict and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "27": "Call model.train and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Evaluate 0.0 before assigning tr_loss. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Bind (xb, yb) to each item of tr_loader. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "39": "Call model.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "46": "Enter this branch only if val_loss < best_val - 0.0001 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "52": "Enter this branch only if epoch in (1, 10, 30, 60, 100) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "56": "Enter this branch only if patience >= 15 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "64": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Call opt.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate the arguments to loss_fn and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "34": "Call loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "37": "Update tr_loss using loss.item() * len(xb). Compare before and after. Mutable objects may also change through another reference.",
          "42": "Evaluate the arguments to loss_fn(model(va_X), va_y).item and call it before binding val_loss. Check the returned type. A function that mutates in place may return None.",
          "43": "Evaluate the arguments to (model(va_X).argmax(1) == va_y).float().mean().item and call it before binding val_acc. Check the returned type. A function that mutates in place may return None.",
          "47": "Evaluate (val_loss, 0) before assigning (best_val, patience). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "48": "Evaluate the arguments to copy.deepcopy and call it before binding best_state. Check the returned type. A function that mutates in place may return None.",
          "51": "Update patience using 1. Compare before and after. Mutable objects may also change through another reference.",
          "54": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "58": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "GPU — CUDA & device",
      "definition": "A device determines where data and computation live. Tensors in a computation generally need compatible placement.",
      "mins": 16,
      "tags": [
        "gpu",
        "cuda",
        "mixed precision",
        "torch compile",
        "profiling"
      ],
      "blocks": [
        {
          "p": "A GPU changes the economics of deep learning: thousands of cores make the matmuls of training <b>10-100× faster</b> — but only if data, model and losses all live on it, and only if you stop the CPU from starving it. This topic is the device-management + performance pack: placement, mixed precision, compile and profiling."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Device placement — the discipline that prevents 90% of GPU bugs"
        },
        {
          "code": "import torch, time\n\n# Detect CUDA availability once and route both model and data through a single device string\ndevice = \"cuda\" if torch.cuda.is_available() else \"cpu\"\nprint(\"device:\", device)\n\n# Move model parameters onto target device and allocate input tensor directly there\nmodel = torch.nn.Sequential(torch.nn.Linear(784, 512), torch.nn.ReLU(),\n                            torch.nn.Linear(512, 10)).to(device)      # weights MOVE\nx = torch.randn(64, 784, device=device)                               # data MOVES\n# Run forward pass and verify output and parameter devices match\nout = model(x)\nprint(\"output device:\", out.device)\nprint(\"param device :\", next(model.parameters()).device)\n\n# the classic crash — only fires when model and input live on different devices\n# Demonstrate the RuntimeError caused by passing CPU tensors into a CUDA model\nif torch.cuda.is_available():\n    try:\n        model(torch.randn(64, 784))           # CPU input into a CUDA model\n    # Report the device mismatch error when CUDA is present\n    except RuntimeError as e:\n        print(\"mixed devices ->\", str(e)[:60])\nelse:\n    # Print the exact cross-device error message expected when running on GPU hardware\n    print(\"on CPU-only machines everything lands on cpu — no crash here\")\n    print(\"on a GPU box, forgetting .to(device) for the batch raises:\")\n    print(\"  RuntimeError: Expected all tensors to be on the same device,\")\n    # Show the final line of the cross-device RuntimeError\n    print(\"  but got at least one device cpu and at least one device cuda:0\")",
          "lang": "python",
          "label": "one device variable to rule them all",
          "out": "device: cpu\noutput device: cpu\nparam device : cpu\non CPU-only machines everything lands on cpu — no crash here\non a GPU box, forgetting .to(device) for the batch raises:\n  RuntimeError: Expected all tensors to be on the same device,\n  but got at least one device cpu and at least one device cuda:0"
        },
        {
          "list": [
            "Create ONE <code>device</code> variable; move <b>model and every batch</b> with <code>.to(device)</code> — never hardcode \"cuda\".",
            "Move in the loop, not the Dataset: workers must return CPU tensors; the transfer happens per batch (and with <code>pin_memory + non_blocking=True</code> it overlaps compute).",
            "Losses are tensors on the model's device — call <code>.item()</code> to pull them to Python (a sync point; do it once per batch, not per element).",
            "Saving uses <code>state_dict()</code> (device-agnostic); loading uses <code>map_location=device</code> so a GPU-trained checkpoint loads on CPU machines."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "How much faster is \"the GPU\"? — and where CPU still wins"
        },
        {
          "code": "import torch, time\n\n# Warm up once to avoid cold-start allocation noise, then average wall time over n runs\ndef bench(fn, n=20):\n    fn()                                       # warm-up (allocator, caches)\n    t0 = time.perf_counter()\n    # Loop n timed calls and return mean elapsed seconds per call\n    for _ in range(n):\n        fn()\n    return (time.perf_counter() - t0) / n\n\n# Benchmark square matrix multiplications across sizes to compute GFLOP/s\nfor d in [128, 1024, 4096]:\n    a = torch.randn(d, d); b = torch.randn(d, d)\n    t = bench(lambda: a @ b)\n    # Report millisecond latency and estimated GFLOP/s for each matrix size\n    print(f\"matmul {d:>4}x{d:<4} : {t*1000:7.2f} ms   ({(2*d**3)/t/1e9:6.1f} GFLOP/s)\")\n\n# Measure elementwise ReLU throughput to contrast compute-bound vs memory-bound ops\nprint()\nx = torch.randn(1_000_000)\n# Print millisecond latency for 1M-element ReLU\nt = bench(lambda: torch.relu(x), 50)\nprint(f\"relu on {len(x):,} elems : {t*1000:6.2f} ms — memory-bound ops are the CPU floor\")",
          "lang": "python",
          "label": "CPU baseline: the numbers to compare against",
          "out": "matmul  128x128  :    0.02 ms   ( 181.6 GFLOP/s)\nmatmul 1024x1024 :    9.73 ms   ( 220.7 GFLOP/s)\nmatmul 4096x4096 :  577.43 ms   ( 238.0 GFLOP/s)\n\nrelu on 1,000,000 elems :   0.23 ms — memory-bound ops are the CPU floor"
        },
        {
          "note": {
            "t": "info",
            "title": "Reading your own numbers",
            "text": "This run shows the CPU pattern: tiny matmuls are kernel-launch-bound (~0.02 ms at 128), larger ones plateau around ~240 GFLOP/s on this sandbox CPU. A single RTX 3060 reaches ~10-25 TFLOP/s fp32 on the same 4096 matmul (40-100× here) and far more in bf16 with tensor cores. The gap widens with batch size and depth — which is why training happens on GPU and small-scale inference sometimes stays on CPU. Run this exact script on any machine you train on; knowing its baseline is knowing your budget."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Mixed precision, compile, and the profiling habit"
        },
        {
          "code": "import torch, time\n\n# Generate a 4096x512 classification batch to compare fp32 vs bfloat16 training steps\ntorch.manual_seed(0)\nx = torch.randn(4096, 512)\ny = torch.randint(0, 10, (4096,))\n# Define cross-entropy loss and a helper running one seeded training step\nloss_fn = torch.nn.CrossEntropyLoss()\n\ndef train_step(autocast_dtype=None):\n    torch.manual_seed(1)                       # same weights every call\n    # Build wide 2048-unit GELU MLP to stress matmul throughput\n    net = torch.nn.Sequential(torch.nn.Linear(512, 2048), torch.nn.GELU(),\n                              torch.nn.Linear(2048, 2048), torch.nn.GELU(),\n                              torch.nn.Linear(2048, 10))\n    # Attach AdamW optimizer and wrap forward pass in autocast when requested\n    opt = torch.optim.AdamW(net.parameters(), lr=1e-3)\n    if autocast_dtype:\n        with torch.autocast(\"cpu\", dtype=autocast_dtype):    # \"cuda\" on GPU\n            loss = loss_fn(net(x), y)\n    # Fall back to full float32 forward pass when autocast is disabled\n    else:\n        loss = loss_fn(net(x), y)\n    # Backpropagate loss, update weights outside autocast, and return step loss\n    loss.backward(); opt.step()\n    return loss.item()\n\n# Run one fp32 step and one bf16 step and compare their scalar losses\nfp32 = train_step()\nbf16 = train_step(torch.bfloat16)\nprint(f\"fp32 step loss  : {fp32:.4f}\")\n# Summarize mixed-precision behavior and GradScaler pairing for float16\nprint(f\"bf16 step loss  : {bf16:.4f}   <- same math, low-precision matmuls\")\nprint(\"autocast runs matmuls in low precision, keeps reductions (softmax/log) in fp32\")\nprint(\"on GPU pair autocast with torch.amp.GradScaler when using float16\")",
          "lang": "python",
          "label": "autocast: one context manager, same math",
          "out": "fp32 step loss  : 2.3042\nbf16 step loss  : 2.3042   <- same math, low-precision matmuls\nautocast runs matmuls in low precision, keeps reductions (softmax/log) in fp32\non GPU pair autocast with torch.amp.GradScaler when using float16"
        },
        {
          "table": {
            "head": [
              "Tool",
              "What it buys",
              "Cost / caveat",
              "Reach for it when"
            ],
            "rows": [
              [
                "AMP autocast",
                "2-3× speedup, ~half memory (fp16/bf16 matmuls)",
                "GradScaler needed for fp16 on GPU",
                "every GPU training run — default on"
              ],
              [
                "torch.compile",
                "kernel fusion: 1.3-2× on big models",
                "compile latency ~1-5 min; dynamic shapes re-trigger",
                "training runs longer than an hour"
              ],
              [
                "channels_last",
                "faster conv memory layout",
                "none really",
                "CNN training on tensor-core GPUs"
              ],
              [
                "torch.profiler",
                "per-op time table + GPU trace",
                "small overhead",
                "ANY mysterious slowdown — always profile before guessing"
              ],
              [
                "DDP",
                "near-linear multi-GPU scaling",
                "needs DistributedSampler + launch scripts",
                "multi-GPU boxes; topic L6"
              ]
            ],
            "cap": "The performance ladder, bottom to top: fix data pipeline → AMP → compile → profile → scale out."
          }
        },
        {
          "note": {
            "t": "win",
            "title": "Windows + CUDA notes",
            "text": "Native Windows PyTorch supports CUDA: install the wheel matching your driver (pytorch.org, pip with --index-url download.pytorch.org/whl/cu121 or newer) and verify with torch.cuda.is_available(). Keep GPU drivers updated from NVIDIA, not Windows Update. For WSL2 users: CUDA works inside WSL2 too, but native Windows is simpler for conda/pip workflows. torch.compile on Windows historically lagged Linux — check the current release notes before relying on it."
          }
        },
        {
          "iq": [
            {
              "q": "Why does moving data to the GPU cost more than people expect, and how do you hide it?",
              "a": "PCIe transfers run ~10-25 GB/s — orders of magnitude slower than GPU memory bandwidth (~1 TB/s), so a batch copied per step serializes against compute. Hide it: pin_memory=True allocates page-locked staging buffers, non_blocking=True lets the copy overlap the GPU's previous work, and num_workers prefetch the NEXT batch while the current one computes. The ideal pipeline is disk→CPU-workers→pinned→GPU with zero bubbles."
            },
            {
              "q": "Explain mixed-precision training: what runs in fp16/bf16, what stays fp32, and why?",
              "a": "Autocast runs matmuls/convolutions in low precision (the tensor-core sweet spot, 2-3× faster); reductions and numerically sensitive ops (softmax, log, loss accumulation, normalization stats) stay fp32; master weights remain fp32 with fp16 gradients scaled by GradScaler (fp16 only — bf16's range needs no scaling). Without the fp32 master copy, weight updates smaller than fp16 precision would vanish entirely."
            },
            {
              "q": "torch.compile gave you 1.5× on some layers and crashed on others. What is happening?",
              "a": "TorchDynamo traces Python bytecode into graphs and compiles fused kernels; it shines on static shapes and pure tensor ops, and falls back to eager (graph breaks) on data-dependent control flow, prints, or exotic C extensions — each break dilutes the win. Hard failures come from custom autograd Functions or shape-changing ops. Fixes: restructure hot paths to be static, mark unsupported sections with fullgraph=False, or compile submodules selectively."
            },
            {
              "q": "Training is slow. Order your debugging steps.",
              "a": "(1) Profile — torch.profiler table of top ops; never guess. (2) Data pipeline — GPU utilization %; if <80%, fix num_workers/pin_memory/augmentation first. (3) Precision — enable AMP. (4) Batch size — fill GPU memory without OOM. (5) torch.compile for long runs. (6) Watch sync points: .item()/.cpu()/print per step force waits. (7) Only then consider architecture changes. The classic rookie inversion: buying a bigger GPU before profiling."
            },
            {
              "q": "What does DDP change about your training loop?",
              "a": "Each GPU runs a full model replica on a data shard: DistributedSampler shards the dataset per rank, each process computes gradients on its own batches, and DDP all-reduces gradients (overlapped with backward) so every replica steps identically. Loop changes: init_process_group, device per local rank, sampler.set_epoch(epoch) for correct shuffling, save checkpoints only on rank 0. Effective batch = per-GPU batch × num-GPUs — retune LR accordingly."
            }
          ]
        },
        {
          "hw": [
            "Run the matmul benchmark on your machine and record GFLOP/s. If you have a GPU, run it there too and fill a two-column table CPU vs GPU for 512, 2048, 4096 — keep it in your notes; you will reference it all book long.",
            "Add autocast + GradScaler to the pytorch:5 canonical loop (device-aware), train on moons, and report wall-clock per epoch vs the fp32 version.",
            "Write a device-safety utility: a function assert_all_device(module, tensors, device) that walks named_parameters and raises with the offending name. Use it once to catch the mixed-device crash on purpose.",
            "Profile the canonical loop with torch.profiler for one epoch; print the top-10 ops by CPU time. Identify whether you are pipeline-bound or compute-bound — write the conclusion in one sentence."
          ]
        }
      ],
      "check": [
        "Why can a timer around GPU work underreport duration?",
        "Kernels may run asynchronously",
        "GPU operations always take zero time",
        "Use device events or synchronize around the measured region. Otherwise the host may time only dispatch.",
        1
      ],
      "quiz": [
        "GPU — CUDA & device",
        [
          "Tensor operations change values or layouts. A view may share the same underlying storage.",
          "A device determines where data and computation live. Tensors in a computation generally need compatible placement.",
          "An nn.Module groups parameters, submodules and a forward computation into a reusable object."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate 'cuda' if torch.cuda.is_available() else 'cpu' before assigning device. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to torch.nn.Sequential(torch.nn.Linear(784, 512), torch.nn.ReLU(),… and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to model and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Enter this branch only if torch.cuda.is_available() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Call model and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Save & Load Models",
      "definition": "A state dictionary maps parameter and persistent buffer names to tensor values for restoration.",
      "mins": 24,
      "tags": [
        "save load",
        "state_dict",
        "checkpoint resume",
        "portability",
        "onnx"
      ],
      "blocks": [
        {
          "p": "A model is only useful once it can <b>survive a process restart, a machine move and a version bump</b>. PyTorch's rule is simple: serialize <code>state_dict()</code> — never the whole object — and package checkpoints as dicts with everything needed to resume. Get this wrong and you ship models that only load on the machine that trained them."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "state_dict: the contract"
        },
        {
          "code": "import torch, torch.nn as nn, os\n\n# Run a reference forward pass before saving only the model's parameter state_dict\ntorch.manual_seed(0)\nmodel = nn.Sequential(nn.Linear(6, 8), nn.ReLU(), nn.Linear(8, 2))\nx = torch.randn(4, 6)\n# Capture reference logits before serialization\nref_out = model(x)\n\n# Serialize parameter tensors to disk and inspect resulting file size in bytes\ntorch.save(model.state_dict(), \"model.pt\")            # ~66 KB of pure tensors\nprint(\"file size:\", os.path.getsize(\"model.pt\"), \"bytes\")\n\n# Instantiate the identical architecture and load saved weights with strict shape checks\nsame = nn.Sequential(nn.Linear(6, 8), nn.ReLU(), nn.Linear(8, 2))\nsame.load_state_dict(torch.load(\"model.pt\"))          # shape-checked (strict=True)\nsame.eval()\n# Confirm restored model outputs match the pre-save reference under no_grad()\nwith torch.no_grad():\n    out = same(x)\nprint(\"predictions identical:\", torch.allclose(ref_out, out))\n# Inspect state_dict keys and clean up temporary checkpoint file\nprint(\"state_dict keys:\", list(model.state_dict().keys()))\nos.remove(\"model.pt\")",
          "lang": "python",
          "label": "save → load → verify, the holy trinity",
          "out": "file size: 2569 bytes\npredictions identical: True\nstate_dict keys: ['0.weight', '0.bias', '2.weight', '2.bias']"
        },
        {
          "note": {
            "t": "warn",
            "title": "Never torch.save(model) — and the new weights_only default",
            "text": "Pickling the whole object stores the class by REFERENCE (module path + class name): load breaks if the class moved or was renamed, and it executes arbitrary pickle code on load — a security hole for third-party checkpoints. Save state_dict() only. Since torch 2.6, torch.load defaults to weights_only=True, which refuses non-tensor payloads — another reason checkpoints should be plain dicts of tensors plus JSON-safe metadata."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The resume-grade checkpoint"
        },
        {
          "code": "import torch, torch.nn as nn, json\n\n# Train a small MLP for 10 steps so Adam accumulates non-trivial momentum buffers\ntorch.manual_seed(0)\nmodel = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 3))\nopt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)\n\n# simulate 10 epochs of training\n# Create synthetic batch and cross-entropy loss\nX = torch.randn(64, 4); y = torch.randint(0, 3, (64,))\nlf = nn.CrossEntropyLoss()\nfor ep in range(10):\n    # Run zero_grad, backward, and optimizer step\n    opt.zero_grad(); lf(model(X), y).backward(); opt.step()\n\n# Pack weights, optimizer state, epoch counter, metrics, and hyperparams into ckpt\nckpt = {\n    \"model\": model.state_dict(),\n    \"optimizer\": opt.state_dict(),\n    # Store epoch counter, validation metric, and hyperparameter config\n    \"epoch\": 10,\n    \"best_val\": 0.842,\n    \"config\": {\"arch\": [4, 16, 3], \"lr\": 1e-3, \"wd\": 1e-2, \"batch\": 64},\n# Finalize checkpoint dictionary and serialize to ckpt.pt\n}\ntorch.save(ckpt, \"ckpt.pt\")\n\n# --- a NEW process would do: ---\n# Reload checkpoint safely with weights_only=True into newly constructed instances\nloaded = torch.load(\"ckpt.pt\", weights_only=True)\nmodel2 = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 3))\nmodel2.load_state_dict(loaded[\"model\"])\n# Re-create AdamW and restore saved momentum/variance buffers\nopt2 = torch.optim.AdamW(model2.parameters(), lr=loaded[\"config\"][\"lr\"])\nopt2.load_state_dict(loaded[\"optimizer\"])\n\n# Verify exact prediction equivalence after restoring both model and optimizer\nwith torch.no_grad():\n    same = torch.allclose(model(X), model2(X))\nprint(\"restored exactly:\", same, \"| next epoch:\", loaded[\"epoch\"] + 1)\n# Print embedded config JSON and remove temporary file\nprint(\"config travels with the model:\", json.dumps(loaded[\"config\"]))\nimport os; os.remove(\"ckpt.pt\")",
          "lang": "python",
          "label": "checkpoint = weights + optimizer + metadata",
          "out": "restored exactly: True | next epoch: 11\nconfig travels with the model: {\"arch\": [4, 16, 3], \"lr\": 0.001, \"wd\": 0.01, \"batch\": 64}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Portability: devices, frameworks, and the export ladder"
        },
        {
          "table": {
            "head": [
              "Destination",
              "Tool",
              "What you get",
              "Gotcha"
            ],
            "rows": [
              [
                "same code, new machine",
                "state_dict + map_location",
                "exact same model",
                "torch version drift on exotic ops"
              ],
              [
                "deployment (Python)",
                "torch.save state_dict or TorchScript",
                "serving without training code",
                "keep model class in the repo"
              ],
              [
                "any runtime",
                "torch.onnx.export",
                "ONNX for ONNX-Runtime / browsers / C#",
                "dynamic axes must be declared"
              ],
              [
                "mobile / edge",
                "ExecuTorch / ONNX Runtime Mobile",
                "quantized on-device inference",
                "op coverage — test early"
              ],
              [
                "HF ecosystem",
                "safetensors",
                "safe (no pickle), fast, shareable",
                "tied weights need care"
              ]
            ],
            "cap": "The ladder: state_dict first, ONNX when leaving Python, quantize when leaving the server."
          }
        },
        {
          "code": "import torch, torch.nn as nn, io\n\n# Define a small MLP and dummy input tensor used by the ONNX tracer\nmodel = nn.Sequential(nn.Linear(8, 4), nn.ReLU(), nn.Linear(4, 2))\nx = torch.randn(1, 8)\n\n# ONNX export — the \"leave Python\" move\n# Trace the computation graph into an in-memory buffer with dynamic batch axes\nbuf = io.BytesIO()\ntorch.onnx.export(\n    model, (x,), buf, input_names=[\"features\"], output_names=[\"logits\"],\n    # Mark batch dimension 0 dynamic for variable-size inference batches\n    dynamic_axes={\"features\": {0: \"batch\"}, \"logits\": {0: \"batch\"}},\n    opset_version=17,\n)\n# Report serialized ONNX byte size and load protobuf for validation\nprint(\"ONNX bytes:\", buf.getbuffer().nbytes, \"(self-contained, framework-free)\")\n\nimport onnx\n# Parse the exported ONNX protobuf and run onnx.checker to validate graph structure\nm = onnx.load_from_string(buf.getvalue())\nonnx.checker.check_model(m)\nprint(\"onnx checker: OK | graph inputs:\", [i.name for i in m.graph.input])",
          "lang": "python",
          "label": "export to ONNX in one call",
          "out": "[torch.onnx] Obtain model graph for `Sequential([...]` with `torch.export.export(..., strict=False)`...\n[torch.onnx] Obtain model graph for `Sequential([...]` with `torch.export.export(..., strict=False)`... [OK]\n[torch.onnx] Run decompositions...\n[torch.onnx] Run decompositions... [OK]\n[torch.onnx] Translate the graph into ONNX...\n[torch.onnx] Translate the graph into ONNX... [OK]\n[torch.onnx] Optimize the ONNX graph...\n[torch.onnx] Optimize the ONNX graph... [OK]\nONNX bytes: 3540 (self-contained, framework-free)\nonnx checker: OK | graph inputs: ['features']"
        },
        {
          "iq": [
            {
              "q": "Why state_dict() instead of pickling the model object?",
              "a": "Three reasons: (1) Portability — pickle stores the class by module path, so refactors/rename/repo moves break loads; state_dict is pure tensors keyed by strings. (2) Safety — pickle executes arbitrary code on load; state_dict + weights_only loading is inert data. (3) Stability across versions — tensor dicts survive PyTorch upgrades that change internal class layouts. Same logic drives Hugging Face's move to safetensors."
            },
            {
              "q": "A colleague saved state_dict on GPU and your CPU-only box cannot load it. Fix?",
              "a": "`torch.load(path, map_location=\"cpu\")` remaps storage at load time — no CUDA touch required. The reverse works too (load CPU weights onto GPU: map_location=\"cuda:0\" or load-then-.to(device)). This is why load sites should ALWAYS pass map_location from a device variable instead of assuming the training box's hardware."
            },
            {
              "q": "What does load_state_dict's strict=True catch, and when would you use strict=False?",
              "a": "strict=True errors on ANY missing or unexpected key — catching architecture drift (you changed a layer, old checkpoint no longer matches) before it silently produces garbage. strict=False loads the intersection and is legitimate for transfer learning (loading a backbone into a bigger model, ignoring head keys) — but it also hides typos in key names, so print the returned missing/unexpected lists and eyeball them."
            },
            {
              "q": "Why did the ecosystem adopt safetensors for sharing model weights?",
              "a": "safetensors is a pure-tensor format: no pickle execution (safe by construction on untrusted weights), memory-mapped loading (instant, no full deserialize), and explicit dtype/shape headers. HF Hub made it the default for exactly the trust reasons above — downloading a third-party pickle checkpoint has always been arbitrary-code-execution-with-extra-steps."
            },
            {
              "q": "Walk through building a resume-safe checkpoint for a 3-day training run.",
              "a": "Save every N steps to an atomic path (write tmp then os.replace): model.state_dict, optimizer.state_dict, scheduler.state_dict, step/epoch counters, best-val snapshot, scaler state if using AMP, torch/np/random RNG states, and a config dict + git commit hash. Keep the last two checkpoints plus the best-val one. On restart: load, skip consumed data (set_epoch/sampler state), verify model+opt load cleanly with strict=True, and log the resumed step. Test the resume path BEFORE the long run — a checkpoint you never restored is a checkpoint you do not have."
            }
          ]
        },
        {
          "hw": [
            "Train the moons model from pytorch:5, save a resume-grade checkpoint, then in a SEPARATE process (new python session) load it and continue 10 more epochs. Plot the full loss curve across the restart — it should look seamless.",
            "Break strict loading on purpose: remove the final Linear from the model class, load the old checkpoint with strict=True (observe the error), then with strict=False and print missing/unexpected keys. Write down when each behavior is the right one.",
            "Export the moons model to ONNX with dynamic batch axes, then run it with onnxruntime (pip install onnxruntime) on a batch of 7 inputs and verify outputs match PyTorch to 1e-5. That gap — framework-free inference — is what production serving wants.",
            "Add atomic checkpointing to the pytorch:5 loop: write to tmp, os.replace to final, keep best.pt + last.pt. Kill the process mid-epoch twice and prove last.pt is never corrupt."
          ]
        },
        {
          "h": "Recover an interrupted optimizer"
        },
        {
          "p": "A model state restores predictions. A faithful training resume also needs optimizer moments, update count, scheduler, random generator and sampler position. Test a boundary after a completed step. The following deterministic one-batch example compares the very next update."
        },
        {
          "code": "# Seed PyTorch and define a factory returning a 1-parameter model and Adam optimizer\nimport torch, copy\ntorch.manual_seed(1)\ndef make():\n    # Construct 1x1 linear layer paired with Adam(lr=0.01)\n    model = torch.nn.Linear(1,1)\n    return model, torch.optim.Adam(model.parameters(),lr=.01)\n# Execute a single training step toward target value 2.0\ndef step(m,opt):\n    opt.zero_grad()\n    (m(torch.ones(1,1))-2).square().mean().backward()\n    # Apply Adam parameter update\n    opt.step()\nm,o = make()\n# Advance one step to populate Adam moments, then deep-copy model and optimizer dicts\nstep(m,o)\nsnapshot = copy.deepcopy((m.state_dict(),o.state_dict()))\nn,p = make()\n# Load snapshotted weights and optimizer state into fresh model/optimizer instances\nn.load_state_dict(snapshot[0])\np.load_state_dict(snapshot[1])\nstep(m,o)\n# Step restored optimizer and assert exact weight parity with original model\nstep(n,p)\ntorch.testing.assert_close(m.weight,n.weight)\nprint(\"next update matched\")",
          "label": "Recover an interrupted optimizer",
          "lang": "python",
          "verify": "run",
          "out": "next update matched"
        },
        {
          "task": "What breaks under dropout?",
          "solution": "Restore the random generator state immediately before the corresponding next forward pass. Also reproduce data order and augmentation randomness."
        }
      ],
      "check": [
        "To resume Adam training, are weights alone enough for the same next update?",
        "No",
        "Yes",
        "Adam carries moment estimates and a step index. Also preserve relevant scheduler, data order and random state.",
        1
      ],
      "quiz": [
        "A resumed Adam run has matching logits but a different next update. What should you inspect?",
        [
          "The number of test classes only.",
          "Restored optimizer moments and step count.",
          "The presentation chart."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate the arguments to nn.Sequential and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to model and call it before binding ref_out. Check the returned type. A function that mutates in place may return None.",
          "10": "Call torch.save and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Evaluate the arguments to nn.Sequential and call it before binding same. Check the returned type. A function that mutates in place may return None.",
          "15": "Call same.load_state_dict and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Call same.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Call os.remove and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Evaluate the arguments to same and call it before binding out. Check the returned type. A function that mutates in place may return None."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Accumulate gradients across unequal batches",
      "definition": "Gradient accumulation adds contributions from several microbatches before one update. Their sizes determine correct weighting.",
      "blocks": [
        {
          "p": "A device can process only two examples at once. You need the gradient of the mean squared loss over three examples. Dividing each microbatch mean by the number of batches gives the last example too much influence. Match a full batch update exactly for a simple linear model."
        },
        {
          "flow": [
            [
              "Examples",
              "Targets 1, 2, 6"
            ],
            [
              "Split",
              "Two rows then one"
            ],
            [
              "Backprop",
              "Each sum divided by 3"
            ],
            [
              "Compare",
              "Gradient −6"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "At weight zero with every input equal to one, the per-example gradients are −2, −4 and −12. Their mean is −6. The two microbatch means are −3 and −12. Their unweighted average is −7.5, which corresponds to a different objective."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "pytorch"
        },
        {
          "code": "# Compare exact full-batch gradient against micro-batch gradient accumulation\nimport torch\ntargets = torch.tensor([1.,2.,6.])\ndef gradient(parts, correct=True):\n    # Accumulate gradients across micro-batches without calling zero_grad() inside the loop\n    w = torch.tensor(0.,requires_grad=True)\n    for y in parts:\n        errors = (w-y).square()\n        # Scale each micro-batch loss by total sample count N rather than averaging unweighted means\n        loss = errors.sum()/len(targets) if correct else errors.mean()/len(parts)\n        loss.backward()\n    return w.grad.item()\n\n# Split the 3-element target into unequal chunks [2, 1] to expose unweighted mean bias\nchunks = targets.split(2)\nfull = gradient([targets])\naccum = gradient(chunks)\n# Verify weighted accumulation matches full-batch gradient while unweighted mean drifts\nwrong = gradient(chunks,False)\nassert abs(full-accum) < 1e-6 and wrong == -7.5\nprint(\"Full\",full,\"weighted\",accum,\"unweighted\",wrong)",
          "lang": "python",
          "label": "lab_pytorch.py",
          "out": "Full -6.0 weighted -6.0 unweighted -7.5"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Accumulate gradients of each sum divided by the total number of examples. Clear gradients once at the start and update the optimizer once at the end. For masked token losses the effective denominator may be the number of valid tokens. BatchNorm and stochastic layers can break exact full-batch equivalence."
        },
        {
          "task": "Apply one SGD update with learning rate 0.1 under each reduction. How different are the resulting weights?",
          "solution": "Starting at zero the intended update produces 0.6, while averaging the two means produces 0.75. The final small batch effectively got half the weight."
        },
        {
          "bridge": "nn:5",
          "name": "Optimizers — SGD & Adam",
          "source": [
            "PyTorch · autograd mechanics",
            "https://docs.pytorch.org/docs/stable/notes/autograd.html"
          ]
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "PyTorch",
        "microbatches",
        "loss reduction"
      ],
      "check": [
        "Where would gradient clipping normally belong for this combined update?",
        "After accumulating the complete gradient",
        "Independently on every example by default",
        "Clipping is nonlinear. Clipping each piece changes the direction or magnitude of the combined gradient.",
        1
      ],
      "quiz": [
        "Accumulate gradients across unequal batches",
        [
          "A state dictionary maps parameter and persistent buffer names to tensor values for restoration.",
          "Gradient accumulation adds contributions from several microbatches before one update. Their sizes determine correct weighting.",
          "A tensor is a multidimensional array with a shape, dtype and device."
        ],
        1
      ],
      "transfer": [
        "With x=3, backpropagate through x² twice using fresh graphs and the same leaf without clearing gradients. What is x.grad?",
        "Each graph contributes 2x.",
        12.0,
        "Gradients accumulate as 6 + 6. Clear at the optimizer boundary. Reusing a freed graph would instead raise an error."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to torch.tensor and call it before binding targets. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to targets.split and call it before binding chunks. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to gradient and call it before binding full. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to gradient and call it before binding accum. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to gradient and call it before binding wrong. Check the returned type. A function that mutates in place may return None.",
          "19": "The invariant is abs(full - accum) < 1e-06 and wrong == -7.5. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Evaluate the arguments to torch.tensor and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "6": "Bind y to each item of parts. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return w.grad.item() to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Evaluate the arguments to (w - y).square and call it before binding errors. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate errors.sum() / len(targets) if correct else errors.mean() / len… before assigning loss. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Call loss.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
