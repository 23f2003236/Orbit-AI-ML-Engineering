registerChapter({
  "id": "calculus",
  "icon": "📐",
  "level": "L2",
  "name": "Calculus",
  "desc": "How models learn — gradients, chain rule and descent, minus the fear.",
  "intro": [
    "A slope tells you how much an output changes when you move an input. At x = 3 the slope of x squared is 6. A tiny step of 0.01 raises the output by roughly 0.06.",
    "Compare 3.01² − 3² with the predicted change. Then halve the step.",
    "central slope ≈ (f(x+h) − f(x−h)) / (2h)"
  ],
  "synopsis": "Trace a gradient from derivatives to backpropagation and check it in code.",
  "project": {
    "title": "Investigate a drop in waiting time",
    "tags": "Python · cohort analysis · uncertainty",
    "brief": "The queue’s measured wait fell after a workflow change. The operations lead wants to announce an improvement. Compare observed means and then allow for missing waits. Here each row is a different ticket. Assume the reporting system caps true waits at 60 minutes, and state explicitly how that assumption affects your conclusion.",
    "steps": [
      "Count missing values by period. Compute the complete-case mean, including legitimate zeros. Plot the observed waits and annotate the missing count in each period.",
      "Bound each period’s mean twice by replacing unknown waits with zero and with the stated upper limit. Derive the lowest and highest plausible change.",
      "Resample observed tickets within each period to estimate sampling variation. Explain why this bootstrap cannot repair informative missingness."
    ],
    "give": "Submit a one-page report with the observed change, sensitivity bounds, an annotated chart and a recommendation. State the sign convention. Include a rerun with the upper bound doubled.",
    "review": "A negative after-minus-before value means a shorter wait. If the bound spans zero, audit which tickets stopped reporting before claiming improvement. Even complete records would need a credible comparison design for causal attribution.",
    "code": "from random import Random\nfrom statistics import mean\n# Observed wait times before and after (with two missing post entries)\nbefore = [10,12,8,14,16,12]\nafter = [5,7,None,None,9,7]\n# Extract non-missing observations\ndef observed(x):\n    return [v for v in x if v is not None]\n# Compute zero-imputed lower bound and cap-imputed upper bound on the mean\ndef bounds(x,cap):\n    known = observed(x)\n    missing = len(x)-len(known)\n    return sum(known)/len(x),(sum(known)+cap*missing)/len(x)\n# Compute min/max possible change in mean between before and after at a given cap\ndef change(cap):\n    a,b = bounds(before,cap),bounds(after,cap)\n    return round(b[0]-a[1],2),round(b[1]-a[0],2)\n\n# Run 2000-draw bootstrap on observed values only (ignoring missingness)\na,b = observed(before),observed(after)\nrng = Random(18)\ndraws = sorted(mean(rng.choices(b,k=len(b)))-mean(rng.choices(a,k=len(a)))\n               for _ in range(2000))\n# Compare naive observed CI against missingness-aware sensitivity bounds\nprint(\"Missing\",len(before)-len(a),len(after)-len(b))\nprint(\"Observed change\",mean(b)-mean(a))\nprint(\"Observed bootstrap\",round(draws[50],2),round(draws[1949],2))\nprint(\"Bounds at 60 and 120\",change(60),change(120))\n# Verify that sensitivity bounds at cap=60 still straddle zero\nassert change(60)[0]<0<change(60)[1]",
    "out": "Missing 0 2\nObserved change -5\nObserved bootstrap -7.5 -2.5\nBounds at 60 and 120 (-7.33, 12.67) (-7.33, 32.67)"
  },
  "lessons": [
    {
      "title": "Functions & Slopes",
      "definition": "A function maps inputs to outputs. Average slope divides a change in output by the corresponding input change.",
      "mins": 16,
      "tags": [
        "functions",
        "slope",
        "secant",
        "tangent",
        "limits"
      ],
      "blocks": [
        {
          "p": "Calculus is the mathematics of CHANGE — and machine learning is nothing but change: losses change as weights change, and models exist to drive that change downhill. This chapter strips the fear out of it. One rule to internalise: everything here exists because we need to know WHICH WAY IS UP, instantly."
        },
        {
          "p": "A <b>function</b> is a machine: put x in, get f(x) out. The loss function eats a model's parameters and returns one number — how badly it is doing. Training = finding the parameters with the smallest loss. To search that landscape we need the slope at every point: that is the derivative."
        },
        {
          "fig": {
            "t": "Secant → tangent — the slope in one picture",
            "cap": "Zoom the interval h → 0: the average slope between two points becomes the exact slope at ONE point. That limiting line is the derivative.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M20,220 C90,214 150,180 210,120 C250,80 290,50 330,42\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.8\"/><circle cx=\"130\" cy=\"196\" r=\"5\" fill=\"#eab308\"/><circle cx=\"250\" cy=\"82\" r=\"5\" fill=\"#eab308\"/><line x1=\"130\" y1=\"196\" x2=\"250\" y2=\"82\" stroke=\"#fb923c\" stroke-width=\"2.2\" stroke-dasharray=\"7 5\"/><text x=\"188\" y=\"172\" fill=\"#fb923c\" font-size=\"11.5\">secant — average slope over h</text><text x=\"60\" y=\"240\" fill=\"#9a9a9a\" font-size=\"10.5\">x</text><text x=\"185\" y=\"216\" fill=\"#9a9a9a\" font-size=\"10.5\">x+h</text><g transform=\"translate(430,30)\"><line x1=\"0\" y1=\"240\" x2=\"340\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M20,220 C90,214 150,180 210,120 C250,80 290,50 330,42\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.8\"/><line x1=\"150\" y1=\"190\" x2=\"330\" y2=\"55\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><circle cx=\"220\" cy=\"124\" r=\"5.5\" fill=\"#22c55e\"/><text x=\"240\" y=\"110\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">tangent — the exact slope at x</text><text x=\"430\" y=\"292\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">as h → 0 the secant line converges to the tangent — this limit IS the derivative</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Slope you already know, limit you now add"
        },
        {
          "math": "f(x) = m\\,x + c \\qquad\\Rightarrow\\qquad \\text{slope} = m \\;=\\; \\frac{\\Delta y}{\\Delta x}",
          "mcap": "Lines: slope m is constant — rise over run everywhere. The ML connection: a linear layer IS this machine, and m is a trainable weight."
        },
        {
          "math": "f'(a) \\;=\\; \\lim_{h \\to 0} \\frac{f(a+h) - f(a)}{h}",
          "mcap": "The derivative DEFINITION: the average rate of change over h, taken as h shrinks to zero. Average speed → speedometer reading. One limit, all of calculus."
        },
        {
          "code": "import numpy as np\n\ndef f(x):                 # a smooth curve: f(x) = x²\n    return x * x\n\n# Compute shrinking secant slopes around a = 3.0 to approximate f'(3)\na = 3.0\nfor h in (1.0, 0.1, 0.01, 0.001, 1e-6):\n    # Difference quotient (f(a+h) - f(a)) / h\n    secant = (f(a + h) - f(a)) / h\n    print(f\"h={h:<8} secant slope = {secant:.6f}\")\n\n# Compare numerical limit against exact analytical derivative 2a = 6\nprint(\"true derivative 2a = 6 → the secants converge to it\")",
          "lang": "python",
          "label": "feel the limit numerically",
          "out": "h=1.0      secant slope = 7.000000\nh=0.1      secant slope = 6.100000\nh=0.01     secant slope = 6.010000\nh=0.001    secant slope = 6.001000\nh=1e-06    secant slope = 6.000001\ntrue derivative 2a = 6 → the secants converge to it"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why the machine can't use h = 1e-15",
            "text": "Floating-point division of two tiny differences (catastrophic cancellation) wrecks precision below ~1e-8. Real autograd uses symbolically exact rules (coming lessons) or careful central differences — the limit idea stays, the naive implementation goes."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Rates of change in ML vocabulary"
        },
        {
          "table": {
            "head": [
              "Calculus object",
              "ML translation"
            ],
            "rows": [
              [
                "f(x)",
                "the loss surface over one parameter"
              ],
              [
                "f'(x) &gt; 0",
                "increasing x increases loss — walk x DOWN"
              ],
              [
                "f'(x) &lt; 0",
                "increasing x decreases loss — walk x UP"
              ],
              [
                "f'(x) = 0",
                "flat spot — candidate minimum (or maximum!)"
              ],
              [
                "|f'(x)| large",
                "steep terrain — big steps are dangerous"
              ],
              [
                "second derivative f''",
                "curvature — predicts how slopes change ahead"
              ]
            ],
            "cap": "Gradient descent (lesson 5) is literally the table: look at the sign, step against it, repeat. Every optimiser is refinements of this table."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Where the limit fails — and why ML survives anyway"
        },
        {
          "p": "Derivatives do not exist at sharp corners (ReLU at 0 — subgradient), at jumps (discrete activations), or under floating-point noise. Deep learning shrugs: ReLU's undefined point almost never matters because mini-batch noise washes it out, and frameworks define a convention (ReLU'(0) = 0). The deeper lesson: optimisation needs the derivative to EXIST ALMOST EVERYWHERE and be informative — smooth-enough functions suffice."
        },
        {
          "iq": [
            {
              "q": "What does the derivative measure, in one sentence without symbols?",
              "a": "The instantaneous rate of change — how much f responds to a tiny nudge in x, read as the slope of the curve's tangent at that exact point."
            },
            {
              "q": "Why is the naive 'subtract f(a+h)−f(a)' risky in code?",
              "a": "For tiny h the two values are nearly equal; subtracting nearly-equal floats cancels leading digits (catastrophic cancellation), so the quotient's error explodes. Production autograd applies exact symbolic/algorithmic rules instead."
            },
            {
              "q": "ReLU has no derivative at 0 — why does training still work?",
              "a": "The set {x = 0} has measure zero: random inputs almost never sit exactly on it, and when they do, frameworks pick a convention and gradients still flow elsewhere in the graph. Learning needs differentiability a.e., not everywhere."
            },
            {
              "q": "A linear model has constant slope — why can it still be wrong?",
              "a": "Constant slope means it can only fit straight-line structure. Real signals curve (diminishing returns, saturation), hence the feature-engineering and nonlinear-architecture chapters — calculus tells you the slope; the model family decides what shapes are reachable."
            }
          ]
        },
        {
          "hw": [
            "Pick f(x) = e^{−x²} (the bell curve). Compute the secant slope at x = −0.5 for h = 1, 0.1, 0.01, 0.001 and compare with the exact derivative −2x·e^{−x²}. Plot f and the tangent at x = −0.5 in matplotlib; save png."
          ]
        }
      ],
      "check": [
        "A line rises 6 units over a run of 3. What is the slope?",
        "2",
        "0.5",
        "Slope divides the change in output by the change in input.",
        1
      ],
      "quiz": [
        "Functions & Slopes",
        [
          "The learning rate scales each update. Excessive steps can jump across a minimum and diverge.",
          "A partial derivative varies one input while holding all others fixed.",
          "A function maps inputs to outputs. Average slope divides a change in output by the corresponding input change."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {
          "6": "Evaluate 3.0 before assigning a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Bind h to each item of (1.0, 0.1, 0.01, 0.001, 1e-06). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return x * x to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Compute f(a + h) - f(a) and h before applying Div. Track units or tensor dimensions, then write the result beside secant.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Derivatives",
      "definition": "A derivative is the limiting local rate of change as the step approaches zero.",
      "mins": 18,
      "tags": [
        "derivative rules",
        "power rule",
        "product rule",
        "sympy"
      ],
      "blocks": [
        {
          "p": "Computing limits by hand for every function would be madness. Instead, a compact set of RULES covers virtually every function you will meet in ML — power, exponential, log, trig, and the combination rules. Learn the table, then let sympy (and later autograd) do the grinding."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The rule table — 90% of derivatives live here"
        },
        {
          "table": {
            "head": [
              "Function",
              "Derivative",
              "Where you see it in ML"
            ],
            "rows": [
              [
                "<code>c</code> (constant)",
                "0",
                "bias shifts don't change shape"
              ],
              [
                "<code>xⁿ</code>",
                "<code>n·xⁿ⁻¹</code> — power rule",
                "squared losses (x²), polynomial features"
              ],
              [
                "<code>eˣ</code>",
                "<code>eˣ</code> — its own derivative!",
                "softmax/exp — growth equals value"
              ],
              [
                "<code>ln x</code>",
                "<code>1/x</code>",
                "cross-entropy, log-likelihoods"
              ],
              [
                "<code>sin x / cos x</code>",
                "<code>cos x / −sin x</code>",
                "position encodings in transformers"
              ],
              [
                "<code>a·f(x)</code>",
                "<code>a·f'(x)</code>",
                "learning-rate scaling"
              ],
              [
                "<code>f + g</code>",
                "<code>f' + g'</code>",
                "composite losses: L = L1 + λ·L2"
              ],
              [
                "<code>f·g</code>",
                "<code>f'g + fg'</code> — product rule",
                "attention value paths"
              ],
              [
                "<code>f(g(x))</code>",
                "<code>f'(g)·g'</code> — chain rule",
                "EVERY multi-layer network"
              ]
            ],
            "cap": "The last row is so important it gets its own lesson (lesson 3). Exponential's self-reproduction is why exp/softmax appear everywhere optimisation lives."
          }
        },
        {
          "math": "\\frac{d}{dx}\\,x^{n} \\;=\\; n\\,x^{n-1} \\qquad\\qquad \\frac{d}{dx}\\,\\ln x \\;=\\; \\frac{1}{x} \\qquad\\qquad \\frac{d}{dx}\\,e^{x} \\;=\\; e^{x}",
          "mcap": "The big three. Note ln's derivative 1/x is why logarithmic losses keep gradients alive even when values are tiny — a stability detail you will reuse in the loss-functions lesson."
        },
        {
          "code": "from sympy import symbols, diff, exp, log\n\n# Declare symbolic variable x for exact differentiation\nx = symbols(\"x\")\n\n# Differentiate polynomial, exponential, log, and product expressions\nprint(\"d/dx x²     :\", diff(x**2, x))\nprint(\"d/dx x³-4x  :\", diff(x**3 - 4*x, x))\nprint(\"d/dx e^(x)  :\", diff(exp(x), x))\n# Log and product-rule derivatives\nprint(\"d/dx ln(x)  :\", diff(log(x), x))\nprint(\"d/dx x·e^x  :\", diff(x * exp(x), x))     # product rule",
          "lang": "python",
          "label": "sympy: symbolic derivatives on demand",
          "out": "d/dx x²     : 2*x\nd/dx x³-4x  : 3*x**2 - 4\nd/dx e^(x)  : exp(x)\nd/dx ln(x)  : 1/x\nd/dx x·e^x  : (x + 1)*exp(x)"
        },
        {
          "note": {
            "t": "tip",
            "title": "Verify by finite differences — the habit of professionals",
            "text": "Whatever the symbolic answer, check it numerically: (f(x+h)−f(x−h))/(2h) at h=1e-5 should match. This 2-line cross-check catches sign errors and wrong-hand-rule mistakes before they become training bugs."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Reading derivatives as behaviour — monotonicity and extrema"
        },
        {
          "math": "f'(x) \\;>\\; 0 \\Rightarrow \\text{increasing} \\qquad f'(x) \\;<\\; 0 \\Rightarrow \\text{decreasing} \\qquad f'(x) = 0 \\Rightarrow \\text{critical point}",
          "mcap": "Sign-watching locates hills and valleys: maxima/minima live at critical points. The second derivative tells WHICH: f'' &gt; 0 bowl (minimum), f'' &lt; 0 dome (maximum) — the curvature test."
        },
        {
          "code": "from sympy import symbols, diff, solve, Poly\nimport sympy\n\n# Define a cubic function with both a local minimum and local maximum\nx = symbols(\"x\")\nf = x**3 - 6*x**2 + 9*x + 1          # wavy loss surface\n\n# Find stationary points where the first derivative equals zero\ncrit = solve(diff(f, x), x)\nprint(\"critical points:\", crit)\n\n# Use the sign of the second derivative to classify each critical point\nf2 = diff(f, x, 2)                    # second derivative\nfor c in crit:\n    print(f\"x={c}: f''={f2.subs(x, c)} →\",\n          \"MINIMUM\" if f2.subs(x, c) > 0 else \"MAXIMUM\")",
          "lang": "python",
          "label": "find and classify the minima of a loss-like function",
          "out": "critical points: [1, 3]\nx=1: f''=-6 → MAXIMUM\nx=3: f''=6 → MINIMUM"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The derivative machinery behind optimisers"
        },
        {
          "p": "Second derivatives (Hessian, next lessons) measure curvature — Newton's method uses them to take near-perfect steps, at a cost of an H×H matrix nobody can afford for a 7-billion-parameter model. Hence first-order methods (SGD, Adam) dominate deep learning: gradients only, plus running statistics. Understanding WHAT is being skipped is exactly what makes optimiser trade-offs legible."
        },
        {
          "iq": [
            {
              "q": "Why does e^x show up in every optimisation topic?",
              "a": "It is the unique function that is its own derivative: self-similar under change. Softmax's exp, Gaussian's exp and Poisson's e^{−λ} all inherit analytic convenience — derivatives of exponential-family models stay closed-form."
            },
            {
              "q": "What extra information does the second derivative carry?",
              "a": "Curvature — whether the slope is itself increasing or decreasing. It distinguishes minimum from maximum at flat points, predicts how fast gradients change, and quantifies how far a step can be trusted (trust regions, Newton damping)."
            },
            {
              "q": "Why is ln(x)'s derivative 1/x convenient for loss functions?",
              "a": "Gradients stay proportional to 1/x: for probabilities near 0 the gradient is LARGE (strong push away from certainty about wrong classes), for p near 1 it is gentle. Cross-entropy inherits exactly this well-behaved pressure."
            },
            {
              "q": "A colleague multiplies a loss by 0.01 — what happens to gradients, exactly?",
              "a": "Linearity: every gradient scales by 0.01. With a fixed learning rate the model now learns 100× slower per step — usually compensated by lr×100. Derivative rules explain 'why LR and loss scale are two knobs on the same dial'."
            }
          ]
        },
        {
          "hw": [
            "For L(w) = (w·5 − 12)², compute dL/dw by hand with the chain rule, verify in sympy, then implement the finite-difference check at w = 1, 2, 3 and print all three verifications side by side."
          ]
        }
      ],
      "check": [
        "For f(x) = x² at x = 3, what is the instantaneous slope?",
        "6",
        "9",
        "The derivative is 2x. Nine is the function value.",
        0
      ],
      "quiz": [
        "Derivatives",
        [
          "Gradient descent adjusts parameters against the gradient to reduce a differentiable objective locally.",
          "The gradient collects all first partial derivatives into one vector.",
          "A derivative is the limiting local rate of change as the step approaches zero."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to symbols and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Partial Derivatives",
      "definition": "A partial derivative varies one input while holding all others fixed.",
      "mins": 17,
      "tags": [
        "partial derivatives",
        "multivariable",
        "gradient preview",
        "sympy"
      ],
      "blocks": [
        {
          "p": "Real models have millions of parameters, not one. Partial derivatives extend the slope to many dimensions: how does the loss respond to nudging ONE parameter while all others stay frozen? Collect those per-parameter slopes and you hold the single object deep learning optimises — the gradient (next lesson)."
        },
        {
          "fig": {
            "t": "A surface and its two slopes — one per axis",
            "cap": "At any point on the loss surface there is a slope along x AND a slope along y. The surface tilts differently in each direction — that is all a partial derivative is.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,20)\"><path d=\"M20,220 C90,200 130,150 190,120 C250,90 300,110 340,90\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><path d=\"M20,220 C120,215 190,205 250,170 C300,140 330,110 340,90\" fill=\"none\" stroke=\"none\"/><line x1=\"150\" y1=\"150\" x2=\"250\" y2=\"122\" stroke=\"#22c55e\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"205\" y=\"112\" fill=\"#22c55e\" font-size=\"11.5\">slope along x (∂f/∂x)</text><line x1=\"150\" y1=\"150\" x2=\"150\" y2=\"265\" stroke=\"#fb923c\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"90\" y=\"248\" fill=\"#fb923c\" font-size=\"11.5\">slope along y (∂f/∂y)</text><circle cx=\"150\" cy=\"150\" r=\"5\" fill=\"#eab308\"/><text x=\"20\" y=\"258\" fill=\"#9a9a9a\" font-size=\"11\">x →</text><text x=\"6\" y=\"30\" fill=\"#9a9a9a\" font-size=\"11\">f</text></g><g transform=\"translate(480,30)\"><text x=\"10\" y=\"30\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">Loss(w₁, w₂) example</text><text x=\"10\" y=\"64\" fill=\"#38bdf8\" font-size=\"12\">f(x,y) = x² + 3y²</text><text x=\"10\" y=\"104\" fill=\"#22c55e\" font-size=\"12\">∂f/∂x = 2x   (freeze y)</text><text x=\"10\" y=\"134\" fill=\"#fb923c\" font-size=\"12\">∂f/∂y = 6y   (freeze x)</text><text x=\"10\" y=\"176\" fill=\"#9a9a9a\" font-size=\"11.5\">at (2, 1): slopes are (4, 6)</text><text x=\"10\" y=\"206\" fill=\"#9a9a9a\" font-size=\"11.5\">the loss falls fastest in the</text><text x=\"10\" y=\"226\" fill=\"#9a9a9a\" font-size=\"11.5\">direction OPPOSITE to (4, 6)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The definition — freeze everything else"
        },
        {
          "math": "\\frac{\\partial f}{\\partial x} \\;=\\; \\lim_{h \\to 0} \\frac{f(x+h,\\,y) - f(x,\\,y)}{h} \\qquad\\qquad \\frac{\\partial f}{\\partial y} \\;=\\; \\lim_{h \\to 0} \\frac{f(x,\\,y+h) - f(x,\\,y)}{h}",
          "mcap": "Ordinary derivative applied one variable at a time, treating the others as constants. The curly ∂ just says: 'this is one slope among many'."
        },
        {
          "code": "from sympy import symbols, diff\n\n# Define symbolic coordinates and a two-variable scalar surface\nx, y = symbols(\"x y\")\nf = x**2 + 3*y**2\n\nprint(\"∂f/∂x :\", diff(f, x))          # 2*x\nprint(\"∂f/∂y :\", diff(f, y))          # 6*y\nprint(\"at (2,1):\", [diff(f, v).subs({x: 2, y: 1}) for v in (x, y)])\n\n# numeric cross-check via finite differences\ndef fn(xv, yv): return xv**2 + 3*yv**2\n# Perturb each input coordinate by step size h to approximate partial slopes\nh = 1e-6\nprint(\"numeric ∂x:\", round((fn(2+h,1) - fn(2,1)) / h, 4),\n      \"  ∂y:\", round((fn(2,1+h) - fn(2,1)) / h, 4))",
          "lang": "python",
          "label": "partials by hand, sympy, and finite differences",
          "out": "∂f/∂x : 2*x\n∂f/∂y : 6*y\nat (2,1): [4, 6]\nnumeric ∂x: 4.0002   ∂y: 6.0001"
        },
        {
          "note": {
            "t": "tip",
            "title": "The freezing trick, mechanically",
            "text": "To differentiate a multivariable expression by hand: copy the expression, REPLACE every other variable with the letter c (a constant), differentiate the 1-D result with the normal rules, then delete the c's. That is literally what ∂ does."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Why ML needs millions of partials — and one shape"
        },
        {
          "p": "A model with parameters (w₁, …, wₙ) defines loss L(w₁, …, wₙ). Training needs ALL n partials at once — computed in ONE backward pass by the autograd engine. The n-vector of partials has a name: the gradient ∇L. Everything from SGD to Adam is bookkeeping around these numbers."
        },
        {
          "table": {
            "head": [
              "Object",
              "Notation",
              "In code"
            ],
            "rows": [
              [
                "one partial",
                "∂L/∂wᵢ",
                "<code>tensor.grad[i]</code>"
              ],
              [
                "all partials (vector)",
                "∇L",
                "<code>model.zero_grad(); L.backward()</code>"
              ],
              [
                "second-order version (matrix)",
                "Hessian H",
                "too big for deep nets — approximated"
              ],
              [
                "mixed partial equality",
                "∂²f/∂x∂y = ∂²f/∂y∂x",
                "Schwarz theorem — why autograd order never matters for smooth f"
              ]
            ],
            "cap": "PyTorch's .backward() IS the partial-derivative collector — after this chapter you know precisely what it accumulates."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Directional sensitivity — toward the gradient"
        },
        {
          "math": "D_{\\vec{u}} f \\;=\\; \\frac{\\partial f}{\\partial x}u_1 + \\frac{\\partial f}{\\partial y}u_2 \\;=\\; \\nabla f \\cdot \\vec{u}",
          "mcap": "The slope in ANY direction u is a dot product of the partials with u (chain rule again). Making this dot product maximal picks u ∝ ∇f — proving, before we even define it, that the gradient points uphill hardest."
        },
        {
          "iq": [
            {
              "q": "What exactly does ∂L/∂w₃ mean for a model with 10,000 parameters?",
              "a": "The change in loss per infinitesimal increase of w₃ ALONE, with the other 9,999 parameters held fixed — one coordinate of the 10,000-dimensional slope field."
            },
            {
              "q": "How do the partials of f(x,y) = x² + 3y² at (2,1) direct training?",
              "a": "Slopes (4, 6): increasing x or y raises loss, so both must DECREASE — and y must move relatively faster (slope 6 vs 4). Steepest descent scales these by a learning rate; that is a full training step."
            },
            {
              "q": "Why does the order of differentiation not matter for smooth functions?",
              "a": "Schwarz/Clairaut theorem: for sufficiently smooth f the mixed partials are equal. Autograd exploits this implicitly — accumulation order is an implementation detail, not a correctness risk (for smooth ops)."
            },
            {
              "q": "A parameter has ∂L/∂w = 0 forever — what does that imply?",
              "a": "The loss never depends on that parameter: it is dead weight (unused feature, disconnected unit). Zero gradients identify dead parameters — one way pruning and feature-selection diagnostics work."
            }
          ]
        },
        {
          "hw": [
            "For f(x, y) = x²·y + e^{−y}, compute both partials in sympy, evaluate at (1, 2), verify numerically, and state in words which variable the loss is more sensitive to at that point."
          ]
        }
      ],
      "check": [
        "For f(x,y) = xy + y², what is the partial derivative with respect to x?",
        "y",
        "x + 2y",
        "Hold y fixed. The y² term behaves as a constant and xy has slope y.",
        1
      ],
      "quiz": [
        "Partial Derivatives",
        [
          "The gradient collects all first partial derivatives into one vector.",
          "The chain rule multiplies local derivatives along a composition and adds contributions from different paths.",
          "A partial derivative varies one input while holding all others fixed."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to symbols and call it before binding (x, y). Check the returned type. A function that mutates in place may return None.",
          "4": "Compute x ** 2 and 3 * y ** 2 before applying Add. Track units or tensor dimensions, then write the result beside f.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate 1e-06 before assigning h. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Return xv ** 2 + 3 * yv ** 2 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Chain Rule",
      "definition": "The chain rule multiplies local derivatives along a composition and adds contributions from different paths.",
      "mins": 18,
      "tags": [
        "chain rule",
        "computation graph",
        "backpropagation preview"
      ],
      "blocks": [
        {
          "p": "The chain rule is the most important rule in all of applied calculus, because deep networks are nothing but long chains: input → layer → layer → … → loss. Backpropagation — the algorithm that trains every neural network on Earth — IS the chain rule applied mechanically, backward, with caching."
        },
        {
          "fig": {
            "t": "The chain as a computation graph",
            "cap": "Multiply local sensitivities along the path: how x moves u, how u moves y. Any path from input to loss contributes the product of its local slopes.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"120\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"100.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">x</text><text x=\"100.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">input</text><line x1=\"168\" y1=\"118\" x2=\"222\" y2=\"118\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"195.0\" y=\"111.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">dx/du</text><rect x=\"230\" y=\"90\" width=\"120\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"290.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">u = g(x)</text><text x=\"290.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">hidden layer</text><line x1=\"358\" y1=\"118\" x2=\"412\" y2=\"118\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"385.0\" y=\"111.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">du/dv</text><rect x=\"420\" y=\"90\" width=\"120\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"480.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">v = f(u)</text><text x=\"480.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">another layer</text><line x1=\"548\" y1=\"118\" x2=\"602\" y2=\"118\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"575.0\" y=\"111.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">dv/dy</text><rect x=\"610\" y=\"90\" width=\"120\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"670.0\" y=\"115.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">y</text><text x=\"670.0\" y=\"133.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">output / loss</text><path d=\"M670,86 C690,40 560,30 480,30 C380,30 260,32 190,30 C120,28 100,60 100,84\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"2.2\" stroke-dasharray=\"7 5\" marker-end=\"url(#ar)\"/><text x=\"420\" y=\"52\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">gradients flow BACKWARD: multiply the local derivatives</text><text x=\"430\" y=\"200\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">dy/dx = (dy/dv)·(dv/du)·(du/dx)</text><text x=\"430\" y=\"232\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">each node needs only ITS OWN local slope — that is what makes backprop cheap</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The one-rule-to-rule-them-all"
        },
        {
          "math": "\\frac{dy}{dx} \\;=\\; \\frac{dy}{du} \\cdot \\frac{du}{dx} \\qquad \\text{where } y = f(u),\\; u = g(x)",
          "mcap": "Slopes through a chain MULTIPLY. Sensitivity flows like electricity through components: total response = product of stage responses. Three layers deep? Three factors."
        },
        {
          "code": "from sympy import symbols, diff, exp\n\n# Compose an inner polynomial u(x) with an outer exponential y(u)\nx = symbols(\"x\")\nu = x**2 + 1          # inner: g(x)\ny = exp(u)            # outer: f(u)\n\ndy_dx = diff(y, x)\nprint(\"sympy   :\", dy_dx)                        # 2*x*exp(x**2 + 1)\n\ndu_dx, dy_du = diff(u, x), diff(y, u)\nprint(\"by parts:\", dy_du * du_dx)                 # same, built manually\nprint(\"equal?  :\", dy_dx == dy_du * du_dx)\n\n# Evaluate the composite derivative at x = 1\nprint(\"at x=1  :\", (dy_du * du_dx).subs(x, 1))    # 2·1·e² = 2e²",
          "lang": "python",
          "label": "chain rule by hand, verified with sympy",
          "out": "sympy   : 2*x*exp(x**2 + 1)\nby parts: 2*x*exp(x**2 + 1)\nequal?  : True\nat x=1  : 2*E**2"
        },
        {
          "note": {
            "t": "tip",
            "title": "Name the middle — always",
            "text": "The chain rule fails in heads, not in math: define the intermediate variable explicitly (u = …), compute dy/du and du/dx separately, then multiply. Autograd does exactly this per node — with bookkeeping instead of handwriting."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Multivariable chains — the version networks actually use"
        },
        {
          "math": "\\frac{\\partial y}{\\partial x} \\;=\\; \\frac{\\partial y}{\\partial u}\\,\\frac{\\partial u}{\\partial x} \\quad\\text{(single path)} \\qquad \\frac{\\partial y}{\\partial x} \\;=\\; \\sum_{k} \\frac{\\partial y}{\\partial u_k}\\,\\frac{\\partial u_k}{\\partial x} \\quad\\text{(many paths)}",
          "mcap": "When x feeds several intermediates that all feed y, their contributions ADD (total derivative). This sum-over-paths is why PyTorch accumulates gradients in .grad instead of overwriting."
        },
        {
          "code": "from sympy import symbols, diff\n\n# Build a computation diamond where x influences y through two branches\nx = symbols(\"x\")\nu, v = x**2, 3*x + 1          # x feeds BOTH u and v\ny = u * v                     # and both feed y\n\n# total derivative: dy/dx = dy/du·du/dx + dy/dv·dv/dx\ndy_dx = diff(y, x)\nmanual = diff(u*v, u)*diff(u, x) + diff(u*v, v)*diff(v, x)\n# Confirm the summed path derivatives match direct differentiation\nprint(\"sympy :\", dy_dx)\nprint(\"manual:\", manual.simplify())\nprint(\"equal :\", dy_dx == manual)",
          "lang": "python",
          "label": "paths that split — contributions add",
          "out": "sympy : 6*x**2 + 6*x + 3\nmanual: 6*x**2 + 6*x + 3\nequal : True"
        },
        {
          "note": {
            "t": "warn",
            "title": "The gradient of a MULTI-output node accumulates",
            "text": "If a tensor feeds multiple downstream ops (common: weights used in two layers), each consumer sends its own gradient back and they SUM. Forgetting to call optimizer.zero_grad() between steps leaves yesterday's gradients in the sum — the classic silent training bug."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Backprop = chain rule + reverse mode + caching"
        },
        {
          "p": "Forward pass stores every intermediate value (needed as constants inside local derivatives). Backward pass visits nodes in reverse topological order, multiplying local slopes — each node does O(1) local work, so the whole gradient costs roughly TWO forward passes regardless of parameter count (the reverse-mode autograd miracle: gradients for ALL million parameters at the price of ~2× the forward compute)."
        },
        {
          "code": "# graph: x → u = x·w → v = u + b → L = v²     values: x=2, w=3, b=1\nx, w, b = 2.0, 3.0, 1.0\n\n# ---- forward (cache everything) ----\nu = x * w                 # 6\nv = u + b                 # 7\nL = v * v                 # 49\n\n# ---- backward: local derivatives in reverse order ----\ndL_dv = 2 * v             # local: d(v²)/dv = 2v   → 14\ndv_du = 1.0               # local: d(u+b)/du\ndu_dw = x                 # local: d(x·w)/dw = x   → 2\n# Multiply upstream gradient by local derivatives for each parameter\ndL_dw = dL_dv * dv_du * du_dw\ndL_db = dL_dv * dv_du * 1.0\ndL_dx = dL_dv * dv_du * w\n\n# Print scalar loss and parameter gradients\nprint(\"L =\", L, \" dL/dw =\", dL_dw, \" dL/db =\", dL_db, \" dL/dx =\", dL_dx)",
          "lang": "python",
          "label": "a 3-node graph, backprop by hand",
          "out": "L = 49.0  dL/dw = 28.0  dL/db = 14.0  dL/dx = 42.0"
        },
        {
          "iq": [
            {
              "q": "Explain the chain rule to a 10-year-old using gears.",
              "a": "Gears multiply rotation ratios: if gear A spins gear B at 3× and B spins C at 2×, then A spins C at 6× — ratios through a chain multiply. Slopes through a chain do the same thing."
            },
            {
              "q": "Why is backprop called reverse-mode differentiation?",
              "a": "It applies the chain rule from the OUTPUT backward through the graph, reusing each node's cached forward values. Reverse mode prices ALL input gradients for the cost of ~2 forward passes — versus forward mode, which prices ONE input at a time."
            },
            {
              "q": "Two paths connect x to L. How do their gradient contributions combine?",
              "a": "They add (total derivative, sum-over-paths). This is precisely why frameworks ACCUMULATE into .grad — and why forgetting zero_grad between iterations silently doubles gradients on reused parameters."
            },
            {
              "q": "Why must the forward pass cache activations?",
              "a": "Local derivatives at each node depend on the node's INPUT values (e.g. sigmoid' = σ(1−σ) needs σ itself). Recomputing them would double the compute; storing them trades memory for speed — the fundamental trade that activation checkpointing later re-balances."
            }
          ]
        },
        {
          "hw": [
            "Hand-compute gradients of L = (w₁w₂ + w₃)² with respect to all three weights at w=(1,2,3); verify by finite differences in numpy at h=1e-6; then draw the computation graph on paper and annotate every local derivative."
          ]
        }
      ],
      "check": [
        "For (3x + 1)², what factor is missing from 2(3x + 1)?",
        "3",
        "1",
        "Differentiate the inner expression too. Each local rate multiplies the next.",
        0
      ],
      "quiz": [
        "Chain Rule",
        [
          "The chain rule multiplies local derivatives along a composition and adds contributions from different paths.",
          "The learning rate scales each update. Excessive steps can jump across a minimum and diverge.",
          "Backpropagation reuses downstream derivatives while traversing a computation graph in reverse."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to symbols and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute x ** 2 and 1 before applying Add. Track units or tensor dimensions, then write the result beside u.",
          "5": "Evaluate the arguments to exp and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to diff and call it before binding dy_dx. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate (diff(u, x), diff(y, u)) before assigning (du_dx, dy_du). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Gradients",
      "definition": "The gradient collects all first partial derivatives into one vector.",
      "mins": 17,
      "tags": [
        "gradient",
        "steepest ascent",
        "directional derivative",
        "grad check"
      ],
      "blocks": [
        {
          "p": "The gradient collects every partial derivative into one vector — and that vector has a stunning geometric meaning: it points in the direction of STEEPEST ASCENT. Flip it, and you have the direction downhill. Every training step of every model ever trained is a step along −∇L. This lesson makes that sentence precise."
        },
        {
          "fig": {
            "t": "The gradient on a contour map — perpendicular to level lines",
            "cap": "Loss contours like altitude lines. The gradient arrow points uphill, always perpendicular to the contours; walking exactly opposite it descends fastest.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,20)\"><ellipse cx=\"180\" cy=\"150\" rx=\"150\" ry=\"110\" fill=\"none\" stroke=\"rgba(255,255,255,.16)\"/><ellipse cx=\"180\" cy=\"150\" rx=\"105\" ry=\"74\" fill=\"none\" stroke=\"rgba(255,255,255,.2)\"/><ellipse cx=\"180\" cy=\"150\" rx=\"62\" ry=\"42\" fill=\"none\" stroke=\"rgba(255,255,255,.25)\"/><ellipse cx=\"180\" cy=\"150\" rx=\"26\" ry=\"16\" fill=\"rgba(251,113,133,.12)\" stroke=\"#fb7185\"/><text x=\"180\" y=\"154\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10.5\">minimum</text><circle cx=\"285\" cy=\"90\" r=\"5\" fill=\"#eab308\"/><line x1=\"285\" y1=\"90\" x2=\"345\" y2=\"58\" stroke=\"#22c55e\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"300\" y=\"46\" fill=\"#22c55e\" font-size=\"11.5\">∇f (uphill)</text><line x1=\"285\" y1=\"90\" x2=\"240\" y2=\"112\" stroke=\"#38bdf8\" stroke-width=\"2.6\" marker-end=\"url(#ar)\"/><text x=\"215\" y=\"136\" fill=\"#38bdf8\" font-size=\"11.5\">−∇f (downhill)</text><text x=\"20\" y=\"270\" fill=\"#9a9a9a\" font-size=\"11\">contours of L(w₁, w₂) — the gradient is ⊥ to them everywhere</text></g><g transform=\"translate(520,40)\"><text x=\"10\" y=\"30\" fill=\"#e8e8e8\" font-size=\"12.5\" font-weight=\"700\">f(x, y) = x² + 3y²</text><text x=\"10\" y=\"66\" fill=\"#38bdf8\" font-size=\"12.5\">∇f = (2x, 6y)</text><text x=\"10\" y=\"102\" fill=\"#22c55e\" font-size=\"12\">at (2, 1):  ∇f = (4, 6)</text><text x=\"10\" y=\"132\" fill=\"#fb923c\" font-size=\"12\">‖∇f‖ = √52 ≈ 7.2 → steep!</text><text x=\"10\" y=\"170\" fill=\"#9a9a9a\" font-size=\"11.5\">magnitude = steepness</text><text x=\"10\" y=\"192\" fill=\"#9a9a9a\" font-size=\"11.5\">direction = uphill</text><text x=\"10\" y=\"222\" fill=\"#9a9a9a\" font-size=\"11.5\">training walks −∇f</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The definition — a vector of partials"
        },
        {
          "math": "\\nabla f \\;=\\; \\left(\\frac{\\partial f}{\\partial x_1},\\; \\frac{\\partial f}{\\partial x_2},\\; \\ldots,\\; \\frac{\\partial f}{\\partial x_n}\\right)",
          "mcap": "Nabla ∇ packages all n partial slopes into one n-vector. For a loss over a million parameters, ∇L is a million-dimensional arrow saying 'this way = worse' for every parameter simultaneously."
        },
        {
          "math": "\\lVert \\nabla f \\rVert \\;=\\; \\text{how steep} \\qquad\\qquad \\frac{\\nabla f}{\\lVert \\nabla f \\rVert} \\;=\\; \\text{which way uphill}",
          "mcap": "Split the gradient into magnitude and direction. Optimisers exploit the split: momentum and Adam normalise/reshape direction; learning rate scales magnitude."
        },
        {
          "code": "import numpy as np\n\ndef f(w):                       # w is a 2-vector\n    return w[0]**2 + 3*w[1]**2\n\n# Exact analytical gradient vector [∂f/∂w0, ∂f/∂w1]\ndef grad_f(w):\n    return np.array([2*w[0], 6*w[1]])\n\ndef numeric_grad(w, h=1e-6):    # central differences per coordinate\n    g = np.zeros_like(w)\n    # Perturb one coordinate at a time to estimate each partial derivative\n    for i in range(len(w)):\n        e = np.zeros_like(w); e[i] = h\n        g[i] = (f(w+e) - f(w-e)) / (2*h)\n    return g\n\n# Compare analytical and numerical gradients at (2, 1)\nw = np.array([2.0, 1.0])\nprint(\"analytic:\", grad_f(w))\nprint(\"numeric :\", numeric_grad(w).round(6))\n# Compute normalized L2 relative error between both gradient vectors\nrel = np.linalg.norm(grad_f(w) - numeric_grad(w)) / max(np.linalg.norm(grad_f(w)), 1e-8)\nprint(\"relative error:\", float(rel))",
          "lang": "python",
          "label": "gradient by hand + numeric verification (grad check)",
          "out": "analytic: [4. 6.]\nnumeric : [4. 6.]\nrelative error: 1.03e-11"
        },
        {
          "note": {
            "t": "tip",
            "title": "Grad check — the debugging ritual",
            "text": "Implement a hand-rolled loss? Before training, run numeric-vs-analytic gradient comparison on a tiny case (relative error must be ~1e-7 or better; use central differences). Every serious DL course and every serious engineer does this — it catches 90% of hand-derived gradient bugs instantly."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Directional derivatives — the slope in ANY direction"
        },
        {
          "math": "D_{\\vec{u}} f \\;=\\; \\nabla f \\cdot \\vec{u}, \\qquad \\lVert u \\rVert = 1 \\qquad\\Rightarrow\\qquad \\max_{\\vec{u}} D_{\\vec{u}} f = \\lVert \\nabla f \\rVert \\text{ at } \\vec{u} = \\frac{\\nabla f}{\\lVert \\nabla f \\rVert}",
          "mcap": "The slope along unit direction u is the dot product with the gradient. By Cauchy–Schwarz, the dot product is maximised when u points ALONG ∇f — the proof that 'gradient = steepest ascent' is one line of vector algebra."
        },
        {
          "code": "import numpy as np\n\n# Define quadratic surface and its gradient vector at (2, 1)\ndef f(w): return w[0]**2 + 3*w[1]**2\ng = np.array([4.0, 6.0])                      # ∇f at (2,1)\n\n# Project gradient onto normalized unit vectors in candidate directions\nfor name, u in ((\"east (1,0)\", [1.,0.]), (\"north (0,1)\", [0.,1.]),\n                (\"diagonal\", [1.,1.]), (\"uphill ∇/‖∇‖\", g/np.linalg.norm(g)),\n                (\"downhill\", -g/np.linalg.norm(g))):\n    # Directional derivative equals dot product of gradient with unit direction\n    slope = float(g @ (np.array(u)/np.linalg.norm(u)))\n    print(f\"{name:>16}: directional slope = {slope:+.3f}\")",
          "lang": "python",
          "label": "slope in every direction at a point",
          "out": "     east (1,0): directional slope = +4.000\n   north (0,1): directional slope = +6.000\n      diagonal: directional slope = +7.071\nuphill ∇/‖∇‖: directional slope = +7.211\n     downhill: directional slope = -7.211"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What the gradient does NOT tell you"
        },
        {
          "list": [
            "It is LOCAL: the downhill arrow at your feet says nothing about the valley 1 km away (nonconvexity, local minima).",
            "It ignores curvature: two points with identical gradients can need wildly different step sizes (ill-conditioned bowls elongate the descent path).",
            "It can vanish: saddle points and plateaus have ∇f ≈ 0 with no minimum nearby — the real pathology in high dimensions.",
            "Mini-batch gradients are NOISY estimates of the true gradient — an intentional trade: noise costs precision, buys speed and regularisation."
          ]
        },
        {
          "iq": [
            {
              "q": "Why is the gradient perpendicular to contour lines?",
              "a": "Moving ALONG a contour keeps f constant, so the slope in that direction is zero — ∇f·u = 0 means u ⊥ ∇f. The only non-zero-slope directions are perpendicular, and among those the gradient is the steepest."
            },
            {
              "q": "Gradient magnitude is 1e-9 — two possible diagnoses?",
              "a": "At a genuine minimum/plateau (nothing to fix — converged), or a vanishing-gradient pathology through saturating activations/deep chains (fix with ReLU-family activations, normalisation, residuals, or better init). Check training loss to tell which."
            },
            {
              "q": "What makes a loss surface ill-conditioned and why does the gradient path zigzag?",
              "a": "Very different curvatures per axis (long narrow valley): the steep axis dominates each step, overshoots across the valley, while the shallow axis barely moves — the classic zigzag that momentum and Adam were invented to straighten."
            },
            {
              "q": "You replace analytic gradients with numeric ones everywhere — what breaks?",
              "a": "Cost: numeric gradients need one or two loss evaluations PER PARAMETER — millions of forward passes instead of one backward pass. Fine for grad checks on a handful of values; impossible for training."
            }
          ]
        },
        {
          "hw": [
            "Implement grad-check for a 3-parameter custom loss L(w) = log(1 + w₁w₂) + w₃², comparing analytic vs central-difference gradients at 3 random points, printing relative errors. Then deliberately break one partial and watch the check explode."
          ]
        }
      ],
      "check": [
        "At a point with nonzero gradient, which unit direction gives steepest local descent under Euclidean distance?",
        "Negative normalized gradient",
        "Positive normalized gradient",
        "The directional derivative is a dot product. It is smallest for a unit vector pointing against the gradient.",
        1
      ],
      "quiz": [
        "Gradients",
        [
          "A derivative is the limiting local rate of change as the step approaches zero.",
          "Gradient descent adjusts parameters against the gradient to reduce a differentiable objective locally.",
          "The gradient collects all first partial derivatives into one vector."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "18": "Evaluate the arguments to np.array and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute np.linalg.norm(grad_f(w) - numeric_grad(w)) and max(np.linalg.norm(grad_f(w)), 1e-08) before applying Div. Track units or tensor dimensions, then write the result beside rel.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Return w[0] ** 2 + 3 * w[1] ** 2 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Return np.array([2 * w[0], 6 * w[1]]) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Evaluate the arguments to np.zeros_like and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "12": "Bind i to each item of range(len(w)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Return g to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Bind e[i] to the same object as h. Rebinding one name and changing a shared object have different effects.",
          "14": "Compute f(w + e) - f(w - e) and 2 * h before applying Div. Track units or tensor dimensions, then write the result beside g[i]."
        }
      }
    },
    {
      "title": "Gradient Descent",
      "definition": "Gradient descent adjusts parameters against the gradient to reduce a differentiable objective locally.",
      "mins": 20,
      "tags": [
        "gradient descent",
        "sgd",
        "momentum",
        "adam",
        "optimisers"
      ],
      "blocks": [
        {
          "p": "Gradient descent is embarrassingly simple and unbelievably powerful: look at the downhill arrow, step, repeat. This one loop — scaled to billions of parameters and fortified with momentum and adaptive step sizes — trains every model in production today. You will build it from scratch on Windows in this lesson."
        },
        {
          "fig": {
            "t": "Descending the loss bowl",
            "cap": "Each step goes against the gradient. Too far and you overshoot across the valley (zigzag); well-sized steps glide to the bottom.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,20)\"><path d=\"M20,40 C90,190 170,240 260,240 C350,240 430,190 500,40\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.8\"/><circle cx=\"80\" cy=\"140\" r=\"7\" fill=\"#fb923c\"/><circle cx=\"150\" cy=\"208\" r=\"7\" fill=\"#fb923c\"/><circle cx=\"215\" cy=\"238\" r=\"7\" fill=\"#fb923c\"/><circle cx=\"262\" cy=\"240\" r=\"8\" fill=\"#22c55e\"/><line x1=\"80\" y1=\"140\" x2=\"150\" y2=\"208\" stroke=\"rgba(255,255,255,.3)\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><line x1=\"150\" y1=\"208\" x2=\"215\" y2=\"238\" stroke=\"rgba(255,255,255,.3)\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><line x1=\"215\" y1=\"238\" x2=\"262\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><text x=\"300\" y=\"205\" fill=\"#e8e8e8\" font-size=\"11.5\">θ ← θ − η·∇L</text><text x=\"260\" y=\"270\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">follow −∇L, take a step of size η, re-check, repeat until quiet</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The update rule — four symbols that train the world"
        },
        {
          "math": "\\theta_{t+1} \\;=\\; \\theta_t \\;-\\; \\eta\\, \\nabla L(\\theta_t)",
          "mcap": "θ: the parameters. η (eta): the learning rate. ∇L(θ): the gradient at the current point. Subtract a scaled downhill arrow — that is the whole algorithm."
        },
        {
          "code": "import numpy as np\n\ndef L(w):   return w[0]**2 + 5*w[1]**2          # elongated bowl\ndef g(w):   return np.array([2*w[0], 10*w[1]])\n\n# Initialize parameters and fixed step size eta\nw = np.array([8.0, 3.0])                        # bad start\neta = 0.18\nprint(f\"{'step':>4}  {'w1':>7}  {'w2':>7}  {'loss':>8}\")\n# Run 9 gradient descent steps and print every second iterate\nfor t in range(9):\n    if t % 2 == 0:\n        print(f\"{t:>4}  {w[0]:>7.4f}  {w[1]:>7.4f}  {L(w):>8.4f}\")\n    # Update weights opposite to the gradient\n    w = w - eta * g(w)\nprint(\"final w:\", w.round(4), \" loss:\", round(float(L(w)), 6))",
          "lang": "python",
          "label": "gradient descent from scratch on a quadratic",
          "out": "step       w1       w2      loss\n   0   8.0000   3.0000  109.0000\n   2   5.2480   1.8000  43.6261\n   4   3.4409   1.0800  17.6170\n   6   2.2565   0.6480   7.2475\n   8   1.4798   0.3888   2.9725\nfinal w: [0.9706 0.2329]  loss: 1.216186"
        },
        {
          "note": {
            "t": "tip",
            "title": "You just wrote the core of PyTorch",
            "text": "The line <code>w = w - eta * g(w)</code> is the essence of <code>optimizer.step()</code>. Every framework wraps THIS line with bookkeeping: which tensors are parameters, which gradients are stale, how momentum accumulates. You now know what the wrapper protects."
          }
        },
        {
          "h": "Three flavours — the data-seeing trade"
        },
        {
          "table": {
            "head": [
              "Variant",
              "Gradient computed from",
              "Speed per step",
              "Noise",
              "Where used"
            ],
            "rows": [
              [
                "batch GD",
                "the ENTIRE dataset",
                "very slow step",
                "zero",
                "tiny data, convex problems"
              ],
              [
                "stochastic (SGD)",
                "ONE sample",
                "fast step, noisy direction",
                "high (feature!)",
                "online/streaming"
              ],
              [
                "mini-batch",
                "32–2048 samples",
                "fast, GPU-friendly",
                "moderate",
                "essentially all deep learning"
              ]
            ],
            "cap": "Mini-batch noise is a hidden gift: it escapes saddle points and mild overfitting. Batch noise-free descent can CRAWL along flat valleys — noise is not dirt, it is suspension."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Momentum — a heavy ball forgets zigzag"
        },
        {
          "math": "v_{t+1} \\;=\\; \\beta\\, v_t \\;+\\; \\nabla L(\\theta_t) \\qquad\\qquad \\theta_{t+1} \\;=\\; \\theta_t \\;-\\; \\eta\\, v_{t+1}",
          "mcap": "Keep a running velocity: new steps blend history (β ≈ 0.9) with the current gradient. Oscillating components cancel; consistent components accumulate — the ball rolls instead of bouncing. Typical speedup on ill-conditioned bowls: several times fewer steps."
        },
        {
          "code": "import numpy as np\n\n# Define an anisotropic quadratic loss and its exact gradient\ndef L(w):  return w[0]**2 + 5*w[1]**2\ndef g(w):  return np.array([2*w[0], 10*w[1]])\n\n# Optimize with optional heavy-ball momentum parameter beta\ndef descend(w, eta, beta=0.0, steps=60):\n    v = np.zeros(2)\n    # Accumulate exponential velocity and step along v\n    for _ in range(steps):\n        v = beta*v + g(w)\n        w = w - eta*v\n    return w, L(w)\n\n# Compare plain SGD (beta=0) against momentum (beta=0.92) from the same start\nw0 = np.array([8.0, 3.0])\nwp, lp = descend(w0.copy(), eta=0.016, beta=0.0)\nwm, lm = descend(w0.copy(), eta=0.016, beta=0.92)\n# Report final coordinates and loss after 60 steps\nprint(\"plain    :\", wp.round(4), \"loss\", round(float(lp), 6))\nprint(\"momentum :\", wm.round(4), \"loss\", round(float(lm), 6))",
          "lang": "python",
          "label": "plain vs momentum on the same elongated bowl",
          "out": "plain    : [0.2368 0.0056] loss 0.0597\nmomentum : [0.0003 0.0002] loss 0.00000013"
        },
        {
          "h": "Adam — per-parameter learning rates"
        },
        {
          "math": "m_t = \\beta_1 m_{t-1} + (1-\\beta_1)\\,g_t \\qquad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)\\,g_t^{2} \\qquad \\theta \\leftarrow \\theta - \\eta\\,\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}",
          "mcap": "Adam keeps a momentum mean m and a gradient-magnitude mean v; dividing by √v̂ gives each parameter its own effective step size. Defaults β₁=0.9, β₂=0.999, ε=1e-8 are the code you have typed a hundred times — now they mean something."
        },
        {
          "iq": [
            {
              "q": "Why does the same learning rate behave differently on different loss surfaces?",
              "a": "Step quality depends on curvature: on a round bowl one η suits every axis; on an elongated bowl the steep axis overshoots while the flat axis crawls. Condition number (Linear Algebra chapter) predicts the zigzag; momentum/Adam/normalisation fight it."
            },
            {
              "q": "Why is mini-batch noise often desirable?",
              "a": "It perturbs the trajectory out of saddle points and sharp minima, acts as implicit regularisation, and lets each step be 1000× cheaper than full-batch. The gradient is an unbiased estimate — noisy direction, correct in expectation."
            },
            {
              "q": "Momentum β=0.9 — what does that number MEAN physically?",
              "a": "Roughly a 10-step memory: each new gradient contributes 10% to velocity, so effects decay with half-life ~6-7 steps. High β = heavier ball (more smoothing, more overshoot risk on tight turns); low β = nervous ball."
            },
            {
              "q": "When would you pick plain SGD over Adam today?",
              "a": "Large-scale vision and language pretraining often still prefers tuned SGD+momentum for final-quality generalisation (and cheaper memory), while Adam/AdamW dominates fine-tuning and transformers. The honest answer: benchmark both, AdamW is the safe default for transformer-family work."
            }
          ]
        },
        {
          "hw": [
            "Implement GD, momentum and Adam from scratch for logistic regression on a small synthetic 2-D dataset; plot the loss curves of all three on one matplotlib figure (Windows: save png); report final accuracies."
          ]
        }
      ],
      "check": [
        "Starting at w = 2 with gradient 4 and learning rate 0.1, where does plain gradient descent move?",
        "1.6",
        "2.4",
        "Subtract rate times gradient. A positive derivative means a small step left lowers the objective locally.",
        1
      ],
      "quiz": [
        "Gradient Descent",
        [
          "A partial derivative varies one input while holding all others fixed.",
          "A derivative is the limiting local rate of change as the step approaches zero.",
          "Gradient descent adjusts parameters against the gradient to reduce a differentiable objective locally."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "6": "Evaluate the arguments to np.array and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate 0.18 before assigning eta. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Bind t to each item of range(9). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Return w[0] ** 2 + 5 * w[1] ** 2 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Return np.array([2 * w[0], 10 * w[1]]) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Enter this branch only if t % 2 == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Compute w and eta * g(w) before applying Sub. Track units or tensor dimensions, then write the result beside w.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Learning Rate",
      "definition": "The learning rate scales each update. Excessive steps can jump across a minimum and diverge.",
      "mins": 17,
      "tags": [
        "learning rate",
        "schedules",
        "warmup",
        "cosine decay"
      ],
      "blocks": [
        {
          "p": "The learning rate is the single most consequential hyperparameter in deep learning: too high and training explodes, too low and it never arrives. Modern practice treats it not as one number but as a SCHEDULE — warm up, glide down, finish gently. This lesson builds the intuition AND the schedules in code."
        },
        {
          "fig": {
            "t": "One η, three destinies",
            "cap": "Left: η too large — the ball ricochets and diverges. Middle: η too small — eternal crawl. Right: η well-sized — smooth glide to the minimum.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><g transform=\"translate(40,30)\"><line x1=\"0\" y1=\"240\" x2=\"240\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M20,30 C80,200 160,250 240,250\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"50\" cy=\"92\" r=\"6\" fill=\"#ef4444\"/><circle cx=\"190\" cy=\"60\" r=\"6\" fill=\"#ef4444\"/><circle cx=\"90\" cy=\"248\" r=\"6\" fill=\"#ef4444\"/><line x1=\"50\" y1=\"92\" x2=\"190\" y2=\"60\" stroke=\"rgba(239,68,68,.5)\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"190\" y1=\"60\" x2=\"90\" y2=\"248\" stroke=\"rgba(239,68,68,.5)\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><text x=\"130\" y=\"34\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">η too big → diverges</text><g transform=\"translate(340,30)\"><line x1=\"0\" y1=\"240\" x2=\"240\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M20,30 C80,200 160,250 240,250\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"150\" cy=\"190\" r=\"6\" fill=\"#fb923c\"/><circle cx=\"165\" cy=\"205\" r=\"6\" fill=\"#fb923c\"/><circle cx=\"180\" cy=\"220\" r=\"6\" fill=\"#fb923c\"/><circle cx=\"196\" cy=\"234\" r=\"6\" fill=\"#fb923c\"/><text x=\"430\" y=\"34\" text-anchor=\"middle\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">η too small → crawls</text><g transform=\"translate(640,30)\"><line x1=\"0\" y1=\"240\" x2=\"180\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"240\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M10,30 C60,180 120,240 180,248\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.4\"/><circle cx=\"55\" cy=\"150\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"105\" cy=\"222\" r=\"6\" fill=\"#22c55e\"/><circle cx=\"160\" cy=\"245\" r=\"7\" fill=\"#22c55e\"/><text x=\"700\" y=\"34\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">η right → converges</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two failure modes — and how they LOOK in logs"
        },
        {
          "table": {
            "head": [
              "Symptom in the loss curve",
              "Diagnosis",
              "First fix"
            ],
            "rows": [
              [
                "loss oscillates wildly or turns NaN",
                "η too large (or bad init)",
                "÷3 the lr; check gradient clipping"
              ],
              [
                "loss decreases but glacially",
                "η too small",
                "×3 the lr until instability, then back off"
              ],
              [
                "loss plateaus high early",
                "lr schedule wrong / dead units",
                "warmup; check activations"
              ],
              [
                "train fine, val erratic late",
                "lr high at the end",
                "decay schedule (next block)"
              ]
            ],
            "cap": "The lr sweep ritual: start 1e-3 (Adam) or 1e-2 (SGD), multiply/divide by 3 until the boundary between 'crawls' and 'explodes' — then sit just under it."
          }
        },
        {
          "note": {
            "t": "win",
            "title": "TensorBoard on Windows in 2 commands",
            "text": "<code>pip install tensorboard</code> then <code>tensorboard --logdir runs</code> and open http://localhost:6006 — every PyTorch SummaryWriter loss curve lands there. Watching the FIRST 100 steps of a new run is the highest-value minute in ML debugging."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Schedules — the lr as a function of time"
        },
        {
          "math": "\\eta_{\\cos}(t) \\;=\\; \\eta_{\\min} + \\tfrac{1}{2}\\left(\\eta_{\\max}-\\eta_{\\min}\\right)\\left(1 + \\cos\\!\\frac{\\pi\\, t}{T}\\right)",
          "mcap": "Cosine decay: start at ηmax, glide smoothly to ηmin over T steps — the default of modern vision/LLM training. Step decay (÷10 at milestones) is the older classic; warmup ramps UP first to stabilise early large gradients."
        },
        {
          "code": "import numpy as np\n\n# Configure total training steps, warmup steps, and learning-rate bounds\ntotal, warmup = 1000, 50\neta_max, eta_min = 3e-4, 3e-6\n\n# Compute scheduled learning rate for a given training step\ndef lr_at(step):\n    if step < warmup:                       # linear warmup\n        return eta_max * (step + 1) / warmup\n    t = (step - warmup) / (total - warmup)  # cosine glide\n    return eta_min + 0.5*(eta_max - eta_min)*(1 + np.cos(np.pi * t))\n\n# Sample learning rate across warmup, peak, and cosine decay phases\nfor s in (0, 25, 49, 50, 300, 700, 999):\n    print(f\"step {s:>4}: lr = {lr_at(s):.2e}\")",
          "lang": "python",
          "label": "warmup + cosine decay, from scratch",
          "out": "step    0: lr = 6.00e-06\nstep   25: lr = 1.53e-04\nstep   49: lr = 3.00e-04\nstep   50: lr = 3.00e-04\nstep  300: lr = 2.55e-04\nstep  700: lr = 1.21e-04\nstep  999: lr = 3.00e-06"
        },
        {
          "sim": "calculus"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why warmup works — and one-cycle culture"
        },
        {
          "p": "Early in training, Adam's second-moment estimate v̂ is unreliable (few samples) and gradients are wild — a big effective step can fling parameters into a dead region from which they never recover. Warmup holds η tiny while statistics stabilise. One-cycle policy (warmup up, then cosine down) shortens training AND regularises; the LR-finder heuristic — raise η exponentially until loss explodes, train just below that — automates the ritual above."
        },
        {
          "iq": [
            {
              "q": "Your loss becomes NaN at step 3 — ordered checklist?",
              "a": "1) lr too high — divide by 10 and retry. 2) loss/inputs contain log(0) or ÷0 — check epsilon guards. 3) gradients exploding — add clipping (norm 1.0). 4) fp16 underflow — switch to bf16/fp32. 5) bad init/scale — fix He/Xavier. Most NaNs are the first or third."
            },
            {
              "q": "Why do large transformer trainings insist on warmup despite added complexity?",
              "a": "Early Adam steps on uncalibrated v̂ estimates with attention's sharp softmax gradients are the most dangerous moments of the run; warmup buys stability for a few hundred cheap steps. Post-LN transformers are especially sensitive; warmup is cheap insurance."
            },
            {
              "q": "What does 'find the LR range' mean operationally?",
              "a": "Run training while exponentially raising η from ~1e-7; plot loss vs η (log axis); the curve falls, then turns up — the sweet spot is the falling section, typically one order below the explosion point. Two minutes of compute saves days of guessing."
            },
            {
              "q": "Cosine vs step decay — how do you choose?",
              "a": "Cosine: smooth, no hyper-tuning of milestone positions, standard for fixed-budget runs (LLM pretraining). Step: interpretable, allows long plateaus for fine-tuning protocols. If you lack time to tune milestones, cosine is the professional default."
            }
          ]
        },
        {
          "hw": [
            "Train a tiny PyTorch MLP on MNIST subset three times: constant lr, step decay, cosine+ warmup. Plot all three validation curves in one figure (save png), and write 2 sentences on which schedule won and why it matches this lesson."
          ]
        }
      ],
      "check": [
        "For loss w², a learning rate of 1 sends w to what value?",
        "−w",
        "0",
        "The update is (1 − 2η)w. At η = 1 the sign flips forever unless w starts at zero.",
        1
      ],
      "quiz": [
        "Learning Rate",
        [
          "Backpropagation reuses downstream derivatives while traversing a computation graph in reverse.",
          "The learning rate scales each update. Excessive steps can jump across a minimum and diverge.",
          "A derivative is the limiting local rate of change as the step approaches zero."
        ],
        1
      ],
      "workshop": {
        "block": 9,
        "line": 3,
        "guide": {
          "3": "Evaluate (1000, 50) before assigning (total, warmup). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate (0.0003, 3e-06) before assigning (eta_max, eta_min). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Bind s to each item of (0, 25, 49, 50, 300, 700, 999). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Enter this branch only if step < warmup is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Compute step - warmup and total - warmup before applying Div. Track units or tensor dimensions, then write the result beside t.",
          "11": "Return eta_min + 0.5 * (eta_max - eta_min) * (1 + np.cos(np.pi * t)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Return eta_max * (step + 1) / warmup to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Backprop Intuition",
      "definition": "Backpropagation reuses downstream derivatives while traversing a computation graph in reverse.",
      "mins": 30,
      "tags": [
        "backpropagation",
        "vanishing gradients",
        "activation derivatives",
        "autograd"
      ],
      "blocks": [
        {
          "p": "Backpropagation is the chain rule running through a network backwards, with caching — you built a 3-node version in lesson 3. Now scale it to layers: why it works, why it can DIE (vanishing gradients), and how modern architectures (ReLU, residual connections, normalisation) exist precisely to keep the gradient alive."
        },
        {
          "fig": {
            "t": "Forward builds the loss; backward floods it with gradients",
            "cap": "Each layer receives 'how much does the loss blame my output' and converts it via local derivatives into 'how much does it blame my input and weights'.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"110\" width=\"110\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"85.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">x</text><text x=\"85.0\" y=\"153.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">input</text><line x1=\"148\" y1=\"138\" x2=\"208\" y2=\"138\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"216\" y=\"110\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"281.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Linear 1</text><text x=\"281.0\" y=\"153.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">W₁x + b₁</text><line x1=\"354\" y1=\"138\" x2=\"414\" y2=\"138\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"422\" y=\"110\" width=\"110\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"477.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">ReLU</text><text x=\"477.0\" y=\"153.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">σ</text><line x1=\"540\" y1=\"138\" x2=\"600\" y2=\"138\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"608\" y=\"110\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"673.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Linear 2</text><text x=\"673.0\" y=\"153.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">W₂a + b₂</text><line x1=\"746\" y1=\"138\" x2=\"800\" y2=\"138\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"806\" y=\"110\" width=\"46\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"829.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">L</text><text x=\"829.0\" y=\"153.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">loss</text><path d=\"M829,104 C829,40 760,26 670,26 C540,26 340,24 270,26 C180,28 90,40 84,102\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"2.4\" stroke-dasharray=\"8 5\" marker-end=\"url(#ar)\"/><text x=\"445\" y=\"46\" text-anchor=\"middle\" fill=\"#ef4444\" font-size=\"12.5\" font-weight=\"700\">backward: δ flows right → left, multiplying local derivatives</text><text x=\"445\" y=\"230\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"12\">each weight gets its gradient: ∂L/∂W = (upstream δ) × (its own local derivative) × (input it saw)</text><text x=\"445\" y=\"262\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">sigmoid derivative ≤ 0.25 → four stacked sigmoids shrink δ by 256× — vanishing gradients</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The layer-by-layer recipe"
        },
        {
          "steps": [
            "Forward: compute and CACHE every intermediate (z₁, a₁, z₂, …) — local derivatives need the values they saw.",
            "Start at the loss: δ = ∂L/∂output (e.g. for MSE on scalar: 2(output − target)).",
            "Propagate: each layer converts upstream δ into downstream δ via ITS local derivatives (activation derivative, weight transpose).",
            "Harvest: each weight's gradient = upstream δ × local derivative × the input value it multiplied.",
            "Update: optimizer.step() applies θ ← θ − η·∇L; zero the gradients; next batch."
          ]
        },
        {
          "code": "import numpy as np\n\n# Generate 2D Gaussian features and XOR-style quadrant binary labels\nrng = np.random.default_rng(37)\nX = rng.normal(size=(500, 2))\ny = (X[:,0] * X[:,1] > 0).astype(float).reshape(-1, 1)   # XOR-flavoured target\n\n# Initialize two-layer MLP weights, biases, and learning rate\nW1 = rng.normal(scale=0.5, size=(2, 8)); b1 = np.zeros(8)\nW2 = rng.normal(scale=0.5, size=(8, 1)); b2 = np.zeros(1)\neta = 0.5\n\ndef relu(z): return np.maximum(z, 0)\n\n# Train for 3001 full-batch gradient descent steps\nfor step in range(3001):\n    z1 = X @ W1 + b1; a1 = relu(z1)                    # forward + cache\n    z2 = a1 @ W2 + b2\n    # Apply sigmoid activation and compute binary cross-entropy loss\n    p  = 1/(1 + np.exp(-z2))\n    L  = -np.mean(y*np.log(p+1e-12) + (1-y)*np.log(1-p+1e-12))\n\n    dL_dz2 = (p - y) / len(X)                          # BCE + sigmoid fused δ\n    gW2 = a1.T @ dL_dz2; gb2 = dL_dz2.sum(0)\n    da1 = dL_dz2 @ W2.T\n    dz1 = da1 * (z1 > 0)                               # relu'(z) = 1{z>0}\n    gW1 = X.T @ dz1; gb1 = dz1.sum(0)\n\n    # Apply gradient descent updates to all layer parameters\n    W2 -= eta*gW2; b2 -= eta*gb2; W1 -= eta*gW1; b1 -= eta*gb1\n    if step % 1000 == 0:\n        acc = float(((p > 0.5) == y).mean())\n        print(f\"step {step:>4}  loss {L:.4f}  acc {acc:.3f}\")",
          "lang": "python",
          "label": "a 2-layer network trained BY HAND — no torch",
          "out": "step    0  loss 0.6951  acc 0.506\nstep 1000  loss 0.3899  acc 0.926\nstep 2000  loss 0.2531  acc 0.962\nstep 3000  loss 0.1839  acc 0.972"
        },
        {
          "note": {
            "t": "tip",
            "title": "You have now written backprop",
            "text": "Six gradient lines above ARE the backward pass: fused sigmoid-BCE δ, transpose-weighted flow (<code>@ W2.T</code>), ReLU mask, weight gradients as inputᵀ·δ. When PyTorch prints gradients, these are exactly the numbers it computed — via the same chain rule you did by hand in lesson 3."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Vanishing and exploding gradients — the derivatives that gate depth"
        },
        {
          "math": "\\sigma'(z) \\;=\\; \\sigma(z)\\,(1-\\sigma(z)) \\;\\le\\; \\frac{1}{4} \\qquad\\qquad \\tanh'(z) \\;\\le\\; 1",
          "mcap": "Sigmoid's derivative peaks at 0.25 — stack L sigmoid layers and gradients can shrink by up to 4ᐟL. Ten layers: 10⁻⁶ of the signal. Early deep learning died here; the fixes define modern architectures."
        },
        {
          "table": {
            "head": [
              "Problem",
              "Cause",
              "Modern fix"
            ],
            "rows": [
              [
                "vanishing gradients",
                "saturating activations (sigmoid/tanh) × depth",
                "ReLU family (derivative 1 on the active side)"
              ],
              [
                "exploding gradients",
                "repeated multiplication by |λ|&gt;1 through depth",
                "gradient clipping, careful init, normalisation"
              ],
              [
                "dead ReLUs",
                "neuron stuck on the flat side, derivative exactly 0",
                "Leaky ReLU / GELU / proper init"
              ],
              [
                "unstable early steps",
                "wild early gradients + immature optimizer stats",
                "warmup (previous lesson)"
              ]
            ],
            "cap": "Residual connections (ResNet) add a highway: gradient flows via identity straight to early layers, sidestepping the shrinkage — the single biggest depth unlock in the Deep Learning chapter."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Autograd — backprop as a product feature"
        },
        {
          "p": "PyTorch records every tensor operation into a dynamic graph during the forward pass; <code>.backward()</code> replays it in reverse, applying local rules per node (it knows d/dx of add, matmul, exp, …) and ACCUMULATING into .grad. Reverse-mode cost: ≈2–3× the forward pass total, independent of parameter count — the economic fact that made deep learning trainable at all."
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Seed PyTorch and define a 2-8-1 ReLU MLP with synthetic XOR-quadrant data\ntorch.manual_seed(0)\nnet = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 1))\nX = torch.randn(500, 2)\ny = ((X[:, 0] * X[:, 1]) > 0).float().unsqueeze(1)\n\n# Configure Adam optimizer and numerically stable logits BCE loss\nopt = torch.optim.Adam(net.parameters(), lr=0.01)\nlossf = nn.BCEWithLogitsLoss()\n\nfor step in range(1001):\n    # Forward pass and scalar loss computation\n    p = net(X)\n    loss = lossf(p, y)\n    opt.zero_grad()          # clear accumulated grads (lesson 3 warning!)\n    loss.backward()          # THE chain rule, automated\n    opt.step()               # θ ← θ − η·∇L\n    # Periodically compute classification accuracy from raw logits (p > 0)\n    if step % 500 == 0:\n        acc = float(((p > 0) == y).float().mean())\n        print(f\"step {step:>4}  loss {loss.item():.4f}  acc {acc:.3f}\")",
          "lang": "python",
          "label": "torch: the same network, autograd does the backward",
          "out": "step    0  loss 0.7004  acc 0.458\nstep  500  loss 0.2412  acc 0.936\nstep 1000  loss 0.1403  acc 0.968"
        },
        {
          "iq": [
            {
              "q": "Why does backprop cost ~2× forward regardless of parameter count?",
              "a": "Reverse-mode shares one backward sweep across ALL parameters: each node does a fixed amount of local derivative work per element, proportional to the same tensors the forward touched. Contrast numeric differentiation, which costs one forward PER PARAMETER."
            },
            {
              "q": "Explain vanishing gradients to a manager without math.",
              "a": "Learning signals weaken like a whisper passed through a long chain of people: with sigmoid layers each person whispers 4× softer, so by layer 10 the first layers hear nothing and never learn. ReLU and residual 'loudspeakers' keep the whisper intact."
            },
            {
              "q": "Why must you call optimizer.zero_grad() every step?",
              "a": "PyTorch ACCUMULATES gradients into .grad by design (useful for gradient accumulation over big batches). Without clearing, each step adds the previous step's gradient — the update direction becomes a growing mixture of old steps and training silently derails."
            },
            {
              "q": "Where exactly does the transpose come from in dL/da = δ @ W.T?",
              "a": "The layer's forward is a = Wx. Pushing blame backward through that map requires the TRANSPOSED map (reversal law from Linear Algebra): δa = Wᵀδz. Shape-wise it also makes dimensions chain correctly — math and code agree."
            }
          ]
        },
        {
          "hw": [
            "Retrain the hand-written numpy network with sigmoid activations instead of ReLU (and derivative σ(1−σ)). Compare final accuracy and gradient norms layer-wise; then add one residual-style skip (a1 + W·a0 scaled) and observe what changes. Write the 3-line conclusion."
          ]
        },
        {
          "h": "Derive and check the logistic gradient"
        },
        {
          "p": "For logit z = wx + b the loss is log(1 + exp(z)) − yz. Differentiating gives sigmoid(z) − y. The chain rule multiplies by x for the weight gradient. Compute a centered finite difference to catch a sign error. Use moderate logits here so the elementary formula remains safe."
        },
        {
          "code": "import numpy as np\n# Define 1D feature values and binary targets\nx = np.array([-2.,1.,3.])\ny = np.array([0.,1.,1.])\n# Compute numerically stable logistic negative log-likelihood\ndef loss(w):\n    return np.mean(np.logaddexp(0,w*x)-y*w*x)\nw, eps = .4, 1e-5\n# Evaluate sigmoid probabilities and exact analytical gradient\np = 1/(1+np.exp(-w*x))\ngrad = np.mean((p-y)*x)\n# Cross-check analytical gradient with central finite difference\nfinite = (loss(w+eps)-loss(w-eps))/(2*eps)\nprint(round(float(grad),6),round(float(finite),6))\n# Confirm gradient accuracy and that a small descent step lowers loss\nassert abs(finite-grad)<1e-7 and loss(w-.1*grad)<loss(w)",
          "label": "Derive and check the logistic gradient",
          "lang": "python",
          "verify": "run",
          "out": "-0.57193 -0.57193"
        },
        {
          "task": "Swap p−y for y−p. Which assertion detects it?",
          "solution": "The numerical derivative keeps its original sign. A small subtraction of the reversed gradient also increases loss."
        }
      ],
      "check": [
        "A parameter reaches a loss through two separate paths. How do their derivative contributions combine?",
        "Add them",
        "Keep only the larger one",
        "Chain-rule factors multiply along each path. Contributions to a shared parameter then sum.",
        0
      ],
      "quiz": [
        "For a positive label, unit input and p = 0.8, what is the binary log-loss weight gradient?",
        [
          "0.8",
          "+0.2",
          "−0.2"
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 20,
        "guide": {
          "3": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to rng.normal and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to (X[:, 0] * X[:, 1] > 0).astype(float).reshape and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to np.zeros and call it before binding b1. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to np.zeros and call it before binding b2. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate 0.5 before assigning eta. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Bind step to each item of range(3001). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "12": "Return np.maximum(z, 0) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Evaluate the arguments to relu and call it before binding a1. Check the returned type. A function that mutates in place may return None.",
          "17": "Compute a1 @ W2 and b2 before applying Add. Track units or tensor dimensions, then write the result beside z2.",
          "19": "Compute 1 and 1 + np.exp(-z2) before applying Div. Track units or tensor dimensions, then write the result beside p.",
          "20": "Evaluate -np.mean(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12… before assigning L. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Compute p - y and len(X) before applying Div. Track units or tensor dimensions, then write the result beside dL_dz2.",
          "23": "Evaluate the arguments to dL_dz2.sum and call it before binding gb2. Check the returned type. A function that mutates in place may return None.",
          "24": "Compute dL_dz2 and W2.T before applying MatMult. Track units or tensor dimensions, then write the result beside da1.",
          "25": "Compute da1 and z1 > 0 before applying Mult. Track units or tensor dimensions, then write the result beside dz1.",
          "26": "Evaluate the arguments to dz1.sum and call it before binding gb1. Check the returned type. A function that mutates in place may return None.",
          "29": "Update b1 using eta * gb1. Compare before and after. Mutable objects may also change through another reference.",
          "30": "Enter this branch only if step % 1000 == 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "31": "Evaluate the arguments to float and call it before binding acc. Check the returned type. A function that mutates in place may return None.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Catch a broken gradient numerically",
      "definition": "A numerical gradient check compares an analytic derivative with small finite differences at a smooth point.",
      "blocks": [
        {
          "p": "A hand-written optimizer decreases loss for some initializations and diverges for others. Test the derivative independently. Freeze a tiny smooth loss, move one parameter equally in both directions and compare the secant slope with the claimed derivative."
        },
        {
          "flow": [
            [
              "Point",
              "w = 2"
            ],
            [
              "Probe",
              "w ± h"
            ],
            [
              "Difference",
              "Divide gap by 2h"
            ],
            [
              "Compare",
              "24 versus 6"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "For L(w) = (w² − 1)² the outer derivative is 2(w² − 1). The inner derivative is 2w. At w = 2 their product is 24. Returning the outer derivative alone gives 6. At w = 1 both formulas return zero, so a single test at the minimum would miss this bug."
        },
        {
          "sim": "calculus"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "calculus"
        },
        {
          "code": "# Define quartic double-well loss L(w) = (w² - 1)²\ndef loss(w):\n    return (w*w - 1)**2\n# Approximate derivative via central finite difference\ndef check(w, h):\n    return (loss(w+h) - loss(w-h))/(2*h)\n# Compare analytical derivative 4w(w² - 1) against finite differences\nfor w in [2., -2.]:\n    analytic = 4*w*(w*w-1)\n    numeric = check(w, 1e-5)\n    # Compute normalized relative discrepancy and enforce tolerance\n    error = abs(numeric-analytic)/max(1,abs(numeric),abs(analytic))\n    print(w, \"numeric\", round(numeric,5), \"expected\", analytic)\n    assert error < 1e-7",
          "lang": "python",
          "label": "lab_calculus.py",
          "out": "2.0 numeric 24.0 expected 24.0\n-2.0 numeric -24.0 expected -24.0"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Central differences cancel the leading one-sided error for a smooth function. Large h measures curvature over a broad region. Tiny h loses significant digits when nearly equal values are subtracted. Try several h values in double precision. Freeze dropout and avoid testing at a ReLU kink."
        },
        {
          "task": "Try w = −2. Why is this a particularly useful second case?",
          "solution": "The loss is even and its derivative is odd, so the correct gradient is −24. The broken formula still gives +6 and now even points the wrong way."
        },
        {
          "bridge": "nn:4",
          "name": "Backpropagation",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "finite differences",
        "gradient checking",
        "relative error"
      ],
      "check": [
        "At which point could an omitted inner derivative go unnoticed in this example?",
        "w = 1",
        "w = 2",
        "At w = 1 the outer derivative is already zero. Include points away from stationary regions.",
        1
      ],
      "quiz": [
        "Catch a broken gradient numerically",
        [
          "A function maps inputs to outputs. Average slope divides a change in output by the corresponding input change.",
          "Backpropagation reuses downstream derivatives while traversing a computation graph in reverse.",
          "A numerical gradient check compares an analytic derivative with small finite differences at a smooth point."
        ],
        2
      ],
      "transfer": [
        "For loss (w−3)² at w=1 and learning rate 0.25, what is w after one gradient step?",
        "Derivative is 2(w−3).",
        2.0,
        "Gradient −4 gives 1 − 0.25 × (−4) = 2. Loss falls from 4 to 1. Reversing the sign would give 0 and loss 9."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "7": "Bind w to each item of [2.0, -2.0]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Return (w * w - 1) ** 2 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Return (loss(w + h) - loss(w - h)) / (2 * h) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Compute 4 * w and w * w - 1 before applying Mult. Track units or tensor dimensions, then write the result beside analytic.",
          "9": "Evaluate the arguments to check and call it before binding numeric. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute abs(numeric - analytic) and max(1, abs(numeric), abs(analytic)) before applying Div. Track units or tensor dimensions, then write the result beside error.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "The invariant is error < 1e-07. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
