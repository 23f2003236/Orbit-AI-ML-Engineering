registerChapter({
  "id": "nn",
  "icon": "🧠",
  "level": "L4",
  "name": "Neural Networks",
  "desc": "Build neural networks from scratch — perceptron to backprop — before touching frameworks.",
  "intro": [
    "A network turns inputs into numbers through repeated weighted sums and nonlinear functions. Training changes the weights so a loss measuring mistakes becomes smaller.",
    "Pass one example through the network by hand. Keep the same weights and change only one input.",
    "linear layer → activation → prediction → loss → gradients"
  ],
  "synopsis": "Build a neural network from scratch and trace its training dynamics.",
  "lessons": [
    {
      "title": "The Perceptron",
      "definition": "A perceptron applies a threshold to a weighted sum to make a binary decision.",
      "mins": 15,
      "tags": [
        "perceptron",
        "weighted sum",
        "activation",
        "xor problem",
        "learning rule"
      ],
      "blocks": [
        {
          "p": "A neuron is embarrassingly simple: <b>multiply inputs by weights, add them up, squash the result</b>. That is it. The perceptron (Rosenblatt, 1958) is exactly this formula with a step activation — and it is the atom every modern network, from ResNet to GPT, is built from. Master this one formula and deep learning stops being magic."
        },
        {
          "fig": {
            "t": "anatomy of one neuron",
            "cap": "Inputs are weighted, summed, shifted by a bias, passed through an activation — output feeds the next layer.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><circle cx=\"90\" cy=\"70\" r=\"22\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"74\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">x1</text><circle cx=\"90\" cy=\"130\" r=\"22\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"134\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">x2</text><circle cx=\"90\" cy=\"190\" r=\"22\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"194\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\">x3</text><line x1=\"112\" y1=\"70\" x2=\"330\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"112\" y1=\"130\" x2=\"330\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"112\" y1=\"190\" x2=\"330\" y2=\"145\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"215\" y=\"86\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">w1</text><text x=\"215\" y=\"123\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">w2</text><text x=\"215\" y=\"180\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">w3</text><rect x=\"340\" y=\"95\" width=\"150\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"415\" y=\"125\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">z = Σ wi·xi + b</text><text x=\"415\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">weighted sum + bias</text><line x1=\"490\" y1=\"130\" x2=\"560\" y2=\"130\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"570\" y=\"85\" width=\"150\" height=\"90\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"645\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">a = g(z)</text><text x=\"645\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">activation</text><line x1=\"720\" y1=\"130\" x2=\"780\" y2=\"130\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"785\" y=\"105\" width=\"60\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"815\" y=\"135\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ŷ</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">learning = nudging w and b until ŷ matches the truth</text></svg>"
          }
        },
        {
          "code": "import numpy as np\n\nx = np.array([1.0, 0.7, 0.2])        # inputs (features)\nw = np.array([0.4, -1.0, 2.0])       # weights (the learnable part)\nb = 0.3                              # bias (shifts the threshold)\n\nz = w @ x + b                        # weighted sum, the only math a neuron knows\nprint(\"z =\", round(z, 4))            # 0.4*1 - 1*0.7 + 2*0.2 + 0.3\n\ndef step(z):                         # the perceptron activation\n    return 1.0 if z > 0 else 0.0\n\nprint(\"prediction:\", step(z))",
          "lang": "python",
          "label": "one neuron, three lines of math",
          "out": "z = 0.4\nprediction: 1.0"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The perceptron learning rule"
        },
        {
          "p": "Training a perceptron is a loop older than backprop: show it an example, compare prediction to truth, and <b>nudge every weight in the direction that would have made the error smaller</b>. Wrong by a lot? Nudge a lot. Right? Nudge nothing. Repeat over the dataset until the weights settle."
        },
        {
          "math": "w_i \\leftarrow w_i + \\eta\\,(y - \\hat{y})\\,x_i \\qquad b \\leftarrow b + \\eta\\,(y - \\hat{y})",
          "mcap": "η is the learning rate; (y − ŷ) is +1 when we under-predicted, −1 when we over-predicted"
        },
        {
          "code": "import numpy as np\n\n# learn the AND gate from 4 examples\nX = np.array([[0,0],[0,1],[1,0],[1,1]], dtype=float)\ny = np.array([0, 0, 0, 1])\n\n# Initialize zero weights, bias, and learning rate for perceptron updates\nw = np.zeros(2); b = 0.0; lr = 0.1\nfor epoch in range(20):\n    errors = 0\n    # Evaluate linear score z = w·x + b and threshold at zero\n    for xi, yi in zip(X, y):\n        yhat = 1.0 if w @ xi + b > 0 else 0.0\n        if yhat != yi:                       # only wrong answers teach\n            # Nudge weights and bias toward target label on misclassified samples\n            w += lr * (yi - yhat) * xi\n            b += lr * (yi - yhat)\n            errors += 1\n    # Stop early once a full pass over the dataset produces zero errors\n    if errors == 0:\n        print(f\"converged at epoch {epoch}\")\n        break\n\n# Inspect learned decision boundary parameters and gate predictions\nprint(\"weights:\", w, \"bias:\", round(b, 2))\nprint(\"predictions:\", [(1.0 if w @ xi + b > 0 else 0.0) for xi in X])\nprint(\"truth      :\", y)",
          "lang": "python",
          "label": "perceptron learns AND in a few epochs",
          "out": "converged at epoch 5\nweights: [0.2 0.1] bias: -0.2\npredictions: [0.0, 0.0, 0.0, 1.0]\ntruth      : [0 0 0 1]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The wall: XOR"
        },
        {
          "p": "AND and OR are <b>linearly separable</b> — one straight line can split the classes. XOR is not: you need two lines (or a curve). Minsky and Papert proved in 1969 that a single perceptron can never learn XOR, and this one-page proof froze neural-net research for a decade. The fix is not a better rule — it is <b>stacking neurons in layers</b>, so the first layer can bend space before the last one cuts it."
        },
        {
          "code": "import numpy as np\nrng = np.random.default_rng(0)\n\n# Define the 4 binary input pairs and non-linearly separable XOR targets\nX = np.array([[0,0],[0,1],[1,0],[1,1]], dtype=float)\ny = np.array([0, 1, 1, 0])                # XOR\n\n# Start from random Gaussian weights and track peak training accuracy\nw = rng.normal(0, 0.5, 2); b = 0.0; lr = 0.1\nbest_acc = 0\nfor epoch in range(100):\n    # Run standard perceptron updates over each (x, y) pair\n    for xi, yi in zip(X, y):\n        yhat = 1.0 if w @ xi + b > 0 else 0.0\n        if yhat != yi:\n            # Update weights and bias whenever the thresholded output misses target\n            w += lr * (yi - yhat) * xi\n            b += lr * (yi - yhat)\n    # Evaluate accuracy across all 4 XOR points after each epoch\n    acc = np.mean([(1.0 if w @ xi + b > 0 else 0.0) == yi for xi, yi in zip(X, y)])\n    best_acc = max(best_acc, acc)\n\n# Materialize final thresholded predictions for all 4 inputs\npreds = [(1.0 if w @ xi + b > 0 else 0.0) for xi in X]\nprint(\"truth XOR :\", y)\nprint(\"learned   :\", preds)\n# Report best accuracy and why a single hyperplane fails on XOR\nprint(f\"best accuracy in 100 epochs: {best_acc:.0%}  <- cannot solve it\")\nprint(\"decision boundary is one line; XOR needs two\")",
          "lang": "python",
          "label": "a single perceptron vs XOR",
          "out": "truth XOR : [0 1 1 0]\nlearned   : [1.0, 1.0, 0.0, 0.0]\nbest accuracy in 100 epochs: 50%  <- cannot solve it\ndecision boundary is one line; XOR needs two"
        },
        {
          "note": {
            "t": "info",
            "title": "One hidden layer is enough (in theory)",
            "text": "The Universal Approximation Theorem says a network with just one hidden layer can approximate any continuous function. Theory is not practice: width explodes, training stalls. Depth buys exponentially more expressive power per parameter — that is why we go deep."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why the step function had to die"
        },
        {
          "p": "The perceptron rule works, but a step has <b>zero gradient almost everywhere</b> — gradient descent needs a slope to follow. Replacing the hard step with smooth, differentiable activations (sigmoid, then ReLU) turned \"perceptron learning\" into \"gradient descent on a loss\", and the same architecture suddenly learned image classes and language. The perceptron never went away; its activation grew gradients."
        },
        {
          "table": {
            "head": [
              "Model",
              "Activation",
              "Learning signal",
              "What it can draw"
            ],
            "rows": [
              [
                "Perceptron",
                "step (0/1)",
                "perceptron rule (error-driven)",
                "one straight line"
              ],
              [
                "Logistic regression",
                "sigmoid",
                "gradient descent on log-loss",
                "one straight line, but with probabilities"
              ],
              [
                "MLP (2+ layers)",
                "ReLU / GELU",
                "backpropagation",
                "any continuous decision surface"
              ]
            ],
            "cap": "Same neuron math in all three rows — only the activation and the learning rule changed."
          }
        },
        {
          "p": "Interviewers love the XOR question because it tests whether you understand <i>why depth exists</i>: layers compose simple bends into arbitrary surfaces. If you can explain the 1969 wall and the 1986 (backprop) door through it, you understand the reason neural networks exist at all."
        },
        {
          "iq": [
            {
              "q": "What exactly does a single neuron compute?",
              "a": "A weighted sum of its inputs plus a bias, passed through an activation: `y = g(w·x + b)`. The weights decide how much each input matters, the bias shifts the firing threshold, the activation shapes the output range. Stack neurons in layers and this tiny function becomes a universal function approximator."
            },
            {
              "q": "Why can a perceptron never learn XOR, no matter how long you train it?",
              "a": "XOR classes are not linearly separable — the four points (0,0),(1,1) vs (0,1),(1,0) cannot be split by any single line, and a perceptron's decision boundary IS a single line (w·x + b = 0). The learning rule can only move that one line, so it oscillates between wrong compromises. Fixing it requires a hidden layer that bends the space first."
            },
            {
              "q": "What changed between the perceptron rule and backpropagation?",
              "a": "The perceptron rule only works because the step output is 0/1 — the \"error\" is well-defined but non-differentiable, so it can't flow through layers. Backprop replaces the hard step with differentiable activations and applies the chain rule through every layer, letting gradient information reach early weights. Same goal (reduce error), but now the error signal composes across depth."
            },
            {
              "q": "Is logistic regression a neural network?",
              "a": "Yes — it is a single neuron with a sigmoid activation trained with cross-entropy loss. \"Deep\" learning is what you get when you stack thousands of these neurons with non-linear activations between layers. This is why logistic regression is the best first model to debug a pipeline: it is one layer of the thing you will build later."
            },
            {
              "q": "When would you still use a single perceptron-style model today?",
              "a": "When data is tiny, features are informative and linearly separable, and you need interpretability + speed: baseline models, embedded systems, regulatory settings where a linear decision boundary must be explainable. Senior engineers always earn the right to depth: linear → MLP → deeper, stopping when validation error stops falling."
            }
          ]
        },
        {
          "hw": [
            "Train a perceptron on the OR gate (change y to [0,1,1,1]). Print the learned weights and verify every prediction. Then explain in one sentence why OR is easy and XOR is impossible.",
            "Modify the XOR script to use TWO perceptrons (one for \"x1 OR x2\", one for \"NOT(x1 AND x2)\") and combine their outputs. You have just hand-built a hidden layer — XOR solved by composition.",
            "Add a learning-rate sweep to the AND trainer (lr = 0.01, 0.1, 1.0). Record epochs-to-converge for each and note what breaks at lr = 1.0."
          ]
        }
      ],
      "check": [
        "Can a single linear threshold unit classify all four XOR points correctly?",
        "No",
        "Yes",
        "The positive corners lie diagonally opposite. A single straight boundary cannot separate them from the other two.",
        0
      ],
      "quiz": [
        "The Perceptron",
        [
          "A perceptron applies a threshold to a weighted sum to make a binary decision.",
          "A forward pass computes predictions from inputs and current parameters.",
          "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow."
        ],
        0
      ],
      "workshop": {
        "block": 2,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to np.array and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to np.array and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate 0.3 before assigning b. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Compute w @ x and b before applying Add. Track units or tensor dimensions, then write the result beside z.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Return 1.0 if z > 0 else 0.0 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Activation Functions",
      "definition": "An activation function transforms a layer’s output, allowing stacked layers to express nonlinear relationships.",
      "mins": 16,
      "tags": [
        "activation functions",
        "relu",
        "sigmoid",
        "gelu",
        "dying relu",
        "saturation"
      ],
      "blocks": [
        {
          "p": "Without activations, ten stacked layers collapse into one: <b>linear(linear(x)) is just linear</b>. The non-linearity between layers is the entire reason depth buys anything at all. Choosing one is a real engineering decision — it changes what your network can express, how fast it trains, and whether half your neurons quietly die mid-epoch."
        },
        {
          "kgrid": [
            {
              "i": "🧲",
              "t": "Non-linearity = expressiveness",
              "d": "Activations let networks combine features instead of just scaling them. Remove them and a 100-layer net is exactly as smart as 1 layer."
            },
            {
              "i": "📉",
              "t": "Saturation = dead learning",
              "d": "Sigmoid/tanh squash hard at the tails — gradient there is near zero, so signals fade backward through deep stacks."
            },
            {
              "i": "⚡",
              "t": "ReLU = the workhorse",
              "d": "max(0, z): no saturation on the positive side, one-line gradient, 5-10x faster than sigmoid/tanh in practice."
            },
            {
              "i": "🧠",
              "t": "GELU = the transformer choice",
              "d": "A smooth ReLU variant used in BERT, GPT, ViT — differentiable everywhere, no hard zero, empirically better for deep attention nets."
            }
          ]
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The classic trio and their saturation problem"
        },
        {
          "math": "\\sigma(z) = \\frac{1}{1+e^{-z}} \\qquad \\sigma\\'(z) = \\sigma(z)\\,(1-\\sigma(z)) \\qquad \\tanh\\'(z) = 1-\\tanh^2(z)",
          "mcap": "sigmoid derivative maxes out at 0.25, tanh at 1.0 — every layer you go back, the gradient shrinks by that factor"
        },
        {
          "fig": {
            "t": "activation curves at a glance",
            "cap": "Sigmoid and tanh flatten at both tails (saturation zones). ReLU is flat only on the left. GELU stays smooth near zero.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><line x1=\"60\" y1=\"130\" x2=\"820\" y2=\"130\" stroke=\"#333\" stroke-width=\"1\"/><line x1=\"430\" y1=\"20\" x2=\"430\" y2=\"240\" stroke=\"#333\" stroke-width=\"1\"/><polyline points=\"60,235 120,220 180,190 240,140 300,80 360,45 430,32 500,28 560,27 620,26 700,26 820,25\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><polyline points=\"60,25 150,26 250,35 320,80 370,120 430,130 490,140 540,180 610,225 710,234 820,235\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><polyline points=\"60,130 240,130 430,130 460,100 520,55 600,35 700,30 820,28\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2.4\"/><polyline points=\"60,130 240,130 400,128 445,110 500,80 570,55 660,42 760,34 820,31\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.4\"/><text x=\"620\" y=\"60\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">sigmoid</text><text x=\"640\" y=\"205\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"11\">tanh</text><text x=\"740\" y=\"55\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\">ReLU</text><text x=\"720\" y=\"95\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"11\">GELU</text><text x=\"430\" y=\"255\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">z →</text><text x=\"452\" y=\"28\" text-anchor=\"start\" fill=\"#9a9a9a\" font-size=\"10\">a(z)</text></svg>"
          }
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# Sample negative, zero, and positive pre-activations to compare curves\nz = torch.tensor([-2.0, -0.5, 0.0, 0.5, 2.0])\nprint(\"sigmoid :\", F.sigmoid(z).numpy().round(3))\nprint(\"tanh    :\", torch.tanh(z).numpy().round(3))\n# Compare unbounded ReLU, smooth GELU, and small-slope LeakyReLU\nprint(\"relu    :\", F.relu(z).numpy().round(3))\nprint(\"gelu    :\", F.gelu(z).numpy().round(3))\nprint(\"leaky.1 :\", F.leaky_relu(z, 0.1).numpy().round(3))\n\n# gradients via autograd — watch sigmoid's tail collapse\nfor name, fn in [(\"sigmoid\", F.sigmoid), (\"relu\", F.relu), (\"gelu\", F.gelu)]:\n    # Differentiate each activation at z=-3 to expose saturated vs active gradients\n    x = torch.tensor(-3.0, requires_grad=True)\n    fn(x).backward()\n    print(f\"g' {name}(-3) = {x.grad.item():.4f}\")",
          "lang": "python",
          "label": "activations and their gradients",
          "out": "sigmoid : [0.119 0.378 0.5   0.622 0.881]\ntanh    : [-0.964 -0.462  0.     0.462  0.964]\nrelu    : [0.  0.  0.  0.5 2. ]\ngelu    : [-0.046 -0.154  0.     0.346  1.954]\nleaky.1 : [-0.2  -0.05  0.    0.5   2.  ]\ng' sigmoid(-3) = 0.0452\ng' relu(-3) = 0.0000\ng' gelu(-3) = -0.0119"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "ReLU, its disease, and the cure"
        },
        {
          "p": "ReLU made deep nets practical — but it has one nasty failure mode: a neuron whose weights drift so all its inputs are negative outputs <b>0 forever</b>, gradient 0 forever. It is dead: untrainable, invisible in the loss, just wasted capacity. High learning rates and bad initialization are the usual killers."
        },
        {
          "code": "import torch, torch.nn as nn\n\ndef train(lr):\n    # Seed RNG and build a 1D multi-frequency sine regression dataset\n    torch.manual_seed(0)\n    X = (torch.linspace(-3, 3, 256) / 3).unsqueeze(1)      # normalized input\n    y = torch.sin(X * 3) * 2 + torch.sin(9 * X)\n    # Construct a single-hidden-layer ReLU MLP trained with vanilla SGD\n    net = nn.Sequential(nn.Linear(1, 128), nn.ReLU(), nn.Linear(128, 1))\n    opt = torch.optim.SGD(net.parameters(), lr=lr)\n    loss_fn = nn.MSELoss()\n    # Iterate 300 full-batch optimization steps\n    for step in range(300):\n        opt.zero_grad()\n        loss = loss_fn(net(X), y)\n        # Backpropagate MSE gradients and step SGD weights\n        loss.backward(); opt.step()\n    with torch.no_grad():\n        h1 = net[1](net[0](X))                             # hidden activations\n        # Measure the share of hidden ReLU units whose max activation never exceeds zero\n        dead = (h1.max(dim=0).values <= 0).float().mean().item()\n    return loss.item(), dead\n\n# Compare moderate vs large learning rates to measure dead ReLU fraction\nfor lr in [0.05, 0.5]:\n    loss, dead = train(lr)\n    print(f\"lr={lr}: final loss {loss:.2f} | dead units {dead:.0%}\")\n# Explain why zero-gradient dead ReLU units never recover\nprint(\"dead = neuron never fires on ANY input -> gradient 0 forever\")",
          "lang": "python",
          "label": "dying ReLU: a 10x learning rate kills the layer",
          "out": "lr=0.05: final loss 0.26 | dead units 27%\nlr=0.5: final loss 2.60 | dead units 100%\ndead = neuron never fires on ANY input -> gradient 0 forever"
        },
        {
          "table": {
            "head": [
              "Activation",
              "Formula",
              "Range",
              "Superpower",
              "Watch out for"
            ],
            "rows": [
              [
                "Sigmoid",
                "1/(1+e<sup>-z</sup>)",
                "(0, 1)",
                "probabilities, gates (LSTM)",
                "saturation, not zero-centered"
              ],
              [
                "Tanh",
                "(e<sup>z</sup>-e<sup>-z</sup>)/(e<sup>z</sup>+e<sup>-z</sup>)",
                "(−1, 1)",
                "zero-centered, RNN hidden states",
                "still saturates both tails"
              ],
              [
                "ReLU",
                "max(0, z)",
                "[0, ∞)",
                "fast, no positive saturation",
                "dying units, hard zero at z=0"
              ],
              [
                "Leaky ReLU",
                "max(0.01z, z)",
                "(−∞, ∞)",
                "no dying units",
                "slope is another hyperparameter"
              ],
              [
                "ELU",
                "z if z&gt;0 else α(e<sup>z</sup>−1)",
                "(−α, ∞)",
                "smooth, negative push mean→0",
                "exp() costs compute"
              ],
              [
                "GELU",
                "z·Φ(z)",
                "(−0.17, ∞)",
                "smooth near 0, transformers default",
                "slightly costlier than ReLU"
              ],
              [
                "SiLU / Swish",
                "z·sigmoid(z)",
                "(−0.28, ∞)",
                "strong on deep CNNs",
                "same class of trade-offs as GELU"
              ]
            ],
            "cap": "Default recipe: ReLU for CNNs/MLPs, GELU inside transformers, sigmoid only where you need a probability or a gate."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What the modern stack actually uses"
        },
        {
          "list": [
            "<b>CNN / MLP blocks</b>: ReLU or Leaky ReLU — cheap, well-understood, He-initialization matched.",
            "<b>Transformers (BERT, GPT, ViT, Llama)</b>: GELU, and SiLU inside Llama-style FFNs with gated variants (SwiGLU) — the FFN is <code>W2(silu(W1(x)) * W3(x))</code>, three matrices instead of two.",
            "<b>Output layers</b>: activations live in the LOSS, not the network — <code>CrossEntropyLoss</code> applies log-softmax internally, <code>BCEWithLogitsLoss</code> applies sigmoid. Never double-apply: sigmoid + BCELoss is numerically fragile and a classic beginner bug.",
            "<b>Gates in recurrent nets</b>: sigmoid everywhere — a gate needs a (0,1) valve, and saturation is a feature there, not a bug."
          ]
        },
        {
          "note": {
            "t": "tip",
            "title": "Rule of thumb that survives interviews",
            "text": "Start ReLU. If units die or the loss plateaus early, switch to Leaky ReLU (0.01-0.1). Building attention/LLM-style models? GELU or SiLU. Sigmoid ONLY on outputs that must be probabilities or inside gates. Log the fraction of dead units once per training — it is a 3-line sanity check that catches silent failures."
          }
        },
        {
          "p": "One more connection worth having in your pocket: activation choice and initialization are a <b>paired decision</b>. He initialization matches ReLU's variance (half the units are zero); Xavier matches tanh. Mismatch them and deep stacks either explode or vanish before training even starts — which is exactly the next topic's territory, together with the math of why."
        },
        {
          "iq": [
            {
              "q": "Why do we need non-linear activation functions at all?",
              "a": "Because compositions of linear functions are linear: `W3(W2(W1 x))` simplifies to `W'x`, so a 100-layer linear net has the expressive power of one layer. Non-linearity between layers lets the network build hierarchical features — edges from pixels, faces from edges, meaning from tokens."
            },
            {
              "q": "What is dying ReLU and how do you detect and fix it?",
              "a": "A ReLU unit whose pre-activation is negative for ALL inputs: output always 0, gradient always 0, so it never updates again. Detect: log the fraction of units with zero activation across a batch (5-40% dead = red flag). Fix: lower the learning rate, use He initialization, or switch to Leaky ReLU / GELU / ELU which keep a gradient on the negative side."
            },
            {
              "q": "Why did transformers choose GELU over ReLU?",
              "a": "GELU is smooth everywhere (no hard zero), weights inputs by their probability of being \"useful\" (`z·Φ(z)`), and empirically trains better in very deep, very wide FFNs where a kink at zero creates optimization noise. The gain per layer is small; at 100+ layers it compounds. Cost is one erf() evaluation — negligible on GPU."
            },
            {
              "q": "Where is sigmoid saturation actually a FEATURE?",
              "a": "Inside gating mechanisms — LSTM/GRU input, forget and output gates. A gate is supposed to be a 0/1 valve: saturation pushes it confidently open or shut and keeps it there. The same property that kills learning in hidden layers is exactly what you want in a switch."
            },
            {
              "q": "You replace sigmoid with ReLU and training gets WORSE. What do you check first?",
              "a": "Initialization and learning rate. ReLU zeroes half the pre-activations, so activations grow layer over layer under Xavier init — switch to He init. Also check the LR (ReLU is spikier at zero) and whether the final layer expects a bounded output (sigmoid) that ReLU now blows up. Activation swaps cascade into init and loss decisions."
            }
          ]
        },
        {
          "hw": [
            "Plot (matplotlib is allowed here) sigmoid, tanh, ReLU and GELU on [-4, 4] with their autograd derivatives below them. Annotate the saturation zones for sigmoid at |z| > 4.",
            "Re-run the dying-ReLU demo with lr in {0.02, 0.05, 0.2, 0.5} and log final loss + dead-units-% for each. Find the sweet spot and write one sentence about the trade-off you see.",
            "Swap the demo network's ReLU for Leaky ReLU(0.05) at lr=0.5 and compare dead units. Explain why the negative slope rescues them.",
            "Build a 3-layer MLP where you FORGET the activation between layers, train it on sin(x), and report the loss. Compare against the activated version — feel the non-linearity gap with your own numbers."
          ]
        }
      ],
      "check": [
        "A ReLU unit gets strictly negative inputs on every example. What local derivative reaches its incoming weights?",
        "Zero",
        "One",
        "The negative half is flat. A leaky variant keeps a small slope there.",
        1
      ],
      "quiz": [
        "Activation Functions",
        [
          "An optimizer turns gradients and optional running statistics into parameter updates.",
          "A perceptron applies a threshold to a weighted sum to make a binary decision.",
          "An activation function transforms a layer’s output, allowing stacked layers to express nonlinear relationships."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to torch.tensor and call it before binding z. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Bind (name, fn) to each item of [('sigmoid', F.sigmoid), ('relu', F.relu), ('gelu', F.gelu)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Evaluate the arguments to torch.tensor and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "15": "Call fn(x).backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Forward Propagation",
      "definition": "A forward pass computes predictions from inputs and current parameters.",
      "mins": 15,
      "tags": [
        "forward propagation",
        "matrix shapes",
        "universal approximation",
        "parameter count"
      ],
      "blocks": [
        {
          "p": "Forward propagation is just matrix multiplication wearing a trench coat: <b>input vector × weights + bias → activation → repeat</b>. Every \"layer\" is one sandwich of that. Get fluent in the shape algebra and you can read any architecture diagram — ResNet, BERT, anything — as a stack of shapes flowing through."
        },
        {
          "math": "Z^{(l)} = A^{(l-1)} W^{(l)} + b^{(l)} \\qquad A^{(l)} = g\\!\\left(Z^{(l)}\\right) \\qquad X \\in \\mathbb{R}^{n \\times d}",
          "mcap": "one batch X (n rows, d features) flows right; W shapes the width, g shapes the values"
        },
        {
          "fig": {
            "t": "shape flow through a small MLP",
            "cap": "Numbers to memorize: parameters of a layer = (in × out) + out. This net: 47 + 27 = 74.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"150\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"115\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">X (n × 4)</text><text x=\"115\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">input, 4 features</text><line x1=\"190\" y1=\"125\" x2=\"260\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"270\" y=\"90\" width=\"160\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"350\" y=\"115\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">4→8, ReLU</text><text x=\"350\" y=\"135\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">W (4×8) + b (8) = 40 params</text><line x1=\"430\" y1=\"125\" x2=\"500\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"510\" y=\"90\" width=\"160\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"590\" y=\"115\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">8→3, ReLU</text><text x=\"590\" y=\"135\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">W (8×3) + b (3) = 27 params</text><line x1=\"670\" y1=\"125\" x2=\"740\" y2=\"125\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"750\" y=\"90\" width=\"90\" height=\"70\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"795\" y=\"120\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ŷ (n×3)</text><text x=\"795\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">logits</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">n = batch size — it rides along every row; parameters depend only on feature widths</text></svg>"
          }
        },
        {
          "code": "import numpy as np\n\n# Compute pre-activation Z = A @ W + b and apply the requested nonlinearity\ndef layer(A, W, b, g):\n    Z = A @ W + b\n    return np.tanh(Z) if g == \"tanh\" else Z          # tanh for hidden, linear for logits\n\nX = np.array([[0.5, -1.2, 2.0, 0.3],\n              [1.5,  0.4, -0.7, 1.1]])               # batch of n=2, d=4\n# Define 4x8 hidden weight matrix W1 (four input features to eight hidden units)\nW1 = np.array([[ 0.2, -0.4,  0.9,  0.1, -0.3,  0.5,  0.0,  0.7],\n               [-0.6,  0.3,  0.2, -0.8,  0.4,  0.1,  0.5, -0.2],\n               [ 0.8,  0.1, -0.5,  0.3,  0.6, -0.4,  0.2,  0.0],\n               # Final row of W1 and zero-initialized 8-dim hidden bias vector\n               [ 0.1,  0.7,  0.3, -0.2, -0.9,  0.4, -0.6,  0.5]])\nb1 = np.zeros(8)\n# Initialize 8x3 output weights W2 from N(0, 0.3) and zero biases\nW2 = np.random.default_rng(0).normal(0, 0.3, (8, 3))\nb2 = np.zeros(3)\n\n# Propagate batch through hidden tanh layer then linear logit head\nH  = layer(X, W1, b1, \"tanh\")\nlogits = layer(H, W2, b2, \"linear\")\n# Verify tensor shapes across layers and print sample output logits\nprint(\"X:\", X.shape, \"-> H:\", H.shape, \"-> logits:\", logits.shape)\nprint(\"logits row 0:\", logits[0].round(3))",
          "lang": "python",
          "label": "forward pass: shapes are the contract",
          "out": "X: (2, 4) -> H: (2, 8) -> logits: (2, 3)\nlogits row 0: [-0.431 -0.534  0.331]"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Reading a layer like an engineer"
        },
        {
          "list": [
            "A layer transforms <b>(n, d_in)</b> into <b>(n, d_out)</b> — the batch dimension n never changes inside a layer.",
            "<b>Parameters depend only on widths</b>: <code>in × out + out</code>. A batch of 1 and a batch of 10,000 cost the same memory in weights.",
            "The bias is a per-output shift — it is why a neuron can fire even when every input is zero.",
            "Activations are <b>element-wise</b>: they do not mix information across the batch or across features; only the matmul mixes."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Universal approximation — the theorem and the fine print"
        },
        {
          "p": "Cybenko (1989) / Hornik (1991): a network with one hidden layer of enough sigmoid (or any non-polynomial) units can approximate any continuous function on a compact set to arbitrary accuracy. This is the license that makes neural nets legitimate. The fine print matters more than the headline: it says nothing about <b>how many units</b> (can be exponentially many), <b>whether SGD finds them</b>, or <b>whether your dataset contains enough signal</b>. Depth is the practical answer to all three — deep nets approximate complicated functions with exponentially fewer neurons than shallow ones."
        },
        {
          "note": {
            "t": "info",
            "title": "What \"learns any function\" does NOT mean",
            "text": "UAT is about existence, not optimization or data. A net CAN represent f ≠ it will find f from your 500 noisy rows. That gap is exactly what the rest of this chapter series — optimizers, regularization, generalization — exists to manage."
          }
        },
        {
          "code": "def count_params(dims):\n    # Sum weight matrix entries (din * dout) plus bias entries (dout) per layer\n    total = 0\n    for din, dout in zip(dims[:-1], dims[1:]):\n        total += din * dout + dout\n    # Return cumulative parameter count across all dense layers\n    return total\n\n# Break down parameter counts per layer for a 784-128-64-10 classifier\nprint(\"MLP 784-128-64-10 (MNIST-sized):\")\nprint(\"  784->128:\", 784*128+128, \"| 128->64:\", 128*64+64, \"| 64->10:\", 64*10+10)\nprint(\"  total:\", f\"{count_params([784,128,64,10]):,}\", \"parameters\")\n\nprint()\n# Compare wide shallow vs deep narrow architectures under similar parameter budgets\nprint(\"width vs depth, ~same budget:\")\nprint(\"  wide  784-512-10  :\", f\"{count_params([784,512,10]):,}\")\n# Contrast 64-unit vs 96-unit two-hidden-layer parameter totals\nprint(\"  deep  784-64-64-10:\", f\"{count_params([784,64,64,10]):,}\")\nprint(\"  deep  784-96-96-10:\", f\"{count_params([784,96,96,10]):,}\")",
          "lang": "python",
          "label": "parameter accounting is a 5-line function",
          "out": "MLP 784-128-64-10 (MNIST-sized):\n  784->128: 100480 | 128->64: 8256 | 64->10: 650\n  total: 109,386 parameters\n\nwidth vs depth, ~same budget:\n  wide  784-512-10  : 407,050\n  deep  784-64-64-10: 55,050\n  deep  784-96-96-10: 85,642"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "FLOPs, and why \"deep beats wide\""
        },
        {
          "p": "Compute per sample in a layer is <code>2 × in × out</code> FLOPs (multiply + add), so an MLP forward pass is dominated by its biggest matrix. The engineering consequence: <b>embedding/collapse layers (784→64, 4096→512) and FFN expand layers (512→2048) are where the money goes</b> — the same reason transformer FFNs are 4× the hidden width. Depth beats width because composing k layers of width w gives exponentially many distinct paths (k-wise interactions) that a single wide layer can only approximate with many independent units — and it generalizes better on natural data, which is hierarchical."
        },
        {
          "table": {
            "head": [
              "Shape change",
              "Example",
              "What it means",
              "Cost (params)"
            ],
            "rows": [
              [
                "expand",
                "512 → 2048 (FFN)",
                "more room for features to interact",
                "512×2048 ≈ 1.05M"
              ],
              [
                "project down",
                "2048 → 512",
                "compress back to residual stream",
                "same 1.05M"
              ],
              [
                "embedding",
                "vocab 50k → d 512",
                "token ID → dense vector (lookup, no matmul)",
                "50k × 512 ≈ 25.6M"
              ],
              [
                "classifier head",
                "768 → 2",
                "logits over classes",
                "tiny — usually fine-tuned only"
              ]
            ],
            "cap": "In transformers, embeddings + FFN own most of the parameters; attention matrices are comparatively cheap."
          }
        },
        {
          "iq": [
            {
              "q": "Walk me through the shapes in a forward pass of a 2-layer MLP with batch 32, input 100, hidden 50, output 5.",
              "a": "X: (32, 100). Layer 1: Z1 = X@W1 + b1 with W1 (100, 50), b1 (50,) → Z1 (32, 50); A1 = g(Z1) same shape. Layer 2: W2 (50, 5) → logits (32, 5). Total params: 100·50+50 + 50·5+5 = 5305. If asked for probabilities: softmax over the last axis — shape unchanged."
            },
            {
              "q": "Why does the batch dimension not affect the number of parameters?",
              "a": "Parameters are the weight matrices and biases — properties of the transformation, not the data. Batching stacks rows so one matmul processes all rows in parallel; it changes compute and memory ACTIVATION footprint (n × d per layer), never the learned state. This is exactly why GPUs love big batches."
            },
            {
              "q": "What does the Universal Approximation Theorem guarantee, and what does it not?",
              "a": "Guarantees: existence of a 1-hidden-layer network approximating any continuous function on a compact set. Does NOT guarantee: that the width is practical (can be exponential), that SGD will find those weights, or that your finite noisy dataset can identify them. It is a representational statement, not an optimization or generalization one."
            },
            {
              "q": "Your model has 10M parameters. Roughly how much GPU memory do the weights alone take in fp32, and what else eats memory during training?",
              "a": "10M × 4 bytes = 40MB for weights. Training also stores gradients (another 40MB) and optimizer state — Adam keeps two moments per param, +80MB — plus activations for backprop, which usually dominate (batch × layer widths × depth). Rule of thumb: Adam training costs ~4x the weight size in optimizer/gradient state before activations."
            },
            {
              "q": "Why do transformer FFNs expand to 4× hidden width then project back?",
              "a": "The expansion gives each token a high-dimensional scratchpad where non-linear (GELU/SwiGLU) interactions happen; projecting back returns it to the residual stream so blocks can stack cleanly. It is the single biggest parameter block in a transformer, and 4× empirically hits the quality-per-FLOP sweet spot for both BERT-era and Llama-era models."
            }
          ]
        },
        {
          "hw": [
            "Compute by hand the parameter count of MLP 100→256→128→10, then verify with your count_params function. Now redesign it to keep ~the same count but with two hidden layers instead of one.",
            "Write forward() for a 3-layer net WITHOUT numpy — pure Python loops over a batch of 3. Time both versions on a (1000, 784) input and report the speedup. That gap is why vectorization matters.",
            "Instrument the moons network from the last topic to print every intermediate shape during forward. Memorize the pattern: (n, d) → (n, h) → (n, k).",
            "Estimate FLOPs for one forward pass of your network on batch 256 (sum 2·in·out over layers). Compare with a transformer block of width 512 (attention + FFN 2048) — roughly how much bigger is it per token?"
          ]
        }
      ],
      "check": [
        "A dense layer maps 10 features to 4 outputs with bias. How many trainable scalars?",
        "44",
        "40",
        "There are 10 × 4 connection weights and one bias per output.",
        1
      ],
      "quiz": [
        "Forward Propagation",
        [
          "Backpropagation computes how each parameter contributed locally to the loss through the chain rule.",
          "A forward pass computes predictions from inputs and current parameters.",
          "A manual training loop makes the forward pass, derivative calculation and parameter update explicit."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 4,
        "guide": {
          "7": "Evaluate the arguments to np.array and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to np.array and call it before binding W1. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to np.zeros and call it before binding b1. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to np.random.default_rng(0).normal and call it before binding W2. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to np.zeros and call it before binding b2. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to layer and call it before binding H. Check the returned type. A function that mutates in place may return None.",
          "22": "Evaluate the arguments to layer and call it before binding logits. Check the returned type. A function that mutates in place may return None.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Compute A @ W and b before applying Add. Track units or tensor dimensions, then write the result beside Z.",
          "5": "Return np.tanh(Z) if g == 'tanh' else Z to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Loss Functions",
      "definition": "A loss converts prediction errors into the objective minimized during learning.",
      "mins": 15,
      "tags": [
        "loss functions",
        "mse",
        "cross entropy",
        "focal loss",
        "label smoothing"
      ],
      "blocks": [
        {
          "p": "The loss function is the <b>only thing your network is optimizing</b> — pick the wrong one and you will train a perfect model for the wrong problem, with beautiful converging curves. Regression, classification, ranking, imbalance: each has a right answer, and the reasoning behind each is what separates engineers from tutorial-followers."
        },
        {
          "table": {
            "head": [
              "Task",
              "Loss",
              "Output layer",
              "Notes"
            ],
            "rows": [
              [
                "regression, clean data",
                "MSE",
                "linear",
                "quadratic penalty — punishes big misses hard"
              ],
              [
                "regression, outliers",
                "MAE / Huber",
                "linear",
                "MAE robust but flat at 0; Huber = best of both"
              ],
              [
                "binary classification",
                "BCEWithLogits",
                "linear (1 logit)",
                "pass logits, NOT sigmoid outputs"
              ],
              [
                "multi-class classification",
                "CrossEntropy",
                "linear (C logits)",
                "applies log-softmax internally"
              ],
              [
                "extreme imbalance",
                "Focal",
                "linear",
                "down-weights easy examples, focus on hard ones"
              ],
              [
                "multi-label",
                "BCEWithLogits per class",
                "linear (C logits)",
                "classes independent — a post can be 3 tags at once"
              ],
              [
                "similarity / metric learning",
                "Triplet / Cosine",
                "embeddings",
                "pull matches together, push non-matches apart"
              ]
            ],
            "cap": "The \"with logits\" rule: put the squashing in the loss — numerically stable, one less bug."
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "MSE, MAE and the outlier tax"
        },
        {
          "math": "\\text{MSE} = \\frac{1}{n}\\sum_i (y_i - \\hat{y}_i)^2 \\qquad \\text{MAE} = \\frac{1}{n}\\sum_i |y_i - \\hat{y}_i| \\qquad \\text{Huber} = \\begin{cases} \\tfrac{1}{2}(y-\\hat{y})^2 & |e|\\le\\delta \\\\ \\delta|e| - \\tfrac{\\delta^2}{2} & \\text{else} \\end{cases}",
          "mcap": "MSE squares errors → one house priced 10× wrong bends the whole model; MAE treats it linearly; Huber switches from quadratic to linear past δ"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\npred  = torch.tensor([2.5, 1.0, 4.0, 3.2])\ntrue  = torch.tensor([2.0, 1.0, 3.5, 8.0])        # last target is an outlier\n# Print raw residuals to contrast how each loss reacts to the 8.0 outlier\nprint(\"errors :\", (true - pred).tolist())\nprint(f\"MSE  : {F.mse_loss(pred, true):.3f}   <- outlier dominates\")\nprint(f\"MAE  : {F.l1_loss(pred, true):.3f}\")\n# Evaluate Huber loss, which switches from quadratic to linear past delta=1.0\nprint(f\"Huber: {F.huber_loss(pred, true, delta=1.0):.3f}\")\n\n# Measure MSE sensitivity when only the outlier prediction shifts slightly\npred2 = torch.tensor([2.5, 1.0, 4.0, 3.3])        # tiny overall improvement\nprint(f\"\\nMSE after fixing outlier only: {F.mse_loss(pred2, true):.3f}  (was {F.mse_loss(pred, true):.3f})\")",
          "lang": "python",
          "label": "one outlier changes which loss you should pick",
          "out": "errors : [-0.5, 0.0, -0.5, 4.800000190734863]\nMSE  : 5.885   <- outlier dominates\nMAE  : 1.450\nHuber: 1.138\n\nMSE after fixing outlier only: 5.647  (was 5.885)"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Cross-entropy, derived not memorized"
        },
        {
          "p": "Classification trains a softmax over class logits, then asks for the negative log-likelihood of the true class. Softmax turns logits into a probability distribution; −log(p_true) is the loss. The gradient is the punchline every interviewer wants: <b>∂L/∂z = p − y</b>, the whole probability vector minus the one-hot truth. Big error ⇒ big gradient; confident and correct ⇒ near-zero gradient. Learning speed is automatically proportional to how wrong you are."
        },
        {
          "math": "\\mathcal{L} = -\\log p_{y} \\qquad p = \\mathrm{softmax}(z) \\qquad \\frac{\\partial \\mathcal{L}}{\\partial z_i} = p_i - \\mathbb{1}[i = y]",
          "mcap": "the cleanest gradient in deep learning"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# Create 2x3 raw logits and integer ground-truth class indices\nlogits = torch.tensor([[ 2.0, -1.0, 0.5],\n                       [ 0.3,  1.2, -0.8]])\ntargets = torch.tensor([0, 2])\n\n# the long way, so the machinery is visible\np = F.softmax(logits, dim=1)\nlogp = torch.log(p)\n# Gather log-probabilities at the true class indices and average the NLL\nmanual = -logp[torch.arange(2), targets].mean()\n\nbuiltin = F.cross_entropy(logits, targets)         # does log-softmax internally\n# Verify manual softmax + NLL matches PyTorch's numerically stable cross_entropy\nprint(\"softmax probs:\", p.numpy().round(3).tolist())\nprint(f\"manual  -log(p_true): {manual.item():.4f}\")\nprint(f\"F.cross_entropy     : {builtin.item():.4f}\")\n# Show dL/dlogits = (p - y_onehot) using one-hot encoded class targets\nprint(\"gradient of CE wrt logits = p - onehot:\")\nonehot = F.one_hot(targets, 3).float()\nprint((p - onehot).numpy().round(3))",
          "lang": "python",
          "label": "cross-entropy from scratch == built-in",
          "out": "softmax probs: [[0.7860000133514404, 0.039000000804662704, 0.17499999701976776], [0.2639999985694885, 0.6489999890327454, 0.08799999952316284]]\nmanual  -log(p_true): 1.3372\nF.cross_entropy     : 1.3372\ngradient of CE wrt logits = p - onehot:\n[[-0.214  0.039  0.175]\n [ 0.264  0.649 -0.912]]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Imbalance, focal loss and label smoothing"
        },
        {
          "p": "Real datasets lie: fraud is 0.1%, cancer is 1%. Plain CE is happy to predict the majority class everywhere and score 99.9%. The fixes, in order of how often you will use them: <b>class weights</b> (<code>weight=</code> in CrossEntropyLoss — rare classes count more), <b>focal loss</b> (multiplies by (1−p)<sup>γ</sup>, so easy 99%-confident examples stop dominating the gradient), and <b>label smoothing</b> (targets 0.9/0.1 instead of 1/0 — stops the net from pushing logits to infinity, and is standard in training transformers)."
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\n\n# focal loss, 10 lines — the imbalance workhorse of detection papers\n# Compute per-sample binary cross-entropy before applying focal modulation\ndef focal_loss(logits, targets, gamma=2.0, alpha=0.25):\n    bce = F.binary_cross_entropy_with_logits(logits, targets, reduction=\"none\")\n    p = torch.sigmoid(logits)\n    # Extract true-class probability pt and down-weight well-classified examples\n    pt = p * targets + (1 - p) * (1 - targets)      # prob of the TRUE class\n    w = alpha * (1 - pt) ** gamma                    # easy examples -> tiny weight\n    return (w * bce).mean()\n\n# Define sample logits/labels and compare standard BCE against focal loss\nlogits = torch.tensor([-1.0, 2.0, 0.2, 3.0])\nlabels = torch.tensor([0., 1., 0., 1.])\nbce = F.binary_cross_entropy_with_logits(logits, labels)\n# Evaluate focal loss and inspect how it down-weights confident predictions\nfl  = focal_loss(logits, labels)\nprint(f\"BCE  : {bce:.4f}\")\nprint(f\"focal: {fl:.4f}  <- down-weights the already-easy examples\")\n\n# label smoothing in one flag\n# Compare hard targets against 0.1 label smoothing in CrossEntropyLoss\nce_hard = nn.CrossEntropyLoss(label_smoothing=0.0)\nce_soft = nn.CrossEntropyLoss(label_smoothing=0.1)\n# Evaluate smoothed vs unsmoothed cross-entropy on sample class targets\nprint(f\"CE hard targets    : {ce_hard(logits.unsqueeze(0).expand(2,4), torch.tensor([1,3])):.4f}\")\nprint(f\"CE smoothed (0.1)  : {ce_soft(logits.unsqueeze(0).expand(2,4), torch.tensor([1,3])):.4f}\")",
          "lang": "python",
          "label": "focal loss + label smoothing, production-ready",
          "out": "BCE  : 0.3217\nfocal: 0.0166  <- down-weights the already-easy examples\nCE hard targets    : 0.8695\nCE smoothed (0.1)  : 1.0145"
        },
        {
          "note": {
            "t": "warn",
            "title": "Accuracy is not calibrated by default",
            "text": "A CE-trained net can be 90% accurate while its \"0.9 probability\" is really 0.7 in production (over-confidence, especially with label smoothing off and long training). If downstream code thresholds probabilities, validate calibration (reliability curve or expected calibration error) — or re-calibrate with temperature scaling on the val set."
          }
        },
        {
          "iq": [
            {
              "q": "Why is cross-entropy preferred over MSE for classification?",
              "a": "Three reasons. (1) With MSE + sigmoid the gradient contains a σ'(z) factor that vanishes when the neuron is very wrong (saturated) — learning stalls exactly where you need it. CE's gradient is simply p − y, no saturation factor. (2) MSE treats class outputs as unbounded numbers; CE treats them as a probability distribution, matching the task. (3) CE is the negative log-likelihood, so minimizing it is maximum likelihood estimation — statistically principled."
            },
            {
              "q": "When would you deliberately choose MAE over MSE for regression?",
              "a": "When outliers are data errors you must not chase: price datasets with typos, sensor glitches. MSE squares the outlier's error and drags the fit; MAE's gradient is constant (±1), so all errors push equally and the median-ish fit survives. Cost: MAE is flat at zero (no gradient exactly at 0) and converges slower near the optimum — Huber bridges the two."
            },
            {
              "q": "Explain focal loss in one sentence and say where it is standard.",
              "a": "Focal multiplies CE by (1 − p_true)^γ, so examples the model already gets right with high confidence contribute almost no gradient, and learning focuses on hard/ambiguous cases — standard in object detection (YOLO, RetinaNet) where 99% of anchors are easy background."
            },
            {
              "q": "What is label smoothing and why did BERT/GPT-era training adopt it?",
              "a": "Replace one-hot targets 1/0 with e.g. 0.9/0.1: the optimal logits stay finite instead of diverging toward infinity, gradients stay healthy late in training, and the model generalizes/calibrates better. It regularizes over-confidence — cheap (one flag in CrossEntropyLoss) and nearly free of accuracy cost."
            },
            {
              "q": "Your BCEWithLogitsLoss model predicts constant 0.5 for everything. Name three concrete causes.",
              "a": "(1) Learning rate too low/high or zero grads — check loss actually decreases and inspect gradients. (2) Extreme class imbalance — model minimizes loss by outputting the base rate; use pos_weight or resampling. (3) Inputs carry no signal or are unscaled (all zeros / constant) — check input stats and a linear baseline. Also verify labels aren't accidentally all the same value after a pipeline bug."
            }
          ]
        },
        {
          "hw": [
            "Take the outlier demo and sweep delta in Huber (0.1, 0.5, 1, 2, 5). Report MSE/MAE/Huber for each delta and explain the trend — where does Huber behave like MSE, where like MAE?",
            "Train a tiny net on make_moons with class weights 1:1, then with the true imbalance of 95:5 (duplicate one class). Watch accuracy hit ~95% while recall of the rare class is 0 — then fix it with weight= and report the new confusion matrix.",
            "Implement softmax+CE in pure numpy (no torch), differentiate it on paper to confirm gradient = p − y, and numerically check with a finite-difference gradient on 3 logits.",
            "Add label_smoothing in {0, 0.05, 0.1, 0.2} to the moons training from nn:8 and compare test accuracy + max predicted probability. Smoothing trades peak confidence for generalization — measure it."
          ]
        }
      ],
      "check": [
        "Why pass logits directly to a combined softmax cross-entropy loss?",
        "It computes a stable log-softmax internally",
        "It expects probabilities already normalized",
        "Applying softmax first changes the objective when the loss interprets its input as logits.",
        0
      ],
      "quiz": [
        "Loss Functions",
        [
          "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow.",
          "Batch normalization standardizes selected activations using batch statistics during typical training and learned scale and shift.",
          "A loss converts prediction errors into the objective minimized during learning."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to torch.tensor and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate the arguments to torch.tensor and call it before binding true. Check the returned type. A function that mutates in place may return None.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to torch.tensor and call it before binding pred2. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Backpropagation",
      "definition": "Backpropagation computes how each parameter contributed locally to the loss through the chain rule.",
      "mins": 27,
      "tags": [
        "backpropagation",
        "chain rule",
        "computational graph",
        "autograd",
        "gradient check"
      ],
      "blocks": [
        {
          "p": "Backpropagation is not a learning algorithm — it is <b>efficient bookkeeping for the chain rule</b> across a computational graph. Forward pass stores what each node computed; backward pass walks the same graph in reverse, multiplying local derivatives. Once you trace it by hand on a 2-layer net, autograd stops being a black box forever."
        },
        {
          "fig": {
            "t": "forward builds the graph, backward re-walks it",
            "cap": "Each edge carries a local derivative. The backward pass multiplies them along paths — chain rule made mechanical.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"95\" width=\"120\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"90\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">x, W1</text><text x=\"90\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">input · weights</text><line x1=\"150\" y1=\"125\" x2=\"215\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"225\" y=\"95\" width=\"130\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"290\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">Z1 = xW1+b</text><text x=\"290\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">store for later</text><line x1=\"355\" y1=\"125\" x2=\"420\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"430\" y=\"95\" width=\"120\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"490\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">A1 = g(Z1)</text><text x=\"490\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">store g'(Z1)</text><line x1=\"550\" y1=\"125\" x2=\"615\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"625\" y=\"95\" width=\"110\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"680\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">ŷ = A1·W2</text><text x=\"680\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">logits</text><line x1=\"735\" y1=\"125\" x2=\"790\" y2=\"125\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"795\" y=\"95\" width=\"55\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"822\" y=\"130\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"12\" font-weight=\"700\">L</text><text x=\"822\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">loss</text><line x1=\"795\" y1=\"185\" x2=\"120\" y2=\"185\" stroke=\"#fb7185\" stroke-width=\"1.4\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"210\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"11\">backward: multiply local gradients in reverse — dL/dW1 falls out at the start</text></svg>"
          }
        },
        {
          "math": "\\frac{\\partial L}{\\partial W^{(1)}} = \\frac{\\partial L}{\\partial \\hat{y}} \\cdot \\frac{\\partial \\hat{y}}{\\partial A^{(1)}} \\cdot \\frac{\\partial A^{(1)}}{\\partial Z^{(1)}} \\cdot \\frac{\\partial Z^{(1)}}{\\partial W^{(1)}}",
          "mcap": "the chain rule across one hidden layer — backprop just does this for every parameter at once, sharing intermediate terms"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The one question backprop answers"
        },
        {
          "p": "Every parameter asks: <b>\"if I wiggle slightly, how much does the loss move?\"</b> — that number is its gradient. Early layers get their answer indirectly: the loss speaks to the last layer, which speaks to the one before, all the way back. Backprop is the delivery mechanism, and because intermediate gradients are reused (one tree, many leaves), it computes ALL parameter gradients in roughly the cost of one extra forward pass — that efficiency claim is why it won in 1986."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Do it by hand once — then let autograd check you"
        },
        {
          "code": "import numpy as np, torch\n\n# --- tiny net: x(2) -> tanh layer(3) -> linear out(1) -> MSE ---\n# Define fixed inputs and 2->3 hidden layer weight matrix W1\nx = np.array([1.0, -0.5])\nW1 = np.array([[ 0.4, -0.6, 0.2],\n               [ 0.9,  0.3, -0.8]])\n# Set hidden bias b1, 3->1 output weights W2, scalar bias b2, and target\nb1 = np.array([0.1, 0.0, -0.1])\nW2 = np.array([0.5, -0.2, 0.7])\nb2 = 0.05\n# Set scalar target y_true = 1.0 for MSE computation\ny_true = 1.0\n\n# forward\n# Forward pass: hidden linear + tanh activation\nz1 = W1.T @ x + b1\na1 = np.tanh(z1)\n# Compute linear output prediction yhat and squared-error loss\nyhat = W2 @ a1 + b2\nloss = (yhat - y_true) ** 2\n\n# backward — chain rule, one node at a time\n# Differentiate squared error with respect to yhat, W2, and b2\ndL_dyhat  = 2 * (yhat - y_true)          # d (yhat-y)^2 / d yhat\ndL_dW2    = dL_dyhat * a1                # yhat = W2 @ a1\ndL_db2    = dL_dyhat\n# Backpropagate through W2 and tanh derivative (1 - a1^2) to get hidden grads\ndL_da1    = dL_dyhat * W2\ndL_dz1    = dL_da1 * (1 - a1 ** 2)       # tanh'\ndL_dW1    = np.outer(x, dL_dz1)          # z1 = W1.T @ x\ndL_db1    = dL_dz1\n\n# --- autograd verifies every number ---\n# Mirror input and layer parameters as PyTorch tensors with requires_grad=True\ntx  = torch.tensor(x, requires_grad=False)\ntW1 = torch.tensor(W1, requires_grad=True)\ntb1 = torch.tensor(b1, requires_grad=True)\n# Track gradients on output-layer parameters tW2 and tb2 as well\ntW2 = torch.tensor(W2, requires_grad=True)\ntb2 = torch.tensor(b2, requires_grad=True)\ntz1 = tx @ tW1 + tb1\n# Run the identical tanh + linear forward graph in PyTorch\nta1 = torch.tanh(tz1)\nty  = ta1 @ tW2 + tb2\ntl  = (ty - y_true) ** 2\n# Call backward() to populate .grad on all leaf parameter tensors\ntl.backward()\n\n# Check max absolute difference between manual chain-rule grads and autograd\nprint(\"max |dL/dW1 manual - autograd| :\", np.abs(dL_dW1 - tW1.grad.numpy()).max())\nprint(\"max |dL/db1 manual - autograd| :\", np.abs(dL_db1 - tb1.grad.numpy()).max())\nprint(\"max |dL/dW2 manual - autograd| :\", np.abs(dL_dW2 - tW2.grad.numpy()).max())\n# Confirm manual scalar loss matches autograd loss\nprint(\"loss:\", round(float(loss), 6), \"| autograd loss:\", round(tl.item(), 6))",
          "lang": "python",
          "label": "manual backprop verified against autograd",
          "out": "max |dL/dW1 manual - autograd| : 8.203290269293007e-10\nmax |dL/db1 manual - autograd| : 8.203290269293007e-10\nmax |dL/dW2 manual - autograd| : 9.464458106123175e-10\nloss: 0.225159 | autograd loss: 0.225159"
        },
        {
          "note": {
            "t": "tip",
            "title": "The gradient-check superpower",
            "text": "This \"manual vs autograd\" trick scales to ANY architecture. When you write custom layers or losses, always compare against torch.autograd.gradcheck or finite differences (f(x+ε)−f(x−ε))/2ε. A 10-line check has caught more silent bugs in real ML codebases than any code review."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What autograd actually does — and what it costs"
        },
        {
          "list": [
            "<b>Build a graph</b>: every tensor op records its inputs and the function that produced it (that is the <code>grad_fn</code> you see printed on tensors).",
            "<b>Store activations</b>: backward needs them, which is why training memory ≈ activations of ALL layers — the real memory hog, not the weights.",
            "<b>Reverse-mode differentiation</b>: one backward pass gives ∂L/∂(every parameter) — perfect when outputs (1 loss) ≪ inputs (millions of params). Forward-mode would need one pass per input.",
            "<b>Gradient accumulation</b>: <code>.backward()</code> ADDS into <code>.grad</code> — forget <code>optimizer.zero_grad()</code> and your \"gradients\" are the sum over every step since the start. The classic silent training bug.",
            "<b>Memory escape hatches</b>: gradient checkpointing re-computes activations instead of storing them (30% slower, big memory win); <code>no_grad</code>/<code>detach()</code> cut branches you do not need (inference, targets)."
          ]
        },
        {
          "p": "Two failure modes worth naming: <b>vanishing gradients</b> (multiplying many factors &lt; 1 through depth — sigmoid squashing, or deep plain stacks; fixed by ReLU, residual connections, normalization) and <b>exploding gradients</b> (factors &gt; 1 compound; fixed by gradient clipping — standard in RNNs, visible as loss NaN spikes). Both are symptoms of the same multiplication chain, and both return with a vengeance when we hit recurrent nets."
        },
        {
          "iq": [
            {
              "q": "Explain backpropagation to a smart non-engineer in 30 seconds.",
              "a": "The network is a pipeline of simple math steps. To improve it we ask every knob \"how much did you contribute to the mistake?\" The answer flows backward through the pipeline: the last layer knows its blame directly, and each earlier layer inherits blame from the layers it feeds, adjusted by how sensitive each connection is. One backward sweep prices every knob simultaneously — then all knobs take a small step downhill."
            },
            {
              "q": "Why is backprop more efficient than numerically differentiating each weight?",
              "a": "Numerical per-weight differencing costs one full forward pass per parameter — 10M params = 10M forward passes. Backprop reuses intermediate gradients (the chain rule shares sub-expressions), computing ALL gradients in one backward pass that costs about the same as one forward. That ~2-3x total cost for all-parameter gradients is the entire reason deep learning is trainable."
            },
            {
              "q": "What is the role of the computational graph in autograd, and when does it disappear?",
              "a": "Every operation during forward records a node (inputs + how to differentiate). `.backward()` traverses that graph in reverse topological order, multiplying local gradients. The graph is freed after backward (or when you exit no_grad/detach) — which is why keeping references to forward tensors with requires_grad leaks memory, and why inference is wrapped in torch.no_grad() to skip graph building entirely."
            },
            {
              "q": "Your loss suddenly grows by ~N× every step where N = batch count. What is the bug?",
              "a": "Missing `optimizer.zero_grad()` (or `model.zero_grad()`): PyTorch ACCUMULATES gradients into .grad, so each step's update includes gradients from all previous steps — effectively a growing, exploding learning rate. Fix: zero before/after each backward. Interview follow-up: the flip side is that accumulation is a FEATURE for gradient accumulation with large effective batch sizes."
            },
            {
              "q": "What causes vanishing gradients and name three fixes used in modern architectures.",
              "a": "Backward passes multiply many local derivatives; factors < 1 shrink the signal exponentially with depth, so early layers barely move. Fixes: (1) ReLU/GELU activations instead of saturating sigmoid/tanh; (2) residual/skip connections giving gradients a highway (ResNet); (3) normalization (BatchNorm/LayerNorm) keeping activation scales stable — plus LSTM-style gates for the recurrent case. Gradient clipping fixes the exploding sibling."
            }
          ]
        },
        {
          "hw": [
            "Extend the manual-backprop script with a SECOND hidden layer (2→3→3→1, tanh). Derive dL/dW1 through both layers by hand, verify against autograd, and keep the printed max-error as proof.",
            "Remove the tanh (pure linear net) and re-run: what happens to dL/dW1? Then replace tanh with sigmoid and train 500 steps on a target far from the init — observe how slow learning gets when the sigmoid saturates.",
            "Deliberately forget zero_grad() in a 50-step training loop and log loss each step. Plot or print the saw-tooth/explosion. Then fix it and compare — one line, completely different training.",
            "Use torch.autograd.gradcheck on your custom function f(x) = (x @ W).tanh().sum() with double precision tensors. Read the docs on gradcheck requirements (float64, small inputs) — this belongs in your personal utility belt."
          ]
        },
        {
          "h": "Check backpropagation under saturation"
        },
        {
          "p": "For binary cross-entropy with logits the output derivative simplifies to sigmoid(z) minus the target. Evaluating log(sigmoid(z)) separately can lose the signal at extreme inputs. Compare the stable fused loss gradient to the analytic answer and remember that a mean loss divides by batch size."
        },
        {
          "code": "# Test numerical stability of BCE with logits under extreme +/-1000 saturation\nimport torch\nz = torch.tensor([-1000.,0.,1000.],requires_grad=True)\ny = torch.tensor([1.,0.,0.])\n# Compute stable log-sum-exp BCE loss and backpropagate gradients to z\nloss = torch.nn.functional.binary_cross_entropy_with_logits(z,y)\nloss.backward()\n# Verify autograd matches analytical (sigmoid(z) - y) / N without NaN or Inf\ntorch.testing.assert_close(z.grad,(z.detach().sigmoid()-y)/len(y))\nprint(torch.isfinite(z.grad).all().item(),z.grad.sign().tolist())",
          "label": "Check backpropagation under saturation",
          "lang": "python",
          "verify": "run",
          "out": "True [-1.0, 1.0, 1.0]"
        },
        {
          "task": "What changes under reduction=\"sum\"?",
          "solution": "Each example contributes its full gradient. The norm for this batch grows by a factor of three."
        }
      ],
      "check": [
        "A shared weight is used twice in xw + xw. What is the derivative with respect to w?",
        "2x",
        "x",
        "Each use contributes x. Gradient accumulation adds contributions from both edges.",
        1
      ],
      "quiz": [
        "A batch with four examples changes from mean loss to sum. What happens to the gradient for that batch?",
        [
          "Only its sign changes.",
          "It is divided by four.",
          "It scales by four."
        ],
        2
      ],
      "workshop": {
        "block": 8,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to np.array and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to np.array and call it before binding W1. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.array and call it before binding b1. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.array and call it before binding W2. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate 0.05 before assigning b2. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate 1.0 before assigning y_true. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Compute W1.T @ x and b1 before applying Add. Track units or tensor dimensions, then write the result beside z1.",
          "17": "Evaluate the arguments to np.tanh and call it before binding a1. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute W2 @ a1 and b2 before applying Add. Track units or tensor dimensions, then write the result beside yhat.",
          "20": "Compute yhat - y_true and 2 before applying Pow. Track units or tensor dimensions, then write the result beside loss.",
          "24": "Compute 2 and yhat - y_true before applying Mult. Track units or tensor dimensions, then write the result beside dL_dyhat.",
          "25": "Compute dL_dyhat and a1 before applying Mult. Track units or tensor dimensions, then write the result beside dL_dW2.",
          "26": "Bind dL_db2 to the same object as dL_dyhat. Rebinding one name and changing a shared object have different effects.",
          "28": "Compute dL_dyhat and W2 before applying Mult. Track units or tensor dimensions, then write the result beside dL_da1.",
          "29": "Compute dL_da1 and 1 - a1 ** 2 before applying Mult. Track units or tensor dimensions, then write the result beside dL_dz1.",
          "30": "Evaluate the arguments to np.outer and call it before binding dL_dW1. Check the returned type. A function that mutates in place may return None.",
          "31": "Bind dL_db1 to the same object as dL_dz1. Rebinding one name and changing a shared object have different effects.",
          "35": "Evaluate the arguments to torch.tensor and call it before binding tx. Check the returned type. A function that mutates in place may return None.",
          "36": "Evaluate the arguments to torch.tensor and call it before binding tW1. Check the returned type. A function that mutates in place may return None.",
          "37": "Evaluate the arguments to torch.tensor and call it before binding tb1. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate the arguments to torch.tensor and call it before binding tW2. Check the returned type. A function that mutates in place may return None.",
          "40": "Evaluate the arguments to torch.tensor and call it before binding tb2. Check the returned type. A function that mutates in place may return None.",
          "41": "Compute tx @ tW1 and tb1 before applying Add. Track units or tensor dimensions, then write the result beside tz1.",
          "43": "Evaluate the arguments to torch.tanh and call it before binding ta1. Check the returned type. A function that mutates in place may return None.",
          "44": "Compute ta1 @ tW2 and tb2 before applying Add. Track units or tensor dimensions, then write the result beside ty.",
          "45": "Compute ty - y_true and 2 before applying Pow. Track units or tensor dimensions, then write the result beside tl.",
          "47": "Call tl.backward and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "50": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "51": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "52": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "54": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Optimizers — SGD & Adam",
      "definition": "An optimizer turns gradients and optional running statistics into parameter updates.",
      "mins": 16,
      "tags": [
        "optimizers",
        "sgd",
        "momentum",
        "adam",
        "adamw",
        "learning rate schedule"
      ],
      "blocks": [
        {
          "p": "All optimizers do the same thing — <b>step downhill on the loss surface</b> — but they disagree violently about how to use history. Plain SGD is a drunk walker: honest gradients, terrible zig-zags. Momentum remembers. Adam adapts per-parameter. Choosing and tuning them is the highest-leverage 10 minutes of any training run."
        },
        {
          "fig": {
            "t": "same valley, three walkers",
            "cap": "SGD zig-zags across the steep axis; momentum averages out the oscillation; Adam takes adaptive, per-axis steps.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><ellipse cx=\"430\" cy=\"125\" rx=\"330\" ry=\"85\" fill=\"none\" stroke=\"#2a2a2a\" stroke-width=\"1.2\"/><ellipse cx=\"430\" cy=\"125\" rx=\"220\" ry=\"56\" fill=\"none\" stroke=\"#2a2a2a\" stroke-width=\"1.2\"/><ellipse cx=\"430\" cy=\"125\" rx=\"120\" ry=\"30\" fill=\"none\" stroke=\"#2a2a2a\" stroke-width=\"1.2\"/><ellipse cx=\"430\" cy=\"125\" rx=\"50\" ry=\"14\" fill=\"none\" stroke=\"#2a2a2a\" stroke-width=\"1.2\"/><circle cx=\"430\" cy=\"125\" r=\"4\" fill=\"#22c55e\"/><text x=\"444\" y=\"122\" text-anchor=\"start\" fill=\"#22c55e\" font-size=\"10\">minimum</text><polyline points=\"150,40 260,150 340,90 400,140 430,118 445,128 455,124\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"2\"/><text x=\"150\" y=\"30\" text-anchor=\"start\" fill=\"#fb7185\" font-size=\"11\">SGD (zig-zag)</text><polyline points=\"120,60 230,130 330,130 420,126 448,125\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"120\" y=\"50\" text-anchor=\"start\" fill=\"#38bdf8\" font-size=\"11\">momentum (smoothed)</text><polyline points=\"100,80 200,110 300,118 380,122 435,125\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2\"/><text x=\"100\" y=\"70\" text-anchor=\"start\" fill=\"#a78bfa\" font-size=\"11\">Adam (adaptive)</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">contour lines of one loss surface — same gradients, very different paths</text></svg>"
          }
        },
        {
          "math": "v \\leftarrow \\beta v + (1-\\beta)\\,g \\qquad \\theta \\leftarrow \\theta - \\eta\\, v \\qquad \\text{(momentum)}",
          "mcap": "momentum: the update is an exponential moving average of past gradients — oscillating components cancel, consistent components amplify"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Learning rate is 80% of the job"
        },
        {
          "p": "Before touching optimizer choice, tune the learning rate — no optimizer rescues a bad one. Too small: the loss crawls for hours. Too large: the loss oscillates, plateaus or explodes to NaN. The principled first move is an <b>LR sweep</b>: train a few hundred steps at exponentially spaced rates on YOUR data and keep the largest one that converges smoothly. For Adam-family on typical supervised problems, 3e-4 → 1e-3 is the classic starting window."
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Generate 512 2D points labeled by quadrant sign agreement (XOR-like boundary)\ntorch.manual_seed(0)\nX = torch.randn(512, 2)\ny = (X[:, 0] * X[:, 1] > 0).float().unsqueeze(1)      # XOR-ish, non-linear\n# Build a 2-layer ReLU network and binary cross-entropy logit loss\nnet = nn.Sequential(nn.Linear(2, 32), nn.ReLU(), nn.Linear(32, 1))\nloss_fn = nn.BCEWithLogitsLoss()\n\nfor lr in [1e-1, 1e-2, 1e-3, 1e-4]:\n    torch.manual_seed(0)                              # same init every run\n    # Re-initialize fresh weights and Adam optimizer for each candidate learning rate\n    net = nn.Sequential(nn.Linear(2, 32), nn.ReLU(), nn.Linear(32, 1))\n    opt = torch.optim.Adam(net.parameters(), lr=lr)\n    losses = []\n    # Run 300 full-batch optimization steps and record loss trajectory\n    for step in range(300):\n        opt.zero_grad()\n        loss = loss_fn(net(X), y)\n        # Backpropagate gradients, step Adam, and log scalar loss\n        loss.backward(); opt.step()\n        losses.append(loss.item())\n    # Threshold logits at 0 to compute final classification accuracy per lr\n    acc = ((net(X) > 0).float() == y).float().mean().item()\n    print(f\"lr={lr:.0e}: loss {losses[0]:.3f} -> {losses[-1]:.3f} | acc {acc:.0%}\")",
          "lang": "python",
          "label": "one sweep beats a week of guessing",
          "out": "lr=1e-01: loss 0.708 -> 0.007 | acc 100%\nlr=1e-02: loss 0.708 -> 0.042 | acc 99%\nlr=1e-03: loss 0.708 -> 0.338 | acc 96%\nlr=1e-04: loss 0.708 -> 0.675 | acc 61%"
        },
        {
          "p": "Read the sweep like an engineer: this toy tolerated <code>1e-1</code> and punished <code>1e-4</code> with undertraining — but the tolerance is dataset-specific. On a 100-layer transformer, <code>1e-1</code> without warmup detonates in the first 20 steps. The sweep answers \"where does THIS problem break?\" — always run it on your actual data, at your actual batch size."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Momentum and adaptive scaling"
        },
        {
          "p": "Momentum (β ≈ 0.9) turns the gradient into a moving average: directions that keep agreeing get amplified, directions that flip-flop cancel — you get speed in ravines and stability on plateaus. RMSProp goes further: <b>divide each parameter's step by the running size of its own gradients</b>, so parameters with consistently big gradients take smaller steps and vice versa. Adam = momentum + RMSProp (plus bias correction for the early steps). Different parameters, different effective step sizes, automatically."
        },
        {
          "math": "m \\leftarrow \\beta_1 m + (1-\\beta_1)g \\qquad v \\leftarrow \\beta_2 v^2 + (1-\\beta_2)g^2 \\qquad \\theta \\leftarrow \\theta - \\eta\\, \\frac{m}{\\sqrt{v} + \\epsilon}",
          "mcap": "Adam: first moment (direction) over square root of second moment (scale) — per-parameter adaptive steps"
        },
        {
          "code": "import torch\n\ntorch.manual_seed(0)\ndef bowl(x):                                   # ill-conditioned quadratic\n    return (x[0] - 1.0) ** 2 + 20.0 * x[1] ** 2\n\n# Compare plain SGD, momentum SGD, and Adam from the same starting point\nnames = [\"SGD\", \"SGD+momentum\", \"Adam\"]\nprint(f\"{'optimizer':<14} final point            loss\")\nfor name in names:\n    # Reset parameter vector to (-3, 2) and instantiate the selected optimizer\n    x = torch.tensor([-3.0, 2.0], requires_grad=True)\n    if name == \"SGD\":       opt = torch.optim.SGD([x], lr=0.05)\n    if name == \"SGD+momentum\": opt = torch.optim.SGD([x], lr=0.05, momentum=0.9)\n    # Select Adam for adaptive per-coordinate scaling, then run 80 steps\n    if name == \"Adam\":      opt = torch.optim.Adam([x], lr=0.05)\n    for _ in range(80):\n        opt.zero_grad()\n        # Evaluate quadratic bowl loss, backpropagate, and step optimizer\n        loss = bowl(x)\n        loss.backward(); opt.step()\n    # Print final coordinates and residual loss for each optimizer\n    print(f\"{name:<14} ({x[0].item():+.4f}, {x[1].item():+.4f})    {bowl(x).item():.5f}\")\nprint(\"truth: (1, 0) — plain SGD never escapes the stretched axis\")",
          "lang": "python",
          "label": "optimizer race on an ill-conditioned bowl",
          "out": "optimizer      final point            loss\nSGD            (+0.9991, +2.0000)    80.00000\nSGD+momentum   (+0.9514, +0.0121)    0.00528\nAdam           (+0.1498, -0.0442)    0.76189\ntruth: (1, 0) — plain SGD never escapes the stretched axis"
        },
        {
          "p": "Plain SGD nails the gentle x-axis (its gradient is honest) but is <b>trapped at y = 2.0 forever</b>: each step overshoots the 40× steeper y-direction and bounces straight back. Momentum damps that oscillation and lands at 0.005 loss. Adam takes tiny adaptive steps in y (its huge gradients get divided down) while accelerating along x — different mechanism, same cure."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "AdamW and schedules — what modern training actually runs"
        },
        {
          "p": "The subtle trap: in vanilla Adam, L2 regularization gets <b>rescaled by the adaptive denominator</b>, so weights with big gradients get LESS decay — exactly backwards. <b>AdamW decouples</b> decay: shrink weights directly, apply adaptive steps to the gradient alone. Every transformer you have heard of trains with AdamW. On top of that sits a schedule: <b>warmup</b> (ramp LR over the first ~1-5% of steps — early gradients are garbage, do not trust them with a big step) then <b>cosine decay</b> to near zero. And a heresy worth knowing: well-tuned SGD+momentum sometimes generalizes BETTER than Adam on large vision tasks — Adam wins on convenience and transformers, SGD on flat-minima bias."
        },
        {
          "table": {
            "head": [
              "Optimizer",
              "Memory/param",
              "Typical LR",
              "Best at",
              "Watch out"
            ],
            "rows": [
              [
                "SGD",
                "1x",
                "0.01-0.1",
                "convnets with long schedules, generalization",
                "plateaus, needs LR tuning"
              ],
              [
                "SGD + momentum",
                "2x",
                "0.01-0.1",
                "same, much faster in ravines",
                "β=0.9 default"
              ],
              [
                "RMSProp",
                "2x",
                "1e-3",
                "RNNs (historically), non-stationary objectives",
                "mostly superseded by Adam"
              ],
              [
                "Adam",
                "3x",
                "1e-3 (3e-4 safe)",
                "fast convergence, transformers (legacy)",
                "L2 ≠ weight decay bug"
              ],
              [
                "AdamW",
                "3x",
                "3e-4-1e-3 + wd 0.01-0.1",
                "the modern default everywhere",
                "still needs warmup+schedule"
              ]
            ],
            "cap": "Memory: relative to storing one gradient. Adam-family keeps first + second moment per parameter."
          }
        },
        {
          "note": {
            "t": "tip",
            "title": "Copy-paste recipe that works in 2026",
            "text": "AdamW(lr=3e-4, weight_decay=0.01) + linear warmup over first 500-1000 steps + cosine decay to 10% of peak. For fine-tuning pretrained models: lr 1e-5 to 5e-5, warmup 5%, no schedule surprise. Log the LR every step — when something breaks, the first question is always \"what was the LR doing?\"."
          }
        },
        {
          "iq": [
            {
              "q": "What problem does momentum actually solve, mechanically?",
              "a": "Ill-conditioned loss surfaces: steep in some directions, shallow in others. Plain SGD zig-zags across the steep axis while crawling along the shallow one. Momentum's moving average cancels the oscillating (zig) component and reinforces the consistent (zag) component — effective speed-up along consistent directions of up to 1/(1−β) ≈ 10x with β=0.9, without touching the LR."
            },
            {
              "q": "Difference between Adam and AdamW, and why does it matter?",
              "a": "In Adam, weight decay is implemented as L2 inside the gradient, so it gets divided by √v — parameters with large gradient history receive weaker regularization, which is backwards and hurts generalization. AdamW decouples: decay weights directly by lr·wd, adaptive scaling applies only to the gradient step. Transformers and virtually all modern training use AdamW; the fix costs nothing."
            },
            {
              "q": "Why do learning-rate warmups exist?",
              "a": "At step zero, Adam's second-moment estimate v is near zero, so the effective step m/√v is huge and noisy; plus early gradients come from random weights and are unreliable. Warmup ramps the LR from ~0 to peak over the first hundreds of steps, avoiding the early loss spikes that can permanently damage training. Standard in every transformer recipe since the original paper."
            },
            {
              "q": "When would you pick SGD over Adam for a new project?",
              "a": "Large-scale computer vision with a long training budget: SGD+momentum with a stepped/cosine schedule often reaches better final generalization (flatter minima) at equal accuracy-per-FLOP, and it is cheaper in memory. Adam(W) wins for transformers, small datasets, quick experiments, and anything where per-parameter adaptation helps. Pick SGD to win benchmarks, AdamW to ship."
            },
            {
              "q": "Your training loss oscillates around a value and never improves. Give a diagnosis checklist.",
              "a": "In order: (1) LR too high — halve it, check if oscillation tightens; (2) batch too small — gradient noise, raise batch or use accumulation; (3) LR schedule missing — add decay; (4) data labels noisy/contradictory — inspect misclassified examples; (5) model capacity vs task mismatch — loss floor equals label noise level, which is actually convergence, not failure. Log gradient norms too: oscillating norm + flat loss = LR; flat norm + flat loss = dead signal."
            }
          ]
        },
        {
          "hw": [
            "Re-run the LR sweep with SGD instead of Adam, lr in {1e-1, 1e-2, 1e-3}. Compare which optimizer tolerates bigger LRs and write down why (hint: adaptive denominator).",
            "Add cosine annealing (torch.optim.lr_scheduler.CosineAnnealingLR) to the best sweep config and report the last-100-step average loss vs constant LR. Schedules mostly buy you the final few percent — measure it.",
            "Train the XOR-ish net with AdamW weight_decay in {0, 0.01, 0.1, 1.0} and report test accuracy on a held-out 30% split. Find where decay starts hurting instead of helping.",
            "Implement Adam from scratch (m, v, bias correction) in ~15 lines of torch, verify it tracks torch.optim.Adam step-for-step on the bowl for 20 steps, then break the bias correction on purpose and describe the first-10-steps difference."
          ]
        }
      ],
      "check": [
        "Adam’s first moment tracks what quantity?",
        "An exponential average of gradients",
        "A count of correct predictions",
        "The first moment estimates direction. The second tracks squared gradients to adapt step sizes.",
        1
      ],
      "quiz": [
        "Optimizers — SGD & Adam",
        [
          "A manual training loop makes the forward pass, derivative calculation and parameter update explicit.",
          "An optimizer turns gradients and optional running statistics into parameter updates.",
          "An activation function transforms a layer’s output, allowing stacked layers to express nonlinear relationships."
        ],
        1
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "3": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate the arguments to torch.randn and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to (X[:, 0] * X[:, 1] > 0).float().unsqueeze and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to nn.Sequential and call it before binding net. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to nn.BCEWithLogitsLoss and call it before binding loss_fn. Check the returned type. A function that mutates in place may return None.",
          "10": "Bind lr to each item of [0.1, 0.01, 0.001, 0.0001]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Evaluate the arguments to nn.Sequential and call it before binding net. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate [] before assigning losses. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Bind step to each item of range(300). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Evaluate the arguments to ((net(X) > 0).float() == y).float().mean().item and call it before binding acc. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Call opt.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Evaluate the arguments to loss_fn and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "21": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call losses.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Dropout & Regularization",
      "definition": "Dropout randomly masks activations during training to discourage dependence on individual units.",
      "mins": 15,
      "tags": [
        "dropout",
        "regularization",
        "weight decay",
        "early stopping",
        "overfitting"
      ],
      "blocks": [
        {
          "p": "A big enough network will happily <b>memorize your training set</b> — 100% train accuracy, garbage on anything new. Regularization is every trick that forces the network to learn the pattern instead of the answer sheet: penalty terms, random amnesia (dropout), stopping early, and richer data. Your job as the engineer is to keep the train-test gap small — and the demo below shows four regimes side by side."
        },
        {
          "fig": {
            "t": "dropout during training",
            "cap": "Each forward pass samples a thinned sub-network (dashed = dropped). At inference dropout is OFF — the full network runs.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><circle cx=\"110\" cy=\"80\" r=\"16\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><circle cx=\"110\" cy=\"130\" r=\"16\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><circle cx=\"110\" cy=\"180\" r=\"16\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"60\" y=\"135\" text-anchor=\"end\" fill=\"#9a9a9a\" font-size=\"11\">input</text><circle cx=\"330\" cy=\"55\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"330\" cy=\"105\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><circle cx=\"330\" cy=\"155\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"330\" cy=\"205\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><text x=\"270\" y=\"135\" text-anchor=\"end\" fill=\"#9a9a9a\" font-size=\"11\">hidden (p=0.5)</text><line x1=\"126\" y1=\"80\" x2=\"314\" y2=\"55\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"126\" y1=\"80\" x2=\"314\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"126\" y1=\"80\" x2=\"314\" y2=\"155\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"126\" y1=\"130\" x2=\"314\" y2=\"55\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"126\" y1=\"130\" x2=\"314\" y2=\"155\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"126\" y1=\"130\" x2=\"314\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"126\" y1=\"180\" x2=\"314\" y2=\"105\" stroke=\"#38bdf8\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"126\" y1=\"180\" x2=\"314\" y2=\"155\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"126\" y1=\"180\" x2=\"314\" y2=\"205\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><circle cx=\"560\" cy=\"85\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"560\" cy=\"135\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><circle cx=\"560\" cy=\"185\" r=\"16\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><line x1=\"346\" y1=\"55\" x2=\"544\" y2=\"85\" stroke=\"#a78bfa\" stroke-width=\"1.1\"/><line x1=\"346\" y1=\"55\" x2=\"544\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.1\"/><line x1=\"346\" y1=\"105\" x2=\"544\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"346\" y1=\"155\" x2=\"544\" y2=\"85\" stroke=\"#a78bfa\" stroke-width=\"1.1\"/><line x1=\"346\" y1=\"155\" x2=\"544\" y2=\"185\" stroke=\"#a78bfa\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"346\" y1=\"205\" x2=\"544\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.1\"/><circle cx=\"770\" cy=\"135\" r=\"18\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><line x1=\"576\" y1=\"85\" x2=\"752\" y2=\"130\" stroke=\"#22c55e\" stroke-width=\"1.1\"/><line x1=\"576\" y1=\"135\" x2=\"752\" y2=\"135\" stroke=\"#22c55e\" stroke-width=\"1.1\"/><line x1=\"576\" y1=\"185\" x2=\"752\" y2=\"140\" stroke=\"#22c55e\" stroke-width=\"1.1\"/><text x=\"770\" y=\"170\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">ŷ</text><text x=\"430\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">every batch sees a different random sub-network — no single neuron can be relied on, so features get redundant</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The gap is the smoking gun"
        },
        {
          "code": "import torch, torch.nn as nn\nfrom sklearn.datasets import make_moons\nfrom sklearn.model_selection import train_test_split\n\n# Generate noisy two-moons data and split 65/35 into train and test tensors\nX, y = make_moons(400, noise=0.30, random_state=0)\nXtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.35, random_state=0)\nXtr, Xte = torch.tensor(Xtr).float(), torch.tensor(Xte).float()\n# Convert target label arrays to integer class tensors\nytr, yte = torch.tensor(ytr), torch.tensor(yte)\n\n# Build an overparameterized 256-unit MLP with configurable dropout probability\ndef build(p, wd):\n    return nn.Sequential(nn.Linear(2, 256), nn.ReLU(), nn.Dropout(p),\n                         nn.Linear(256, 256), nn.ReLU(), nn.Dropout(p),\n                         # Terminate Sequential with a 2-class linear output head\n                         nn.Linear(256, 2))\n\n# Sweep four regularization regimes: none, dropout, weight decay, and both\nfor name, p, wd in [(\"no reg \", 0.0, 0.0), (\"dropout\", 0.4, 0.0),\n                    (\"wd     \", 0.0, 1e-2), (\"both   \", 0.4, 1e-2)]:\n    torch.manual_seed(0)\n    # Reset seed, build model, and attach AdamW with decoupled weight decay\n    net = build(p, wd)\n    opt = torch.optim.AdamW(net.parameters(), lr=3e-3, weight_decay=wd)\n    loss_fn = nn.CrossEntropyLoss()\n    # Optimize cross-entropy for 600 full-batch training steps\n    for step in range(600):\n        opt.zero_grad()\n        loss_fn(net(Xtr), ytr).backward(); opt.step()\n    # Switch to eval mode so dropout is disabled when measuring train/test gap\n    net.eval()\n    with torch.no_grad():\n        tr_acc = (net(Xtr).argmax(1) == ytr).float().mean().item()\n        # Evaluate test accuracy and print the generalization gap\n        te_acc = (net(Xte).argmax(1) == yte).float().mean().item()\n    print(f\"{name}: train {tr_acc:.0%} | test {te_acc:.0%} | gap {tr_acc-te_acc:+.0%}\")",
          "lang": "python",
          "label": "watch the gap, not the train score",
          "out": "no reg : train 98% | test 90% | gap +8%\ndropout: train 92% | test 91% | gap +1%\nwd     : train 99% | test 91% | gap +8%\nboth   : train 92% | test 91% | gap +1%"
        },
        {
          "math": "\\mathcal{L} = \\mathcal{L}_{data} + \\lambda \\sum_w w^2 \\qquad \\text{(L2 / weight decay)} \\qquad \\tilde{a} = \\frac{a}{1-p}\\ \\text{if kept}",
          "mcap": "L2 shrinks weights every step; inverted dropout rescales kept units so the expected activation stays constant"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The regularizer menu"
        },
        {
          "table": {
            "head": [
              "Technique",
              "Mechanism",
              "Cost",
              "Use when"
            ],
            "rows": [
              [
                "L2 / weight decay",
                "penalize big weights → smoother functions",
                "one flag",
                "always (via AdamW wd)"
              ],
              [
                "Dropout",
                "randomly kill units per batch → redundancy",
                "slower convergence",
                "big dense layers, transformers (0.1), no small data"
              ],
              [
                "Early stopping",
                "keep best val checkpoint, stop when val worsens",
                "free",
                "always — with patience 5-10 evals"
              ],
              [
                "Data augmentation",
                "label-preserving transforms → more effective data",
                "compute",
                "vision/audio/text — the strongest one"
              ],
              [
                "Label smoothing",
                "soft targets → finite logits, less overconfidence",
                "one flag",
                "classification, LLM-era default 0.1"
              ],
              [
                "Batch/LayerNorm",
                "normalize activations — smooths the landscape",
                "slight overhead",
                "architecture standard, side-effect regularization"
              ]
            ],
            "cap": "Early stopping is the only technique that is free, safe, and always works — do it first."
          }
        },
        {
          "p": "Dropout's subtlety that interviews probe: it is <b>inverted</b> — at train time surviving activations are scaled by 1/(1−p) so the expected value matches inference, and at eval time the layer is identity. That is why <code>model.eval()</code> is not optional: forgetting it leaves dropout ON at inference and your predictions become random — the #1 \"my trained model is inaccurate\" bug."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "How the pros stack regularization"
        },
        {
          "list": [
            "<b>Order of operations</b>: fix the data (augmentation, more of it) → early stopping → weight decay → dropout → architecture slimming. Each step is cheaper than the next.",
            "<b>AdamW wd is not L2</b> (nn:5): with adaptive optimizers use decoupled <code>weight_decay</code>; with SGD they coincide. Typical wd: 0.01-0.1 for AdamW fine-tunes, up to 0.5 for big pretrains.",
            "<b>Dropout placement</b> in transformers: attention weights, FFN output, and residual adds — p=0.1 standard, higher for small datasets, and OFF for LLM fine-tunes that already see millions of tokens.",
            "<b>MC-Dropout</b>: keep dropout ON at inference and average N stochastic passes → free uncertainty estimates. A 2016 trick still used in production safety systems.",
            "<b>Regularization ≠ better test loss forever</b>: too much underfits — the gap goes negative and BOTH scores drop. Tune like any hyperparameter."
          ]
        },
        {
          "note": {
            "t": "warn",
            "title": "The data augmentation caveat",
            "text": "Augmentation must preserve the label. A horizontally-flipped 6 is a 9 in some fonts; a color-jittered medical scan can destroy diagnostic features. Review every transform against your labels — augmentation bugs produce confidently wrong models."
          }
        },
        {
          "iq": [
            {
              "q": "Explain dropout to an interviewer in two sentences, including inference behavior.",
              "a": "During training, each unit is zeroed with probability p per forward pass and survivors are scaled by 1/(1−p) (inverted dropout), so every batch trains a random sub-network and no feature can be solely relied upon. At inference the layer is identity — full network, deterministic outputs — which is exactly why forgetting model.eval() silently corrupts predictions."
            },
            {
              "q": "Why does L2 regularization \"smooth\" the learned function?",
              "a": "Large weights amplify input wiggles into large output changes; penalizing w² keeps weights small, which bounds the function's sensitivity (its Lipschitz-ness improves). Small weights also make the network behave more linearly around the data. The effect: less variance, more bias — the classic trade-off, moved by the λ knob."
            },
            {
              "q": "Your val loss decreases for 20 epochs then climbs while train loss keeps falling. What is happening and what are your three cheapest fixes?",
              "a": "Classic overfitting onset. Cheapest fixes: (1) restore the best-val checkpoint — early stopping, free; (2) raise weight decay or add dropout to the over-parameterized layers; (3) increase data via augmentation. Also worth checking: val set too small (noisy curve), LR schedule still high, or data leakage inflating train scores."
            },
            {
              "q": "Why is dropout rarely used inside LLM fine-tuning but standard in transformer pretraining?",
              "a": "Fine-tuning sees limited tokens over few epochs — dropout adds gradient noise the model cannot afford to average out, and overfitting is handled by low LR + early stopping. Pretraining runs millions of steps over huge corpora where dropout (0.1) improves robustness of attention/FFN features. Rule: regularization strength scales with steps-per-parameter seen."
            },
            {
              "q": "What is the train-test gap telling you, and when is a NEGATIVE gap (train < test) suspicious?",
              "a": "A positive gap = memorization (variance) — reduce capacity or regularize. A negative gap is usually good news (regularization working, test slightly easier) BUT a large negative gap signals a broken split: test set leakage into training, duplicated rows across the split, or distribution mismatch where the test set is somehow easier. Investigate splits before celebrating."
            }
          ]
        },
        {
          "hw": [
            "Take the gap demo and add a third model: 4096-wide hidden layers. Watch the no-reg gap explode, then rescue it with dropout+wd and report before/after.",
            "Implement early stopping yourself: track val loss every 25 steps, keep the best state_dict, stop after 5 evaluations without improvement. Report best val step and final test accuracy.",
            "Enable MC-Dropout on the trained \"both\" model: 30 stochastic forward passes per test sample, report mean accuracy AND the accuracy of the average-probability ensemble. This is uncertainty estimation in 10 lines.",
            "Prove to yourself that eval mode matters: run test predictions on the dropout model with model.eval() vs model.train() and compare accuracies 5 times. Keep this scar."
          ]
        }
      ],
      "check": [
        "Ordinary validation predictions change because dropout remains active. Which mode should you select?",
        "Evaluation mode",
        "Training mode",
        "Standard dropout is disabled during evaluation. Intentional Monte Carlo dropout is a separate estimation technique.",
        0
      ],
      "quiz": [
        "Dropout & Regularization",
        [
          "Dropout randomly masks activations during training to discourage dependence on individual units.",
          "A loss converts prediction errors into the objective minimized during learning.",
          "A manual training loop makes the forward pass, derivative calculation and parameter update explicit."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to make_moons and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to train_test_split and call it before binding (Xtr, Xte, ytr, yte). Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate (torch.tensor(Xtr).float(), torch.tensor(Xte).float()) before assigning (Xtr, Xte). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate (torch.tensor(ytr), torch.tensor(yte)) before assigning (ytr, yte). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Bind (name, p, wd) to each item of [('no reg ', 0.0, 0.0), ('dropout', 0.4, 0.0), ('wd     ', 0.0,…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Return nn.Sequential(nn.Linear(2, 256), nn.ReLU(), nn.Dropout(p), nn.L… to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "21": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Evaluate the arguments to build and call it before binding net. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to torch.optim.AdamW and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to nn.CrossEntropyLoss and call it before binding loss_fn. Check the returned type. A function that mutates in place may return None.",
          "27": "Bind step to each item of range(600). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "31": "Call net.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Call opt.zero_grad and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "29": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "33": "Evaluate the arguments to (net(Xtr).argmax(1) == ytr).float().mean().item and call it before binding tr_acc. Check the returned type. A function that mutates in place may return None.",
          "35": "Evaluate the arguments to (net(Xte).argmax(1) == yte).float().mean().item and call it before binding te_acc. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Batch Normalization",
      "definition": "Batch normalization standardizes selected activations using batch statistics during typical training and learned scale and shift.",
      "mins": 14,
      "tags": [
        "batch normalization",
        "layer norm",
        "internal covariate shift",
        "train eval mode"
      ],
      "blocks": [
        {
          "p": "Deep stacks drift: as earlier layers learn, the input distribution reaching later layers keeps shifting, forcing them to chase a moving target. <b>Normalization layers pin that distribution in place</b> — re-centering and re-scaling activations inside the network — which makes training dramatically faster and lets you raise the learning rate. BatchNorm changed CNNs overnight in 2015; LayerNorm is the transformer version."
        },
        {
          "math": "\\hat{z} = \\frac{z - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}} \\qquad y = \\gamma \\hat{z} + \\beta \\qquad \\mu_B, \\sigma_B^2 = \\text{batch statistics},\\ \\gamma,\\beta = \\text{learned}",
          "mcap": "normalize to zero-mean/unit-variance, then let the network undo it via learned γ (scale) and β (shift) — the point is stable gradients, not forcing normality"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "What it does, mechanically"
        },
        {
          "code": "import torch, torch.nn as nn\n\ntorch.manual_seed(0)\nbn = nn.BatchNorm1d(4)                     # 4 features\nbn.train()                                 # training mode: use batch stats\nfor i in range(3):\n    x = torch.randn(64, 4) * 2.5 + i       # drifting input distribution\n    _ = bn(x)\nprint(\"running_mean:\", bn.running_mean.numpy().round(3))\nprint(\"running_var :\", bn.running_var.numpy().round(3))\n\nbn.eval()                                  # eval mode: use running stats\nx_eval = torch.tensor([[0.0, 0.0, 0.0, 0.0]])\nprint(\"eval output :\", bn(x_eval).detach().numpy().round(3))   # = -mean/sqrt(var+eps)\n\nbn.train()\ntry:\n    bn(x_eval)                             # batch of 1 in training mode\nexcept Exception as e:\n    print(\"batch-of-1 in train mode ->\", str(e)[:58])\n\nxb = torch.randn(8, 4)\nprint(\"train output (batch 8)  :\", bn(xb)[0].detach().numpy().round(3))",
          "lang": "python",
          "label": "the train/eval duality — and the batch-of-1 crash",
          "out": "running_mean: [0.291 0.381 0.387 0.274]\nrunning_var : [2.025 2.905 2.527 2.661]\neval output : [[-0.205 -0.223 -0.243 -0.168]]\nbatch-of-1 in train mode -> Expected more than 1 value per channel when training, got \ntrain output (batch 8)  : [-0.221  0.184  1.614  0.767]",
          "noexec": false
        },
        {
          "note": {
            "t": "warn",
            "title": "THE classic BN bug",
            "text": "Forgetting model.eval() at inference: BN then normalizes each sample by the stats of whatever batch it arrives in — a single image \"normalized\" against itself gives zeros. Symptoms: fine validation (big eval batches), garbage production (batch of 1). It also silently corrupts single-sample serving everywhere. Always call .eval() — dropout and BN both depend on it."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "BatchNorm vs LayerNorm vs the rest"
        },
        {
          "table": {
            "head": [
              "Norm",
              "Normalizes over",
              "Batch-size sensitive",
              "Home turf"
            ],
            "rows": [
              [
                "BatchNorm",
                "batch dim, per feature",
                "yes — batch 1 breaks it",
                "CNNs, MLPs with big batches"
              ],
              [
                "LayerNorm",
                "feature dim, per sample",
                "no — works with batch 1",
                "Transformers, RNNs, small batches"
              ],
              [
                "GroupNorm",
                "groups of channels, per sample",
                "no",
                "detection/segmentation CNNs (small batches)"
              ],
              [
                "InstanceNorm",
                "per channel, per sample",
                "no",
                "style transfer, GANs"
              ]
            ],
            "cap": "Why transformers chose LayerNorm: variable sequence workloads and per-sample independence — no batch statistics needed at all."
          }
        },
        {
          "p": "LayerNorm swaps the axes: it normalizes <b>each sample across its own features</b> (in transformers, across the whole embedding vector of one token). No running averages, no batch dependence, identical behavior in train and eval — that simplicity is why every LLM stack is LayerNorm, and why \"RMSNorm\" (its cheaper cousin, Llama-style: divide by RMS only, no mean subtraction) took over modern LLMs."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why it works — and the pre-norm revolution"
        },
        {
          "p": "The original paper blamed \"internal covariate shift\"; later analysis (Santurkar et al. 2018) showed the real gift is a <b>smoother loss landscape</b>: normalization reparametrizes the problem so gradients are more predictable, letting you double the learning rate. The architecture lesson that stuck: WHERE you normalize matters. Post-activation BN (original ResNet) vs <b>pre-norm</b> (normalize BEFORE the sub-layer — GPT-2 onwards): pre-norm residuals train stably without warmup tricks and are the reason you can stack 100 transformer blocks without the optimization exploding."
        },
        {
          "list": [
            "<b>Placement</b>: modern blocks are <code>x = x + SubLayer(LayerNorm(x))</code> — the residual stream stays clean, norms guard each sub-layer's input.",
            "<b>BN as regularizer</b>: batch statistics add noise that mildly regularizes; with batch 32+ this is a free bonus, with batch 4 it is instability.",
            "<b>BN + small batches</b>: virtual BN, SyncBN across GPUs, or switch to GroupNorm — detection models with 2 images/GPU use GN for this reason.",
            "<b>Do not mix</b> BN with tiny-batch contrastive learning or diffusion — statistics lie when the batch is 2-8 samples."
          ]
        },
        {
          "iq": [
            {
              "q": "What does BatchNorm do during training vs inference?",
              "a": "Training: normalize each feature using the CURRENT batch's mean/variance, update exponential running averages (momentum ~0.1). Inference: normalize using the stored running averages — batch-independent, deterministic outputs. The two modes are switched by model.train()/model.eval(), and confusing them is one of the most common silent bugs in deployed PyTorch models."
            },
            {
              "q": "Why did transformers replace BatchNorm with LayerNorm?",
              "a": "Three reasons: (1) sequences have variable lengths and batch statistics across padded tokens are meaningless; (2) LayerNorm is per-sample so batch size, distribution skew and single-sample inference are non-issues; (3) pre-norm LayerNorm residuals train stably at 100+ depth without heavy warmup. Also no train/eval discrepancy at all."
            },
            {
              "q": "Your model scores 92% in validation but 40% when served one sample at a time. Top suspect?",
              "a": "BatchNorm in train mode at inference: single samples are normalized by their own statistics (mean of one value = itself → output ≈ 0 after normalization), destroying the signal. Fix: model.eval() before serving, and export with the frozen running stats. Secondary suspects: missing preprocessing parity and a train/serve feature skew."
            },
            {
              "q": "How does BatchNorm let you use a higher learning rate?",
              "a": "It reparametrizes the network so later layers' optimal scale is invariant to drift in earlier layers' weights — the loss surface becomes smoother with more predictable gradients (Lipschitz constant of the loss shrinks). Larger, more uniform gradient magnitudes then tolerate bigger steps without divergence. The empirical effect: 2-10x faster training and less sensitivity to LR."
            },
            {
              "q": "What is pre-norm vs post-norm in transformer blocks, and which is standard now?",
              "a": "Post-norm (original 2017): normalize AFTER the residual add — x = LayerNorm(x + Sub(x)). Pre-norm (GPT-2+): normalize the sub-layer INPUT — x = x + Sub(LayerNorm(x)). Pre-norm gives the residual stream a clean identity path, so deep stacks train without warmup gymnastics; it is the modern standard (GPT, Llama — with RMSNorm replacing LN for speed)."
            }
          ]
        },
        {
          "hw": [
            "Build the BN bug on purpose: train a small CNN-ish MLP with BatchNorm, evaluate with train mode ON vs eval mode on a batch of 1, 8 and 256 samples. Report the accuracy matrix and keep the screenshot for your notes.",
            "Swap the moons network (nn:6) from plain Linear layers to Linear+BatchNorm1d and re-run the LR sweep. Find the new highest stable LR and report the speedup to 95% test accuracy.",
            "Implement LayerNorm in 6 lines of torch (mean, var, eps, gamma, beta) and verify against nn.LayerNorm with allclose. Then implement RMSNorm and note what you removed.",
            "Train an 8-hidden-layer plain MLP with and without BatchNorm on MNIST-like synthetic data (or make_moons extended). Report per-layer gradient norms after 100 steps — see the stabilization with your own eyes."
          ]
        }
      ],
      "check": [
        "What statistics does a typical batch normalization layer with tracking use at evaluation?",
        "Stored running statistics",
        "Only the current example",
        "Training updates running estimates. Evaluation normally uses them so a prediction depends less on batch composition.",
        1
      ],
      "quiz": [
        "Batch Normalization",
        [
          "Batch normalization standardizes selected activations using batch statistics during typical training and learned scale and shift.",
          "A loss converts prediction errors into the objective minimized during learning.",
          "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "2": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "3": "Evaluate the arguments to nn.BatchNorm1d and call it before binding bn. Check the returned type. A function that mutates in place may return None.",
          "4": "Call bn.train and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "5": "Bind i to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Call bn.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "12": "Evaluate the arguments to torch.tensor and call it before binding x_eval. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Call bn.train and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "21": "Evaluate the arguments to torch.randn and call it before binding xb. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute torch.randn(64, 4) * 2.5 and i before applying Add. Track units or tensor dimensions, then write the result beside x.",
          "7": "Evaluate the arguments to bn and call it before binding _. Check the returned type. A function that mutates in place may return None.",
          "17": "Call bn and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Build One from Scratch",
      "definition": "A manual training loop makes the forward pass, derivative calculation and parameter update explicit.",
      "mins": 20,
      "tags": [
        "mlp from scratch",
        "numpy backprop",
        "capstone",
        "training loop",
        "debugging checklist"
      ],
      "blocks": [
        {
          "p": "Everything from the last eight topics assembles into one program: a <b>two-hidden-layer MLP, backprop written by hand, trained on the two-moons dataset</b> — no framework magic until the very end, where the same network in PyTorch confirms your math. Build this once and frameworks become convenience instead of mystery; skip it and you will be debugging black boxes for years."
        },
        {
          "fig": {
            "t": "the network you are about to build",
            "cap": "2 → 16 → 16 → 2, tanh hidden layers, softmax + CE loss, torch-default init, full-batch gradient descent.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"95\" width=\"140\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"110\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">X (300×2)</text><text x=\"110\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">two-moons features</text><line x1=\"180\" y1=\"125\" x2=\"245\" y2=\"125\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"255\" y=\"95\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"330\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">W1 (2×16) tanh</text><text x=\"330\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">uniform ±1/√fan init</text><line x1=\"405\" y1=\"125\" x2=\"470\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"480\" y=\"95\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"555\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">W2 (16×16) tanh</text><text x=\"555\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">hand-written backprop</text><line x1=\"630\" y1=\"125\" x2=\"695\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"705\" y=\"95\" width=\"130\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"770\" y=\"118\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">W3 (16×2)</text><text x=\"770\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">softmax + CE</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">loss → backward through W3, W2, W1 → SGD update — the entire deep learning loop in miniature</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The full program"
        },
        {
          "code": "import numpy as np\nfrom sklearn.datasets import make_moons\nfrom sklearn.model_selection import train_test_split\n\n# Generate 300 noisy moon points, split 70/30, and one-hot encode train labels\nrng = np.random.default_rng(0)\nX, y = make_moons(300, noise=0.2, random_state=0)\nXtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)\nYtr = np.eye(2)[ytr]                                  # one-hot\n\n# Initialize 2->16->16->2 weights uniformly in [-1/sqrt(d_in), 1/sqrt(d_in)]\ndims = [2, 16, 16, 2]\nW = [rng.uniform(-1/np.sqrt(din), 1/np.sqrt(din), (din, dout))   # torch-default init\n     for din, dout in zip(dims[:-1], dims[1:])]\n# Initialize layer biases with the same fan-in uniform scale\nb = [rng.uniform(-1/np.sqrt(din), 1/np.sqrt(din), dout)\n     for din, dout in zip(dims[:-1], dims[1:])]\n\n# Compute two tanh hidden layers followed by linear logits\ndef forward(X):\n    a1 = np.tanh(X @ W[0] + b[0])\n    a2 = np.tanh(a1 @ W[1] + b[1])\n    z3 = a2 @ W[2] + b[2]                             # logits\n    # Shift logits by row max before exponentiating for numerically stable softmax\n    e = np.exp(z3 - z3.max(1, keepdims=True))         # stable softmax\n    p = e / e.sum(1, keepdims=True)\n    return p, (X, a1, a2, p)\n\n# Compute analytical gradients via cross-entropy and tanh chain rule\ndef backward(Y, cache):\n    X, a1, a2, p = cache\n    n = len(X)\n    dz3 = (p - Y) / n                                 # dCE/dlogits = (p - y)/n\n    # Accumulate output-layer weight/bias grads and backprop into hidden layer 2\n    g3 = (a2.T @ dz3, dz3.sum(0))\n    dz2 = (dz3 @ W[2].T) * (1 - a2**2)                # tanh'\n    g2 = (a1.T @ dz2, dz2.sum(0))\n    # Backprop through tanh' into layer 1 weights and return all layer grads\n    dz1 = (dz2 @ W[1].T) * (1 - a1**2)\n    g1 = (X.T @ dz1, dz1.sum(0))\n    return [g1, g2, g3]\n\n# Run 500 full-batch SGD epochs and compute cross-entropy loss\nlr = 0.5\nfor epoch in range(1, 501):\n    p, cache = forward(Xtr)\n    # Evaluate mean negative log-likelihood on training probabilities\n    loss = -np.log(p[np.arange(len(Ytr)), ytr]).mean()\n    if epoch % 100 == 0 or epoch == 1:\n        # Compute training accuracy and print epoch metrics every 100 epochs\n        acc = (p.argmax(1) == ytr).mean()\n        print(f\"epoch {epoch:>3}  loss {loss:.4f}  train-acc {acc:.0%}\")\n    # Apply in-place SGD weight and bias updates from backward() gradients\n    for (Wi, bi), (gWi, gbi) in zip(zip(W, b), backward(Ytr, cache)):\n        Wi -= lr * gWi                                # SGD\n        bi -= lr * gbi\n\n# Run forward pass on held-out test inputs and report test accuracy\npte, _ = forward(Xte)\nprint(\"TEST accuracy:\", f\"{(pte.argmax(1) == yte).mean():.1%}\")",
          "lang": "python",
          "label": "a complete neural network in 50 lines of numpy",
          "out": "epoch   1  loss 0.7020  train-acc 54%\nepoch 100  loss 0.2134  train-acc 91%\nepoch 200  loss 0.1083  train-acc 97%\nepoch 300  loss 0.0918  train-acc 96%\nepoch 400  loss 0.0883  train-acc 97%\nepoch 500  loss 0.0943  train-acc 97%\nTEST accuracy: 98.9%"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Port it to PyTorch — same net, same numbers"
        },
        {
          "code": "import torch, torch.nn as nn\nfrom sklearn.datasets import make_moons\nfrom sklearn.model_selection import train_test_split\n\n# Load the identical two-moons split and convert arrays to PyTorch tensors\nX, y = make_moons(300, noise=0.2, random_state=0)\nXtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)\n\n# Build the matching 2->16->16->2 tanh MLP and SGD(lr=0.5) optimizer\ntorch.manual_seed(0)\nnet = nn.Sequential(nn.Linear(2, 16), nn.Tanh(),\n                    nn.Linear(16, 16), nn.Tanh(),\n                    # Finish 16->2 output layer and attach SGD(lr=0.5)\n                    nn.Linear(16, 2))\nopt = torch.optim.SGD(net.parameters(), lr=0.5)       # same optimizer as our numpy loop\nXtr_t, ytr_t = torch.tensor(Xtr).float(), torch.tensor(ytr)\n# Cast test feature and label arrays to tensors\nXte_t, yte_t = torch.tensor(Xte).float(), torch.tensor(yte)\n\n# Train for 500 epochs with cross_entropy, matching the manual numpy loop\nfor epoch in range(1, 501):\n    opt.zero_grad()\n    loss = nn.functional.cross_entropy(net(Xtr_t), ytr_t)\n    # Backpropagate loss, step SGD, and periodically log training accuracy\n    loss.backward(); opt.step()\n    if epoch % 100 == 0 or epoch == 1:\n        acc = (net(Xtr_t).argmax(1) == ytr_t).float().mean()\n        # Print epoch loss and training accuracy\n        print(f\"epoch {epoch:>3}  loss {loss.item():.4f}  train-acc {acc:.0%}\")\n\n# Evaluate test accuracy with autograd disabled\nwith torch.no_grad():\n    te_acc = (net(Xte_t).argmax(1) == yte_t).float().mean()\nprint(\"TEST accuracy:\", f\"{te_acc.item():.1%}\")",
          "lang": "python",
          "label": "the same network in PyTorch",
          "out": "epoch   1  loss 0.6781  train-acc 75%\nepoch 100  loss 0.2809  train-acc 87%\nepoch 200  loss 0.1122  train-acc 97%\nepoch 300  loss 0.0918  train-acc 96%\nepoch 400  loss 0.0908  train-acc 97%\nepoch 500  loss 0.0870  train-acc 97%\nTEST accuracy: 100.0%"
        },
        {
          "note": {
            "t": "info",
            "title": "The init change that moved test accuracy 8 points",
            "text": "Our first draft initialized with normal(0, sqrt(2/fan_in)) — He scale, designed for ReLU — and this tanh net plateaued around 92% train / 90% test: too-large weights saturate tanh and gradients fade. Switching to the PyTorch-default scale (uniform ± 1/sqrt(fan_in)) with the SAME data, architecture, LR and epochs jumps to 97% train / 99% test. Initialization is not boilerplate — it is a first-class hyperparameter whose defaults are matched to your activation."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The debugging checklist you will actually use"
        },
        {
          "table": {
            "head": [
              "Symptom",
              "Most likely cause",
              "First thing to check"
            ],
            "rows": [
              [
                "loss = NaN",
                "LR too high / exploding grads / log(0)",
                "halve LR; add eps inside log; clip grad norm"
              ],
              [
                "loss stuck at ln(C)",
                "model outputs constant / dead network",
                "check init scale, activations, and that labels are not constant"
              ],
              [
                "train-acc 100%, test 60%",
                "overfitting or a leaked split",
                "look at the gap; verify split hygiene; regularize"
              ],
              [
                "loss decreases then explodes",
                "LR schedule missing or batch too small",
                "add warmup+decay; raise batch; log grad norms"
              ],
              [
                "one class never predicted",
                "imbalance — model picked the easy win",
                "class weights, resampling, focal loss (nn:3)"
              ],
              [
                "works on CPU, garbage in prod",
                "train/eval mode or preprocessing skew",
                "model.eval() + identical feature pipeline"
              ]
            ],
            "cap": "Print loss + grad-norm every N steps. 90% of failures announce themselves in those two numbers."
          }
        },
        {
          "p": "This is the last network you will ever build \"by hand\", and that is the point: the next chapters move to PyTorch proper — tensors, autograd, DataLoaders, GPUs — and everything there will map back to the five moving parts you just wrote: <b>init, forward, loss, backward, update</b>. Same loop, bigger tensors, real GPUs. Onwards."
        },
        {
          "iq": [
            {
              "q": "Why initialize weights randomly instead of zeros?",
              "a": "Zero weights make every hidden unit identical — same forward output, same gradient, same update, forever: the network stays a single effective neuron (the symmetry never breaks). Random init breaks symmetry so units specialize. Scale matters too: too small → vanishing signal, too large → exploding; He/Xavier scales match the activation's variance to keep signal healthy at depth."
            },
            {
              "q": "Your from-scratch MLP does not learn. Walk me through your debugging order.",
              "a": "(1) Overfit 10 samples — a correct net reaches ~100% train accuracy on tiny data; if not, the bug is structural. (2) Print intermediate shapes — a transposed W silently broadcasts wrong or crashes. (3) Check the gradient numerically (finite differences) — catches wrong dz formulas. (4) Verify loss on a known case: constant predictor should give exactly ln(2). (5) LR sweep 10x up/down. Order matters: shape bugs and gradient bugs hide LR problems."
            },
            {
              "q": "Why subtract the max before softmax (the stability trick)?",
              "a": "exp(1000) overflows to inf even in float32; exp(z − max) is mathematically identical after normalization (the max cancels) but bounded. PyTorch does this internally in log-softmax — and this is also why BCEWithLogitsLoss/CrossEntropyLoss want raw logits: they fuse the stable softmax into the loss, saving both memory and the classic overflow bug."
            },
            {
              "q": "Full-batch vs mini-batch gradient descent — trade-offs?",
              "a": "Full batch: exact gradient, deterministic, but one update per pass and memory scales with dataset size. Mini-batch (32-1024): noisy gradient that regularizes slightly, many updates per epoch, fits GPU memory, and batch statistics (BN) become meaningful. Small batches = noisy but generalizing; huge batches = fast wall-clock but generalization gap unless you re-tune LR (linear scaling rule). Production default: largest batch that fits memory × LR scaling."
            },
            {
              "q": "You report 97.8% numpy and 98.9% torch on the same data. Is that suspicious?",
              "a": "No — different random seeds mean different starting points, and on a small noisy dataset final accuracy varies ±1-2% between runs. What WOULD be suspicious: identical losses step-by-step (copy-paste bug), or a consistent 10%+ gap (framework misuse). Healthy practice: run 3 seeds per config and report mean ± std, because single-run deltas inside noise are how people fool themselves."
            }
          ]
        },
        {
          "hw": [
            "Add a momentum term to the numpy SGD loop (v = 0.9v + grad). Report epochs-to-95% train accuracy with and without momentum on the same seed.",
            "Replace tanh with ReLU in the numpy net (derivative = z > 0). If it diverges, lower the LR until stable and compare final test accuracy. Note how init scale had to change.",
            "Convert the torch port to mini-batches of 64 with a TensorDataset + manual index shuffling (DataLoader comes next chapter). Compare curves against full-batch.",
            "Break things on purpose: (a) transpose one weight matrix, (b) drop the softmax normalization (use raw logits in the loss), (c) remove zero_grad. For each, record the symptom in the loss curve. You are building pattern-matching for real debugging sessions."
          ]
        }
      ],
      "check": [
        "Before scaling up a new network, why try to overfit eight examples with regularization disabled?",
        "Check that the training path can learn",
        "Estimate generalization precisely",
        "Failure on a tiny consistent batch suggests a loss, label, gradient or optimization bug. Success proves little about unseen data.",
        1
      ],
      "quiz": [
        "Build One from Scratch",
        [
          "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow.",
          "A manual training loop makes the forward pass, derivative calculation and parameter update explicit.",
          "Backpropagation computes how each parameter contributed locally to the loss through the chain rule."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 47,
        "guide": {
          "5": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to make_moons and call it before binding (X, y). Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to train_test_split and call it before binding (Xtr, Xte, ytr, yte). Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate np.eye(2)[ytr] before assigning Ytr. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate [2, 16, 16, 2] before assigning dims. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Build W by iterating over zip(dims[:-1], dims[1:]). Follow one retained item through each filter and into the output.",
          "15": "Build b by iterating over zip(dims[:-1], dims[1:]). Follow one retained item through each filter and into the output.",
          "43": "Evaluate 0.5 before assigning lr. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "44": "Bind epoch to each item of range(1, 501). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "58": "Evaluate the arguments to forward and call it before binding (pte, _). Check the returned type. A function that mutates in place may return None.",
          "59": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Evaluate the arguments to np.tanh and call it before binding a1. Check the returned type. A function that mutates in place may return None.",
          "21": "Evaluate the arguments to np.tanh and call it before binding a2. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute a2 @ W[2] and b[2] before applying Add. Track units or tensor dimensions, then write the result beside z3.",
          "24": "Evaluate the arguments to np.exp and call it before binding e. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute e and e.sum(1, keepdims=True) before applying Div. Track units or tensor dimensions, then write the result beside p.",
          "26": "Return (p, (X, a1, a2, p)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "30": "Bind (X, a1, a2, p) to the same object as cache. Rebinding one name and changing a shared object have different effects.",
          "31": "Evaluate the arguments to len and call it before binding n. Check the returned type. A function that mutates in place may return None.",
          "32": "Compute p - Y and n before applying Div. Track units or tensor dimensions, then write the result beside dz3.",
          "34": "Evaluate (a2.T @ dz3, dz3.sum(0)) before assigning g3. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "35": "Compute dz3 @ W[2].T and 1 - a2 ** 2 before applying Mult. Track units or tensor dimensions, then write the result beside dz2.",
          "36": "Evaluate (a1.T @ dz2, dz2.sum(0)) before assigning g2. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "38": "Compute dz2 @ W[1].T and 1 - a1 ** 2 before applying Mult. Track units or tensor dimensions, then write the result beside dz1.",
          "39": "Evaluate (X.T @ dz1, dz1.sum(0)) before assigning g1. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "40": "Return [g1, g2, g3] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "45": "Evaluate the arguments to forward and call it before binding (p, cache). Check the returned type. A function that mutates in place may return None.",
          "47": "Evaluate -np.log(p[np.arange(len(Ytr)), ytr]).mean() before assigning loss. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "48": "Enter this branch only if epoch % 100 == 0 or epoch == 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "53": "Bind ((Wi, bi), (gWi, gbi)) to each item of zip(zip(W, b), backward(Ytr, cache)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "50": "Evaluate the arguments to (p.argmax(1) == ytr).mean and call it before binding acc. Check the returned type. A function that mutates in place may return None.",
          "51": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "54": "Update Wi using lr * gWi. Compare before and after. Mutable objects may also change through another reference.",
          "55": "Update bi using lr * gbi. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Make cross-entropy survive extreme logits",
      "definition": "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow.",
      "blocks": [
        {
          "p": "A classifier outputs logits 1000, 999 and 998. Exponentiating the first directly can overflow even though all resulting probabilities should lie between zero and one. Derive a stable loss without ever taking the log of an underflowed probability."
        },
        {
          "flow": [
            [
              "Logits",
              "1000, 999, 998"
            ],
            [
              "Subtract max",
              "0, −1, −2"
            ],
            [
              "Normalize",
              "Sum ≈ 1.503"
            ],
            [
              "Loss",
              "Class 1 ≈ 1.408"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Subtracting the same number from every logit multiplies numerator and denominator by the same factor. After shifting by the maximum, the largest exponential is one. For target index one the shifted target is −1. Loss equals log(1 + exp(−1) + exp(−2)) minus −1."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "nn"
        },
        {
          "code": "# Implement log-sum-exp stabilized cross-entropy and verify gradient sum is zero\nfrom math import exp, log, isclose\ndef cross_entropy(z, target):\n    peak = max(z)\n    # Shift logits by their maximum so exp(x) never overflows to inf\n    shifted = [x-peak for x in z]\n    denom = sum(exp(x) for x in shifted)\n    grad = [exp(x)/denom - (i==target) for i,x in enumerate(shifted)]\n    # Confirm softmax probabilities minus one-hot target sum to zero (conservation)\n    assert abs(sum(grad)) < 1e-12\n    return log(denom) - shifted[target]\n\n# Verify shift-invariance between extreme [1000, 999, 998] and [0, -1, -2] logits\nloss = cross_entropy([1000,999,998],1)\nassert isclose(loss,cross_entropy([0,-1,-2],1))\nprint(round(loss,4), cross_entropy([1000,-1000],1))",
          "lang": "python",
          "label": "lab_nn.py",
          "out": "1.4076 2000.0"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "A tiny target probability may round to zero even after stable normalization. Compute log-sum-exp minus the shifted target directly. For finite logits the gradient with respect to each logit is its probability minus its one-hot target. Those gradients sum to zero, consistent with the loss being unchanged by a shared shift."
        },
        {
          "task": "Try [1000, −1000] with target index one. Why can the loss remain finite when its reported probability is zero?",
          "solution": "The shifted target is −2000. The log normalizer rounds to zero, so loss is 2000. Taking log of a rounded zero probability would fail."
        },
        {
          "bridge": "calculus:7",
          "name": "Backprop Intuition",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "log-sum-exp",
        "softmax",
        "numerical stability"
      ],
      "check": [
        "What happens if you add 500 to every logit?",
        "The loss stays the same",
        "The loss grows by 500",
        "Softmax depends on differences. The common offset disappears during normalization.",
        1
      ],
      "quiz": [
        "Make cross-entropy survive extreme logits",
        [
          "A loss converts prediction errors into the objective minimized during learning.",
          "Stable cross-entropy computes loss from logits with a shifted log-sum-exp to avoid overflow.",
          "Backpropagation computes how each parameter contributed locally to the loss through the chain rule."
        ],
        1
      ],
      "transfer": [
        "A fully connected layer has 5 inputs and 3 outputs with one bias per output. How many trainable scalars?",
        "Each output owns five weights plus one offset.",
        18.0,
        "5 × 3 + 3 = 18. Batch size changes activation memory, while all rows reuse these same parameters."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "13": "Evaluate the arguments to cross_entropy and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "14": "The invariant is isclose(loss, cross_entropy([0, -1, -2], 1)). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Evaluate the arguments to max and call it before binding peak. Check the returned type. A function that mutates in place may return None.",
          "5": "Build shifted by iterating over z. Follow one retained item through each filter and into the output.",
          "6": "Evaluate the arguments to sum and call it before binding denom. Check the returned type. A function that mutates in place may return None.",
          "7": "Build grad by iterating over enumerate(shifted). Follow one retained item through each filter and into the output.",
          "9": "The invariant is abs(sum(grad)) < 1e-12. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "10": "Return log(denom) - shifted[target] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    }
  ]
});
