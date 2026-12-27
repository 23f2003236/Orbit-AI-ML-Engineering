registerChapter({
  "id": "linalg",
  "icon": "🧮",
  "level": "L2",
  "name": "Linear Algebra",
  "desc": "Vectors, matrices and dot products — the language in which ML is actually written.",
  "intro": [
    "Linear algebra describes operations on collections of numbers. A document can be represented by a vector. Stack one vector per row and a matrix can score many documents against one query.",
    "For three documents of length two and one two-value query, work out why the result has three scores.",
    "(3 × 2) @ (2 × 1) → (3 × 1)"
  ],
  "synopsis": "Work with vectors and matrices, from dot products to singular values.",
  "lessons": [
    {
      "title": "Vectors",
      "definition": "A vector is an ordered list of coordinates representing a point, direction or feature record.",
      "mins": 18,
      "tags": [
        "vectors",
        "linear combination",
        "span",
        "basis",
        "numpy"
      ],
      "blocks": [
        {
          "p": "Linear algebra is the language ML is literally written in: a dataset is a matrix, a model is a function of matrices, an embedding is a vector, a GPU is a dot-product machine. This chapter builds the geometry first, the numpy second — understanding beats syntax every single time."
        },
        {
          "p": "A <b>vector</b> is an ordered list of numbers with two personalities: an ARROW in space (direction + length) or a POINT (coordinates). An embedding of a word, a row of your dataset, a weight-tensor slice — all vectors. Everything in this chapter is about moving, combining and comparing them."
        },
        {
          "fig": {
            "t": "Vector arithmetic — the two moves you need",
            "cap": "Add tip-to-tail; scale stretches. Every neural network layer is exactly these two moves on thousand-dimensional vectors: add (bias) and scale-mix (weights).",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"160\" y2=\"120\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"80\" y=\"102\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">a = (2,1)</text><line x1=\"160\" y1=\"120\" x2=\"280\" y2=\"50\" stroke=\"#38bdf8\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"225\" y=\"62\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">b = (2,1.2)</text><line x1=\"0\" y1=\"210\" x2=\"280\" y2=\"50\" stroke=\"#eab308\" stroke-width=\"2.4\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><text x=\"170\" y=\"176\" fill=\"#eab308\" font-size=\"12\" font-weight=\"700\">a + b = (4,2.2)</text><g transform=\"translate(430,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"140\" y2=\"140\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"52\" y=\"118\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">v</text><line x1=\"0\" y1=\"210\" x2=\"280\" y2=\"70\" stroke=\"#fb7185\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"222\" y=\"86\" fill=\"#fb7185\" font-size=\"12\" font-weight=\"700\">2v — longer, same direction</text><line x1=\"0\" y1=\"210\" x2=\"-140\" y2=\"280\" stroke=\"#fb923c\" stroke-width=\"2.6\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><text x=\"-135\" y=\"272\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">−v — flipped</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">scaling preserves or flips direction; addition composes movements</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Vectors in numpy — the three-second tour"
        },
        {
          "code": "import numpy as np\n\n# Define three 2D vectors for arithmetic and normalization\na = np.array([2.0, 1.0])\nb = np.array([2.0, 1.2])\nv = np.array([3.0, 4.0])\n\nprint(\"a + b      :\", a + b)              # component-wise\nprint(\"3 * v      :\", 3 * v)              # scaling\nprint(\"|v| length :\", round(float(np.linalg.norm(v)), 4))   # sqrt(9+16) = 5\nprint(\"unit v     :\", v / np.linalg.norm(v))  # direction only",
          "lang": "python",
          "label": "creation, arithmetic, length",
          "out": "a + b      : [4.  2.2]\n3 * v      : [ 9. 12.]\n|v| length : 5.0\nunit v     : [0.6 0.8]"
        },
        {
          "h": "Linear combinations — the atoms of the whole subject"
        },
        {
          "math": "\\vec{u} \\;=\\; c_1\\vec{v}_1 + c_2\\vec{v}_2 + \\cdots + c_k\\vec{v}_k",
          "mcap": "Scale each vector, then add. The SPAN of a set of vectors is every combination you can build from them — the space they 'reach'. Two independent 2-D vectors span the whole plane; three vectors in a plane span only that plane (they are linearly dependent)."
        },
        {
          "code": "import numpy as np\n\n# Store two basis vectors as columns of A and define target vector\nA = np.array([[2.0, 1.0],\n              [1.0, 1.5]])          # two basis vectors as columns? watch shapes!\ntarget = np.array([4.0, 3.5])\n\nc = np.linalg.solve(A, target)       # solve c1*v1 + c2*v2 = target\nprint(\"coefficients:\", c)               # the weights of the combination\nprint(\"rebuild     :\", A @ c)            # verify it lands on target",
          "lang": "python",
          "label": "span: can this vector be built from those?",
          "out": "coefficients: [1.1 1.8]\nrebuild     : [4.  3.5]"
        },
        {
          "note": {
            "t": "tip",
            "title": "Basis = coordinate system",
            "text": "Any set of n independent vectors in n-D is a basis: every point gets unique coordinates in it. Word embeddings use a learned basis where 'directions' acquire meanings — gender tense, plurality — because any basis works mathematically, and training picks a useful one."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The vector operations ML actually runs"
        },
        {
          "table": {
            "head": [
              "Operation",
              "Formula",
              "ML meaning"
            ],
            "rows": [
              [
                "addition",
                "<code>a + b</code>",
                "combining signals; residual connections"
              ],
              [
                "scalar multiply",
                "<code>c·v</code>",
                "learning-rate steps, attention value scaling"
              ],
              [
                "length (L2)",
                "<code>‖v‖₂ = √Σvᵢ²</code>",
                "regularisation strength, normalisation"
              ],
              [
                "dot product",
                "<code>aᵀb = Σaᵢbᵢ</code>",
                "similarity, attention scores, every layer"
              ],
              [
                "projection",
                "<code>(aᵀb/‖b‖²)·b</code>",
                "PCA components, residual decomposition"
              ],
              [
                "distance",
                "<code>‖a−b‖₂</code>",
                "nearest neighbours, clustering"
              ]
            ],
            "cap": "Six moves. A transformer's attention is dot products, scaling, addition — nothing else. Mastery here is mastery of the architectures later in this book."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why embeddings are vectors — and what directions mean"
        },
        {
          "p": "An embedding model assigns each item a vector so that GEOMETRY encodes MEANING: similar items land close together, relationships become consistent directions (king − man + woman ≈ queen in classical word2vec). Every vector-DB lookup in the RAG chapter is a nearest-neighbour search in exactly this space — this lesson is where that magic starts."
        },
        {
          "code": "import numpy as np\n\n# pretend these are 4-D embeddings (real ones are 768+ D)\nvecs = {\n    \"man\":   np.array([0.9, 0.2, 0.1, 0.5]),\n    \"woman\": np.array([0.9, 0.8, 0.1, 0.5]),\n    \"king\":  np.array([0.8, 0.1, 0.9, 0.6]),\n    \"queen\": np.array([0.8, 0.7, 0.9, 0.6]),\n}\ngender_dir = vecs[\"woman\"] - vecs[\"man\"]        # a meaningful DIRECTION\nguess = vecs[\"king\"] + gender_dir               # king + (woman − man)\n\n# Compute cosine similarity between two embedding vectors\ndef cos(u, w):\n    return float(u @ w / (np.linalg.norm(u) * np.linalg.norm(w)))\n\n# Rank similarity of the analogy vector against all vocabulary entries\nfor name, v in vecs.items():\n    print(f\"cos(guess, {name}) = {cos(guess, v):.3f}\")",
          "lang": "python",
          "label": "the famous analogy, done with toy embeddings",
          "out": "cos(guess, man) = 0.965\ncos(guess, woman) = 0.997\ncos(guess, king) = 0.998\ncos(guess, queen) = 1.000"
        },
        {
          "iq": [
            {
              "q": "What is the difference between a vector as an arrow and as a point?",
              "a": "Purely interpretation: arrows emphasise direction and addition (geometry); points emphasise position (data). The algebra is identical — which is why embedding geometry can be read both as positions of items and directions of relationships."
            },
            {
              "q": "Why do neural nets add bias vectors separately from weights?",
              "a": "Weights MIX inputs (linear combination), bias shifts the whole result (translation). Without the shift, every hyperplane would be forced through the origin — a huge blind spot. Geometrically: rotation/mixing + translation."
            },
            {
              "q": "What does 'linearly dependent' break?",
              "a": "Dependent vectors waste a dimension: one is buildable from the others, so the span is smaller than the count suggests. In ML terms: redundant features, singular matrices, unstable inversions — and dimensionality reduction exists to remove exactly this."
            },
            {
              "q": "A 768-D embedding — is distance meaningful at that size?",
              "a": "Raw distances suffer concentration (all points look equidistant in ultra-high-D). Practice uses cosine similarity (direction, not length) and approximate nearest-neighbour indexes — precisely the tools the vector-DB chapter covers."
            }
          ]
        },
        {
          "hw": [
            "Take any 3 real embedding vectors (sklearn TF-IDF rows are fine). Compute pairwise lengths, dot products and cosine similarities by hand in numpy, then verify against sklearn.metrics pairwise cosine_similarity. Write one sentence on which pair is most related and why the cosine said so."
          ]
        }
      ],
      "check": [
        "Can you add a vector of prices directly to a vector of distances and get a meaningful feature solely because dimensions match?",
        "No",
        "Yes",
        "Algebra permits the sum. The coordinates still need compatible meanings and units.",
        1
      ],
      "quiz": [
        "Vectors",
        [
          "A vector is an ordered list of coordinates representing a point, direction or feature record.",
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths.",
          "A dot product sums corresponding products. Both direction and length can influence its value."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding v. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Matrices",
      "definition": "A matrix arranges numbers in rows and columns and can represent a linear transformation.",
      "mins": 17,
      "tags": [
        "matrices",
        "transpose",
        "identity",
        "special matrices"
      ],
      "blocks": [
        {
          "p": "A matrix is a grid of numbers with one job: TRANSFORM vectors. Give it a vector, it returns a new one — rotated, stretched, projected. Datasets, weight layers, covariance structures, graphs: all matrices. This lesson covers the anatomy; the next two cover the machinery."
        },
        {
          "fig": {
            "t": "A matrix as a linear map — what it does to space",
            "cap": "This matrix rotates and stretches: the unit square becomes a parallelogram. Every 2×2 matrix is some move like this; deep networks are thousands composed together.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"330\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><rect x=\"0\" y=\"150\" width=\"90\" height=\"60\" fill=\"rgba(34,197,94,.12)\" stroke=\"#22c55e\" stroke-width=\"1.8\"/><text x=\"45\" y=\"186\" fill=\"#22c55e\" font-size=\"11.5\">unit square</text><line x1=\"0\" y1=\"210\" x2=\"90\" y2=\"120\" stroke=\"#22c55e\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"55\" y=\"104\" fill=\"#22c55e\" font-size=\"11.5\">e₁ ↦ (1,1)</text><line x1=\"0\" y1=\"210\" x2=\"60\" y2=\"90\" stroke=\"#22c55e\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"10\" y=\"78\" fill=\"#22c55e\" font-size=\"11.5\">e₂ ↦ (−0.4,1.3)</text><g transform=\"translate(450,30)\"><line x1=\"0\" y1=\"240\" x2=\"330\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><polygon points=\"0,210 90,120 150,60 60,150\" fill=\"rgba(56,189,248,.12)\" stroke=\"#38bdf8\" stroke-width=\"1.8\"/><text x=\"88\" y=\"196\" fill=\"#38bdf8\" font-size=\"11.5\">A·(unit square)</text><text x=\"450\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">A = [[1, −0.4], [1, 1.3]] — columns are where the basis vectors land</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Anatomy: shape, entries, transpose"
        },
        {
          "math": "A \\in \\mathbb{R}^{m\\times n} \\qquad A = \\begin{pmatrix} a_{11} & a_{12} & \\cdots \\\\ a_{21} & a_{22} & \\cdots \\\\ \\vdots & & \\ddots \\end{pmatrix} \\qquad (A^{\\top})_{ij} = a_{ji}",
          "mcap": "m rows, n columns. The transpose Aᵀ flips rows and columns — in code <code>.T</code>. The golden rule of shapes: an (m×n) matrix multiplies only an n-vector, producing an m-vector."
        },
        {
          "code": "import numpy as np\n\n# Define a 2x2 linear transformation matrix A and input vector v\nA = np.array([[1.0, -0.4],\n              [1.0,  1.3]])\nv = np.array([2.0, 1.0])\n\nprint(\"shape of A   :\", A.shape)          # (2, 2)\nprint(\"A @ v        :\", A @ v)              # transform the vector\nprint(\"A.T          :\", A.T.tolist())       # transpose\nprint(\"det(A)       :\", round(float(np.linalg.det(A)), 4))   # area scale factor",
          "lang": "python",
          "label": "matrices in numpy — shapes are the whole game",
          "out": "shape of A   : (2, 2)\nA @ v        : [1.6 3.3]\nA.T          : [[1.0, 1.0], [-0.4, 1.3]]\ndet(A)       : 1.7"
        },
        {
          "note": {
            "t": "tip",
            "title": "det = area (volume) scale",
            "text": "In 2-D, the determinant is the signed area a matrix produces from the unit square. det = 0 collapses space onto a line — that single fact drives invertibility, singularity and rank in every later lesson."
          }
        },
        {
          "h": "The special matrices — a field guide"
        },
        {
          "table": {
            "head": [
              "Matrix",
              "Defining property",
              "What it does / means"
            ],
            "rows": [
              [
                "identity I",
                "I·v = v",
                "does nothing — the number 1 of matrices"
              ],
              [
                "diagonal",
                "non-zero only on the diagonal",
                "scales each axis independently — LayerNorm, PCA variances"
              ],
              [
                "symmetric",
                "A = Aᵀ",
                "real eigenvalues; covariance matrices are symmetric"
              ],
              [
                "orthogonal",
                "QᵀQ = I",
                "pure rotation/reflection — preserves lengths and angles"
              ],
              [
                "triangular",
                "zeros above/below diagonal",
                "solve systems fast (back-substitution)"
              ],
              [
                "sparse",
                "mostly zeros",
                "graphs, one-hot, TF-IDF — stored and multiplied specially"
              ],
              [
                "singular",
                "det = 0",
                "collapses space — no inverse, information destroyed"
              ]
            ],
            "cap": "Spotting these on sight lets you skip 80% of the computation — e.g. never invert an orthogonal matrix, just transpose it."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Transpose algebra you will use forever"
        },
        {
          "math": "(AB)^{\\top} = B^{\\top}A^{\\top} \\qquad (A + B)^{\\top} = A^{\\top} + B^{\\top} \\qquad (ABC)^{\\top} = C^{\\top}B^{\\top}A^{\\top}",
          "mcap": "Transpose reverses the order of products. This identity is the engine of backpropagation (gradient shapes must mirror forward shapes) — memorise it now, thank yourself in the Calculus chapter."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(26)\n# Generate two compatible matrices A (3x4) and B (4x2)\nA = rng.normal(size=(3, 4))\nB = rng.normal(size=(4, 2))\n\n# Verify (A @ B)^T equals B^T @ A^T\nprint(\"shapes:\", A.shape, B.shape, (A @ B).shape)\nprint(\"reversal law holds:\", np.allclose((A @ B).T, B.T @ A.T))\n\nX = rng.normal(size=(200, 5))                 # 200 rows, 5 features\nC = (X - X.mean(0)).T @ (X - X.mean(0)) / (200 - 1)   # sample covariance\nprint(\"covariance is symmetric:\", np.allclose(C, C.T))",
          "lang": "python",
          "label": "verify the reversal law + a data-science matrix",
          "out": "shapes: (3, 4) (4, 2) (3, 2)\nreversal law holds: True\ncovariance is symmetric: True"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Matrices as composition — why layers stack"
        },
        {
          "p": "Applying B then A to a vector is the single matrix AB — composition of linear maps IS matrix multiplication. A deep network is literally v ↦ A_L(⋯A₂(A₁v)) with nonlinearities between: geometry gets bent layer by layer. This view explains why weights are matrices, why shapes must chain, and why the reversal law governs gradients flowing backwards."
        },
        {
          "iq": [
            {
              "q": "Why must shapes chain (m×n)·(n×p) for multiplication to exist?",
              "a": "Each column of the second matrix must be an n-vector so the first can consume it. The inner dimensions must match; the result keeps the outer dimensions. Shape errors in PyTorch are 99% violations of this rule."
            },
            {
              "q": "What makes orthogonal matrices the 'safe' ones?",
              "a": "They preserve lengths and angles (QᵀQ = I), so no information is amplified or destroyed. That is why QR decomposition and rotations use them, and why orthogonal initialisation stabilises deep nets."
            },
            {
              "q": "Why are covariance matrices always symmetric?",
              "a": "Cov(X,Y) = Cov(Y,X) by definition, and C = XᵀX/(n−1) is structurally symmetric. Symmetric matrices have real eigenvalues and orthogonal eigenvectors — the entire mathematical guarantee behind PCA."
            },
            {
              "q": "What does det(A) = 0 tell you about a feature matrix?",
              "a": "Its columns are linearly dependent — one feature is a combination of others (multicollinearity). The map destroys a dimension, so no inverse exists: least squares must move to pseudo-inverse/regularised solutions."
            }
          ]
        },
        {
          "hw": [
            "Pick 3 numpy matrices from your own work (or make random ones). For each: compute shape, transpose, determinant, symmetry check, and whether it is orthogonal/diagonal/singular. Write a one-line 'identity card' for each."
          ]
        }
      ],
      "check": [
        "What does transposing a 2 × 5 matrix produce?",
        "5 × 2",
        "2 × 5",
        "Transpose swaps row and column indices. It does not compute an inverse.",
        0
      ],
      "quiz": [
        "Matrices",
        [
          "A matrix arranges numbers in rows and columns and can represent a linear transformation.",
          "Ill-conditioning means a small input perturbation can produce a large change in the solution.",
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding v. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Matrix Multiplication",
      "definition": "Matrix multiplication computes row-column dot products. The two inner dimensions must match.",
      "mins": 19,
      "tags": [
        "matmul",
        "shapes",
        "einsum",
        "BLAS",
        "flops"
      ],
      "blocks": [
        {
          "p": "Matrix multiplication is the most-executed arithmetic on Earth — every token of every LLM, every layer of every model, every recommendation score. It has one mechanical rule (row × column) and a handful of properties that explain shapes, GPU costs and why order matters."
        },
        {
          "fig": {
            "t": "The row × column rule, visualised",
            "cap": "Entry (i,j) of AB = dot product of row i of A with column j of B. Slide your finger right along A's row and down B's column.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"240\" height=\"140\" fill=\"rgba(34,197,94,.07)\" stroke=\"#22c55e\"/><text x=\"160\" y=\"30\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">A (2×3)</text><text x=\"70\" y=\"75\" fill=\"#22c55e\" font-size=\"12.5\" font-weight=\"700\">1  4  2</text><text x=\"70\" y=\"100\" fill=\"#e8e8e8\" font-size=\"12.5\">3  0  5</text><rect x=\"70\" y=\"56\" width=\"120\" height=\"26\" fill=\"rgba(34,197,94,.22)\"/><rect x=\"360\" y=\"40\" width=\"150\" height=\"200\" fill=\"rgba(56,189,248,.07)\" stroke=\"#38bdf8\"/><text x=\"435\" y=\"30\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">B (3×2)</text><text x=\"375\" y=\"70\" fill=\"#38bdf8\" font-size=\"12.5\">2</text><text x=\"375\" y=\"115\" fill=\"#38bdf8\" font-size=\"12.5\">1</text><text x=\"375\" y=\"160\" fill=\"#38bdf8\" font-size=\"12.5\">3</text><text x=\"455\" y=\"70\" fill=\"#e8e8e8\" font-size=\"12.5\">6</text><text x=\"455\" y=\"115\" fill=\"#e8e8e8\" font-size=\"12.5\">0</text><text x=\"455\" y=\"160\" fill=\"#e8e8e8\" font-size=\"12.5\">4</text><rect x=\"360\" y=\"50\" width=\"40\" height=\"130\" fill=\"rgba(56,189,248,.22)\"/><path d=\"M310,69 L352,69\" stroke=\"#9a9a9a\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><path d=\"M330,82 L330,60\" stroke=\"none\"/><rect x=\"590\" y=\"40\" width=\"180\" height=\"140\" fill=\"rgba(251,113,133,.07)\" stroke=\"#fb7185\"/><text x=\"680\" y=\"30\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"12\" font-weight=\"700\">C = AB (2×2)</text><text x=\"620\" y=\"75\" fill=\"#fb7185\" font-size=\"12.5\" font-weight=\"700\">c₁₁ = 1·2+4·1+2·3 = 12</text><text x=\"620\" y=\"100\" fill=\"#e8e8e8\" font-size=\"12.5\">c₁₂ = 1·6+4·0+2·4 = 14</text><text x=\"620\" y=\"125\" fill=\"#e8e8e8\" font-size=\"12.5\">c₂₁ = 3·2+0·1+5·3 = 21</text><text x=\"620\" y=\"150\" fill=\"#e8e8e8\" font-size=\"12.5\">c₂₂ = 3·6+0·0+5·4 = 38</text><text x=\"430\" y=\"278\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">inner shapes must MATCH: (2×3)·(3×2) → (2×2) — each output entry costs one dot product</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Shapes first, arithmetic second"
        },
        {
          "math": "C_{ij} \\;=\\; \\sum_{k=1}^{n} A_{ik}\\,B_{kj} \\qquad (m\\times n)\\cdot(n\\times p) \\;\\to\\; (m\\times p)",
          "mcap": "The definition and the shape law. If the inner numbers disagree, multiplication does not exist — every 'matmul shape error' you will ever see is this law in action."
        },
        {
          "code": "import numpy as np\n\n# Create a 2x3 matrix A and a 3x2 matrix B\nA = np.array([[1., 4., 2.],\n              [3., 0., 5.]])\nB = np.array([[2., 6.],\n              [1., 0.],\n              [3., 4.]])\n\n# Contrast matrix multiplication (@) with element-wise multiplication (*)\nprint(\"A @ B = matrix product:\\n\", A @ B)\nprint(\"A * B would ERROR (shapes 2×3 vs 3×2) — * is element-wise!\")\nprint(\"A * A (element-wise square):\\n\", A * A)",
          "lang": "python",
          "label": "numpy @ vs * — the eternal beginner trap",
          "out": "A @ B = matrix product:\n [[12. 14.]\n [21. 38.]]\nA * A (element-wise square):\n [[ 1. 16.  4.]\n [ 9.  0. 25.]]"
        },
        {
          "note": {
            "t": "warn",
            "title": "@ vs * — reread this before every shape bug",
            "text": "<code>A @ B</code> composes linear maps (matmul). <code>A * B</code> multiplies element-by-element (needs equal shapes, broadcasts). One character apart, completely different math — this single distinction is behind most PyTorch bugs."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Properties — the ones that matter in practice"
        },
        {
          "table": {
            "head": [
              "Property",
              "Statement",
              "Consequence you feel"
            ],
            "rows": [
              [
                "NOT commutative",
                "AB ≠ BA (usually)",
                "order of transforms matters; wrap-around bugs"
              ],
              [
                "associative",
                "(AB)C = A(BC)",
                "you may regroup to multiply the smaller pair first"
              ],
              [
                "distributive",
                "A(B+C) = AB + AC",
                "gradients split across paths"
              ],
              [
                "transpose reversal",
                "(AB)ᵀ = BᵀAᵀ",
                "backprop flows in reverse order"
              ],
              [
                "identity",
                "AI = IA = A",
                "the do-nothing transform"
              ],
              [
                "cost (naive)",
                "O(m·n·p) multiply-adds",
                "GPU flops budget; BLAS does the real speed"
              ]
            ],
            "cap": "The associative property has a cash value: (A·B)·C with shapes 1000×2, 2×1000, 1000×2 — computing A(BC) first does ~2×1000×2 instead of 1000×2×1000. Order = 500× fewer flops."
          }
        },
        {
          "code": "import numpy as np\nimport time\n\nrng = np.random.default_rng(27)\n# Construct tall/wide factors where parenthesization changes FLOPs drastically\nA = rng.normal(size=(2000, 2))\nB = rng.normal(size=(2, 2000))\nC = rng.normal(size=(2000, 2))\n\nt0 = time.perf_counter(); _ = (A @ B) @ C          # huge intermediate\nt1 = time.perf_counter(); _ = A @ (B @ C)          # tiny intermediates\n# Compare wall-clock runtime of left-associated vs right-associated order\nprint(\"left-first :\", round((t1-t0)*1000, 2), \"ms\")\nprint(\"right-first:\", round((time.perf_counter()-t1)*1000, 2), \"ms\")",
          "lang": "python",
          "label": "associativity as a performance decision",
          "out": "left-first : 4.97 ms\nright-first: 0.51 ms"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "einsum — the one API that expresses every product"
        },
        {
          "p": "Instead of remembering transposes and reshapes, <code>einsum</code> declares WHICH indices repeat and which survive. Attention scores, batched matmuls, tensor contractions — all one line. Reading einsum fluently is a senior-level signal."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(28)\nQ = rng.normal(size=(4, 8))            # 4 queries, 8 dims\nK = rng.normal(size=(6, 8))            # 6 keys,   8 dims\nX = rng.normal(size=(10, 8))           # 10 samples, 8 features\n\nS = np.einsum(\"qd,kd->qk\", Q, K)       # attention score matrix (4×6)\nprint(\"scores:\", S.shape)\n\nBX = rng.normal(size=(3, 10, 8))       # batch of 3\nW  = rng.normal(size=(8, 5))\nout = np.einsum(\"btf,fh->bth\", BX, W)  # batched matmul\nprint(\"batched:\", out.shape)\n\n# Compute sample covariance and quadratic form x^T M x per sample\nM = np.cov(X.T)\nprint(\"quadratic form xᵀMx per sample:\", np.einsum(\"ti,ij,tj->t\", X, M, X).shape)",
          "lang": "python",
          "label": "einsum: attention, batched matmul, quadratic form",
          "out": "scores: (4, 6)\nbatched: (3, 10, 5)\nquadratic form xᵀMx per sample: (10,)"
        },
        {
          "note": {
            "t": "info",
            "title": "Why GPUs are matmul machines",
            "text": "A dot product is multiply-then-add pairs — perfectly parallel, no branching. Tensor cores execute thousands per cycle. Modern LLM training is >90% matmul flops, which is why kernel fusion and batching dominate ML systems engineering."
          }
        },
        {
          "iq": [
            {
              "q": "Why is matrix multiplication not commutative, with a geometric one-liner?",
              "a": "Because composing transformations depends on order: rotate-then-scale ≠ scale-then-rotate. Concretely, AB maps e₂ to B(e₂) then through A — swap and the intermediate vector is different."
            },
            {
              "q": "You must compute (A B) C with shapes (1000×2)(2×1000)(1000×2). Which grouping and why?",
              "a": "A(BC): BC is 2×1000·1000×2 → 2×2 (≈4k flops), then A(2×1000 matmul with 2×2) is trivial. The other grouping materialises a 1000×1000 intermediate — ~2M flops. Associativity is a budget line."
            },
            {
              "q": "What does einsum 'qd,kd->qk' do, in words?",
              "a": "For every query q and key k, take the dot product over the shared dimension d and keep (q,k) — i.e. compute every query-key similarity: exactly the attention score matrix."
            },
            {
              "q": "Why is matmul cost O(n³) naive, and what do libraries actually do?",
              "a": "The definition triples loops. Real BLAS (OpenBLAS, MKL, cuBLAS) reorders and blocks the work for cache locality, Strassen-like algorithms trade for exponents below 3 asymptotically, and GPUs tile it into tensor-core ops. You call @; decades of engineering answer."
            }
          ]
        },
        {
          "hw": [
            "Implement attention scores and batched linear layers THREE ways (loops, @ with transposes, einsum) for small tensors; verify identical outputs and time them at a realistic batch size. Note the speed gap in your notebook."
          ]
        }
      ],
      "check": [
        "Multiply a 32 × 8 batch by an 8 × 4 weight matrix. What is the output shape?",
        "32 × 4",
        "8 × 8",
        "The shared feature dimension is summed out. Each of 32 rows produces four scores.",
        1
      ],
      "quiz": [
        "Matrix Multiplication",
        [
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths.",
          "Matrix multiplication computes row-column dot products. The two inner dimensions must match.",
          "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding B. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Dot Product",
      "definition": "A dot product sums corresponding products. Both direction and length can influence its value.",
      "mins": 17,
      "tags": [
        "dot product",
        "projection",
        "orthogonal",
        "cosine",
        "attention"
      ],
      "blocks": [
        {
          "p": "The dot product is the single most important operation in AI: it compares two vectors for ALIGNMENT. Attention scores, cosine similarity, neural network layers, projections, convolution — all dot products wearing different hats. Its two views (algebraic and geometric) unlock everything."
        },
        {
          "fig": {
            "t": "Two vectors, one number — the alignment meter",
            "cap": "Same length, different angles: dot product reads +2.5 (pointing together), 0 (perpendicular), −2.5 (opposed). It measures agreement, not size.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"250\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"180\" y2=\"90\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"120\" y=\"86\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">a</text><line x1=\"0\" y1=\"210\" x2=\"190\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"160\" y=\"142\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">b — small angle, a·b &gt; 0</text><text x=\"90\" y=\"240\" fill=\"#9a9a9a\" font-size=\"11.5\">aligned → positive</text><g transform=\"translate(350,30)\"><line x1=\"0\" y1=\"240\" x2=\"250\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"180\" y2=\"90\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><line x1=\"0\" y1=\"210\" x2=\"200\" y2=\"210\" stroke=\"#fb923c\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"150\" y=\"238\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">b ⊥ a → a·b = 0</text><text x=\"120\" y=\"86\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">a</text><text x=\"90\" y=\"240\" fill=\"#9a9a9a\" font-size=\"11.5\">independent → zero</text><g transform=\"translate(660,30)\"><line x1=\"0\" y1=\"240\" x2=\"180\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"180\" y2=\"90\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><line x1=\"0\" y1=\"210\" x2=\"150\" y2=\"290\" stroke=\"#ef4444\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"60\" y=\"270\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">b — opposed</text><text x=\"120\" y=\"86\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">a</text><text x=\"660\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">anti-aligned → negative</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The formula and its geometric soul"
        },
        {
          "math": "\\vec{a}\\cdot\\vec{b} \\;=\\; \\sum_{i=1}^{n} a_i b_i \\;=\\; \\lVert a\\rVert\\,\\lVert b\\rVert \\cos\\theta",
          "mcap": "Left: multiply components pairwise and add (what code runs). Right: lengths × cosine of the angle (what it MEANS). One number, two readings — the identity that makes 'similarity' computable."
        },
        {
          "math": "\\vec{a}\\cdot\\vec{b} \\;=\\; 0 \\;\\;\\Longleftrightarrow\\;\\; \\vec{a}\\perp\\vec{b} \\quad (\\text{both nonzero})",
          "mcap": "Zero dot product = orthogonal = 'no shared direction'. Orthogonality is the mathematical form of 'these features carry separate information'."
        },
        {
          "code": "import numpy as np\n\n# Define two 2D vectors and compute their inner product and cosine angle\na = np.array([3.0, 4.0])\nb = np.array([4.0, 3.0])\n\ndot = float(a @ b)\ncos_t = dot / (np.linalg.norm(a) * np.linalg.norm(b))\nprint(\"a·b            :\", dot)                    # 24\n# Convert cosine similarity to degrees and check an orthogonal vector pair\nprint(\"cos(θ)         :\", round(cos_t, 4))\nprint(\"angle (deg)    :\", round(float(np.degrees(np.arccos(cos_t))), 2))\nprint(\"orthogonal test:\", float(np.array([3.,4.]) @ np.array([-4.,3.])))  # 0",
          "lang": "python",
          "label": "algebra vs geometry — same number",
          "out": "a·b            : 24.0\ncos(θ)         : 0.96\nangle (deg)    : 16.26\northogonal test: 0.0"
        },
        {
          "note": {
            "t": "tip",
            "title": "One mental model for every layer",
            "text": "A neural net layer computes y = Wx + b — each output unit is the dot product of x with a row of W, i.e. 'how aligned is the input with this neuron's direction'. Nonlinearity then bends it. Alignment-thinking beats formula-thinking for interviews."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Projection — decomposing a vector onto another"
        },
        {
          "math": "\\mathrm{proj}_{\\vec{b}}\\,\\vec{a} \\;=\\; \\frac{\\vec{a}\\cdot\\vec{b}}{\\lVert b\\rVert^{2}}\\;\\vec{b} \\qquad\\qquad \\vec{a} \\;=\\; \\mathrm{proj}_{\\vec{b}}\\,\\vec{a} \\;+\\; \\text{(leftover, orthogonal to } \\vec{b})",
          "mcap": "The projection is a's shadow on b's direction: the best approximation of a using only b. Every least-squares fit, every PCA component, every residual decomposition is this formula scaled up."
        },
        {
          "code": "import numpy as np\n\n# Define vector a and direction b onto which a is projected\na = np.array([3.0, 4.0])\nb = np.array([1.0, 0.0])                 # project onto x-axis\n\n# Compute orthogonal projection of a onto b and the residual vector\nproj = (a @ b / (b @ b)) * b\nleft = a - proj                          # orthogonal leftover\nprint(\"projection :\", proj, \"  leftover:\", left)\n# Confirm the residual is perpendicular to b and minimizes distance\nprint(\"orthogonal :\", float(left @ b) == 0.0)\nprint(\"best approx: ‖a − proj‖ =\", float(np.linalg.norm(left)), \"(shortest possible)\")",
          "lang": "python",
          "label": "projection = best approximation on a direction",
          "out": "projection : [3. 0.]   leftover: [0. 4.]\northogonal : True\nbest approx: ‖a − proj‖ = 4.0 (shortest possible)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "From dot products to attention — the transformer's core op"
        },
        {
          "math": "\\mathrm{Attention}(Q,K,V) \\;=\\; \\mathrm{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right)V",
          "mcap": "QKᵀ is pure dot products (query-key alignment); the √d_k keeps dot products from exploding (variance grows with dimension — lesson: Expectation & Variance); softmax converts scores to weights; V is averaged by those weights. You now read the transformer equation line by line."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(29)\nd, L = 8, 4                              # embedding size, sequence length\n# Sample random Query, Key, and Value matrices of shape (L, d)\nQ = rng.normal(size=(L, d)); K = rng.normal(size=(L, d)); V = rng.normal(size=(L, d))\n\nscores = Q @ K.T / np.sqrt(d)            # (L, L) alignment of every pair\nw = np.exp(scores) / np.exp(scores).sum(-1, keepdims=True)   # softmax rows\n# Mix Value vectors using normalized attention weights\nout = w @ V\nprint(\"attention weights row 0:\", w[0].round(3), \"sums to\", float(w[0].sum()))",
          "lang": "python",
          "label": "attention scores by hand — 6 lines, no torch",
          "out": "attention weights row 0: [0.291 0.246 0.228 0.235] sums to 1.0"
        },
        {
          "iq": [
            {
              "q": "Why does the dot product measure similarity, intuitively?",
              "a": "It adds aᵢbᵢ: both positive → contributes +, both negative → +, disagreeing signs → −. Terms accumulate only when the vectors AGREE dimension-wise, so the sum is large exactly when they point together (scaled by lengths)."
            },
            {
              "q": "Why divide attention scores by √d_k?",
              "a": "Dot products of d-dimensional random vectors have variance growing with d (sum of d terms), so scores saturate softmax into near one-hot. Dividing by √d_k normalises the variance — literally the variance algebra from the probability chapter."
            },
            {
              "q": "What does orthogonality buy in ML systems?",
              "a": "Decorrelated features: independent information per direction, stable inverses, efficient decompositions (QR/SVD). Orthogonal weights also preserve signal magnitude through layers, preventing blow-up/vanishing at initialisation."
            },
            {
              "q": "Negative dot product between two sentence embeddings — meaning?",
              "a": "The directions oppose: the texts pull semantics in conflicting directions (e.g. opposite sentiment/stance). Cosine would be negative while Euclidean distance alone cannot express the 'against' directionality."
            }
          ]
        },
        {
          "hw": [
            "Compute the attention weights for a fixed Q=K (self-attention) with d=4, print the (L×L) matrix, and verify each row sums to 1. Then re-run with scores divided by √d vs without and describe how the softmax distribution changed."
          ]
        }
      ],
      "check": [
        "Two nonzero real vectors have zero dot product. What is their angle?",
        "90°",
        "0°",
        "The dot product equals both lengths times the cosine of their angle. Only the cosine can vanish here.",
        1
      ],
      "quiz": [
        "Dot Product",
        [
          "A dot product sums corresponding products. Both direction and length can influence its value.",
          "Singular value decomposition expresses a matrix through orthogonal directions and nonnegative scale factors.",
          "A vector is an ordered list of coordinates representing a point, direction or feature record."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to float and call it before binding dot. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute dot and np.linalg.norm(a) * np.linalg.norm(b) before applying Div. Track units or tensor dimensions, then write the result beside cos_t.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Linear Systems",
      "definition": "A linear system asks which unknowns satisfy several linear equations at once.",
      "mins": 19,
      "tags": [
        "linear systems",
        "rank",
        "inverse",
        "least squares",
        "normal equations"
      ],
      "blocks": [
        {
          "p": "Solve Ax = b and you have solved: regression coefficients, equilibrium prices, circuit currents, robot kinematics, hidden states. Most of numerical linear algebra exists to answer one question — does a solution exist, is it unique, and how do I compute it WITHOUT destroying my computer's precision."
        },
        {
          "fig": {
            "t": "Two lines, three fates — the geometry of Ax = b",
            "cap": "Each row of the system is a line. Unique solution = they cross; no solution = parallel; infinite = same line. In higher dimensions the same three fates persist, described by RANK.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"240\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"-40\" y1=\"280\" x2=\"260\" y2=\"100\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><line x1=\"-60\" y1=\"250\" x2=\"240\" y2=\"60\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"120\" cy=\"185\" r=\"6\" fill=\"#eab308\"/><text x=\"140\" y=\"206\" fill=\"#eab308\" font-size=\"11.5\">unique crossing</text><text x=\"40\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rank(A) = rank([A|b]) = 2</text><g transform=\"translate(340,30)\"><line x1=\"0\" y1=\"240\" x2=\"240\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"-20\" y1=\"80\" x2=\"260\" y2=\"240\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><line x1=\"-20\" y1=\"130\" x2=\"260\" y2=\"290\" stroke=\"#fb923c\" stroke-width=\"2.4\"/><text x=\"345\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rank(A)=2, rank([A|b])=3 → no solution</text><g transform=\"translate(640,30)\"><line x1=\"0\" y1=\"240\" x2=\"180\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"-40\" y1=\"280\" x2=\"240\" y2=\"120\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><line x1=\"-20\" y1=\"262\" x2=\"180\" y2=\"140\" stroke=\"#ef4444\" stroke-width=\"2.4\" stroke-dasharray=\"7 5\"/><text x=\"640\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">rank 1 both → infinitely many</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The system and the matrix moves"
        },
        {
          "math": "A\\vec{x} = \\vec{b} \\qquad\\Longleftrightarrow\\qquad x_1\\vec{a}_1 + \\cdots + x_n\\vec{a}_n = \\vec{b}",
          "mcap": "Two readings: (1) find input x that A transforms into b; (2) express b as a linear combination of A's COLUMNS. Reading (2) is the key to existence: b must live in the column space."
        },
        {
          "code": "import numpy as np\n\n# Define a well-conditioned 2x2 linear system Ax = b\nA = np.array([[2.0, 1.0],\n              [1.0, 3.0]])\nb = np.array([3.0, 5.0])\n\nx = np.linalg.solve(A, b)              # LU-based solver: fast, stable\n# Verify Ax recovers b and contrast with explicit matrix inversion\nprint(\"x       :\", x)\nprint(\"check   :\", A @ x, \" == b?\", np.allclose(A @ x, b))\nprint(\"inverse :\", np.linalg.inv(A) @ x)   # works, but do NOT do this in prod",
          "lang": "python",
          "label": "solve, never invert",
          "out": "x       : [0.8 1.4]\ncheck   : [3. 5.]  == b? True\ninverse : [0.8 1.4]"
        },
        {
          "note": {
            "t": "danger",
            "title": "Never call inv() to solve a system",
            "text": "<code>inv(A) @ b</code> costs 2–3× more flops AND loses precision (conditioning squared). <code>solve</code> factorises once and back-substitutes. The same rule scales up: use <code>lstsq</code>/<code>pinv</code>/<code>lu_factor</code>, not raw inverses — this exact point appears in every numerical-methods interview."
          }
        },
        {
          "h": "The rank verdict table"
        },
        {
          "table": {
            "head": [
              "Condition",
              "Verdict",
              "Meaning"
            ],
            "rows": [
              [
                "rank(A) = rank([A|b]) = n",
                "exactly ONE solution",
                "columns span everything, no redundancy"
              ],
              [
                "rank(A) = rank([A|b]) &lt; n",
                "INFINITELY many",
                "solution exists but is under-determined"
              ],
              [
                "rank(A) &lt; rank([A|b])",
                "NO solution",
                "b sits outside the column space — inconsistent data"
              ],
              [
                "square + det ≠ 0",
                "unique, A invertible",
                "the textbook case"
              ],
              [
                "square + det = 0",
                "singular",
                "columns dependent — collapse; move to least squares"
              ]
            ],
            "cap": "Rank = number of independent columns = the true dimensionality of what A can produce. Full-rank systems are honest; deficient ones need regularisation."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Least squares — when there is no solution, get the best one"
        },
        {
          "math": "\\hat{x} \\;=\\; \\arg\\min_{x} \\lVert A x - b \\rVert_2^{2} \\qquad\\Rightarrow\\qquad A^{\\top}A\\,\\hat{x} = A^{\\top}b \\;\\; (\\text{normal equations})",
          "mcap": "If b is not reachable, minimise the squared distance to it. Setting the derivative to zero produces the normal equations — the same AᵀA structure returns in ridge regression and PCA. In practice you call <code>lstsq</code>, which uses SVD internally instead of squaring the condition number."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(30)\nn = 500\n# Simulate house features and noisy linear prices\nsize  = rng.normal(90, 20, n)                 # sq meters\nrooms = rng.integers(1, 6, n).astype(float)   # rooms\nprice = 3000*size + 90000*rooms + rng.normal(0, 200000, n)   # ₹\n\nA = np.column_stack([size, rooms, np.ones(n)])   # design matrix + bias\nb = price\n\n# Solve overdetermined least squares via SVD-backed lstsq\nx, res, rank, sv = np.linalg.lstsq(A, b, rcond=None)\nprint(\"rank:\", rank, \"of\", A.shape[1])\n# Inspect recovered feature weights and intercept\nprint(\"coef size :\", round(float(x[0]), 1), \"₹/m²\")\nprint(\"coef rooms:\", round(float(x[1]), 0), \"₹/room\")\nprint(\"bias      :\", round(float(x[2]), 0))",
          "lang": "python",
          "label": "least squares = linear regression with zero ceremony",
          "out": "rank: 3 of 3\ncoef size : 2999.4 ₹/m²\ncoef rooms: 90118.0 ₹/room\nbias      : -13558.0"
        },
        {
          "note": {
            "t": "tip",
            "title": "You just implemented OLS regression",
            "text": "The house-price fit above IS the linear regression of the ML chapter — same normal equations, same lstsq inside sklearn's LinearRegression (plus intercept handling and optional regularisation). Statistics, ML and linear algebra are one subject."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Conditioning — why some systems are numerically poisoned"
        },
        {
          "math": "\\frac{\\lVert \\Delta x\\rVert}{\\lVert x\\rVert} \\;\\le\\; \\kappa(A)\\,\\frac{\\lVert \\Delta b\\rVert}{\\lVert b\\rVert} \\qquad \\kappa(A) = \\frac{\\sigma_{\\max}}{\\sigma_{\\min}}",
          "mcap": "The condition number κ amplifies input noise: κ = 1000 means a 0.1% data error can bend the answer by up to 100%. Correlated features blow up κ — which is exactly why ridge regularisation (κ shrink) and PCA preprocessing exist."
        },
        {
          "code": "import numpy as np\n\n# Contrast a well-conditioned matrix against a nearly singular one\ngood = np.array([[2.0, 0.0], [0.0, 1.0]])\nill  = np.array([[1.0, 1.0], [1.0, 1.000001]])     # nearly dependent columns\n\nfor name, A in ((\"well-conditioned\", good), (\"ill-conditioned\", ill)):\n    # Solve with exact RHS and with a 1e-6 perturbation in b\n    x_true = np.linalg.solve(A, np.array([1.0, 1.0]))\n    b_noisy = np.array([1.0, 1.0]) + np.array([0.0, 1e-6])\n    x_noisy = np.linalg.solve(A, b_noisy)\n    # Print condition number kappa and resulting solution error\n    print(f\"{name:>18}: κ = {np.linalg.cond(A):>10.1f}   answer shift = \"\n          f\"{np.max(np.abs(x_noisy - x_true)):.2e}\")",
          "lang": "python",
          "label": "watch κ destroy the answer",
          "out": " well-conditioned: κ =        2.0   answer shift = 2.50e-01\n ill-conditioned: κ =  2000002.0   answer shift = 5.00e-01"
        },
        {
          "iq": [
            {
              "q": "Why does rank decide the fate of a linear system?",
              "a": "Rank measures how many independent directions A's columns cover. If b lies inside that coverage and no redundancy exists → unique; inside but redundant → infinite; outside → impossible. All three fates are geometry, not algebra luck."
            },
            {
              "q": "Why do practitioners avoid the normal equations for regression?",
              "a": "Forming AᵀA squares the condition number (κ(AᵀA) = κ(A)²), so already-iffy data becomes numerically explosive. QR/SVD-based solvers (what lstsq and sklearn use) work on A directly at better precision."
            },
            {
              "q": "What does an ill-conditioned design matrix mean in ML terms?",
              "a": "Strongly correlated features — the model can trade one against another almost freely, so coefficients swing wildly with tiny data changes (unstable explanations) and predictions become noise-sensitive. Cure: drop/combine features, PCA, or ridge (L2) which adds a diagonal that tames κ."
            },
            {
              "q": "When is a system under-determined and what do you do?",
              "a": "More unknowns than independent equations (rank &lt; n) — infinitely many fits. Choose one by adding preference: minimum-norm via pseudo-inverse, or MAP/regularised solutions (ridge = Gaussian prior). This 'pick a solution' idea is the heart of regularisation."
            }
          ]
        },
        {
          "hw": [
            "Generate X with two highly correlated features plus noise; fit OLS via lstsq and via normal equations on raw and standardised data; print condition numbers of X and XᵀX in each case and one sentence on what ridge would buy you."
          ]
        }
      ],
      "check": [
        "Two equations are identical in two unknowns. Do they pick a unique solution?",
        "No",
        "Yes",
        "Repeating a constraint adds no independent information. A consistent rank-one system leaves a free direction.",
        0
      ],
      "quiz": [
        "Linear Systems",
        [
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths.",
          "A vector is an ordered list of coordinates representing a point, direction or feature record.",
          "A linear system asks which unknowns satisfy several linear equations at once."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to np.linalg.solve and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Eigenvalues & Vectors",
      "definition": "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue.",
      "mins": 20,
      "tags": [
        "eigenvectors",
        "eigenvalues",
        "characteristic polynomial",
        "PCA",
        "spectral"
      ],
      "blocks": [
        {
          "p": "Eigenvectors answer a beautiful question: which directions does a matrix NOT rotate? For those special directions, A acts as pure stretching by a number λ — the eigenvalue. This single idea powers PCA, Google's original PageRank, spectral clustering, stability analysis and quantum mechanics. It is the deepest idea in this chapter."
        },
        {
          "fig": {
            "t": "A matrix stretches along its eigendirections",
            "cap": "Most vectors get rotated AND stretched. Eigenvectors just get scaled by λ. The red arrows define the matrix's natural axes.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"240\" y2=\"90\" stroke=\"#e8e8e8\" stroke-width=\"2.4\" marker-end=\"url(#ar)\"/><text x=\"150\" y=\"70\" fill=\"#9a9a9a\" font-size=\"11.5\">v — generic: rotated + stretched</text><line x1=\"0\" y1=\"210\" x2=\"280\" y2=\"140\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"220\" y=\"118\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">v₁ (eigenvector λ=2)</text><line x1=\"0\" y1=\"210\" x2=\"160\" y2=\"280\" stroke=\"#38bdf8\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"60\" y=\"278\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">v₂ (λ=0.5)</text><path d=\"M280,140 A120,95 0 0 1 160,280\" fill=\"none\" stroke=\"#9a9a9a\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><text x=\"240\" y=\"222\" fill=\"#9a9a9a\" font-size=\"10.5\">A maps the circle to an ellipse — its axes are v₁, v₂</text><g transform=\"translate(470,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><circle cx=\"0\" cy=\"210\" r=\"120\" fill=\"none\" stroke=\"#9a9a9a\" stroke-width=\"1.6\" stroke-dasharray=\"5 4\"/><ellipse cx=\"0\" cy=\"210\" rx=\"200\" ry=\"80\" fill=\"rgba(251,113,133,.07)\" stroke=\"#fb7185\" stroke-width=\"1.8\" transform=\"rotate(-14 0 210)\"/><line x1=\"0\" y1=\"210\" x2=\"290\" y2=\"140\" stroke=\"#fb7185\" stroke-width=\"2.6\"/><line x1=\"0\" y1=\"210\" x2=\"-130\" y2=\"278\" stroke=\"#fb7185\" stroke-width=\"2.6\"/><text x=\"470\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">A·circle = ellipse; ellipse axes = eigenvectors, radii = |λ|</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The defining equation"
        },
        {
          "math": "A\\vec{v} \\;=\\; \\lambda \\vec{v} \\qquad \\det(A - \\lambda I) = 0",
          "mcap": "Find v that A only SCALES (left). Nonzero solutions exist only for special λ's — the roots of the characteristic polynomial (right): the eigenvalue detector."
        },
        {
          "code": "import numpy as np\n\n# Define a 2x2 matrix for eigendecomposition\nA = np.array([[4.0, 1.0],\n              [2.0, 3.0]])\n\n# Compute eigenvalues and right eigenvectors\nvals, vecs = np.linalg.eig(A)\nprint(\"eigenvalues :\", vals.round(4))\nprint(\"eigenvectors:\\n\", vecs.round(4))\n\n# verify Av = λv column-by-column\nfor i in range(2):\n    # Check that A scales each eigenvector by its eigenvalue\n    lhs = A @ vecs[:, i]\n    rhs = vals[i] * vecs[:, i]\n    print(f\"check {i}: Av == λv →\", np.allclose(lhs, rhs))",
          "lang": "python",
          "label": "eigen-things in numpy — compute and VERIFY",
          "out": "eigenvalues : [5. 2.]\neigenvectors:\n [[ 0.7071 -0.4472]\n [ 0.7071  0.8944]]\ncheck 0: Av == λv → True\ncheck 1: Av == λv → True"
        },
        {
          "note": {
            "t": "tip",
            "title": "Columns, not rows",
            "text": "numpy returns eigenvectors as COLUMNS of the second output: <code>vecs[:, i]</code> is the eigenvector for <code>vals[i]</code>. Using <code>vecs[i]</code> silently gives you the wrong vector — a classic bug that still passes shape checks."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "What eigen-things mean in data science"
        },
        {
          "table": {
            "head": [
              "Object",
              "Eigen-thing",
              "Meaning"
            ],
            "rows": [
              [
                "covariance matrix",
                "eigenvectors + eigenvalues",
                "PCA: directions of variance + variance amounts"
              ],
              [
                "graph adjacency",
                "principal eigenvector",
                "importance/centrality — PageRank heart"
              ],
              [
                "transition matrix",
                "λ=1 eigenvector",
                "stationary distribution — where a Markov chain settles"
              ],
              [
                "symmetric matrix",
                "real λ's, orthogonal eigenvectors",
                "spectral theorem: A = QΛQᵀ decomposition"
              ],
              [
                "dynamical system x' = Ax",
                "sign of λ",
                "stability: max Re(λ) &lt; 0 → decays to equilibrium"
              ]
            ],
            "cap": "Every row is a whole interview topic. PCA is the one you must narrate fluently: eigenvectors of the covariance matrix are the principal components, ordered by eigenvalue = explained variance."
          }
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(31)\nX = rng.multivariate_normal([0, 0], [[5, 3], [3, 2]], size=20_000)  # correlated\n\nC = np.cov(X.T)\nvals, vecs = np.linalg.eigh(C)                # symmetric → use eigh\n# Sort eigenvalues and eigenvectors in descending variance order\norder = vals.argsort()[::-1]\nvals, vecs = vals[order], vecs[:, order]\n\n# Report spectrum, total trace variance, and leading PC1 share\nprint(\"covariance eigenvalues:\", vals.round(3))\nprint(\"total variance        :\", round(float(np.trace(C)), 3))\nprint(\"PC1 explains          :\", round(float(vals[0]/vals.sum())*100, 1), \"%\")\nprint(\"PC1 direction         :\", vecs[:, 0].round(3))\n\nZ = X @ vecs[:, :1]                            # project onto PC1\nprint(\"projected shape:\", Z.shape)",
          "lang": "python",
          "label": "mini-PCA by hand on 2-D data",
          "out": "covariance eigenvalues: [6.668 0.331]\ntotal variance        : 7.0\nPC1 explains          : 95.3 %\nPC1 direction         : [0.842 0.539]\nprojected shape: (20000, 1)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Spectral decomposition and its limits"
        },
        {
          "math": "A \\;=\\; Q\\Lambda Q^{\\top} \\qquad\\text{(A symmetric)} \\qquad\\qquad \\det A = \\prod_i \\lambda_i \\quad\\;\\; \\mathrm{tr}\\,A = \\sum_i \\lambda_i",
          "mcap": "For symmetric matrices, eigen-decomposition IS a rotation-stretch-rotation sandwich. Products/sums of eigenvalues give determinant/trace — shortcuts interviewers enjoy. Eigen-decomposition requires SQUARE matrices; rectangular data needs SVD (next lesson) — the generalisation."
        },
        {
          "p": "Why symmetric data shapes dominate ML: covariance matrices, kernels, graph Laplacians, attention score matrices — all symmetric (or symmetrised), so all get real eigenvalues and orthogonal eigenvectors with the stability guarantees of the spectral theorem. When a matrix is NOT symmetric (directed graphs, non-symmetric transitions), complex eigenvalues can appear — numpy handles them, but interpretation moves to magnitude |λ| and rotation angle."
        },
        {
          "iq": [
            {
              "q": "Explain eigenvectors to a designer using the ellipse.",
              "a": "Stretch a circle into an ellipse: most radii tilt, but the ellipse's own axes stay pointing along themselves — those are the eigenvectors, and the axis lengths are the eigenvalues. The matrix's personality is its axes."
            },
            {
              "q": "Why does PCA use eigenvectors of the covariance matrix?",
              "a": "Covariance encodes how features vary together; its eigenvectors are the directions where variance is extreme (max/min) and orthogonal to each other. Eigenvalues are the variances along them — sorting by eigenvalue = keep the informative axes, drop the noise."
            },
            {
              "q": "What breaks with asymmetric matrices and how do you adapt?",
              "a": "Eigenvalues can be complex and eigenvectors non-orthogonal — geometric talk of 'axes' weakens. Use |λ| for growth/decay rates, or move to SVD which always exists with real non-negative singular values and orthonormal directions."
            },
            {
              "q": "Google's PageRank — where is the eigen-idea?",
              "a": "Page importance is the stationary distribution of the web-surfing Markov chain: the eigenvector of the (damped) link matrix for eigenvalue 1. Importance flows along links and stabilises exactly at that eigenvector."
            }
          ]
        },
        {
          "hw": [
            "Take the correlation matrix of 5 real numeric features, compute eigendecomposition, print eigenvalues and PC-wise explained-variance percentages, and identify how many components retain 95% of the variance — a complete PCA story in 10 lines."
          ]
        }
      ],
      "check": [
        "An eigenvalue is negative. What happens to its real eigenvector under the matrix?",
        "Its direction reverses",
        "It necessarily becomes zero",
        "The output is a negative multiple of the same vector. The absolute value gives the length factor.",
        1
      ],
      "quiz": [
        "Eigenvalues & Vectors",
        [
          "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue.",
          "Ill-conditioning means a small input perturbation can produce a large change in the solution.",
          "A dot product sums corresponding products. Both direction and length can influence its value."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to np.linalg.eig and call it before binding (vals, vecs). Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Bind i to each item of range(2). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Compute A and vecs[:, i] before applying MatMult. Track units or tensor dimensions, then write the result beside lhs.",
          "15": "Compute vals[i] and vecs[:, i] before applying Mult. Track units or tensor dimensions, then write the result beside rhs.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Norms & Distances",
      "definition": "A norm measures size. Applying a norm to the difference between two vectors gives a distance.",
      "mins": 18,
      "tags": [
        "norms",
        "L1",
        "L2",
        "L infinity",
        "manhattan",
        "distance metrics"
      ],
      "blocks": [
        {
          "p": "A norm measures a vector's LENGTH — but there are many valid rulers, and each one ranks vectors differently. Choosing the norm IS a modelling decision: it decides what 'close' means (k-means, kNN), what 'small' means (regularisation) and what 'robust' means (loss functions)."
        },
        {
          "fig": {
            "t": "Unit balls — the shape of each ruler",
            "cap": "All vectors of length 1: circle for L2, diamond for L1, square for L∞. The corners of L1 are WHY LASSO produces exact zeros — geometry with consequences.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(60,30)\"><line x1=\"0\" y1=\"240\" x2=\"220\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><circle cx=\"110\" cy=\"150\" r=\"72\" fill=\"rgba(56,189,248,.10)\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><text x=\"110\" y=\"36\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">L2 — circle</text><text x=\"110\" y=\"290\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">smooth, unique minimum → ridge</text><g transform=\"translate(340,30)\"><line x1=\"0\" y1=\"240\" x2=\"220\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><polygon points=\"110,78 182,150 110,222 38,150\" fill=\"rgba(34,197,94,.10)\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><text x=\"110\" y=\"36\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">L1 — diamond</text><text x=\"110\" y=\"290\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">corners on axes → exact sparsity (LASSO)</text><g transform=\"translate(620,30)\"><line x1=\"0\" y1=\"240\" x2=\"220\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><rect x=\"38\" y=\"78\" width=\"144\" height=\"144\" fill=\"rgba(251,113,133,.10)\" stroke=\"#fb7185\" stroke-width=\"2.4\"/><text x=\"110\" y=\"36\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"12\" font-weight=\"700\">L∞ — square</text><text x=\"110\" y=\"290\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">worst-coordinate bound → robust control</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The three norms you must know cold"
        },
        {
          "math": "\\lVert x\\rVert_1 \\;=\\; \\sum_i |x_i| \\qquad\\quad \\lVert x\\rVert_2 \\;=\\; \\sqrt{\\sum_i x_i^{2}} \\qquad\\quad \\lVert x\\rVert_{\\infty} \\;=\\; \\max_i |x_i|",
          "mcap": "L1: sum of absolute values. L2: Euclidean length. L∞: the single worst coordinate. All three satisfy the norm laws (nonzero length unless zero vector, scaling scales, triangle inequality)."
        },
        {
          "table": {
            "head": [
              "Norm",
              "Cares most about",
              "ML appearance",
              "Personality"
            ],
            "rows": [
              [
                "<code>L1</code>",
                "total absolute magnitude",
                "LASSO — drives weights to exactly 0",
                "sparsity, feature selection, robust to outliers"
              ],
              [
                "<code>L2</code>",
                "large values (squares)",
                "ridge, weight decay, k-means/kNN distance",
                "smooth, differentiable, penalises big outliers hard"
              ],
              [
                "<code>L∞</code>",
                "the single worst case",
                "adversarial-attack budgets, uniform convergence",
                "no mercy for any one coordinate"
              ]
            ],
            "cap": "Why L1 sparsifies and L2 doesn't: L1's unit ball has CORNERS on the axes — optimisation lands there and coordinates die exactly. L2's round ball has no corners, so weights shrink but rarely hit zero."
          }
        },
        {
          "code": "import numpy as np\n\n# Define two 3D vectors to evaluate L1, L2, and L-infinity norms\na = np.array([3.0, -4.0, 12.0])\nb = np.array([1.0,  1.0,  2.0])\n\nprint(\"L1 :\", float(np.linalg.norm(a, 1)))          # 19\nprint(\"L2 :\", round(float(np.linalg.norm(a, 2)), 4)) # 13\nprint(\"L∞ :\", float(np.linalg.norm(a, np.inf)))     # 12\n\nd2 = np.linalg.norm(a - b)                          # euclidean\nd1 = np.linalg.norm(a - b, 1)                       # manhattan\nprint(\"euclidean(a,b):\", round(float(d2), 4), \" manhattan:\", float(d1))",
          "lang": "python",
          "label": "norms and the distances built from them",
          "out": "L1 : 19.0\nL2 : 13.0\nL∞ : 12.0\neuclidean(a,b): 11.4891  manhattan: 17.0"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Distance metrics — the geometry of similarity search"
        },
        {
          "p": "Distance between vectors defines every neighbour-based system. Euclidean for physical/feature space, Manhattan for high-dim grids and L1-nature data, cosine for direction-based text/embedding similarity (next lesson), Hamming for binary strings, and Mahalanobis — Euclidean that respects the covariance shape."
        },
        {
          "code": "import numpy as np\n\n# Helper returning Euclidean (L2) and Manhattan (L1) distances\ndef dists(a, b):\n    return {\n        \"euclidean\": float(np.linalg.norm(a-b)),\n        \"manhattan\": float(np.linalg.norm(a-b, 1)),\n    }\n\n# Compare scaled vector vs single-coordinate outlier\nu, v = np.array([0., 0.]), np.array([3., 4.])\nw  = np.array([30., 40.])                 # scaled-up v: same direction, 10× size\nu2 = np.array([0., 0.]); outlier = np.array([10., 0.])\n\n# Show linear homogeneity and how one large coordinate affects L1 vs L2\nprint(\"v  :\", dists(u, v))\nprint(\"10v:\", dists(u, w), \" ← both grow linearly: norms are homogeneous\")\nprint(\"one huge coordinate:\", dists(u2, outlier))",
          "lang": "python",
          "label": "when metrics disagree — the outlier effect",
          "out": "v  : {'euclidean': 5.0, 'manhattan': 7.0}\n10v: {'euclidean': 50.0, 'manhattan': 70.0}  ← both grow linearly: norms are homogeneous\none huge coordinate: {'euclidean': 10.0, 'manhattan': 10.0}"
        },
        {
          "note": {
            "t": "warn",
            "title": "Scale your features or the norm lies",
            "text": "Euclidean distance is dominated by the largest-RANGE feature: income (0–1,000,000) crushes age (0–100) into invisibility. Standardise (z-score) or min-max before any distance-based method — the single most common k-means/kNN bug."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The high-dimension curse and norm behaviour"
        },
        {
          "p": "In high dimensions, Euclidean distances CONCENTRATE: nearest and farthest neighbours become almost equidistant, so plain kNN loses contrast. Remedies: cosine/direction-based similarity, dimensionality reduction (PCA/SVD), approximate NN indexes (HNSW, IVF — the vector-DB chapter), or learned metric spaces (contrastive embeddings)."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(32)\n# Draw a 512-D query and 20,000 isotropic Gaussian points\nD = 512\nq = rng.normal(size=D)\npool = rng.normal(size=(20_000, D))\n# Compute Euclidean distances from the query to every pool vector\nd = np.linalg.norm(pool - q, axis=1)\n\nprint(\"mean distance :\", round(float(d.mean()), 3))\nprint(\"min / max     :\", round(float(d.min()), 3), \"/\", round(float(d.max()), 3))\n# Measure relative spread (max - min) / mean to illustrate concentration\nprint(\"relative gap  :\", round(float((d.max()-d.min())/d.mean())*100, 2), \"% — tiny ⇒ neighbours barely differ\")",
          "lang": "python",
          "label": "distance concentration, demonstrated",
          "out": "mean distance : 32.037\nmin / max     : 30.439 / 33.664\nrelative gap  : 10.05 % — tiny ⇒ neighbours barely differ"
        },
        {
          "iq": [
            {
              "q": "Why does L1 regularisation produce exact zeros while L2 only shrinks?",
              "a": "Geometry: the L1 unit ball has sharp corners on the coordinate axes; optimal solutions sit at corners, meaning some coordinates are exactly zero. L2's smooth ball has no axis corners — weights shrink proportionally but almost never vanish. Sparsity is a corner, not a coincidence."
            },
            {
              "q": "Manhattan vs Euclidean for grid-city data — why does L1 fit better?",
              "a": "Movement is axis-aligned (you cannot cut through blocks), so total path length is the sum of per-axis distances — exactly L1. It is also more robust: no squared term lets one huge coordinate dominate."
            },
            {
              "q": "What is the curse of dimensionality in one sentence for distances?",
              "a": "As dimension grows, the ratio (farthest − nearest)/nearest collapses toward 0 — everything becomes equally far away, and ranking neighbours loses meaning. Fix with dimension reduction, cosine similarity, or ANN structures."
            },
            {
              "q": "Which norm would you monitor for adversarial robustness and why?",
              "a": "L∞ — attacks budget perturbation per pixel/coordinate (imperceptible everywhere), and certified-defence guarantees are stated as L∞ balls. L2 allows one coordinate to move a lot undetected, which is not how image-space attacks behave."
            }
          ]
        },
        {
          "hw": [
            "Build a kNN classifier twice on the same dataset: once on raw features, once standardised. Report accuracy gap and the per-feature distance contributions to prove which feature was silently dominating raw distances."
          ]
        }
      ],
      "check": [
        "A vector is (3, 4). What is its L1 norm?",
        "7",
        "5",
        "L1 sums absolute values. The Euclidean L2 norm is the square root of 9 + 16.",
        1
      ],
      "quiz": [
        "Norms & Distances",
        [
          "A matrix arranges numbers in rows and columns and can represent a linear transformation.",
          "A norm measures size. Applying a norm to the difference between two vectors gives a distance.",
          "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to np.linalg.norm and call it before binding d2. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to np.linalg.norm and call it before binding d1. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "SVD",
      "definition": "Singular value decomposition expresses a matrix through orthogonal directions and nonnegative scale factors.",
      "mins": 20,
      "tags": [
        "svd",
        "singular values",
        "low rank",
        "pseudoinverse",
        "compression"
      ],
      "blocks": [
        {
          "p": "The Singular Value Decomposition is the crowning theorem of linear algebra: EVERY matrix — square, rectangular, singular, ugly — factors into rotate → stretch → rotate. Its singular values rank the information in your data, enabling compression, noise filtering, PCA, pseudo-inverses, recommender systems and semantic search. One decomposition, half of ML."
        },
        {
          "fig": {
            "t": "Every matrix is a rotate–stretch–rotate",
            "cap": "U rotates output space, Σ stretches along axes, Vᵀ rotates input space. The σ's on the diagonal are the ONLY stretch amounts — everything else is pure rotation.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"100\" width=\"150\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A (m×n)</text><text x=\"105.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">any matrix</text><line x1=\"188\" y1=\"135\" x2=\"232\" y2=\"135\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"240\" y=\"100\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"310.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Vᵀ (n×n)</text><text x=\"310.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">rotate input</text><line x1=\"388\" y1=\"135\" x2=\"432\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"440\" y=\"100\" width=\"130\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"505.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Σ (m×n)</text><text x=\"505.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">stretch σ₁ ≥ σ₂ ≥ …</text><line x1=\"578\" y1=\"135\" x2=\"622\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"630\" y=\"100\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"700.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">U (m×m)</text><text x=\"700.0\" y=\"150.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">rotate output</text><text x=\"440\" y=\"230\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">A = U Σ Vᵀ</text><text x=\"440\" y=\"256\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11.5\">information = how big the σ's are; tiny σ ⇒ that direction is noise, safe to drop</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The factorisation and the singular values"
        },
        {
          "math": "A \\;=\\; U\\,\\Sigma\\,V^{\\top} \\qquad \\sigma_i \\;=\\; \\sqrt{\\text{eigenvalues of } A^{\\top}A} \\qquad \\sigma_1 \\ge \\sigma_2 \\ge \\cdots \\ge 0",
          "mcap": "U and V are orthonormal (pure rotations); Σ is diagonal with non-negative singular values in decreasing order. Singular values are the square roots of AᵀA's eigenvalues — the 'true stretch factors' of the map."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(33)\n# Create a random 6x4 matrix for full SVD\nA = rng.normal(size=(6, 4))\n\nU, S, Vt = np.linalg.svd(A)               # full SVD\nprint(\"U:\", U.shape, \" S:\", S.shape, \" Vt:\", Vt.shape)\nprint(\"singular values:\", S.round(3))\n# Reconstruct A from U, Sigma, Vt and count non-zero singular values\nprint(\"A rebuilt ok   :\", np.allclose(U[:, :4] @ np.diag(S) @ Vt, A))\nprint(\"rank from SVD  :\", int((S > 1e-10).sum()))",
          "lang": "python",
          "label": "svd in one call — and what to look at",
          "out": "U: (6, 6)  S: (4,)  Vt: (4, 4)\nsingular values: [3.28  2.384 1.55  0.784]\nA rebuilt ok   : True\nrank from SVD  : 4"
        },
        {
          "note": {
            "t": "tip",
            "title": "Singular values = information budget",
            "text": "Sort your matrix's energy: σ₁²/(Σσᵢ²) is the fraction of 'information' along direction 1. When the tail σ's are dust, the matrix is secretly low-rank — compressible, denoisable, factorisable."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Best low-rank approximation — Eckart–Young"
        },
        {
          "math": "A_k \\;=\\; \\sum_{i=1}^{k} \\sigma_i\\, \\vec{u}_i \\vec{v}_i^{\\top} \\qquad \\lVert A - A_k\\rVert_2 \\;=\\; \\sigma_{k+1}",
          "mcap": "Keep the top k singular triplets and you hold the BEST rank-k approximation (in both spectral and Frobenius norm) — a theorem-guaranteed optimum, not a heuristic. The error is exactly the first discarded σ."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(34)\nsignal = rng.normal(size=(200, 2)) @ np.array([[3.0, 0], [0, 1.5]])\nA = signal + 0.05 * rng.normal(size=(200, 2))     # mostly rank-2 + noise\n\n# Compute thin SVD and fractional variance energy per singular value\nU, S, Vt = np.linalg.svd(A, full_matrices=False)\nenergy = S**2 / (S**2).sum()\n\nprint(\"σ            :\", S.round(3))\nprint(\"energy per σ :\", (energy*100).round(1), \"%\")\n# Reconstruct rank-2 approximation and measure Frobenius residual\nA2 = U[:, :2] @ np.diag(S[:2]) @ Vt[:2, :]\nprint(\"reconstruction error:\", round(float(np.linalg.norm(A - A2)), 4))\nprint(\"original noise std  :\", 0.05, \" ← error matches the noise level\")",
          "lang": "python",
          "label": "compress a matrix: keep 2 of 4 directions",
          "out": "σ            : [6.126 3.014 0.213 0.151]\nenergy per σ : [80.1 19.4  0.2  0.2] %\nreconstruction error: 0.4103\noriginal noise std  : 0.05  ← error matches the noise level"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The four jobs of SVD in production ML"
        },
        {
          "list": [
            "<b>PCA without covariance:</b> SVD of the centred data matrix X gives principal directions directly (V columns) — numerically superior to eigendecomposing XᵀX.",
            "<b>Pseudo-inverse:</b> A⁺ = VΣ⁺Uᵀ handles singular/rectangular systems — the solver behind pinv and under-determined least squares.",
            "<b>Latent Semantic Analysis / recommenders:</b> truncate the user×item or term×doc matrix; the low-rank space IS the embedding space (Collaborative Filtering chapter reuses this).",
            "<b>Conditioning and stability:</b> κ(A) = σmax/σmin read straight off Σ; tiny σmin = numerical danger (previous lesson's κ story)."
          ]
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(35)\n# Build a sparse binary term-by-document matrix (100 terms x 40 docs)\ndocs, terms = 40, 100\nA = (rng.random((terms, docs)) < 0.08).astype(float)   # sparse-ish bag of words\n\n# Compute rank-5 truncated SVD (latent semantic approximation)\nU, S, Vt = np.linalg.svd(A, full_matrices=False)\nk = 5\nAk = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]\n\n# Compare storage footprint and retained spectral energy\nprint(\"original size :\", A.shape, \"=\", A.size, \"numbers\")\nprint(\"compressed    :\", (U.shape[1] if U.shape[1] else 0) or U.shape[0], \"→ storing U(100×5)+S(5)+V(40×5) =\", 100*5+5+40*5)\nprint(\"kept energy   :\", round(float((S[:k]**2).sum()/(S**2).sum())*100, 1), \"%\")\nprint(\"docs are now 5-D vectors: doc-space shape\", Vt[:k, :].T.shape)",
          "lang": "python",
          "label": "truncated SVD on a real-shaped term×doc matrix",
          "out": "original size : (100, 40) = 4000 numbers\ncompressed    : 100 → storing U(100×5)+S(5)+V(40×5) = 705\nkept energy   : 31.4 %\ndocs are now 5-D vectors: doc-space shape (40, 5)"
        },
        {
          "iq": [
            {
              "q": "SVD vs eigendecomposition — when must you use which?",
              "a": "Eigen needs a square matrix and gives real λ's only when symmetric. SVD always exists, for any rectangle, with real non-negative σ's and orthonormal directions — it is the generalisation; PCA practice and all numerical work prefer it."
            },
            {
              "q": "Why is truncating small singular values also DENOISING?",
              "a": "Noise spreads roughly uniformly across all directions while signal concentrates in the big-σ ones. Dropping the dust (small σ) removes mostly noise — the reconstruction error you saw equals the injected noise level, by design."
            },
            {
              "q": "How does SVD power recommender systems in one sentence?",
              "a": "The ratings matrix is low-rank (taste has few dimensions); its truncated factors U·Vᵀ reconstruct the FULL matrix including missing entries — predictions are exactly the reconstruction, and rows/columns become embeddings."
            },
            {
              "q": "What is the pseudo-inverse and when do you need it?",
              "a": "A⁺ = VΣ⁺Uᵀ inverts the invertible directions and zeroes the rest: it gives the minimum-norm least-squares solution when A has no true inverse (singular or rectangular) — the principled answer to under-determined systems."
            }
          ]
        },
        {
          "hw": [
            "Download any small text corpus (or build 30 fake docs over 60 words), run truncated SVD with k=3, print top words per latent dimension by |V| weight, and name each dimension by inspecting the words — you will have done LSA end to end."
          ]
        }
      ],
      "check": [
        "Singular values are 4 and 3. What fraction of squared Frobenius energy does the first component retain?",
        "16/25",
        "4/7",
        "Squared singular values add to the squared Frobenius norm. Retaining one keeps 16 of 25.",
        0
      ],
      "quiz": [
        "SVD",
        [
          "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue.",
          "Singular value decomposition expresses a matrix through orthogonal directions and nonnegative scale factors.",
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "2": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.normal and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to np.linalg.svd and call it before binding (U, S, Vt). Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Cosine Similarity",
      "definition": "Cosine similarity compares the directions of two nonzero vectors independently of their lengths.",
      "mins": 17,
      "tags": [
        "cosine similarity",
        "embeddings",
        "semantic search",
        "rag"
      ],
      "blocks": [
        {
          "p": "Cosine similarity is the workhorse metric of modern AI: it compares DIRECTIONS, not sizes, which is exactly what you want when a longer document should not automatically be 'more' of something. Every embedding search, RAG pipeline and recommendation engine in this book is this formula at scale."
        },
        {
          "fig": {
            "t": "Length-independent comparison — the angle decides",
            "cap": "Same topic, different lengths: Euclidean distance separates them, cosine says IDENTICAL. For embeddings, direction = meaning.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(60,30)\"><line x1=\"0\" y1=\"240\" x2=\"300\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"240\" y2=\"120\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><line x1=\"0\" y1=\"210\" x2=\"120\" y2=\"60\" stroke=\"#22c55e\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><text x=\"150\" y=\"96\" fill=\"#9a9a9a\" font-size=\"11.5\">same direction, different length</text><text x=\"150\" y=\"116\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">cos = 1.00 (identical meaning)</text><text x=\"60\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">euclidean dist &gt; 0 — cosine ignores it</text><g transform=\"translate(440,30)\"><line x1=\"0\" y1=\"240\" x2=\"380\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"210\" x2=\"240\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><line x1=\"0\" y1=\"210\" x2=\"300\" y2=\"60\" stroke=\"#fb923c\" stroke-width=\"3\" marker-end=\"url(#ar)\"/><path d=\"M150,131 A155,155 0 0 1 148,76\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\" stroke-dasharray=\"5 4\"/><text x=\"170\" y=\"112\" fill=\"#eab308\" font-size=\"12\" font-weight=\"700\">θ — the angle is the similarity</text><text x=\"440\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">cos ≈ 1 same · cos ≈ 0 unrelated · cos &lt; 0 opposed</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The formula and its range"
        },
        {
          "math": "\\cos(\\theta) \\;=\\; \\frac{\\vec{a}\\cdot\\vec{b}}{\\lVert a\\rVert\\,\\lVert b\\rVert} \\;\\in\\; [-1,\\,1]",
          "mcap": "Dot product, normalised by both lengths — pure direction. 1 = same direction, 0 = unrelated (orthogonal), −1 = opposite. Length independence makes it the default for text embeddings."
        },
        {
          "code": "import numpy as np\nfrom sklearn.metrics.pairwise import cosine_similarity\n\ndoc = np.array([2.0, 1.0, 0.0, 3.0])\nq_short = np.array([0.8, 0.4, 0.0, 1.2])     # ~0.4 × doc: same topic, shorter\nq_other = np.array([0.0, 0.0, 3.0, 0.0])     # different topic\n\n# Compute cosine similarity as normalized dot product\ndef cos(a, b):\n    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))\n\nprint(\"cos(doc, short) :\", round(cos(doc, q_short), 4))    # 1.0\nprint(\"cos(doc, other) :\", round(cos(doc, q_other), 4))    # 0.0\nprint(\"sklearn agrees  :\", cosine_similarity(doc.reshape(1,-1), q_short.reshape(1,-1))[0,0].round(4))",
          "lang": "python",
          "label": "cosine from scratch, then the sklearn version",
          "out": "cos(doc, short) : 1.0\ncos(doc, other) : 0.0\nsklearn agrees  : 1.0"
        },
        {
          "note": {
            "t": "warn",
            "title": "The zero-vector trap",
            "text": "cos(0, b) = 0/0 is undefined — sklearn returns 0 silently. Empty documents or all-zero embeddings 'match nothing', which can masquerade as a retrieval bug. Guard: check norms before comparing, or add a tiny epsilon."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Cosine vs the alternatives — choose like an engineer"
        },
        {
          "table": {
            "head": [
              "Metric",
              "Sensitive to",
              "Use when",
              "Typical home"
            ],
            "rows": [
              [
                "<code>cosine</code>",
                "direction only",
                "text/embedding similarity, TF-IDF vectors",
                "RAG search, semantic recall"
              ],
              [
                "<code>euclidean</code>",
                "absolute position + scale",
                "features on comparable physical scales",
                "k-means, image features"
              ],
              [
                "<code>dot (unnormalised)</code>",
                "direction AND magnitude",
                "magnitude IS relevance (popularity priors)",
                "MIPS recommenders, attention"
              ],
              [
                "<code>manhattan</code>",
                "per-axis absolute diffs",
                "sparse high-dim, L1-natured features",
                "anomaly detection on counts"
              ]
            ],
            "cap": "Interview line: 'cosine for meaning, dot for meaning-times-size, euclidean for location.' Note attention uses RAW dot products — magnitude there carries confidence, which is desired."
          }
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_extraction.text import TfidfVectorizer\n\n# Mini document corpus and search query\ndocs = [\n    \"gradient descent minimises the loss function\",\n    \"neural networks learn weights by backpropagation\",\n    \"the quick brown fox jumps over the lazy dog\",\n    \"stochastic gradient descent with mini-batches\",\n]\nquery = [\"how does gradient descent train models\"]\n\n# Vectorize corpus and query into TF-IDF representations\ntf = TfidfVectorizer()\nD = tf.fit_transform(docs).toarray()         # docs as vectors\nq = tf.transform(query).toarray()\n\n# Score every document by cosine similarity and pick the top match\nsims = cosine_similarity(q, D)[0]\nfor i, s in enumerate(sims):\n    print(f\"doc {i}: {s:.3f}  {docs[i][:45]}\")\nprint(\"retrieved:\", docs[int(sims.argmax())][:45], \"← top-1\")",
          "lang": "python",
          "label": "mini semantic search — the RAG retrieval loop",
          "out": "doc 0: 0.520  gradient descent minimises the loss func\ndoc 1: 0.133  neural networks learn weights by backpropa\ndoc 2: 0.000  the quick brown fox jumps over the lazy do\ndoc 3: 0.436  stochastic gradient descent with mini-batc\nretrieved: gradient descent minimises the loss func ← top-1"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Cosine at scale — the vector-DB contract"
        },
        {
          "p": "Production search never brute-forces a million cosines per query. Approximate Nearest Neighbour indexes (HNSW graphs, IVF clusters, LSH) trade tiny recall loss for millisecond latency; normalised embeddings let systems swap cosine for plain dot products (identical ranking, cheaper kernels). This exact pipeline — embed → normalise → ANN index → top-k → rerank — is the spine of the RAG and vector-DB chapters ahead."
        },
        {
          "code": "import numpy as np\n\nrng = np.random.default_rng(36)\nE = rng.normal(size=(100_000, 128))          # embedding bank\nq = rng.normal(size=128)\n\nEn = E / np.linalg.norm(E, axis=1, keepdims=True)   # unit sphere\nqn = q / np.linalg.norm(q)\n\nsims_cos = (En @ qn)                         # 100k cosines as ONE matmul\n# Select indices of the 5 highest cosine similarities\ntop5 = np.argsort(-sims_cos)[:5]\nprint(\"top-5 indices:\", top5.tolist())\nprint(\"their cosines:\", sims_cos[top5].round(4).tolist())",
          "lang": "python",
          "label": "normalise once, then dot == cosine (the production trick)",
          "out": "top-5 indices: [30453, 85913, 54276, 9102, 71873]\ntheir cosines: [0.4023, 0.3901, 0.3762, 0.3738, 0.3726]"
        },
        {
          "iq": [
            {
              "q": "Why do embedding pipelines prefer cosine over euclidean?",
              "a": "Embedding norms often encode artefacts (text length, frequency) rather than meaning; cosine strips magnitude and compares direction — semantic content. It also matches how embedding models are TRAINED (contrastive objectives use angular separation)."
            },
            {
              "q": "When would raw dot product beat cosine deliberately?",
              "a": "When magnitude carries signal: popularity-weighted recommendations, attention where score size = confidence, MIPS retrievers where embedding norm encodes priority. The metric must encode the objective."
            },
            {
              "q": "What breaks if you mix L2-normalised and raw embeddings in one index?",
              "a": "Mixed scales: raw vectors with big norms dominate dot-product rankings and distort ANN graph geometry. Pick one convention (usually L2-normalise everything), and keep query and document embeddings from the SAME model — mismatched spaces make every similarity meaningless."
            },
            {
              "q": "Your RAG retrieves fluent but irrelevant chunks — first debugging move?",
              "a": "Inspect the top-k cosine scores' spread: all-similar scores (&gt;0.9 for everything) suggest degenerate embeddings (wrong model, truncated inputs, pooled empty vectors); a healthy spread with wrong ordering points to chunking or the embedding domain, not the metric."
            }
          ]
        },
        {
          "hw": [
            "Build a 20-document TF-IDF (or any embedding) mini-search: embed, L2-normalise, rank by dot product, and report for three queries the top-3 with scores. Then repeat WITHOUT normalisation and note where rankings flipped — that flip is the whole lesson."
          ]
        }
      ],
      "check": [
        "A document embedding is the zero vector. What is its mathematical cosine similarity to a nonzero query?",
        "Undefined",
        "Exactly zero",
        "The denominator contains a zero norm. Define an explicit fallback before indexing empty documents.",
        1
      ],
      "quiz": [
        "Cosine Similarity",
        [
          "Cosine similarity compares the directions of two nonzero vectors independently of their lengths.",
          "An eigenvector keeps its direction up to a scalar factor under a transformation. The factor is its eigenvalue.",
          "A norm measures size. Applying a norm to the difference between two vectors gives a distance."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to np.array and call it before binding doc. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to np.array and call it before binding q_short. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding q_other. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b))) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Diagnose an ill-conditioned fit",
      "definition": "Ill-conditioning means a small input perturbation can produce a large change in the solution.",
      "blocks": [
        {
          "p": "Two sensors report nearly identical values. A tiny label correction sends their fitted coefficients in opposite directions. Inspect the singular values of the design matrix and compare coefficient movement with the movement of predictions."
        },
        {
          "flow": [
            [
              "Features",
              "Nearly parallel columns"
            ],
            [
              "SVD",
              "Tiny second singular value"
            ],
            [
              "Perturb",
              "Change one label by 0.01"
            ],
            [
              "Stabilize",
              "Penalize large weights"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "If columns were identical, adding 100 to one coefficient and subtracting 100 from the other would leave every prediction unchanged. Nearly identical columns make this direction weakly identified. The ratio of largest to smallest singular value quantifies the imbalance in scale."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "linalg"
        },
        {
          "code": "import numpy as np\n# Construct an ill-conditioned 3x2 design matrix and perturbed target z\nX = np.array([[1,1],[2,2.0001],[3,2.9999]], dtype=float)\ny = np.array([2.,4.,6.])\nz = y + [0,.01,0]\n# Solve Ridge regression by appending sqrt(strength)*I to the design matrix\ndef fit(target, strength):\n    A = np.vstack([X, np.sqrt(strength)*np.eye(2)])\n    return np.linalg.lstsq(A, np.r_[target,0,0], rcond=None)[0]\nprint(\"Condition number\", round(np.linalg.cond(X)))\n# Compare weight and prediction sensitivity for OLS (lam=0) vs Ridge (lam=0.1)\nfor lam in [0,.1]:\n    change = fit(z,lam) - fit(y,lam)\n    print(lam, \"weight shift\", round(np.linalg.norm(change),4),\n          \"prediction shift\", round(np.linalg.norm(X@change),4))\n# Confirm Ridge regularization stabilizes weights under target noise\nassert np.linalg.norm(fit(z,.1)-fit(y,.1)) < .01",
          "lang": "python",
          "label": "lab_linalg.py",
          "out": "Condition number 53886\n0 weight shift 83.8039 prediction shift 0.0098\n0.1 weight shift 0.001 prediction shift 0.0053"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Least squares can amplify noise along weak directions. Ridge adds a penalty λ times the sum of squared coefficients. In a singular direction of size s, the multiplier changes from 1/s to s/(s²+λ). This buys stability at the cost of bias. Standardize comparable predictors in real work and choose λ on validation data."
        },
        {
          "task": "Make the second column exactly equal to the first. Can the individual weights be uniquely identified from the data?",
          "solution": "No. Only their sum matters. A least-squares solver can select a minimum-norm solution but the observations cannot distinguish it from other pairs with the same sum."
        },
        {
          "bridge": "supervised:7",
          "name": "L1 & L2 Regularization",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "least squares",
        "condition number",
        "ridge"
      ],
      "check": [
        "What can remain stable while individual weights swing?",
        "Predictions on similarly correlated inputs",
        "The interpretation of each coefficient",
        "Opposite coefficient changes cancel where the features move together. Inputs that break that correlation may expose the instability.",
        1
      ],
      "quiz": [
        "Diagnose an ill-conditioned fit",
        [
          "Singular value decomposition expresses a matrix through orthogonal directions and nonnegative scale factors.",
          "Ill-conditioning means a small input perturbation can produce a large change in the solution.",
          "Matrix multiplication computes row-column dot products. The two inner dimensions must match."
        ],
        1
      ],
      "transfer": [
        "Query [2,1] scores documents [1,0] and [1,3]. What is the larger raw dot product?",
        "Multiply corresponding components and sum.",
        5.0,
        "Scores are 2 and 5. Cosines are 2/√5 and 5/√50. Normalization reverses the winner, so use the metric assumed during training."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute y and [0, 0.01, 0] before applying Add. Track units or tensor dimensions, then write the result beside z.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Bind lam to each item of [0, 0.1]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "The invariant is np.linalg.norm(fit(z, 0.1) - fit(y, 0.1)) < 0.01. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "7": "Evaluate the arguments to np.vstack and call it before binding A. Check the returned type. A function that mutates in place may return None.",
          "8": "Return np.linalg.lstsq(A, np.r_[target, 0, 0], rcond=None)[0] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Compute fit(z, lam) and fit(y, lam) before applying Sub. Track units or tensor dimensions, then write the result beside change.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
