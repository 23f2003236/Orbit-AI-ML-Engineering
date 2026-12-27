registerChapter({
  "id": "numpy",
  "icon": "🔢",
  "level": "L2",
  "name": "NumPy",
  "desc": "The tensor engine beneath the entire Python ML stack — fast, vectorised math on arrays.",
  "intro": [
    "An array is a rectangular collection of numbers with a shape and a shared data type. A shape of (3, 2) could represent three tickets with two measurements each. Name your axes before doing arithmetic.",
    "Predict both output shape and dtype before averaging each feature.",
    "import numpy as np → np.array([[1,2],[3,4]]).mean(axis=0)"
  ],
  "synopsis": "Think in arrays, vectorize computations and work within a memory budget.",
  "lessons": [
    {
      "title": "Arrays & dtypes",
      "definition": "An ndarray stores indexed elements. dtype controls representation, range and bytes per element.",
      "mins": 18,
      "tags": [
        "ndarray",
        "dtype",
        "shape",
        "strides",
        "memory-layout",
        "astype"
      ],
      "blocks": [
        {
          "p": "NumPy is the tensor engine underneath the entire Python ML stack. A pandas column is a NumPy array wearing a label. A scikit-learn matrix is a NumPy array. A PyTorch tensor copies NumPy's design almost line for line. Master <b>one</b> object — the <code>ndarray</code> — and you have mastered the memory model of modern ML."
        },
        {
          "kgrid": [
            {
              "i": "📦",
              "t": "One object, three facts",
              "d": "Every ndarray is fully described by its <b>shape</b> (size per dimension), <b>dtype</b> (the C type of each element) and <b>strides</b> (how many bytes to jump to move one step in each dimension)."
            },
            {
              "i": "🧵",
              "t": "Contiguous memory",
              "d": "Elements sit in one unbroken block of RAM — no Python objects, no pointers. That is why numpy loops run at C speed while Python loops crawl."
            },
            {
              "i": "⚡",
              "t": "Vectorised by default",
              "d": "Operations apply to the whole array at once (<b>ufuncs</b>). You almost never write <code>for</code> loops over data in numpy code."
            },
            {
              "i": "🧬",
              "t": "Views, not copies",
              "d": "Slicing returns a <b>view</b> into the same memory — instant and free, but mutating a view mutates the original. Lesson 2 drills this."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Your first ndarray — and why it beats a list"
        },
        {
          "code": "import numpy as np\n\n# Convert Python list into a homogeneous NumPy ndarray\npy_list = [1, 2, 3, 4]\narr = np.array(py_list)\n\nprint(arr)                          # [1 2 3 4]\nprint(\"dtype \", arr.dtype)          # int64  ← one type for ALL elements\nprint(\"shape \", arr.shape)          # (4,)\nprint(\"ndim  \", arr.ndim)           # 1\nprint(\"size  \", arr.size)           # 4\nprint(\"itemsize\", arr.itemsize)     # 8 bytes per element (int64)\n\n# the moment lists and arrays part ways:\nprint(py_list * 2)                  # [1, 2, 3, 4, 1, 2, 3, 4]  ← duplicates!\nprint(arr * 2)                      # [2 4 6 8]                 ← real math",
          "lang": "python",
          "label": "anatomy of an array",
          "out": "[1 2 3 4]\ndtype  int64\nshape  (4,)\nndim   1\nsize   4\nitemsize 8\n[1, 2, 3, 4, 1, 2, 3, 4]\n[2 4 6 8]"
        },
        {
          "p": "The list repeated itself; the array did math. A Python list is an array of <i>pointers</i> to boxed objects scattered around memory — every operation must chase pointers. An ndarray is one fixed-size block of identically-typed bytes, so the CPU can rip through it with tight compiled loops."
        },
        {
          "h": "dtype — the decision you make on day one"
        },
        {
          "p": "Every element in an array shares one C type. Choosing it decides your memory footprint, your speed, and sometimes your correctness."
        },
        {
          "table": {
            "head": [
              "dtype",
              "bytes",
              "Use it for"
            ],
            "rows": [
              [
                "<code>int8 / uint8</code>",
                "1",
                "image pixels (0–255), tiny flags — beware overflow"
              ],
              [
                "<code>int32</code>",
                "4",
                "counts that cannot exceed ~2.1 billion"
              ],
              [
                "<code>int64</code>",
                "8",
                "default integer on 64-bit machines — safe default"
              ],
              [
                "<code>float16</code>",
                "2",
                "rare on CPU; half-precision lives on GPUs"
              ],
              [
                "<code>float32</code>",
                "4",
                "deep-learning weights & activations (memory is the bottleneck)"
              ],
              [
                "<code>float64</code>",
                "8",
                "default float — statistics, science, everything numeric"
              ],
              [
                "<code>bool</code>",
                "1",
                "masks: <code>arr &gt; 5</code> produces this"
              ],
              [
                "<code>complex128</code>",
                "16",
                "signal processing, FFTs"
              ]
            ],
            "cap": "ML rule of thumb: features/stats in float64, neural-network tensors in float32, pixels in uint8."
          }
        },
        {
          "code": "import numpy as np\nw = np.array([0.25, -1.5, 2.0])        # float64 weights\nw32 = w.astype(np.float32)             # float32 — half the RAM\nprint(w.dtype, \"→\", w32.dtype)\n\n# Use unsigned 8-bit integers for 0-255 pixel values to save memory\npixels = np.array([200, 250, 10], dtype=np.uint8)\nprint(\"uint8 bytes:\", pixels.nbytes)   # 3 (vs 24 for int64)\n\ntiny = np.array([127], dtype=np.int8)\nprint(tiny + np.int8(1))               # [-128] ← silent overflow!",
          "lang": "python",
          "label": "astype converts — and overflow bites",
          "out": "float64 → float32\nuint8 bytes: 3\n[-128]"
        },
        {
          "note": {
            "t": "danger",
            "title": "Overflow is silent",
            "text": "numpy does not warn when <code>int8</code>/<code>uint8</code>/<code>int16</code> arithmetic wraps around — 127 + 1 became −128 above. Overflow almost always enters through small dtypes loaded from files or images. If a computation suddenly shows negative or wildly wrong values, print <code>arr.dtype</code> first."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Strides — how numpy sees memory"
        },
        {
          "p": "<b>Strides</b> answer: 'to move one step along dimension <i>d</i>, how many bytes do I skip?' A <code>(3, 4)</code> int64 array stores 12 numbers end-to-end; moving along rows skips 4×8 = 32 bytes, moving along columns skips 8 bytes. Shape, dtype and strides are just <i>interpretations</i> laid over one flat buffer — which is exactly why <code>reshape</code> and <code>transpose</code> can be free."
        },
        {
          "fig": {
            "t": "One flat buffer, many shapes",
            "cap": "The 12 values live once in memory (top). numpy can view them as a (12,) vector, a (3,4) matrix or its transpose — strides change, the buffer never moves.",
            "svg": "<svg viewBox=\"0 0 860 330\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"60\" y=\"34\" fill=\"#9a9a9a\" font-size=\"11.5\" font-weight=\"700\">the real memory: 12 int64 values in one block</text><rect x=\"60\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"88\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">1</text><rect x=\"122\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"150\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">2</text><rect x=\"184\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"212\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">3</text><rect x=\"246\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"274\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">4</text><rect x=\"308\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"336\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">5</text><rect x=\"370\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"398\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">6</text><rect x=\"432\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"460\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">7</text><rect x=\"494\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"522\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">8</text><rect x=\"556\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"584\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">9</text><rect x=\"618\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"646\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">10</text><rect x=\"680\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"708\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">11</text><rect x=\"742\" y=\"46\" width=\"56\" height=\"34\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"770\" y=\"68\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">12</text><text x=\"60\" y=\"118\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">view 1 · shape (12,)   strides (8,)</text><rect x=\"60\" y=\"128\" width=\"700\" height=\"2\" fill=\"rgba(56,189,248,.5)\"/><text x=\"60\" y=\"168\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">view 2 · shape (3, 4)   strides (32, 8)</text><rect x=\"60\" y=\"180\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"91\" y=\"203\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">1</text><rect x=\"126\" y=\"180\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"157\" y=\"203\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">2</text><rect x=\"192\" y=\"180\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"223\" y=\"203\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">3</text><rect x=\"258\" y=\"180\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"289\" y=\"203\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">4</text><rect x=\"60\" y=\"222\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"91\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">5</text><rect x=\"126\" y=\"222\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"157\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">6</text><rect x=\"192\" y=\"222\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"223\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">7</text><rect x=\"258\" y=\"222\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"289\" y=\"245\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">8</text><rect x=\"60\" y=\"264\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"91\" y=\"287\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">9</text><rect x=\"126\" y=\"264\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"157\" y=\"287\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">10</text><rect x=\"192\" y=\"264\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"223\" y=\"287\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">11</text><rect x=\"258\" y=\"264\" width=\"62\" height=\"36\" rx=\"7\" fill=\"rgba(34,197,94,.07)\" stroke=\"rgba(34,197,94,.45)\"/><text x=\"289\" y=\"287\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\">12</text><text x=\"360\" y=\"322\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same 96 bytes · three interpretations · zero copies</text></svg>"
          }
        },
        {
          "code": "import numpy as np\na = np.arange(1, 13)                 # 12 int64 values — a OWNS this buffer\nM = a.reshape(3, 4)                  # view: M.base is a\nprint(M.strides)                     # (32, 8) — row jump 32 B, col jump 8 B\nprint(M.T.strides)                   # (8, 32) — transpose just swaps strides\nprint(M.reshape(2, 6).strides)       # (48, 8)\n\nv = M[0:2]                           # slice = view\nprint(v.base is a)                   # True  — base points to the ROOT owner\nprint(v.base is M)                   # False — not the immediate parent!",
          "lang": "python",
          "label": "strides under your fingers",
          "out": "(32, 8)\n(8, 32)\n(48, 8)\nTrue\nFalse"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Big arrays without big RAM — memmap"
        },
        {
          "p": "A 20 GB feature matrix does not need 20 GB of RAM. <code>np.load(..., mmap_mode='r')</code> memory-maps the file: pages stream in from disk only when touched. You slice, index and compute on arrays far larger than memory — the same trick behind out-of-core training pipelines."
        },
        {
          "code": "import numpy as np\n\n# Generate a float32 feature matrix and persist it in binary .npy format\nX = np.random.default_rng(0).normal(size=(50_000, 100)).astype(np.float32)\nnp.save(\"features.npy\", X)                 # ~20 MB on disk\n\nM = np.load(\"features.npy\", mmap_mode=\"r\") # loads instantly, 0 bytes of RAM\nprint(M.shape, M.dtype)\nprint(\"row 42,917 col 7 =\", M[42917, 7])   # paged in on demand\nprint(\"mean of col 0:\", M[:, 0].mean().round(4))",
          "lang": "python",
          "label": "save once, map anywhere",
          "out": "(50000, 100) float32\nrow 42,917 col 7 = 0.82192606\nmean of col 0: 0.0034"
        },
        {
          "note": {
            "t": "info",
            "title": "Why pandas feels slower than numpy",
            "text": "pandas stores each column as a numpy array but rows are scattered across columns, and the index adds bookkeeping. Raw numpy math on <code>df['col'].to_numpy()</code> is always the fastest lane — a trick worth pulling out when a groupby or transform becomes the pipeline bottleneck."
          }
        },
        {
          "iq": [
            {
              "q": "Why is <code>arr * 2</code> on a numpy array thousands of times faster than a Python loop?",
              "a": "The array is one contiguous block of identically-typed bytes, so the multiplication runs as a precompiled C loop over memory with no Python interpreter overhead, no pointer chasing and no per-element object boxing. The loop happens inside numpy, not in Python."
            },
            {
              "q": "What are strides, and why does transpose cost nothing?",
              "a": "Strides are the byte-jump per dimension. Transposing only swaps the stride tuple — the data never moves; numpy just reads the same buffer in a different order. That is also why transposed arrays can be slower to iterate later: column-major access pattern is cache-unfriendly."
            },
            {
              "q": "You load pixel data and computations show impossible negatives. First move?",
              "a": "Print <code>arr.dtype</code>. Small integer dtypes (int8/uint8/int16) overflow silently — 127+1 → −128 on int8. Cast to int32/int64 with <code>astype</code> before arithmetic."
            },
            {
              "q": "float32 vs float64 for an ML project — how do you choose?",
              "a": "float64 for classical ML/statistics on small data (default, no surprises). float32 when training neural networks or holding very large matrices — half the memory doubles how much fits on a GPU, at a small precision cost that SGD does not care about."
            },
            {
              "q": "What does <code>a[0:2]</code> return — a copy or a view? How do you check?",
              "a": "A view sharing the original buffer. Check with <code>v.base is a</code> (True for a view) or mutate it and watch <code>a</code> change. Use <code>.copy()</code> when you need independence."
            }
          ]
        },
        {
          "hw": [
            "Create a (1_000_000,) float64 array of random values; print its <code>nbytes</code> in MB, cast it to float32, and compute the max absolute difference between the two versions. Then repeat the exercise with <code>int64</code> vs <code>int8</code> and explain what went wrong.",
            "Load <code>features.npy</code> twice — once normally, once with <code>mmap_mode='r'</code> — and time both loads with <code>time.perf_counter()</code>. Explain the gap in one sentence."
          ]
        }
      ],
      "check": [
        "What can happen when two uint8 arrays containing 250 and 10 are added?",
        "The result wraps to 4",
        "The result is always 260",
        "Eight unsigned bits hold 0 through 255. Widen the operands before arithmetic to preserve the sum.",
        1
      ],
      "quiz": [
        "Arrays & dtypes",
        [
          "Vectorization applies compiled array operations to many values in a single expression.",
          "Array constructors build grids, constants or sequences with a chosen shape and element type.",
          "An ndarray stores indexed elements. dtype controls representation, range and bytes per element."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate [1, 2, 3, 4] before assigning py_list. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate the arguments to np.array and call it before binding arr. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Creating Arrays",
      "definition": "Array constructors build grids, constants or sequences with a chosen shape and element type.",
      "mins": 16,
      "tags": [
        "zeros",
        "ones",
        "arange",
        "linspace",
        "meshgrid",
        "npy",
        "savez"
      ],
      "blocks": [
        {
          "p": "Every script starts by getting data into an ndarray — from literals, from generator functions, or from disk. numpy gives you a creation function for every situation, and two of them (<code>arange</code> and <code>linspace</code>) are so easy to confuse that interviewers use them as a warm-up trap."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From Python objects"
        },
        {
          "code": "import numpy as np\n\n# Create 1D and 2D arrays from nested Python lists\nv = np.array([1, 2, 3])\nM = np.array([[1, 2, 3],\n              [4, 5, 6]])\n# Inspect array shapes and values\nprint(v.shape, M.shape)\nprint(M)\n\nmixed = np.array([1, 2, 3.0])      # one float → everything floats\nprint(mixed.dtype)\nragged_try = np.array([[1, 2], [1, 2, 3]], dtype=object)  # no shape!\nprint(type(ragged_try), ragged_try.shape)",
          "lang": "python",
          "label": "np.array handles nesting and dtype inference",
          "out": "(3,) (2, 3)\n[[1 2 3]\n [4 5 6]]\nfloat64\n<class 'numpy.ndarray'> (2,)"
        },
        {
          "note": {
            "t": "warn",
            "title": "The ragged-list trap",
            "text": "Lists of unequal length have no rectangular shape, so numpy quietly returns a 1-D <code>object</code> array of lists — shape <code>()</code> — and every fast operation on it dies. If a 'matrix' suddenly behaves like a list, the rows were ragged. In numpy ≥ 2, pass <code>dtype=object</code> explicitly to silence the warning and make the choice visible."
          }
        },
        {
          "h": "The generator family"
        },
        {
          "table": {
            "head": [
              "Function",
              "Gives you",
              "Typical use"
            ],
            "rows": [
              [
                "<code>np.zeros(shape)</code>",
                "all 0.0",
                "placeholder buffers, gradient slots"
              ],
              [
                "<code>np.ones(shape)</code>",
                "all 1.0",
                "init multiplicities, masks"
              ],
              [
                "<code>np.full(shape, x)</code>",
                "all x",
                "bias init, sentinel values"
              ],
              [
                "<code>np.eye(n)</code>",
                "identity matrix",
                "linear algebra, residual connections"
              ],
              [
                "<code>np.empty(shape)</code>",
                "uninitialised garbage",
                "you will fill every cell — micro-optimisation"
              ],
              [
                "<code>np.zeros_like(a)</code>",
                "zeros with a's shape + dtype",
                "output buffers matching input"
              ],
              [
                "<code>np.arange(a,b,s)</code>",
                "integers/floats, step s, end EXCLUSIVE",
                "loop-free ranges, indices"
              ],
              [
                "<code>np.linspace(a,b,n)</code>",
                "n points, end INCLUSIVE",
                "plot axes, parameter sweeps"
              ]
            ],
            "cap": "<code>empty</code> returns whatever bytes were in that memory — never read it before writing."
          }
        },
        {
          "code": "import numpy as np\n# Allocate constant and identity matrices with explicit dtypes\nprint(np.zeros((2, 3), dtype=int))\nprint(np.full((2, 2), 7.5))\nprint(np.eye(3, dtype=int))\n\n# Create a zero array matching the shape and dtype of a\na = np.arange(1, 6)\nb = np.zeros_like(a)               # same shape AND dtype (int64!)\nprint(a, b, b.dtype)",
          "lang": "python",
          "label": "generators in action",
          "out": "[[0 0 0]\n [0 0 0]]\n[[7.5 7.5]\n [7.5 7.5]]\n[[1 0 0]\n [0 1 0]\n [0 0 1]]\n[1 2 3 4 5] [0 0 0 0 0] int64"
        },
        {
          "h": "arange vs linspace — the off-by-one machine"
        },
        {
          "p": "<code>arange</code> thinks in <b>steps</b> and excludes the endpoint; <code>linspace</code> thinks in <b>counts</b> and includes it. The classic bug: with float steps, <code>arange(0, 1, 0.1)</code> gives <b>10</b> points, not 11 — floating-point rounding makes the final step fall just short of the endpoint. When the number of points matters, use <code>linspace</code>."
        },
        {
          "fig": {
            "t": "Same interval, two creators",
            "cap": "arange(0, 1, 0.1) drops the endpoint (10 blue dots); linspace(0, 1, 11) hits 0 and 1 exactly (11 green dots).",
            "svg": "<svg viewBox=\"0 0 860 210\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"70\" y1=\"70\" x2=\"790\" y2=\"70\" stroke=\"rgba(255,255,255,.3)\" stroke-width=\"1.6\"/><circle cx=\"70\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"70\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.0</text><circle cx=\"142\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"142\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.1</text><circle cx=\"214\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"214\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.2</text><circle cx=\"286\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"286\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.3</text><circle cx=\"358\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"358\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.4</text><circle cx=\"430\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"430\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.5</text><circle cx=\"502\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"502\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.6</text><circle cx=\"574\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"574\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.7</text><circle cx=\"646\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"646\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.8</text><circle cx=\"718\" cy=\"70\" r=\"6\" fill=\"#38bdf8\"/><text x=\"718\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"9.5\">0.9</text><text x=\"70\" y=\"34\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">np.arange(0, 1, 0.1) → 10 points, no 1.0</text><line x1=\"70\" y1=\"150\" x2=\"790\" y2=\"150\" stroke=\"rgba(255,255,255,.3)\" stroke-width=\"1.6\"/><circle cx=\"70\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"70\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.00</text><circle cx=\"142\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"142\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.10</text><circle cx=\"214\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"214\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.20</text><circle cx=\"286\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"286\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.30</text><circle cx=\"358\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"358\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.40</text><circle cx=\"430\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"430\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.50</text><circle cx=\"502\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"502\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.60</text><circle cx=\"574\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"574\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.70</text><circle cx=\"646\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"646\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.80</text><circle cx=\"718\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"718\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">0.90</text><circle cx=\"790\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><text x=\"790\" y=\"180\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9.5\">1.00</text><text x=\"70\" y=\"128\" fill=\"#22c55e\" font-size=\"11.5\" font-weight=\"700\">np.linspace(0, 1, 11) → 11 points, endpoints exact</text></svg>"
          }
        },
        {
          "code": "import numpy as np\n# Contrast step-based arange against endpoint-exact linspace\na = np.arange(0, 1, 0.1)\nb = np.linspace(0, 1, 11)\n# Print values, lengths, and a 5-point parameter sweep\nprint(a, \"len =\", len(a))\nprint(b, \"len =\", len(b))\nprint(np.linspace(0, 10, 5))       # sweep a parameter 5 times",
          "lang": "python",
          "label": "see it with your own eyes",
          "out": "[0.  0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9] len = 10\n[0.  0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9 1. ] len = 11\n[ 0.   2.5  5.   7.5 10. ]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Saving and loading — .npy, .npz and text formats"
        },
        {
          "code": "import numpy as np\n\nW = np.arange(6, dtype=np.float32).reshape(2, 3)\nnp.save(\"weights.npy\", W)                  # single array, binary, fast\nW2 = np.load(\"weights.npy\")\nprint(W2.dtype, np.array_equal(W, W2))\n\nnp.savez(\"bundle.npz\", W=W, bias=np.array([0.1, 0.2]))   # zip of arrays\n# Reload .npz archive and inspect contained array names\nbundle = np.load(\"bundle.npz\")\nprint(bundle.files)\nprint(bundle[\"bias\"])\n\n# Parse named columns from CSV text into a structured array\ncsv_text = \"x,y\\n1,4.0\\n2,9.0\\n3,16.0\\n\"\ndata = np.genfromtxt(csv_text.splitlines(), delimiter=\",\", names=True)\nprint(data[\"x\"], data[\"y\"])",
          "lang": "python",
          "label": "numpy's own file formats",
          "out": "float32 True\n['W', 'bias']\n[0.1 0.2]\n[1. 2. 3.] [ 4.  9. 16.]"
        },
        {
          "note": {
            "t": "win",
            "title": "Windows paths in one line",
            "text": "On Windows, write paths as raw strings so backslashes survive: <code>np.load(r\"C:\\Data\\weights.npy\")</code>. The <code>r</code> prefix stops Python from reading <code>\\n</code> as a newline. Forward slashes also work fine: <code>\"C:/Data/weights.npy\"</code>."
          }
        },
        {
          "h": "meshgrid — the 2D coordinate machine"
        },
        {
          "p": "<code>meshgrid</code> turns two 1-D ranges into two 2-D coordinate matrices — the standard way to evaluate any function over a plane (loss surfaces, decision boundaries, images)."
        },
        {
          "code": "import numpy as np\nxs = np.linspace(-1, 1, 3)         # x: -1  0  1\nys = np.linspace(0, 2, 4)          # y:  0 .. 2\n# Expand 1D coordinate axes into 2D grid matrices\nX, Y = np.meshgrid(xs, ys)\nprint(X.shape, Y.shape)\nprint(X)\n# Evaluate z = x^2 + y^2 vectorized over the entire grid\nZ = X**2 + Y**2\nprint(Z.round(2))",
          "lang": "python",
          "label": "evaluate z = x² + y² on a 3×4 grid",
          "out": "(4, 3) (4, 3)\n[[-1.  0.  1.]\n [-1.  0.  1.]\n [-1.  0.  1.]\n [-1.  0.  1.]]\n[[1.   0.   1.  ]\n [1.44 0.44 1.44]\n [2.78 1.78 2.78]\n [5.   4.   5.  ]]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Pattern-built arrays — tile, repeat, fromfunction"
        },
        {
          "code": "import numpy as np\npat = np.array([1, 0])\nprint(np.tile(pat, 4))                 # repeat the block 4×\nprint(np.repeat(pat, 4))               # repeat EACH element 4×\n\n# Construct an indicator matrix from index coordinates via fromfunction\nf = np.fromfunction(lambda i, j: i == j, (3, 3))\nprint(f.astype(int))                   # identity without eye()\n\nbig = np.zeros((1000, 1000), dtype=np.float32)\nprint(big.nbytes / 1024 / 1024, \"MB\")  # know your memory before allocating",
          "lang": "python",
          "label": "build structure, not loops",
          "out": "[1 0 1 0 1 0 1 0]\n[1 1 1 1 0 0 0 0]\n[[1 0 0]\n [0 1 0]\n [0 0 1]]\n3.814697265625 MB"
        },
        {
          "iq": [
            {
              "q": "What does <code>np.arange(0, 1, 0.1)</code> return and why is it a trap?",
              "a": "10 values from 0.0 to 0.9 — floating-point rounding makes the last step fall short of 1.0, so the endpoint never appears. When you need exact endpoints or an exact count of points, use <code>np.linspace</code>."
            },
            {
              "q": "Difference between <code>np.empty</code> and <code>np.zeros</code>?",
              "a": "<code>zeros</code> writes 0 into every cell; <code>empty</code> allocates the buffer but leaves whatever bytes were already there — faster but full of garbage until you overwrite every element. Use <code>empty</code> only when the next operation writes all cells."
            },
            {
              "q": "Why prefer <code>np.zeros_like(a)</code> over <code>np.zeros(a.shape)</code>?",
              "a": "It also inherits <code>a</code>'s dtype — so a float32 input yields a float32 output buffer. Hard-coding <code>np.zeros(shape)</code> silently promotes your pipeline to float64 and doubles memory."
            },
            {
              "q": "When do you reach for <code>savez</code> instead of <code>save</code>?",
              "a": "<code>save</code> stores one array per file; <code>savez</code> stores several named arrays in one compressed archive — perfect for shipping (weights, bias, vocab) as a single artefact you load with <code>np.load</code> and index by name."
            }
          ]
        },
        {
          "hw": [
            "Build the multiplication table 1–10 × 1–10 with <code>np.arange</code> + <code>reshape</code> + broadcasting — no loops, one line.",
            "Create a 2-D coordinate grid with <code>meshgrid</code>, compute <code>z = sin(x)·cos(y)</code> over [−π, π]² with 200 points per axis, and save <code>X, Y, Z</code> into one <code>.npz</code> bundle; reload it and verify the shapes."
          ]
        }
      ],
      "check": [
        "You want exactly eleven evenly spaced samples including 0 and 1. Which is clearer?",
        "linspace(0, 1, 11)",
        "arange(0, 1, 0.1)",
        "linspace specifies sample count and includes the endpoint by default. arange normally excludes the stop.",
        0
      ],
      "quiz": [
        "Creating Arrays",
        [
          "Array constructors build grids, constants or sequences with a chosen shape and element type.",
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "Indexing picks elements and slicing selects intervals. Basic array slices usually share the original storage."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding v. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding M. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to np.array and call it before binding mixed. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to np.array and call it before binding ragged_try. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Indexing & Slicing",
      "definition": "Indexing picks elements and slicing selects intervals. Basic array slices usually share the original storage.",
      "mins": 20,
      "tags": [
        "slicing",
        "boolean-mask",
        "fancy-indexing",
        "np.where",
        "views-vs-copies",
        "base"
      ],
      "blocks": [
        {
          "p": "Selecting data is half of numpy fluency. There are exactly four tools — basic indexing, slicing, boolean masks and fancy indexing — but one hidden rule (views vs copies) causes more real-world bugs than everything else combined. This lesson ends with that bug, permanently."
        },
        {
          "fig": {
            "t": "The four ways to touch an array",
            "cap": "Basic index grabs one element; a slice grabs a range (view); a boolean mask grabs all matching elements (copy); fancy indexing grabs an arbitrary set (copy).",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"60\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"150.0\" y=\"94.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a[1, 2]</text><text x=\"150.0\" y=\"112.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">one element · scalar</text><rect x=\"290\" y=\"60\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"380.0\" y=\"94.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a[0:2, 1:3]</text><text x=\"380.0\" y=\"112.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">a range · VIEW of memory</text><rect x=\"520\" y=\"60\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"94.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a[a > 5]</text><text x=\"610.0\" y=\"112.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">matching elements · COPY</text><rect x=\"60\" y=\"170\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"150.0\" y=\"204.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a[[0, 2], [1, 3]]</text><text x=\"150.0\" y=\"222.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">arbitrary pairs · COPY</text><rect x=\"290\" y=\"170\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"380.0\" y=\"204.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">np.where(cond)</text><text x=\"380.0\" y=\"222.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">indices where true · COPY</text><rect x=\"520\" y=\"170\" width=\"180\" height=\"74\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"610.0\" y=\"204.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a[::-1]</text><text x=\"610.0\" y=\"222.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">reversed · VIEW</text><text x=\"430\" y=\"286\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">views are free but shared — copies cost memory but are independent</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Basic indexing and slicing — [row, col]"
        },
        {
          "code": "import numpy as np\n\n# Create a 3x4 grid numbered 1..12 for indexing practice\na = np.arange(1, 13).reshape(3, 4)\nprint(a)\nprint(\"a[1, 2] =\", a[1, 2])          # row 1, col 2 → 7\nprint(a[0:2, 1:3])                   # rows 0-1, cols 1-2\nprint(\"last row:\", a[-1])            # negative = from the end\nprint(\"col 0:\", a[:, 0])             # : = everything on that axis\nprint(\"every 2nd row:\\n\", a[::2])",
          "lang": "python",
          "label": "a 3×4 grid to play with",
          "out": "[[ 1  2  3  4]\n [ 5  6  7  8]\n [ 9 10 11 12]]\na[1, 2] = 7\n[[2 3]\n [6 7]]\nlast row: [ 9 10 11 12]\ncol 0: [1 5 9]\nevery 2nd row:\n [[ 1  2  3  4]\n [ 9 10 11 12]]"
        },
        {
          "p": "The one-sentence model: <code>a[row_stuff, col_stuff]</code>, each axis processed independently. <code>start:stop:step</code> follows the usual Python rule — stop excluded, negatives count from the end. Unlike pandas <code>loc</code>, numpy slicing is <b>exclusive</b> on the stop, same as lists."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Boolean masks — ask questions of the whole array"
        },
        {
          "code": "import numpy as np\na = np.arange(1, 13).reshape(3, 4)\n\n# Build a boolean mask and filter matching elements\nm1 = a > 5\nprint(m1.astype(int))                # the mask itself is a bool array\nprint(a[m1])                         # apply it → 1-D copy\n\neven_big = (a % 2 == 0) & (a > 6)   # element-wise AND\nprint(a[even_big])\n\nprint(a[(a < 3) | (a > 10)])         # OR\nprint(a[~(a % 3 == 0)])              # NOT divisible by 3\n\nidx = np.where(a % 4 == 0)           # indices where True\nprint(idx[0], a[idx])",
          "lang": "python",
          "label": "masks combine with &amp; | ~ (never 'and')",
          "out": "[[0 0 0 0]\n [0 1 1 1]\n [1 1 1 1]]\n[ 6  7  8  9 10 11 12]\n[ 8 10 12]\n[ 1  2 11 12]\n[ 1  2  4  5  7  8 10 11]\n[0 1 2] [ 4  8 12]"
        },
        {
          "note": {
            "t": "danger",
            "title": "The 'and' trap",
            "text": "Writing <code>(a > 5) and (a &lt; 9)</code> raises <code>ValueError: The truth value of an array is ambiguous</code> — Python's <code>and</code> tries to collapse a whole array into one bool. For element-wise logic you must use <code>&amp;</code>, <code>|</code>, <code>~</code> and put each condition in parentheses, because they bind tighter than comparisons."
          }
        },
        {
          "h": "Fancy indexing — pick anything, in any order"
        },
        {
          "code": "import numpy as np\na = np.arange(1, 13).reshape(3, 4)\n\nprint(a[[0, 2], [1, 3]])       # pairs (0,1) and (2,3) → [2, 12]\nprint(a[[2, 0, 1]])            # reorder rows\n# Use index arrays to gather arbitrary (row, col) coordinates\nrows = np.array([0, 0, 2])\ncols = np.array([1, 3, 3])\nprint(a[rows, cols])           # [2, 4, 12] — duplicates allowed\n\nnames = np.array([\"ann\", \"bo\", \"cy\", \"dee\"])\nprint(names[[3, 0]])           # ['dee' 'ann']",
          "lang": "python",
          "label": "index arrays with arrays",
          "out": "[ 2 12]\n[[ 9 10 11 12]\n [ 1  2  3  4]\n [ 5  6  7  8]]\n[ 2  4 12]\n['dee' 'ann']"
        },
        {
          "p": "Two index arrays of equal length walk the array in <i>pairs</i> — <code>a[[0,2],[1,3]]</code> reads <code>a[0,1]</code> and <code>a[2,3]</code>, not a 2×2 block. (For the block you would write <code>a[np.ix_([0,2],[1,3])]</code>.) Fancy indexing always returns a <b>copy</b>, which makes it safe for reordering data."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Views vs copies — the bug that costs hours"
        },
        {
          "p": "Slices are <b>views</b>: they share the original buffer. Mutate a view and the parent changes — usually hours after you wrote the line, inside some innocent-looking preprocessing function. Fancy indexing and boolean masks return <b>copies</b> and are safe to mutate. The <code>.base</code> attribute tells you which one you hold."
        },
        {
          "fig": {
            "t": "One buffer, two names",
            "cap": "v = a[0:2] creates a second name for the same bytes (left) — writing through v rewrites a. c = a[0:2].copy() owns fresh bytes (right) — a stays untouched.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"90\" y=\"40\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">VIEW — shared memory</text><rect x=\"90\" y=\"56\" width=\"300\" height=\"44\" rx=\"8\" fill=\"rgba(239,68,68,.08)\" stroke=\"rgba(239,68,68,.5)\"/><text x=\"240\" y=\"83\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">buffer: 1  2  3  4  5  6 ...</text><text x=\"150\" y=\"126\" fill=\"#9a9a9a\" font-size=\"11\">a[0:2] → v  ⟶ same bytes</text><text x=\"150\" y=\"150\" fill=\"#ef4444\" font-size=\"11\">v[:] = 999   →   a CHANGED</text><text x=\"510\" y=\"40\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">COPY — independent memory</text><rect x=\"510\" y=\"56\" width=\"300\" height=\"44\" rx=\"8\" fill=\"rgba(34,197,94,.08)\" stroke=\"rgba(34,197,94,.5)\"/><text x=\"660\" y=\"83\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">buffer A: 1  2  3  4 ...</text><rect x=\"510\" y=\"112\" width=\"300\" height=\"44\" rx=\"8\" fill=\"rgba(34,197,94,.08)\" stroke=\"rgba(34,197,94,.5)\"/><text x=\"660\" y=\"139\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">buffer B: 1  2  3  4 ...</text><text x=\"560\" y=\"176\" fill=\"#9a9a9a\" font-size=\"11\">c = a[0:2].copy()</text><text x=\"560\" y=\"200\" fill=\"#22c55e\" font-size=\"11\">c[:] = 999   →   a UNTOUCHED</text><text x=\"430\" y=\"258\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">check anytime: v.base is a → True for a view, None for a copy</text></svg>"
          }
        },
        {
          "code": "import numpy as np\na = np.arange(1, 7)\n\nv = a[0:3]              # slice → VIEW\nv[:] = 999\nprint(a)                # a got hijacked!\n\na = np.arange(1, 7)\nc = a[0:3].copy()       # explicit COPY\nc[:] = 999\nprint(a)                # a survives\n\nf = a[[0, 1]]           # fancy index → COPY too\nf[:] = -1\nprint(a)\n# Summarize memory ownership differences between slices and copies\nprint(\"v.base is parent:\", True, \"| copy.base:\", None)",
          "lang": "python",
          "label": "prove it to yourself once, remember it forever",
          "out": "[999 999 999   4   5   6]\n[1 2 3 4 5 6]\n[1 2 3 4 5 6]\nv.base is parent: True | copy.base: None"
        },
        {
          "note": {
            "t": "tip",
            "title": "The one-line safety habit",
            "text": "Any time a slice is about to be modified or returned from a function, ask: 'should the caller own this data?' If yes — <code>.copy()</code>. Reviewers read <code>.copy()</code> as intent, and it costs nanoseconds next to the debugging hours it saves."
          }
        },
        {
          "iq": [
            {
              "q": "What does <code>a[:, 1:3]</code> return for a 2-D array — copy or view? And <code>a[a[:, 0] &gt; 0]</code>?",
              "a": "The slice is a view sharing memory with <code>a</code>. The boolean-mask version is a copy — masks cannot be expressed as a stride pattern, so numpy must gather the elements into a fresh buffer."
            },
            {
              "q": "How do you select rows where column 0 is even AND column 2 is positive?",
              "a": "<code>a[(a[:, 0] % 2 == 0) &amp; (a[:, 2] > 0)]</code> — element-wise <code>&amp;</code> with parentheses around each comparison."
            },
            {
              "q": "What is the difference between <code>np.where(cond)</code> and <code>np.where(cond, x, y)</code>?",
              "a": "One argument: returns the indices where the condition is True (a tuple of index arrays). Three arguments: a vectorised ternary — takes x where True, y where False. The 3-argument form is how you write if/else without loops."
            },
            {
              "q": "Why is <code>a[[0, 2], [1, 3]]</code> NOT a 2×2 submatrix, and what is the fix?",
              "a": "Paired fancy indexing selects the two elements (0,1) and (2,3). For the block, use <code>np.ix_([0, 2], [1, 3])</code> or a plain slice <code>a[0:3:2, 1:4:2]</code>."
            },
            {
              "q": "You write a preprocessing function that slices a DataFrame-like numpy array and the caller's data mysteriously changes. Explain.",
              "a": "The function returned a view — mutations through it rewrite the caller's buffer. Either document that the return shares memory, or return <code>.copy()</code>; check with <code>.base</code> to confirm."
            }
          ]
        },
        {
          "hw": [
            "Create a (5, 5) array of 1–25; extract the inner 3×3 block with one slice; set its diagonal to 0 using fancy indexing; then prove with <code>.base</code> which operations produced views and which produced copies.",
            "Given 100 random exam scores, use boolean masks to count how many fall in each grade band (&lt;60, 60–69, 70–79, 80–89, ≥90) without any <code>for</code> loop, and verify the counts sum to 100."
          ]
        }
      ],
      "check": [
        "Editing a basic slice changes the original array. Why?",
        "They share storage",
        "The slice is always a deep copy",
        "Basic slicing usually returns a view. Use copy() when the new data must change independently.",
        1
      ],
      "quiz": [
        "Indexing & Slicing",
        [
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "Vectorization applies compiled array operations to many values in a single expression.",
          "Indexing picks elements and slicing selects intervals. Basic array slices usually share the original storage."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.arange(1, 13).reshape and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Broadcasting",
      "definition": "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
      "mins": 17,
      "tags": [
        "broadcasting",
        "shape-rules",
        "newaxis",
        "keepdims",
        "normalisation"
      ],
      "blocks": [
        {
          "p": "Broadcasting is numpy's rulebook for arithmetic between <b>different-shaped</b> arrays. It is the reason you can subtract a mean vector from a matrix without building a loop — and it is also the silent engine behind more production bugs than any other numpy feature, because when shapes <i>almost</i> fit, numpy stretches them without complaint."
        },
        {
          "fig": {
            "t": "How (3,1) meets (1,4) — and becomes (3,4)",
            "cap": "Each size-1 dimension is virtually stretched to match the other array. No memory is copied — the CPU just re-reads the same values along the stretched axis.",
            "svg": "<svg viewBox=\"0 0 860 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"36\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">A · shape (3, 1)</text><rect x=\"70\" y=\"52\" width=\"100\" height=\"46\" rx=\"8\" fill=\"rgba(56,189,248,.09)\" stroke=\"rgba(56,189,248,.55)\"/><text x=\"120\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">10</text><rect x=\"70\" y=\"106\" width=\"100\" height=\"46\" rx=\"8\" fill=\"rgba(56,189,248,.09)\" stroke=\"rgba(56,189,248,.55)\"/><text x=\"120\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">20</text><rect x=\"70\" y=\"160\" width=\"100\" height=\"46\" rx=\"8\" fill=\"rgba(56,189,248,.09)\" stroke=\"rgba(56,189,248,.55)\"/><text x=\"120\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">30</text><text x=\"300\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"22\">+</text><text x=\"430\" y=\"36\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">B · shape (1, 4)</text><rect x=\"360\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(34,197,94,.09)\" stroke=\"rgba(34,197,94,.55)\"/><text x=\"398\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">1</text><rect x=\"442\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(34,197,94,.09)\" stroke=\"rgba(34,197,94,.55)\"/><text x=\"480\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">2</text><rect x=\"524\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(34,197,94,.09)\" stroke=\"rgba(34,197,94,.55)\"/><text x=\"562\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">3</text><rect x=\"606\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(34,197,94,.09)\" stroke=\"rgba(34,197,94,.55)\"/><text x=\"644\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">4</text><text x=\"640\" y=\"130\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"22\">=</text><text x=\"740\" y=\"36\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">A+B · (3, 4)</text><rect x=\"670\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"708\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">11</text><rect x=\"752\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"790\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">12</text><rect x=\"834\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"872\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">13</text><rect x=\"916\" y=\"52\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"954\" y=\"81\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">14</text><rect x=\"670\" y=\"106\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"708\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">21</text><rect x=\"752\" y=\"106\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"790\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">22</text><rect x=\"834\" y=\"106\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"872\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">23</text><rect x=\"916\" y=\"106\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"954\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">24</text><rect x=\"670\" y=\"160\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"708\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">31</text><rect x=\"752\" y=\"160\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"790\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">32</text><rect x=\"834\" y=\"160\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"872\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">33</text><rect x=\"916\" y=\"160\" width=\"76\" height=\"46\" rx=\"8\" fill=\"rgba(251,146,60,.09)\" stroke=\"rgba(251,146,60,.55)\"/><text x=\"954\" y=\"189\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13.5\">34</text><text x=\"430\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">rule: dims are right-aligned · each dim must be equal or 1 · missing dims count as 1</text><text x=\"430\" y=\"274\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">(3,1)+(1,4) → (3,4)   ✓        (3,2)+(3,)  →  error  ✗  (2 vs 4 trailing dims)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two rules (that is all of it)"
        },
        {
          "list": [
            "Compare shapes <b>right-aligned</b>: trailing dimensions pair up first, missing leading dimensions count as size 1.",
            "Each dimension pair is compatible when they are <b>equal</b>, or either side is <b>1</b> (that side gets virtually stretched). Any other pair → <code>ValueError</code>."
          ]
        },
        {
          "code": "import numpy as np\n\n# 1) array + scalar — scalar stretches everywhere\na = np.array([1.0, 2.0, 3.0])\nprint(a + 10)                       # [11. 12. 13.]\n\n# 2) matrix + row vector — row copies down every row\nM = np.arange(1, 7).reshape(2, 3)\nrow = np.array([100, 200, 300])\nprint(M + row)\n\n# 3) matrix + column vector — column copies across every column\ncol = np.array([[1], [10]])\nprint(M + col)",
          "lang": "python",
          "label": "the three everyday patterns",
          "out": "[11. 12. 13.]\n[[101 202 303]\n [104 205 306]]\n[[ 2  3  4]\n [14 15 16]]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The shape-combination table — verify with broadcast_shapes"
        },
        {
          "table": {
            "head": [
              "A",
              "B",
              "Result",
              "Why"
            ],
            "rows": [
              [
                "<code>(3,)</code>",
                "<code>(4,)</code>",
                "❌ error",
                "3 vs 4 in the only dim"
              ],
              [
                "<code>(3,)</code>",
                "<code>(2, 3)</code>",
                "<code>(2, 3)</code>",
                "3 aligns with the trailing 3"
              ],
              [
                "<code>(3, 1)</code>",
                "<code>(1, 4)</code>",
                "<code>(3, 4)</code>",
                "both 1-dims stretch"
              ],
              [
                "<code>(2, 3)</code>",
                "<code>(3,)</code>",
                "<code>(2, 3)</code>",
                "row vector broadcast"
              ],
              [
                "<code>(2, 3)</code>",
                "<code>(2, 1)</code>",
                "<code>(2, 3)</code>",
                "column vector broadcast"
              ],
              [
                "<code>(2, 3, 4)</code>",
                "<code>(4,)</code>",
                "<code>(2, 3, 4)</code>",
                "trailing dim matches"
              ],
              [
                "<code>(2, 3, 4)</code>",
                "<code>(3, 4)</code>",
                "<code>(2, 3, 4)</code>",
                "leading 2 missing → padded"
              ]
            ],
            "cap": "Read ❌ as ValueError: operands could not be broadcast together."
          }
        },
        {
          "code": "import numpy as np\n# Query NumPy's broadcasting shape rules before allocating arrays\nprint(np.broadcast_shapes((3,), (2, 3)))\nprint(np.broadcast_shapes((3, 1), (1, 4)))\nprint(np.broadcast_shapes((2, 3, 4), (3, 4)))\n\n# Catch incompatible trailing dimensions via ValueError\ntry:\n    np.broadcast_shapes((3,), (4,))\nexcept ValueError as e:\n    print(\"error:\", str(e)[:44], \"...\")",
          "lang": "python",
          "label": "ask numpy before you guess",
          "out": "(2, 3)\n(3, 4)\n(2, 3, 4)\nerror: shape mismatch: objects cannot be broadcast  ..."
        },
        {
          "h": "Row/column normalisation — the pattern you will type weekly"
        },
        {
          "code": "import numpy as np\n# Define a 2x3 matrix to standardize row-wise and column-wise\nX = np.array([[ 90., 60., 30.],\n              [ 20., 40., 60.]])\n\nrow_mean = X.mean(axis=1, keepdims=True)    # shape (2,1) — stays 2-D\nrow_std  = X.std(axis=1,  keepdims=True)\n# Broadcast per-row mean and std across columns to compute row z-scores\nZ = (X - row_mean) / row_std\nprint(row_mean.shape, row_std.shape)\nprint(Z.round(2))\n\n# same trick per-COLUMN (the ML feature-scaling version):\ncol_mean = X.mean(axis=0, keepdims=True)    # shape (1,3)\nprint(((X - col_mean) / X.std(axis=0, keepdims=True)).round(2))",
          "lang": "python",
          "label": "z-score each ROW of a matrix",
          "out": "(2, 1) (2, 1)\n[[ 1.22  0.   -1.22]\n [-1.22  0.    1.22]]\n[[ 1.  1. -1.]\n [-1. -1.  1.]]"
        },
        {
          "note": {
            "t": "tip",
            "title": "keepdims is broadcasting glue",
            "text": "An aggregation along axis 1 of a (2,3) array returns shape (2,) — the dimension vanished, and <code>X - mean</code> would then broadcast along the WRONG axis. <code>keepdims=True</code> keeps a size-1 placeholder in that slot so the subtraction aligns per-row. When arithmetic after an aggregation misbehaves, the fix is almost always <code>keepdims=True</code>."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "newaxis — invent dimensions on the fly"
        },
        {
          "code": "import numpy as np\n# Start with a 1D vector of shape (3,)\nx = np.array([1.0, 2.0, 3.0])\nprint(x.shape)\n\nprint(x[:, None].shape)            # column (3,1)\nprint(x[None, :].shape)            # row (1,3)\n\n# outer product without any function call:\nouter = x[:, None] * x[None, :]\nprint(outer)\n\n# pairwise distances |xi - xj| for all pairs:\nd = np.abs(x[:, None] - x[None, :])\nprint(d)",
          "lang": "python",
          "label": "None / np.newaxis inserts a size-1 axis",
          "out": "(3,)\n(3, 1)\n(1, 3)\n[[1. 2. 3.]\n [2. 4. 6.]\n [3. 6. 9.]]\n[[0. 1. 2.]\n [1. 0. 1.]\n [2. 1. 0.]]"
        },
        {
          "p": "<code>x[:, None]</code> and <code>x[:, np.newaxis]</code> are identical — a size-1 axis costs no memory, it only changes the stride bookkeeping. The pairwise-distance pattern above (column minus row) is the core of k-NN, kernel machines and attention score matrices — you will meet it again in those chapters."
        },
        {
          "note": {
            "t": "danger",
            "title": "When broadcasting lies to you",
            "text": "Subtracting a <code>(n,)</code> vector from an <code>(n, n)</code> matrix broadcasts along the LAST axis — per-row. If you meant per-column (e.g. subtracting feature means from feature columns), you just normalised the wrong direction and every downstream metric is quietly wrong. Defence: print shapes, prefer <code>keepdims=True</code> aggregations, and assert expected shapes before arithmetic in library code."
          }
        },
        {
          "code": "import numpy as np\n# Define a 2x3 matrix and a 1D vector of length 3\nM = np.array([[10., 20., 30.],\n              [ 1.,  2.,  3.]])\n\nv = np.array([1., 1., 1.])          # meant: subtract from each COLUMN\nprint(M - v)                        # broadcasts per ROW — wrong intent!\n\nright = M - v[None, :]              # explicit row vector, same thing\ncol_way = M - v.reshape(1, -1)      # clearer for readers\nprint(np.array_equal(M - v, right))",
          "lang": "python",
          "label": "the misalignment demo — a classic interview puzzle",
          "out": "[[ 9. 19. 29.]\n [ 0.  1.  2.]]\nTrue"
        },
        {
          "iq": [
            {
              "q": "State the broadcasting rules in one breath.",
              "a": "Right-align the shapes; each dimension pair must be equal or one of them 1 (which stretches); missing leading dimensions count as 1; otherwise ValueError."
            },
            {
              "q": "Result shape of <code>(3, 1) + (1, 4)</code>? Of <code>(3,) + (4,)</code>?",
              "a": "(3, 4) — each size-1 dim stretches to the other side. (3,) + (4,) raises ValueError: the only dims (3 vs 4) are incompatible."
            },
            {
              "q": "Why does <code>X.mean(axis=1, keepdims=True)</code> matter before subtracting from X?",
              "a": "Without keepdims the result is 1-D and broadcasts along the last axis; with keepdims it stays (n, 1) and aligns per-row exactly. It converts an accidental broadcast into an explicit one."
            },
            {
              "q": "How do you compute all pairwise differences of a 1-D vector without loops?",
              "a": "<code>x[:, None] - x[None, :]</code> — insert a size-1 axis on each side so numpy broadcasts to the (n, n) outer combination."
            },
            {
              "q": "What danger does broadcasting hide when shapes are 'almost' compatible?",
              "a": "Compatible-but-wrong alignments succeed silently — e.g. per-row instead of per-column normalisation. The result is valid-looking garbage. Always check intermediate shapes and use keepdims/newaxis to make the intended alignment explicit."
            }
          ]
        },
        {
          "hw": [
            "Normalise a (4, 3) matrix so every column has mean 0 and std 1, then every row has max 1 and min 0 — using only broadcasting, keepdims and newaxis (no loops).",
            "Given a (100,) score vector <code>s</code> and a (3,) weight vector <code>w</code>, build a (100, 3) score-per-criterion matrix with <code>s[:, None] * w</code> and compute each item's weighted total with one <code>einsum</code> call."
          ]
        }
      ],
      "check": [
        "Subtract a per-row mean from shape (5, 3). Which mean shape broadcasts correctly?",
        "(5, 1)",
        "(5,)",
        "Dimensions align from the right. A singleton feature axis lets each row reuse its own mean across three columns.",
        1
      ],
      "quiz": [
        "Broadcasting",
        [
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "Indexing picks elements and slicing selects intervals. Basic array slices usually share the original storage.",
          "Array constructors build grids, constants or sequences with a chosen shape and element type."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to np.arange(1, 7).reshape and call it before binding M. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.array and call it before binding row. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to np.array and call it before binding col. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Vectorization",
      "definition": "Vectorization applies compiled array operations to many values in a single expression.",
      "mins": 18,
      "tags": [
        "ufuncs",
        "vectorization",
        "np.where",
        "np.clip",
        "einsum",
        "benchmark"
      ],
      "blocks": [
        {
          "p": "Vectorization means: replace a Python <code>for</code> loop with a numpy operation that runs the loop in compiled C over contiguous memory. It is not a style preference — it is usually 30–100× faster, less code, and fewer bugs. This lesson rewires the loop habit and finishes with <code>einsum</code>, the Swiss-army knife senior engineers reach for."
        },
        {
          "fig": {
            "t": "A Python loop vs a ufunc",
            "cap": "Python: for each element, unbox, call bytecode, re-box (slow). Ufunc: one compiled C/SIMD kernel sweeps the whole buffer (fast). Same result, 100× less overhead.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><text x=\"120\" y=\"36\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">python loop</text><rect x=\"60\" y=\"52\" width=\"56\" height=\"40\" rx=\"7\" fill=\"#0d0d0d\" stroke=\"rgba(239,68,68,.45)\"/><circle cx=\"88\" cy=\"72\" r=\"10\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.6\"/><rect x=\"122\" y=\"52\" width=\"56\" height=\"40\" rx=\"7\" fill=\"#0d0d0d\" stroke=\"rgba(239,68,68,.45)\"/><circle cx=\"150\" cy=\"72\" r=\"10\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.6\"/><rect x=\"184\" y=\"52\" width=\"56\" height=\"40\" rx=\"7\" fill=\"#0d0d0d\" stroke=\"rgba(239,68,68,.45)\"/><circle cx=\"212\" cy=\"72\" r=\"10\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.6\"/><rect x=\"246\" y=\"52\" width=\"56\" height=\"40\" rx=\"7\" fill=\"#0d0d0d\" stroke=\"rgba(239,68,68,.45)\"/><circle cx=\"274\" cy=\"72\" r=\"10\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.6\"/><text x=\"120\" y=\"118\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">interpreted · boxed · one-by-one</text><text x=\"120\" y=\"160\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"18\">→   ~1.6 s</text><text x=\"620\" y=\"36\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">ufunc (np.sqrt)</text><rect x=\"440\" y=\"52\" width=\"364\" height=\"40\" rx=\"7\" fill=\"rgba(34,197,94,.08)\" stroke=\"rgba(34,197,94,.55)\"/><text x=\"622\" y=\"77\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">one C kernel over the whole buffer</text><text x=\"620\" y=\"118\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">compiled · contiguous · SIMD-friendly</text><text x=\"620\" y=\"160\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"18\">→   ~30 ms</text><text x=\"430\" y=\"222\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">the speedup grows with n — the loop overhead is per-element, the kernel cost is per-buffer</text><text x=\"430\" y=\"250\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">timings from one real run (10⁷ float64 elements) — your absolute ms will differ, the ~50× ratio is the point</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Ufuncs — math without loops"
        },
        {
          "p": "A <b>ufunc</b> (universal function) applies an element-wise operation to entire arrays: <code>np.sqrt</code>, <code>np.exp</code>, <code>np.log</code>, <code>np.abs</code>, comparison operators, and the arithmetic you already know. They also accept the <code>out=</code> parameter to write results into an existing buffer — the trick behind zero-allocation hot loops."
        },
        {
          "code": "import numpy as np\n\n# Apply element-wise square root, logarithm, and absolute value\nprices = np.array([100.0, 121.0, 144.0])\nprint(np.sqrt(prices))              # [10. 11. 12.]\nprint(np.log(prices).round(3))\nprint(np.abs(np.array([-3, 0, 7])))\n\n# Compare arrays element-wise, clamp bounds, and branch conditionally\na = np.array([1, 5, 9])\nb = np.array([4, 4, 4])\nprint(np.maximum(a, b))             # element-wise max (not a total max!)\nprint(np.clip(a, 2, 7))             # clamp into [2, 7]\nprint(np.where(a > 4, \"big\", \"small\"))   # vectorised if/else",
          "lang": "python",
          "label": "whole-array math",
          "out": "[10. 11. 12.]\n[4.605 4.796 4.97 ]\n[3 0 7]\n[4 5 9]\n[2 5 7]\n['small' 'big' 'big']"
        },
        {
          "note": {
            "t": "tip",
            "title": "np.maximum vs arr.max — different jobs",
            "text": "<code>np.maximum(a, b)</code> compares two arrays element-wise and returns an array. <code>a.max()</code> collapses an array to one number. Interviewers use exactly this pair to test whether you have actually written vectorised code."
          }
        },
        {
          "h": "The loop → numpy translation table"
        },
        {
          "table": {
            "head": [
              "Python loop pattern",
              "Vectorised replacement",
              "Note"
            ],
            "rows": [
              [
                "<code>total += x[i]</code>",
                "<code>x.sum()</code>",
                "aggregations lesson 6"
              ],
              [
                "<code>if x[i] &gt; best: best = x[i]</code>",
                "<code>x.max()</code>",
                "and <code>x.argmax()</code> for position"
              ],
              [
                "<code>if cond: out.append(...)</code>",
                "<code>x[mask]</code> or <code>np.where(cond, a, b)</code>",
                "masks lesson 2"
              ],
              [
                "<code>[f(v) for v in x]</code>",
                "<code>f(x)</code> if f is a ufunc",
                "or <code>np.vectorize(f)</code> as fallback"
              ],
              [
                "double loop over i, j",
                "<code>x[:, None] + y[None, :]</code>",
                "broadcasting lesson 3"
              ],
              [
                "<code>min(max(v, lo), hi)</code>",
                "<code>np.clip(v, lo, hi)</code>",
                "clipping gradients/predictions"
              ],
              [
                "running total",
                "<code>np.cumsum(x)</code>",
                "cumulative sums/deltas"
              ]
            ],
            "cap": "If your numpy file contains <code>for i in range(len(x))</code>, pause and find the ufunc."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Benchmark it — feel the 100×"
        },
        {
          "code": "import numpy as np, time\n\n# Allocate 10 million floats to benchmark Python loop vs NumPy ufuncs\nn = 10_000_000\nx = np.arange(n, dtype=np.float64)\n\n# Time scalar Python iteration over the array\nt0 = time.perf_counter()\ntotal = 0.0\nfor v in x:                 # the old habit\n    total += v * 2 + 1\nt1 = time.perf_counter()\n\ny = x * 2 + 1               # the vectorised way\ns = y.sum()\nt2 = time.perf_counter()\n\n# Report elapsed timings, speedup factor, and numerical equivalence\nprint(\"loop      %.0f ms\" % ((t1 - t0) * 1000))\nprint(\"vectorised %.0f ms\" % ((t2 - t1) * 1000))\nprint(\"speedup   ~%dx\" % ((t1 - t0) / max(t2 - t1, 1e-9)))\nprint(\"same result:\", abs(total - s) < 1e-6)",
          "lang": "python",
          "label": "loop vs vectorised · benchmark (timings vary by machine)",
          "out": "loop      1643 ms\nvectorised 30 ms\nspeedup   ~54x\nsame result: True"
        },
        {
          "note": {
            "t": "info",
            "title": "Your numbers will differ — the ratio is the message",
            "text": "Absolute timings depend on your CPU, RAM and numpy build (with an optimised BLAS the gap can exceed 100×). In a Jupyter notebook use <code>%timeit</code> — it repeats runs and reports a robust average. What never changes: the loop is per-element overhead, the ufunc is per-buffer."
          }
        },
        {
          "h": "axis + keepdims — vectorising 2-D reductions"
        },
        {
          "code": "import numpy as np\n# Create a 2x3 matrix to demonstrate axis reductions\nM = np.array([[1., 2., 3.],\n              [4., 5., 6.]])\n\nprint(M.sum(axis=0))                  # per-column: [5. 7. 9.]\nprint(M.sum(axis=1))                  # per-row:    [6. 15.]\nprint(M.sum(axis=1, keepdims=True))   # (2,1) for broadcasting\n\n# softmax per row — the neural-network classic, fully vectorised:\nlogits = np.array([[2.0, 1.0, 0.1],\n                   [0.5, 1.5, 2.5]])\nz = logits - logits.max(axis=1, keepdims=True)      # stability trick\n# Exponentiate shifted logits and normalize across each row\np = np.exp(z) / np.exp(z).sum(axis=1, keepdims=True)\nprint(p.round(3))",
          "lang": "python",
          "label": "row/column operations in one line",
          "out": "[5. 7. 9.]\n[ 6. 15.]\n[[ 6.]\n [15.]]\n[[0.659 0.242 0.099]\n [0.09  0.245 0.665]]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "einsum — every linear-algebra pattern in one notation"
        },
        {
          "p": "<code>np.einsum</code> evaluates sums over products of array elements using subscript letters: repeated letters inside an operand mean 'multiply along that axis', repeated letters <i>across</i> operands mean 'multiply and reduce', and letters missing from the output mean 'summed away'. One function covers dot products, transposes, row sums, outer products and attention scores."
        },
        {
          "code": "import numpy as np\n# Define a 2x3 matrix A and 3-vector x for Einstein summation\nA = np.arange(1, 7).reshape(2, 3).astype(float)\nx = np.array([1.0, 0.5, 2.0])\n\nprint(np.einsum('ij->i', A))          # row sums     → [6. 15.]\nprint(np.einsum('ij->j', A))          # column sums  → [5. 7. 9.]\nprint(np.einsum('ij,j->i', A, x))     # A @ x        → [8. 18.5]\nprint(np.einsum('ij->ji', A))         # transpose\nprint(np.einsum('i,i->', x, x))       # x · x (scalar)\n\n# and it composes with broadcasting for attention-style scores:\nQ = np.array([[1., 0.], [0., 1.]])\nK = np.array([[1., 1.], [2., 0.]])\nprint(np.einsum('id,jd->ij', Q, K))   # all query-key dot products",
          "lang": "python",
          "label": "einsub? einsum.",
          "out": "[ 6. 15.]\n[5. 7. 9.]\n[ 8.  18.5]\n[[1. 4.]\n [2. 5.]\n [3. 6.]]\n5.25\n[[1. 2.]\n [1. 0.]]"
        },
        {
          "note": {
            "t": "warn",
            "title": "When a loop is still fine",
            "text": "Do not vectorise tiny one-off logic (<code>np.vectorize</code> is a disguised Python loop — convenient, not fast). And some operations are inherently sequential, like a recursive filter; force them into ufunc shape only when a library (scipy.signal.lfilter) already did. The habit is 'no loops over large data', not 'no loops ever'."
          }
        },
        {
          "iq": [
            {
              "q": "What makes a ufunc different from a regular Python function?",
              "a": "It is a compiled element-wise kernel that operates on whole arrays, supports broadcasting, type casting and an <code>out=</code> buffer. Calling it on an array applies the operation to every element without Python-level iteration."
            },
            {
              "q": "Your code has <code>for i in range(len(X))</code> building a result list. Give two vectorised rewrites.",
              "a": "If the body is arithmetic, apply the ufunc to the whole array (<code>np.sqrt(X)</code>, <code>X * 2</code>). If it is conditional, use a boolean mask (<code>X[X > 0]</code>) or <code>np.where(cond, a, b)</code> for a two-way choice."
            },
            {
              "q": "Why subtract the row max before exponentiating in softmax?",
              "a": "Numerical stability: <code>exp</code> overflows float32/float64 for large logits. Subtracting the row max shifts all logits to ≤ 0 before <code>exp</code>, keeping values in a safe range — mathematically identical because it cancels in the normalisation."
            },
            {
              "q": "Read <code>np.einsum('ij,j-&gt;i', A, x)</code> out loud.",
              "a": "Take A's element at (i, j), multiply by x at j, and sum over j for each i — i.e. the matrix-vector product A @ x, one row at a time. The output keeps only i, so j is contracted away."
            },
            {
              "q": "When is <code>np.vectorize</code> NOT a performance tool?",
              "a": "It wraps a Python function and loops internally — same interpreter overhead, just nicer syntax. It is for convenience over small arrays or object dtypes; real speedups need true ufuncs or numba/Cython."
            }
          ]
        },
        {
          "hw": [
            "Vectorise the classic FizzBuzz over <code>np.arange(1, 101)</code> into an array of strings with <code>np.where</code> (two conditions, no loops).",
            "Implement row-wise softmax twice — once with broadcasting and once with <code>einsum</code> — on random (8, 16) logits, and verify the rows each sum to 1.0 within 1e-6."
          ]
        }
      ],
      "check": [
        "Does np.vectorize automatically turn a Python callback into a fast compiled array kernel?",
        "No",
        "Yes",
        "It provides convenient broadcasting around repeated calls. Prefer native array operations when speed matters.",
        0
      ],
      "quiz": [
        "Vectorization",
        [
          "An ndarray stores indexed elements. dtype controls representation, range and bytes per element.",
          "Vectorization applies compiled array operations to many values in a single expression.",
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding prices. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Evaluate the arguments to np.array and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to np.array and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Reshape & Stack",
      "definition": "Reshape reorganizes existing elements. Stack introduces a new axis joining equally shaped arrays.",
      "mins": 16,
      "tags": [
        "reshape",
        "-1",
        "transpose",
        "vstack",
        "hstack",
        "concatenate",
        "split"
      ],
      "blocks": [
        {
          "p": "Real pipelines constantly re-shape data: flatten images, stack batch samples, transpose weight matrices, split a dataset. Reshaping costs almost nothing when it can be a view — and knowing when it cannot (copies) keeps you from writing slow code."
        },
        {
          "fig": {
            "t": "reshape · transpose · stack · split — the four moves",
            "cap": "reshape reinterprets the same 12 values; transpose flips the reading direction; stack builds a new axis; split cuts one array into parts.",
            "svg": "<svg viewBox=\"0 0 860 330\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"50\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"145.0\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">reshape(3, 4)</text><text x=\"145.0\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">same buffer · new strides</text><rect x=\"280\" y=\"50\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"365.0\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">.T  / swapaxes</text><text x=\"365.0\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">swap stride order</text><rect x=\"500\" y=\"50\" width=\"170\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#eab308\" stroke-width=\"1.4\"/><text x=\"585.0\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">stack([a, b])</text><text x=\"585.0\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">NEW axis → shape grows</text><rect x=\"720\" y=\"50\" width=\"110\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"775.0\" y=\"82.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">split</text><text x=\"775.0\" y=\"100.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">cut into views</text><text x=\"145\" y=\"158\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">1-D [1..12]</text><rect x=\"60\" y=\"166\" width=\"520\" height=\"30\" rx=\"6\" fill=\"#0d0d0d\" stroke=\"rgba(255,255,255,.25)\"/><text x=\"74\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">1</text><text x=\"116\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">2</text><text x=\"158\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">3</text><text x=\"200\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">4</text><text x=\"242\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">5</text><text x=\"284\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">6</text><text x=\"326\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">7</text><text x=\"368\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">8</text><text x=\"410\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">9</text><text x=\"452\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">10</text><text x=\"494\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">11</text><text x=\"536\" y=\"186\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\">12</text><text x=\"330\" y=\"222\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">reshape(3, 4) →</text><rect x=\"250\" y=\"236\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"272\" y=\"253\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">1</text><rect x=\"298\" y=\"236\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"320\" y=\"253\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">2</text><rect x=\"346\" y=\"236\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"368\" y=\"253\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">3</text><rect x=\"394\" y=\"236\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"416\" y=\"253\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">4</text><rect x=\"250\" y=\"266\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"272\" y=\"283\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">5</text><rect x=\"298\" y=\"266\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"320\" y=\"283\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">6</text><rect x=\"346\" y=\"266\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"368\" y=\"283\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">7</text><rect x=\"394\" y=\"266\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"416\" y=\"283\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">8</text><rect x=\"250\" y=\"296\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"272\" y=\"313\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">9</text><rect x=\"298\" y=\"296\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"320\" y=\"313\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">10</text><rect x=\"346\" y=\"296\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"368\" y=\"313\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">11</text><rect x=\"394\" y=\"296\" width=\"44\" height=\"26\" rx=\"5\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"416\" y=\"313\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10.5\">12</text><text x=\"620\" y=\"236\" fill=\"#eab308\" font-size=\"10.5\">vstack: (2,3)+(2,3) → (4,3)</text><text x=\"620\" y=\"258\" fill=\"#eab308\" font-size=\"10.5\">hstack: (2,3)+(2,3) → (2,6)</text><text x=\"620\" y=\"280\" fill=\"#eab308\" font-size=\"10.5\">stack : adds a new axis → (2,2,3)</text><text x=\"430\" y=\"318\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">reshape &amp; transpose are views when possible · stack &amp; concatenate always copy</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "reshape — same bytes, new meaning"
        },
        {
          "code": "import numpy as np\n\n# Reshape a 1D range into a 3x4 view sharing the same memory\na = np.arange(12)\nM = a.reshape(3, 4)\nprint(M)\nprint(M.base is a)              # view → shares a's buffer\n\nflat = M.reshape(-1)            # -1 = \"numpy, you compute this dim\"\ncol  = a.reshape(-1, 1)         # column vector (12, 1)\nprint(flat.shape, col.shape)\n\nimg = np.arange(2*2*3).reshape(2, 2, 3)   # 2 px × 2 px × RGB\nprint(img.reshape(-1, 3).shape) # 4 pixels × 3 channels",
          "lang": "python",
          "label": "the -1 wildcard",
          "out": "[[ 0  1  2  3]\n [ 4  5  6  7]\n [ 8  9 10 11]]\nTrue\n(12,) (12, 1)\n(4, 3)"
        },
        {
          "note": {
            "t": "tip",
            "title": "Only ONE -1 per reshape",
            "text": "The wildcard computes the missing dimension so the total size is preserved. Two -1s is ambiguous and numpy refuses it with 'cannot reshape array of size 12 into shape (-1,-1)'."
          }
        },
        {
          "h": "transpose — flip the reading order"
        },
        {
          "code": "import numpy as np\nM = np.arange(1, 7).reshape(2, 3)\nprint(M.T.shape)                       # (3, 2)\nprint(M.T)\n\nimg = np.arange(2*2*3).reshape(2, 2, 3)      # (H, W, C)\nchw = img.transpose(2, 0, 1)                 # → (C, H, W)\nprint(img.shape, \"→\", chw.shape)             # the CNN input layout\n\n# Swap axes 0 and 2 on a 3D tensor without copying data\nT3 = np.arange(24).reshape(2, 3, 4)\nprint(T3.swapaxes(0, 2).shape)               # (4, 3, 2)",
          "lang": "python",
          "label": ".T, swapaxes and the image → model layout",
          "out": "(3, 2)\n[[1 4]\n [2 5]\n [3 6]]\n(2, 2, 3) → (3, 2, 2)\n(4, 3, 2)"
        },
        {
          "p": "Two arrays you will keep meeting: <code>(H, W, C)</code> is how images load (matplotlib, OpenCV), and <code>(C, H, W)</code> is what convolutional networks expect — <code>transpose(2, 0, 1)</code> is the bridge. <code>.T</code> reverses all axes; <code>swapaxes</code>/<code>transpose</code> pick any order you name."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Stacking — joining arrays along an axis"
        },
        {
          "code": "import numpy as np\n# Define two 2x3 matrices to compare stacking functions\na = np.array([[1, 2, 3],\n              [4, 5, 6]])          # (2, 3)\nb = a * 10\n\nprint(np.vstack([a, b]).shape)      # (4, 3) — rows on rows\nprint(np.hstack([a, b]).shape)      # (2, 6) — columns beside columns\nprint(np.concatenate([a, b], axis=0).shape)   # same as vstack\nprint(np.stack([a, b]).shape)       # (2, 2, 3) — NEW leading axis\nprint(np.stack([a, b])[0, 1, 2])    # 6 → first array, row 1, col 2\n\n# Stack two 1D vectors as columns of a 2D array\nx = np.array([1, 2, 3]); y = np.array([4, 5, 6])\nprint(np.column_stack([x, y]))      # build a 2-D table from 1-D columns",
          "lang": "python",
          "label": "vstack · hstack · concatenate · stack",
          "out": "(4, 3)\n(2, 6)\n(4, 3)\n(2, 2, 3)\n6\n[[1 4]\n [2 5]\n [3 6]]"
        },
        {
          "table": {
            "head": [
              "Function",
              "Input shapes",
              "Output",
              "Semantics"
            ],
            "rows": [
              [
                "<code>vstack</code>",
                "(3,) + (3,)",
                "(2, 3)",
                "rows stacked vertically"
              ],
              [
                "<code>hstack</code>",
                "(3,) + (3,)",
                "(6,)",
                "1-D joins sideways (watch out!)"
              ],
              [
                "<code>column_stack</code>",
                "(3,) + (3,)",
                "(3, 2)",
                "1-D columns → a table"
              ],
              [
                "<code>concatenate(axis=k)</code>",
                "matching other dims",
                "no new axis",
                "the general joiner"
              ],
              [
                "<code>stack(axis=0)</code>",
                "equal shapes",
                "one NEW axis",
                "batching samples — deep learning"
              ]
            ],
            "cap": "The classic surprise: hstack on two 1-D vectors gives a longer vector, not a matrix. column_stack is the fix."
          }
        },
        {
          "h": "Splitting — the reverse operation"
        },
        {
          "code": "import numpy as np\n# Create a 4x3 matrix to demonstrate vertical and horizontal splits\na = np.arange(12).reshape(4, 3)\n\ntop, bottom = np.vsplit(a, 2)         # 2 equal row-blocks\nprint(top.shape, bottom.shape)\np1, p2, p3 = np.array_split(a, 3, axis=0)   # unequal is fine\nprint(p1.shape, p2.shape, p3.shape)\nc1, c2 = np.hsplit(a, [1])            # cut after col 1 (custom point)\nprint(c1.shape, c2.shape)",
          "lang": "python",
          "label": "equal and unequal cuts",
          "out": "(2, 3) (2, 3)\n(2, 3) (1, 3) (1, 3)\n(4, 1) (4, 2)"
        },
        {
          "note": {
            "t": "info",
            "title": "split returns views",
            "text": "Like slices, <code>split</code>/<code>vsplit</code>/<code>hsplit</code> return views into the original buffer — cheap, but mutations propagate. <code>array_split</code> is the tolerant sibling that handles unequal divisions without raising."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "ravel vs flatten, squeeze, and order='F'"
        },
        {
          "code": "import numpy as np\nM = np.arange(12).reshape(3, 4)\n\nr = M.ravel()            # view when possible (contiguous) — fast\nf = M.flatten()          # ALWAYS a copy — safe\nr[0] = 999\nprint(M[0, 0])           # 999 — ravel touched the parent!\n\nsqueezed = np.array([[[1, 2, 3]]])      # shape (1, 1, 3)\nprint(squeezed.squeeze().shape)          # (3,)\nprint(np.expand_dims(squeezed.squeeze(), 0).shape)\n\nF = np.arange(12).reshape(3, 4, order='F')   # fill column-first!\nprint(F)",
          "lang": "python",
          "label": "copies hiding in plain sight",
          "out": "999\n(3,)\n(1, 3)\n[[ 0  3  6  9]\n [ 1  4  7 10]\n [ 2  5  8 11]]"
        },
        {
          "note": {
            "t": "warn",
            "title": "order='F' changes what reshape MEANS",
            "text": "numpy's default is C order (row-major: rows fill first). <code>order='F'</code> fills columns first — the values land in different cells, as shown above. You will only need it when talking to Fortran/MATLAB code or column-major formats; if a reshape result looks scrambled, check the order argument first."
          }
        },
        {
          "iq": [
            {
              "q": "Difference between <code>reshape</code> and <code>resize</code>?",
              "a": "<code>reshape</code> returns a new (usually view) array with a different shape, size unchanged. <code>resize</code> modifies the array in place and can grow it (padding with zeros) or shrink it (truncating) — it changes the data, reshape never does."
            },
            {
              "q": "<code>ravel()</code> vs <code>flatten()</code> — when does the difference matter?",
              "a": "Both return 1-D data, but <code>ravel</code> returns a view when the buffer allows and <code>flatten</code> always copies. Use <code>ravel</code> for read-only work on big arrays; use <code>flatten</code> (or <code>ravel().copy()</code>) when the result will be mutated."
            },
            {
              "q": "How do you turn ten (3, 4) feature matrices into one (10, 3, 4) batch tensor?",
              "a": "<code>np.stack(mats)</code> — it creates a new leading axis. <code>concatenate</code> would fuse them along an existing axis and give (30, 4) or (3, 32) instead."
            },
            {
              "q": "You have an image as (H, W, C); the model wants (C, H, W). One line?",
              "a": "<code>img.transpose(2, 0, 1)</code> (or <code>np.transpose(img, (2, 0, 1))</code>) — it reorders the axes without moving pixels."
            },
            {
              "q": "Why might <code>M.T.ravel()</code> be slower than <code>M.ravel()</code>?",
              "a": "The transposed view is column-major in effect, so ravel cannot return a zero-copy view of the original row-major buffer — numpy must gather elements into a fresh contiguous array."
            }
          ]
        },
        {
          "hw": [
            "Build a (8, 8) chessboard of 0/1 with reshape + tiling of a 2×2 pattern, then split it into four 4×4 quadrants with vsplit/hsplit.",
            "Load three (100, 4) feature matrices, stack them into (3, 100, 4), transpose to (100, 4, 3), and flatten to (100, 12) — printing the shape after every step and justifying which steps are views."
          ]
        }
      ],
      "check": [
        "How many rows does an array with 24 elements have after reshape(-1, 6)?",
        "4",
        "6",
        "The inferred dimension must preserve the element count. Four rows of six use all 24 values.",
        1
      ],
      "quiz": [
        "Reshape & Stack",
        [
          "Reshape reorganizes existing elements. Stack introduces a new axis joining equally shaped arrays.",
          "An ndarray stores indexed elements. dtype controls representation, range and bytes per element.",
          "Vectorization applies compiled array operations to many values in a single expression."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.arange and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to a.reshape and call it before binding M. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Evaluate the arguments to M.reshape and call it before binding flat. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to a.reshape and call it before binding col. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to np.arange(2 * 2 * 3).reshape and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Aggregations",
      "definition": "A reduction collapses selected axes to summaries such as sums, maxima or averages.",
      "mins": 18,
      "tags": [
        "sum",
        "mean",
        "std",
        "argmax",
        "nanmean",
        "percentile",
        "cumsum",
        "axis"
      ],
      "blocks": [
        {
          "p": "Aggregations collapse arrays into summaries — totals, means, extremes, positions. One idea unlocks all of them: <b>axis is the dimension that disappears</b>. Get that sentence right and every reduction across every library (numpy, pandas, torch) starts reading naturally."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The core family on a 1-D array"
        },
        {
          "code": "import numpy as np\n\n# Define a 1D numeric array for basic summary reductions\nx = np.array([4.0, 1.0, 7.0, 7.0, 2.0])\n\nprint(\"sum \", x.sum())            # 21.0\nprint(\"mean\", x.mean())           # 4.2\nprint(\"std \", round(x.std(), 3))  # population std (ddof=0)\nprint(\"min/max\", x.min(), x.max())\nprint(\"argmin/argmax\", x.argmin(), x.argmax())   # POSITIONS, not values\nprint(\"median\", np.median(x))\nprint(\"q25/q75  \", np.percentile(x, [25, 75]))\nprint(\"any/all  \", (x > 6).any(), (x > 6).all())",
          "lang": "python",
          "label": "summarise one dimension",
          "out": "sum  21.0\nmean 4.2\nstd  2.482\nmin/max 1.0 7.0\nargmin/argmax 1 2\nmedian 4.0\nq25/q75   [2. 7.]\nany/all   True False"
        },
        {
          "math": "\\bar{x} \\;=\\; \\frac{1}{n}\\sum_{i=1}^{n} x_i \\qquad\\qquad s^{2} \\;=\\; \\frac{1}{n-1}\\sum_{i=1}^{n}\\left(x_i-\\bar{x}\\right)^{2}",
          "mcap": "The mean and the (sample) variance — the two aggregations every model metric is built from. numpy's <code>.std()</code> defaults to ddof=0 (divide by n); pass <code>ddof=1</code> for the sample version. Full treatment lives in the Statistics chapter."
        },
        {
          "h": "axis — the dimension that disappears"
        },
        {
          "fig": {
            "t": "axis=0 collapses down the rows · axis=1 collapses across the columns",
            "cap": "Think of the axis number as the direction of travel of the collapse, not the thing you keep. axis=None (the default) collapses everything to one scalar.",
            "svg": "<svg viewBox=\"0 0 860 310\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"250\" y=\"60\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"310\" y=\"85\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">1</text><rect x=\"376\" y=\"60\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"436\" y=\"85\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">2</text><rect x=\"502\" y=\"60\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"562\" y=\"85\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">3</text><rect x=\"628\" y=\"60\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"688\" y=\"85\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">4</text><rect x=\"250\" y=\"106\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"310\" y=\"131\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">5</text><rect x=\"376\" y=\"106\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"436\" y=\"131\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">6</text><rect x=\"502\" y=\"106\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"562\" y=\"131\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">7</text><rect x=\"628\" y=\"106\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"688\" y=\"131\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">8</text><rect x=\"250\" y=\"152\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"310\" y=\"177\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">9</text><rect x=\"376\" y=\"152\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"436\" y=\"177\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">10</text><rect x=\"502\" y=\"152\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"562\" y=\"177\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">11</text><rect x=\"628\" y=\"152\" width=\"120\" height=\"40\" rx=\"8\" fill=\"rgba(56,189,248,.07)\" stroke=\"rgba(56,189,248,.4)\"/><text x=\"688\" y=\"177\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\">12</text><line x1=\"248\" y1=\"52\" x2=\"248\" y2=\"212\" stroke=\"#38bdf8\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><line x1=\"268\" y1=\"52\" x2=\"268\" y2=\"212\" stroke=\"#38bdf8\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><line x1=\"288\" y1=\"52\" x2=\"288\" y2=\"212\" stroke=\"#38bdf8\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><line x1=\"308\" y1=\"52\" x2=\"308\" y2=\"212\" stroke=\"#38bdf8\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><text x=\"238\" y=\"240\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">axis=0 → one value per COLUMN (3 rows vanish)</text><text x=\"238\" y=\"262\" fill=\"#9a9a9a\" font-size=\"12\">M.sum(axis=0) → [15 18 21 24]  · shape (4,)</text><line x1=\"238\" y1=\"82\" x2=\"736\" y2=\"82\" stroke=\"#22c55e\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><line x1=\"238\" y1=\"128\" x2=\"736\" y2=\"128\" stroke=\"#22c55e\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><line x1=\"238\" y1=\"174\" x2=\"736\" y2=\"174\" stroke=\"#22c55e\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><text x=\"470\" y=\"296\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\">axis=1 → one value per ROW (4 columns vanish) · M.sum(axis=1) → [10 26 42] · shape (3,)</text></svg>"
          }
        },
        {
          "code": "import numpy as np\nM = np.arange(1, 13).reshape(3, 4)\n\nprint(M.sum())                     # 78 — everything\nprint(M.sum(axis=0))               # [15 18 21 24] per column\nprint(M.sum(axis=1))               # [10 26 42]    per row\nprint(M.sum(axis=1, keepdims=True).shape)   # (3, 1)\n\nprint(M.argmax(axis=1))            # [3 3 3] — max position per row\nprint(M.mean(axis=0).round(2))     # [5. 6. 7. 8.]",
          "lang": "python",
          "label": "watch the shape shrink",
          "out": "78\n[15 18 21 24]\n[10 26 42]\n(3, 1)\n[3 3 3]\n[5. 6. 7. 8.]"
        },
        {
          "note": {
            "t": "tip",
            "title": "The keepdims bridge to broadcasting",
            "text": "To divide each row by its own sum: <code>M / M.sum(axis=1, keepdims=True)</code>. Without keepdims the (3,) result broadcasts along the wrong direction; with it the (3, 1) shape aligns per-row. This exact line is the normalisation step of softmax and probability matrices."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "NaN-aware aggregations — the real-world default"
        },
        {
          "code": "import numpy as np\n# Array containing a missing value (np.nan)\ntemps = np.array([21.5, 19.8, np.nan, 22.4, 18.9])\n\nprint(temps.mean())                # nan — infection spreads\nprint(np.nanmean(temps).round(3))  # ignores NaNs\n# Use nan-aware sum/max and count missing entries explicitly\nprint(np.nansum(temps))\nprint(np.nanmax(temps))\nprint(\"missing:\", int(np.isnan(temps).sum()), \"of\", temps.size)",
          "lang": "python",
          "label": "one NaN poisons the classical functions",
          "out": "nan\n20.65\n82.6\n22.4\nmissing: 1 of 5"
        },
        {
          "note": {
            "t": "warn",
            "title": "nansum quietly changes the meaning",
            "text": "<code>np.nansum([1, np.nan])</code> returns 1 — it treats NaN as 0. If NaN means 'unknown', a nansum understates totals. In reports, pair every nan-aggregation with <code>np.isnan(x).sum()</code> so the reader knows how much data was ignored; pandas goes further and exposes the counts in <code>df.info()</code>."
          }
        },
        {
          "h": "cumsum, diff and running statistics"
        },
        {
          "code": "import numpy as np\n# Daily sales sequence for cumulative sums and discrete differences\nsales = np.array([120, 135, 128, 150, 118])\n\nprint(np.cumsum(sales))            # running total\nprint(np.diff(sales))              # day-over-day change (n-1 values)\nprint(np.gradient(sales.astype(float)).round(2))  # centred slopes\n\nt = np.arange(5)\nprint(np.cumsum(np.ones(5)))       # [1. 2. 3. 4. 5.] — running count",
          "lang": "python",
          "label": "running totals and deltas",
          "out": "[120 255 383 533 651]\n[ 15  -7  22 -32]\n[ 15.    4.    7.5  -5.  -32. ]\n[1. 2. 3. 4. 5.]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "argmax traps and quantile interpolation"
        },
        {
          "code": "import numpy as np\n# Array with tied maximum values to inspect argmax and quantile methods\nx = np.array([5, 9, 9, 2])\n\nprint(x.argmax())                  # 1 — FIRST occurrence wins on ties\nprint(np.percentile(x, 50))        # 7.0 — interpolated between 5 and 9\n# Compare nearest-rank percentile and multi-quantile calculation\nprint(np.percentile(x, 50, method='nearest'))      # 9\nprint(np.quantile(x, [0.25, 0.5, 0.75]))\n\nm = np.array([[3, np.nan], [np.nan, 4]])\nprint(np.nanargmax(m, axis=0))     # per-column position, NaN-skipping",
          "lang": "python",
          "label": "the details interviews probe",
          "out": "1\n7.0\n9\n[4.25 7.   9.  ]\n[0 1]"
        },
        {
          "p": "Why the default percentile is 7.0 for a value that never occurs: numpy interpolates between the two middle observations (5 and 9). Interviewers like this detail because it exposes whether you have compared pandas/Excel percentile conventions — they differ in interpolation method, and <code>method=</code> now makes the choice explicit in numpy ≥ 1.22."
        },
        {
          "table": {
            "head": [
              "Aggregation",
              "Returns",
              "NaN version",
              "One-line use"
            ],
            "rows": [
              [
                "<code>sum/mean/std</code>",
                "scalar (or per-axis)",
                "<code>nansum/nanmean/nanstd</code>",
                "summaries & metrics"
              ],
              [
                "<code>min/max</code>",
                "extreme VALUE",
                "<code>nanmin/nanmax</code>",
                "ranges, clipping bounds"
              ],
              [
                "<code>argmin/argmax</code>",
                "extreme POSITION",
                "<code>nanargmin/nanargmax</code>",
                "top-k indices, tie-breaking"
              ],
              [
                "<code>percentile/quantile</code>",
                "cut values",
                "— (drop NaN first)",
                "IQR, p95/p99 latency"
              ],
              [
                "<code>median</code>",
                "middle value",
                "<code>nanmedian</code>",
                "robust centre"
              ],
              [
                "<code>any/all</code>",
                "bool",
                "—",
                "mask sanity checks"
              ],
              [
                "<code>cumsum/cumprod/diff</code>",
                "same-shape array",
                "—",
                "running totals & deltas"
              ]
            ],
            "cap": "arg* functions answer 'where', min/max answer 'what' — mixing them up is the classic off-by-intent bug."
          }
        },
        {
          "iq": [
            {
              "q": "Explain 'axis is the dimension that disappears' with <code>M.sum(axis=0)</code> on a (3, 4) matrix.",
              "a": "Reducing along axis 0 merges the 3 rows; the result has shape (4,) — one value per column. The axis number names the direction that gets collapsed, not the direction that survives."
            },
            {
              "q": "Result shape of <code>M.mean(axis=1, keepdims=True)</code> for M of shape (3, 4), and why it is useful?",
              "a": "(3, 1). The kept size-1 axis lets the mean broadcast against the original (3, 4) for per-row operations like normalisation or softmax."
            },
            {
              "q": "<code>x.argmax()</code> on <code>[5, 9, 9, 2]</code> returns what, and what does that imply for top-k selection?",
              "a": "1 — the first occurrence among ties. For deterministic tie-breaking (e.g. leaderboard ranks), sort explicitly or accept first-wins semantics consciously."
            },
            {
              "q": "Why does <code>arr.mean()</code> return nan and how do you handle a column with 40% missing values?",
              "a": "Any NaN propagates through classical aggregations. Options: <code>nanmean</code> to skip them (report the missing share!), fill/drop upstream in pandas, or use models that tolerate missingness. A 40% nanmean should come with a caveat, not a number alone."
            },
            {
              "q": "Difference between <code>np.percentile</code> and <code>np.quantile</code>?",
              "a": "Only the scale of the input: percentile takes 0–100, quantile takes 0–1. Results are identical; pick one convention per codebase to avoid double-conversion bugs."
            }
          ]
        },
        {
          "hw": [
            "For a (1000, 5) random matrix, compute per-column mean/std/z-scores in three lines with keepdims, then verify every column has mean ≈ 0 and std ≈ 1.",
            "Given monthly revenue with a few NaNs, produce running totals with nansum-aware cumsum (fill NaN with 0 for the running total only), plus the percentage of missing months — no loops."
          ]
        }
      ],
      "check": [
        "For a matrix with samples down rows, which axis gives one mean per feature?",
        "axis=0",
        "axis=1",
        "Reducing axis zero collapses sample rows and leaves the feature coordinates.",
        1
      ],
      "quiz": [
        "Aggregations",
        [
          "Blockwise search compares a query to groups of candidates and retains the best match across groups.",
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "A reduction collapses selected axes to summaries such as sums, maxima or averages."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Random Numbers",
      "definition": "A pseudorandom generator produces a sequence reproducible under the same algorithm, state and operations.",
      "mins": 19,
      "tags": [
        "default_rng",
        "seeding",
        "normal",
        "uniform",
        "choice",
        "shuffle",
        "monte-carlo"
      ],
      "blocks": [
        {
          "p": "Randomness runs the ML world: weight initialisation, train/test splits, dropout masks, A/B assignment, synthetic data, Monte-Carlo estimates. numpy's modern <b>Generator</b> API (since 1.17) gives every experiment its own reproducible random stream — and 'I forgot to seed' is a sentence you only say once in your career."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The Generator — one object, every distribution"
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(42)          # seed 42 → reproducible stream\n\nprint(rng.random(3))                     # uniform [0, 1)\nprint(rng.normal(0, 1, size=3).round(3)) # mean 0, std 1\nprint(rng.integers(1, 7, size=6))        # dice: 1..6 (high EXCLUSIVE)\n# Draw continuous uniform floats and random integers in [0, 100)\nprint(rng.uniform(-5, 5, 3).round(2))\nprint(rng.integers(0, 100, size=5))",
          "lang": "python",
          "label": "create a generator and draw",
          "out": "[0.77395605 0.43887844 0.85859792]\n[ 0.941 -1.951 -1.302]\n[5 5 5 5 4 1]\n[-0.5  -1.29  4.27]\n[78 64 40 82 54]"
        },
        {
          "note": {
            "t": "tip",
            "title": "The new API in one line",
            "text": "Old style <code>np.random.normal(...)</code> uses hidden global state shared by every library in the process — the reason two packages could silently consume each other's random numbers. New style: create <code>rng = np.random.default_rng(seed)</code> and call methods on it. Every draw comes from YOUR stream, nothing global is touched."
          }
        },
        {
          "h": "Seeding — the reproducibility switch"
        },
        {
          "code": "import numpy as np\n# Create two generators with seed 7 and one with seed 8\nr1 = np.random.default_rng(7)\nr2 = np.random.default_rng(7)\nr3 = np.random.default_rng(8)\n\n# Draw normal samples and verify identical seeds yield identical streams\na = r1.normal(size=4)\nb = r2.normal(size=4)\nc = r3.normal(size=4)\nprint(np.array_equal(a, b))      # True — identical streams\nprint(np.array_equal(a, c))      # False — different seed",
          "lang": "python",
          "label": "same seed, same universe",
          "out": "True\nFalse"
        },
        {
          "note": {
            "t": "warn",
            "title": "Seed discipline in real projects",
            "text": "Record the seed next to your results (config file, git commit, MLflow param) — a result without its seed cannot be reproduced or debugged. And do not reuse one seed everywhere 'for consistency': different subsystems (splits, init, augmentation) each get their own seeded Generator, or they inherit correlated streams."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The distributions you will actually use"
        },
        {
          "table": {
            "head": [
              "Draw",
              "Call",
              "Where ML uses it"
            ],
            "rows": [
              [
                "uniform [0,1)",
                "<code>rng.random(n)</code>",
                "dropout masks, baseline sampling"
              ],
              [
                "normal μ,σ",
                "<code>rng.normal(mu, sigma, n)</code>",
                "weight init, noise injection, synthetic data"
              ],
              [
                "integers [lo, hi)",
                "<code>rng.integers(lo, hi, n)</code>",
                "splits, shuffling labels (testing!), simulation"
              ],
              [
                "choose k items",
                "<code>rng.choice(a, k, replace=False)</code>",
                "sampling rows, holdout sets"
              ],
              [
                "binomial n,p",
                "<code>rng.binomial(n, p, size)</code>",
                "A/B conversions, click models"
              ],
              [
                "poisson λ",
                "<code>rng.poisson(lam, size)</code>",
                "arrival counts — queues, servers, incidents"
              ],
              [
                "exponential λ",
                "<code>rng.exponential(1/lam, size)</code>",
                "time-between-events, survival analysis"
              ],
              [
                "shuffle / permute",
                "<code>rng.permutation(x)</code>",
                "epoch shuffling, permutation tests"
              ]
            ],
            "cap": "All draws come from ONE rng object — pass it around explicitly (or use rng.spawn()) instead of creating a new one per function."
          }
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(0)\n\nprint(\"conversions:\", rng.binomial(n=100, p=0.05, size=4))   # of 100 users\n# Sample Poisson arrival counts and Exponential waiting times\nprint(\"arrivals/hr:\", rng.poisson(lam=12, size=6))\nprint(\"waiting min:\", rng.exponential(scale=5, size=3).round(1))\n\n# Sample 3 unique words without replacement\nwords = np.array([\"cat\", \"dog\", \"emu\", \"fox\"])\nprint(rng.choice(words, size=3, replace=False))",
          "lang": "python",
          "label": "draws in action",
          "out": "conversions: [6 4 2 1]\narrivals/hr: [13 16 16 14 16 10]\nwaiting min: [0.2 0.7 5.2]\n['dog' 'fox' 'emu']"
        },
        {
          "h": "choice, shuffle, permutation — sampling data safely"
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(11)\n\nX = np.arange(100).reshape(20, 5)          # 20 samples, 5 features\nidx = rng.permutation(len(X))              # shuffled copy of positions\ncut = int(0.8 * len(X))\n\n# Slice permuted indices for an 80/20 train/validation split\ntrain_idx, val_idx = idx[:cut], idx[cut:]\nprint(\"train:\", train_idx[:5], \"...\", len(train_idx))\nprint(\"val  :\", val_idx)\n\nshuffled = X[rng.permutation(len(X))]      # fancy index → COPY\nprint(\"X untouched:\",\n      np.array_equal(X, np.arange(100).reshape(20, 5)))",
          "lang": "python",
          "label": "split a dataset WITHOUT pandas",
          "out": "train: [18  2 15  9  8] ... 16\nval  : [10  7 16 14]\nX untouched: True"
        },
        {
          "note": {
            "t": "info",
            "title": "shuffle vs permutation",
            "text": "<code>rng.shuffle(x)</code> scrambles x IN PLACE (careful with views!) and returns None; <code>rng.permutation(x)</code> returns a shuffled copy and leaves x alone. In pipelines prefer <code>permutation</code> — the copy is cheap insurance against the view bugs from lesson 2."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why the normal distribution is everywhere"
        },
        {
          "math": "f(x) \\;=\\; \\frac{1}{\\sigma\\sqrt{2\\pi}}\\; e^{-\\frac{(x-\\mu)^{2}}{2\\sigma^{2}}}",
          "mcap": "The normal (Gaussian) density. By the Central Limit Theorem (Statistics chapter), sums of many small independent effects — measurement noise, daily returns, average user behaviour — land near this shape, which is why 'sample from N(0, 1)' is the default noise in ML."
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(3)\n\n# Sample 1,000,000 uniform 2D coordinates in [0, 1)^2\nn = 1_000_000\nx = rng.random(n)                 # points in [0,1)²\ny = rng.random(n)\ninside = (x**2 + y**2) <= 1.0     # inside the quarter circle?\n\n# Scale quarter-circle hit rate by 4 to estimate pi\npi_est = 4 * inside.mean()\nprint(\"π ≈\", round(float(pi_est), 4))\nprint(\"error :\", round(abs(pi_est - 3.14159265), 4))\nprint(\"hits  :\", int(inside.sum()), \"/\", n)",
          "lang": "python",
          "label": "Monte Carlo π — randomness becomes an estimator",
          "out": "π ≈ 3.1409\nerror : 0.0006\nhits  : 785237 / 1000000"
        },
        {
          "p": "This is the Monte-Carlo method in miniature (Probability chapter goes deeper): sample massively, average the indicator, and the law of large numbers converts randomness into an estimate whose error shrinks like 1/√n. The same pattern powers dropout, bootstrap confidence intervals and stochastic gradient descent itself."
        },
        {
          "note": {
            "t": "danger",
            "title": "Never use numpy randomness for security",
            "text": "Tokens, API keys and passwords must come from the <code>secrets</code> module (cryptographically secure). numpy's Generator is designed for speed and reproducibility — both are failures for security: fast to predict, identical across runs."
          }
        },
        {
          "iq": [
            {
              "q": "Why does everyone say <code>np.random.seed</code> is legacy?",
              "a": "It seeds one hidden global generator shared by the whole process — libraries and notebooks silently share and advance it, so runs interfere and reproducibility breaks. The Generator API (<code>default_rng</code>) keeps each stream an explicit object you own and pass around."
            },
            {
              "q": "How do you make a train/val split reproducible?",
              "a": "Create <code>rng = np.random.default_rng(seed)</code> with a recorded seed, permute indices with <code>rng.permutation(n)</code>, and slice. Same seed → identical split on any machine, any day."
            },
            {
              "q": "<code>rng.integers(1, 7, size=1)</code> simulates what, exactly?",
              "a": "A fair six-sided die: the low bound is inclusive, the high bound EXCLUSIVE — so values 1..6. Forgetting the exclusive high bound is the classic off-by-one when simulating ranges."
            },
            {
              "q": "What does the Monte-Carlo π experiment demonstrate beyond the number?",
              "a": "That a deterministic expectation (area ratio) can be estimated by averaging random indicators, with error shrinking as 1/√n — the foundation of bootstrap CIs, A/B simulation and stochastic optimisation."
            },
            {
              "q": "shuffle or permutation for a DataLoader-style epoch shuffle — and why?",
              "a": "<code>rng.permutation</code> (or permutation of indices then fancy-index): it leaves the original dataset untouched. <code>shuffle</code> mutates in place, which corrupts the dataset if any view or repeated reference exists."
            }
          ]
        },
        {
          "hw": [
            "Simulate 10,000 rolls of two dice with one rng; estimate P(sum = 7) and compare with the exact 6/36; then repeat with a different seed and confirm the estimates agree to two decimals.",
            "Write <code>bootstrap_mean(x, n_boot, rng)</code>: resample x with replacement n_boot times via <code>rng.choice</code>, return the 2.5/97.5 percentiles of the bootstrap means, and report the CI for a 1,000-point sample — seeding everything."
          ]
        }
      ],
      "check": [
        "A function recreates a generator with seed 7 on every call. What happens to its first draw?",
        "It repeats",
        "It advances between calls",
        "The state restarts each time. Pass a generator in to draw a reproducible sequence across calls.",
        0
      ],
      "quiz": [
        "Random Numbers",
        [
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "A pseudorandom generator produces a sequence reproducible under the same algorithm, state and operations.",
          "An ndarray stores indexed elements. dtype controls representation, range and bytes per element."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "2": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Nearest neighbours under a memory budget",
      "definition": "Blockwise search compares a query to groups of candidates and retains the best match across groups.",
      "blocks": [
        {
          "p": "Find the nearest catalogue item for each query. Direct broadcasting creates an intermediate with shape queries × items × dimensions. At 1000 × 10000 × 128 in float32 that is 5.12 GB just for the differences. Keep only a block of candidates at a time."
        },
        {
          "flow": [
            [
              "Queries",
              "2 points × 2 features"
            ],
            [
              "Block",
              "At most 2 items"
            ],
            [
              "Reduce",
              "Best squared distance"
            ],
            [
              "Merge",
              "Best index so far"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Expand the square of the distance into ‖q‖² + ‖x‖² − 2q·x. The query norms form a column and the item norms a row. Broadcasting adds them to a two-dimensional matrix. There is no need for a square root because it preserves ordering."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "numpy"
        },
        {
          "code": "import numpy as np\n# Query points Q and database points X in 2D space\nQ = np.array([[1., 0.], [4., 4.]])\nX = np.array([[0., 0.], [2., 1.], [4., 3.]])\n# Track best squared distance and nearest index per query across chunks\nbest = np.full(len(Q), np.inf)\nindex = np.full(len(Q), -1)\nsize = 2\n# Iterate over X in chunks of size 2 to bound peak memory\nfor offset in range(0, len(X), size):\n    B = X[offset:offset+size]\n    # Compute pairwise squared distances via ||q||^2 + ||b||^2 - 2 q.b\n    D = (Q*Q).sum(1)[:,None] + (B*B).sum(1) - 2*Q@B.T\n    j = D.argmin(1)\n    values = D[np.arange(len(Q)), j]\n    # Update running nearest neighbor where the current chunk improves on best\n    update = values < best\n    best[update] = values[update]\n    index[update] = offset + j[update]\n# Cross-check chunked result against full unchunked pairwise distances\nref = ((Q[:,None] - X)**2).sum(2).argmin(1)\nassert np.array_equal(index, ref)\nprint(index.tolist(), best.tolist())",
          "lang": "python",
          "label": "lab_numpy.py",
          "out": "[0, 2] [1.0, 1.0]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Compare the block method with direct subtraction on a tiny fixture. Floating-point cancellation can make the expansion inaccurate when coordinates are large and differences are small. Clipping tiny negative results helps before a square root but cannot recover lost precision. Recheck close finalists by direct subtraction in higher precision."
        },
        {
          "task": "Set the block size to one and append another copy of item zero. Which copy wins a tie?",
          "solution": "The first. argmin picks the first local minimum and strict improvement protects earlier blocks. Using ≤ would change tie behaviour across blocks."
        },
        {
          "bridge": "linalg:3",
          "name": "Dot Product",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "NumPy",
        "blocking",
        "pairwise distance"
      ],
      "check": [
        "Which temporary shrinks when you halve block size?",
        "The query-by-block distance matrix",
        "The original query matrix",
        "Blocking limits candidate columns processed at once. Query storage stays fixed.",
        1
      ],
      "quiz": [
        "Nearest neighbours under a memory budget",
        [
          "Blockwise search compares a query to groups of candidates and retains the best match across groups.",
          "Broadcasting aligns trailing dimensions, expanding dimensions of length one conceptually to match.",
          "A pseudorandom generator produces a sequence reproducible under the same algorithm, state and operations."
        ],
        0
      ],
      "transfer": [
        "A (4,1) prediction minus a (4,) target silently produces how many residuals?",
        "Align dimensions from the right.",
        16.0,
        "The implicit shapes are (4,1) and (1,4). Reshape the target to (4,1) and assert shape equality before averaging."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to np.array and call it before binding Q. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.full and call it before binding best. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.full and call it before binding index. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate 2 before assigning size. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Bind offset to each item of range(0, len(X), size). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Evaluate the arguments to ((Q[:, None] - X) ** 2).sum(2).argmin and call it before binding ref. Check the returned type. A function that mutates in place may return None.",
          "21": "The invariant is np.array_equal(index, ref). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate X[offset:offset + size] before assigning B. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Compute (Q * Q).sum(1)[:, None] + (B * B).sum(1) and 2 * Q @ B.T before applying Sub. Track units or tensor dimensions, then write the result beside D.",
          "13": "Evaluate the arguments to D.argmin and call it before binding j. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate D[np.arange(len(Q)), j] before assigning values. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate values < best before assigning update. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Evaluate values[update] before assigning best[update]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Compute offset and j[update] before applying Add. Track units or tensor dimensions, then write the result beside index[update]."
        }
      }
    }
  ]
});
